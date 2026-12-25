import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
const KEYFRAME_REQUEST_INTERVAL_MS = 1000;
const MAX_BUFFERED_BYTES = 4 * 1024 * 1024;
export class VideoReceiver extends EventEmitter {
    options;
    streams = new Map();
    lastKeyframeRequest = new Map();
    closed = false;
    constructor(options = {}) {
        super();
        this.options = options;
    }
    subscribe(jid, options = {}) {
        const stream = new Readable({ read() { } });
        if (this.closed) {
            stream.push(null);
            return stream;
        }
        const waitForKeyframe = options.waitForKeyframe ?? true;
        const entry = { stream, started: !waitForKeyframe };
        const set = this.streams.get(jid) ?? new Set();
        set.add(entry);
        this.streams.set(jid, set);
        stream.once('close', () => {
            set.delete(entry);
            if (!set.size && this.streams.get(jid) === set)
                this.streams.delete(jid);
        });
        if (waitForKeyframe)
            this.askForKeyframe(jid, true);
        return stream;
    }
    video(jid, options) {
        return this.subscribe(jid, options);
    }
    frame(frame) {
        if (this.closed)
            return;
        this.emit('frame', frame);
        const keys = frame.device === frame.sender ? [frame.sender] : [frame.sender, frame.device];
        for (const jid of keys) {
            const subscribers = this.streams.get(jid);
            if (!subscribers)
                continue;
            for (const entry of subscribers) {
                if (!entry.started) {
                    if (!frame.keyframe) {
                        this.askForKeyframe(jid, false);
                        continue;
                    }
                    entry.started = true;
                }
                if (entry.stream.readableLength >= MAX_BUFFERED_BYTES) {
                    entry.started = false;
                    this.askForKeyframe(jid, false);
                    continue;
                }
                entry.stream.push(Buffer.from(frame.data));
            }
        }
    }
    close() {
        this.closed = true;
        for (const set of this.streams.values()) {
            for (const entry of set)
                entry.stream.push(null);
        }
        this.streams.clear();
    }
    askForKeyframe(jid, force) {
        const now = performance.now();
        const last = this.lastKeyframeRequest.get(jid);
        if (!force && last !== undefined && now - last < KEYFRAME_REQUEST_INTERVAL_MS)
            return;
        this.lastKeyframeRequest.set(jid, now);
        this.options.requestKeyframe?.(jid);
    }
}
