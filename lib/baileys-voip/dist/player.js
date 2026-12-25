import { EventEmitter } from 'node:events';
import { FRAME_MS } from './audio.js';
export var AudioPlayerStatus;
(function (AudioPlayerStatus) {
    AudioPlayerStatus["Idle"] = "idle";
    AudioPlayerStatus["Buffering"] = "buffering";
    AudioPlayerStatus["Playing"] = "playing";
    AudioPlayerStatus["Paused"] = "paused";
    AudioPlayerStatus["AutoPaused"] = "autopaused";
})(AudioPlayerStatus || (AudioPlayerStatus = {}));
const MAX_LAG_FRAMES = 3;
const PUSH_RETRY_MS = 10;
export class AudioPlayer extends EventEmitter {
    current = { status: AudioPlayerStatus.Idle };
    sinks = new Set();
    noSubscriber;
    timer;
    held;
    ticking = false;
    retrySoon = false;
    nextTick = 0;
    constructor(options = {}) {
        super();
        this.noSubscriber = options.behaviors?.noSubscriber ?? 'pause';
    }
    get state() {
        return this.current;
    }
    get playable() {
        return [...this.sinks].filter(sink => sink.ready()).length;
    }
    play(resource) {
        if (resource.ended)
            throw new Error('Cannot play a resource that has already ended');
        if (this.current.status !== AudioPlayerStatus.Idle && this.current.resource !== resource) {
            this.current.resource.destroy();
        }
        this.setState({
            status: (resource.ready ?? resource.readable) ? AudioPlayerStatus.Playing : AudioPlayerStatus.Buffering,
            resource: resource
        });
        this.start();
    }
    pause() {
        if (this.current.status !== AudioPlayerStatus.Playing && this.current.status !== AudioPlayerStatus.Buffering) {
            return false;
        }
        this.setState({ status: AudioPlayerStatus.Paused, resource: this.current.resource });
        return true;
    }
    unpause() {
        if (this.current.status !== AudioPlayerStatus.Paused && this.current.status !== AudioPlayerStatus.AutoPaused) {
            return false;
        }
        this.setState({ status: AudioPlayerStatus.Playing, resource: this.current.resource });
        this.start();
        return true;
    }
    stop() {
        if (this.current.status === AudioPlayerStatus.Idle)
            return false;
        this.current.resource.destroy();
        this.setState({ status: AudioPlayerStatus.Idle });
        return true;
    }
    subscribe(sink) {
        this.sinks.add(sink);
        if (this.current.status === AudioPlayerStatus.AutoPaused && sink.ready())
            this.unpause();
    }
    unsubscribe(sink) {
        this.sinks.delete(sink);
    }
    setState(next) {
        const previous = this.current;
        this.current = next;
        if (this.held && (next.status === AudioPlayerStatus.Idle || next.resource !== this.held.resource)) {
            this.held = undefined;
            this.retrySoon = false;
        }
        if (next.status === AudioPlayerStatus.Idle)
            this.halt();
        if (previous.status !== next.status ||
            ('resource' in previous && 'resource' in next && previous.resource !== next.resource)) {
            this.emit('stateChange', previous, next);
            if (this.current === next)
                this.emit(next.status, previous, next);
        }
    }
    isPlaying(resource) {
        return this.current.status === AudioPlayerStatus.Playing && this.current.resource === resource;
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
        const wasRetrying = this.retrySoon;
        this.retrySoon = false;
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
        if (this.timer || this.current.status === AudioPlayerStatus.Idle)
            return;
        if (this.retrySoon) {
            this.timer = setTimeout(this.tick, PUSH_RETRY_MS);
            return;
        }
        const now = performance.now();
        if (wasRetrying)
            this.nextTick = now;
        this.nextTick += FRAME_MS;
        if (now - this.nextTick > MAX_LAG_FRAMES * FRAME_MS)
            this.nextTick = now + FRAME_MS;
        this.timer = setTimeout(this.tick, Math.max(0, this.nextTick - now));
    };
    step() {
        const state = this.current;
        if (state.status === AudioPlayerStatus.Idle)
            return;
        const { resource } = state;
        const ready = [...this.sinks].filter(sink => sink.ready());
        if (state.status === AudioPlayerStatus.AutoPaused && ready.length) {
            this.setState({ status: AudioPlayerStatus.Playing, resource });
            return;
        }
        if (!ready.length && (state.status === AudioPlayerStatus.Playing || state.status === AudioPlayerStatus.Buffering)) {
            if (this.noSubscriber === 'stop') {
                this.stop();
                return;
            }
            if (this.noSubscriber === 'pause') {
                this.setState({ status: AudioPlayerStatus.AutoPaused, resource });
                return;
            }
        }
        if (state.status === AudioPlayerStatus.Paused || state.status === AudioPlayerStatus.AutoPaused)
            return;
        let delivery = this.held?.resource === resource ? this.held : undefined;
        if (!delivery) {
            if (resource.ended) {
                this.setState({ status: AudioPlayerStatus.Idle });
                return;
            }
            if (state.status === AudioPlayerStatus.Buffering && !(resource.ready ?? resource.readable))
                return;
            const frame = resource.read();
            if (!frame) {
                if (state.status !== AudioPlayerStatus.Buffering)
                    this.setState({ status: AudioPlayerStatus.Buffering, resource });
                return;
            }
            delivery = { resource, frame, pending: new Set(ready) };
        }
        this.held = undefined;
        if (state.status === AudioPlayerStatus.Buffering) {
            this.setState({ status: AudioPlayerStatus.Playing, resource });
            if (!this.isPlaying(resource)) {
                if (this.current.status !== AudioPlayerStatus.Idle && this.current.resource === resource) {
                    this.held = delivery;
                }
                return;
            }
        }
        for (const sink of [...delivery.pending]) {
            if (!this.sinks.has(sink) || !sink.ready()) {
                delivery.pending.delete(sink);
                continue;
            }
            if (sink.writeFrame(delivery.frame) === false) {
                this.retrySoon = true;
            }
            else {
                delivery.pending.delete(sink);
            }
        }
        if (delivery.pending.size) {
            this.held = delivery;
            this.retrySoon = true;
        }
    }
}
export function createAudioPlayer(options) {
    return new AudioPlayer(options);
}
