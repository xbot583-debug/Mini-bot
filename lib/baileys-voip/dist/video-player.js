import { EventEmitter } from 'node:events';
import { VIDEO_CLOCK_RATE } from './video.js';
export var VideoPlayerStatus;
(function (VideoPlayerStatus) {
    VideoPlayerStatus["Idle"] = "idle";
    VideoPlayerStatus["Buffering"] = "buffering";
    VideoPlayerStatus["Playing"] = "playing";
    VideoPlayerStatus["Paused"] = "paused";
    VideoPlayerStatus["AutoPaused"] = "autopaused";
})(VideoPlayerStatus || (VideoPlayerStatus = {}));
const MAX_LAG_FRAMES = 3;
export class VideoPlayer extends EventEmitter {
    current = { status: VideoPlayerStatus.Idle };
    sinks = new Map();
    noSubscriber;
    timer;
    held;
    ticking = false;
    nextTick = 0;
    clock = 0;
    constructor(options = {}) {
        super();
        this.noSubscriber = options.behaviors?.noSubscriber ?? 'pause';
    }
    get state() {
        return this.current;
    }
    get playable() {
        return [...this.sinks.keys()].filter(sink => sink.ready()).length;
    }
    play(resource) {
        if (resource.ended)
            throw new Error('Cannot play a resource that has already ended');
        if (this.current.status !== VideoPlayerStatus.Idle && this.current.resource !== resource) {
            this.current.resource.destroy();
        }
        this.setState({
            status: resource.readable ? VideoPlayerStatus.Playing : VideoPlayerStatus.Buffering,
            resource: resource
        });
        this.start();
    }
    pause() {
        if (this.current.status !== VideoPlayerStatus.Playing && this.current.status !== VideoPlayerStatus.Buffering) {
            return false;
        }
        this.setState({ status: VideoPlayerStatus.Paused, resource: this.current.resource });
        return true;
    }
    unpause() {
        if (this.current.status !== VideoPlayerStatus.Paused && this.current.status !== VideoPlayerStatus.AutoPaused) {
            return false;
        }
        const { resource } = this.current;
        this.setState({ status: VideoPlayerStatus.Playing, resource });
        if (!this.isPlaying(resource))
            return true;
        resource.requestKeyframe();
        this.start();
        return true;
    }
    stop() {
        if (this.current.status === VideoPlayerStatus.Idle)
            return false;
        this.current.resource.destroy();
        this.setState({ status: VideoPlayerStatus.Idle });
        return true;
    }
    requestKeyframe() {
        return this.current.status !== VideoPlayerStatus.Idle && this.current.resource.requestKeyframe();
    }
    subscribe(sink) {
        this.sinks.set(sink, false);
        if (this.current.status === VideoPlayerStatus.AutoPaused && sink.ready())
            this.unpause();
    }
    unsubscribe(sink) {
        this.sinks.delete(sink);
    }
    setState(next) {
        const previous = this.current;
        this.current = next;
        if (this.held && (next.status === VideoPlayerStatus.Idle || next.resource !== this.held.resource)) {
            this.held = undefined;
        }
        if (next.status === VideoPlayerStatus.Idle)
            this.halt();
        if (previous.status !== next.status ||
            ('resource' in previous && 'resource' in next && previous.resource !== next.resource)) {
            this.emit('stateChange', previous, next);
            if (this.current === next)
                this.emit(next.status, previous, next);
        }
    }
    isPlaying(resource) {
        return this.current.status === VideoPlayerStatus.Playing && this.current.resource === resource;
    }
    start() {
        if (this.timer || this.ticking)
            return;
        this.nextTick = performance.now();
        this.tick();
    }
    halt() {
        clearTimeout(this.timer);
        this.timer = undefined;
    }
    tick = () => {
        this.timer = undefined;
        this.ticking = true;
        try {
            this.step();
        }
        catch (error) {
            this.stop();
            if (this.listenerCount('error'))
                this.emit('error', error);
        }
        finally {
            this.ticking = false;
        }
        if (this.timer || this.current.status === VideoPlayerStatus.Idle)
            return;
        const interval = 1000 / this.current.resource.fps;
        const now = performance.now();
        this.nextTick += interval;
        if (now - this.nextTick > MAX_LAG_FRAMES * interval)
            this.nextTick = now + interval;
        this.timer = setTimeout(this.tick, Math.max(0, this.nextTick - now));
    };
    readySinks(resource) {
        const ready = [];
        let joined = false;
        for (const [sink, wasReady] of this.sinks) {
            const isReady = sink.ready();
            if (isReady)
                ready.push(sink);
            if (isReady && !wasReady)
                joined = true;
            this.sinks.set(sink, isReady);
        }
        if (joined)
            resource.requestKeyframe();
        return ready;
    }
    step() {
        const state = this.current;
        if (state.status === VideoPlayerStatus.Idle)
            return;
        const { resource } = state;
        if (resource.error)
            throw resource.error;
        const ready = this.readySinks(resource);
        if (state.status === VideoPlayerStatus.AutoPaused && ready.length) {
            this.setState({ status: VideoPlayerStatus.Playing, resource });
            return;
        }
        if (!ready.length && (state.status === VideoPlayerStatus.Playing || state.status === VideoPlayerStatus.Buffering)) {
            if (this.noSubscriber === 'stop') {
                this.stop();
                return;
            }
            if (this.noSubscriber === 'pause') {
                this.setState({ status: VideoPlayerStatus.AutoPaused, resource });
                return;
            }
        }
        if (state.status === VideoPlayerStatus.Paused || state.status === VideoPlayerStatus.AutoPaused)
            return;
        const duration = VIDEO_CLOCK_RATE / resource.fps;
        let frame = this.held?.resource === resource ? this.held.frame : undefined;
        this.held = undefined;
        if (!frame) {
            if (resource.ended) {
                this.setState({ status: VideoPlayerStatus.Idle });
                return;
            }
            frame = resource.read();
            if (!frame) {
                this.clock += duration;
                if (state.status !== VideoPlayerStatus.Buffering)
                    this.setState({ status: VideoPlayerStatus.Buffering, resource });
                return;
            }
        }
        if (state.status === VideoPlayerStatus.Buffering) {
            this.setState({ status: VideoPlayerStatus.Playing, resource });
            if (!this.isPlaying(resource)) {
                if (this.current.status !== VideoPlayerStatus.Idle && this.current.resource === resource) {
                    this.held = { resource, frame };
                }
                return;
            }
        }
        const out = { ...frame, timestamp: Math.round(this.clock), duration };
        this.clock += duration;
        for (const sink of ready)
            if (this.sinks.has(sink))
                sink.writeVideoFrame(out);
    }
}
export function createVideoPlayer(options) {
    return new VideoPlayer(options);
}
