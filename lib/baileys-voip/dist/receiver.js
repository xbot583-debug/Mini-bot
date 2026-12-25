import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { FRAME_BYTES, FRAME_MS, frameLevel, frameToBuffer, SAMPLE_RATE } from './audio.js';
import { VideoReceiver } from './video-receiver.js';
const SPEAKING_LEVEL = 0.01;
const SPEAKING_HANGOVER_MS = 300;
const MAX_BUFFERED_BYTES = (10_000 / FRAME_MS) * FRAME_BYTES;
const FEED = Symbol('feed');
export class SpeakingMap extends EventEmitter {
    users = new Map();
}
export class CallReceiver {
    peer;
    videoReceiver;
    speaking = new SpeakingMap();
    streams = new Map();
    lastLoud = 0;
    closed = false;
    constructor(peer, videoReceiver = new VideoReceiver()) {
        this.peer = peer;
        this.videoReceiver = videoReceiver;
    }
    video(jid = this.peer(), options) {
        return this.videoReceiver.subscribe(jid, options);
    }
    subscribe(jid, options = {}) {
        const stream = new Readable({ read() { } });
        if (this.closed) {
            stream.push(null);
            return stream;
        }
        const key = jid ?? FEED;
        const entry = { stream, end: options.end ?? { behavior: 'manual' }, silentMs: 0 };
        const set = this.streams.get(key) ?? new Set();
        set.add(entry);
        this.streams.set(key, set);
        stream.once('close', () => set.delete(entry));
        return stream;
    }
    frame(frame) {
        if (this.closed)
            return;
        const jid = this.peer();
        const now = performance.now();
        const loud = frameLevel(frame) >= SPEAKING_LEVEL;
        if (loud) {
            if (!this.speaking.users.has(jid)) {
                this.speaking.users.set(jid, now);
                this.speaking.emit('start', jid);
            }
            this.speaking.users.set(jid, now);
            this.lastLoud = now;
        }
        else if (this.speaking.users.has(jid) && now - this.lastLoud >= SPEAKING_HANGOVER_MS) {
            this.speaking.users.delete(jid);
            this.speaking.emit('end', jid);
        }
        const frameMs = (frame.length * 1000) / SAMPLE_RATE;
        let bytes;
        for (const subscribers of [this.streams.get(FEED), this.streams.get(jid)]) {
            if (!subscribers)
                continue;
            for (const entry of subscribers) {
                entry.silentMs = loud ? 0 : entry.silentMs + frameMs;
                if (entry.end.behavior === 'afterSilence' && entry.silentMs >= entry.end.durationMs) {
                    entry.stream.push(null);
                    subscribers.delete(entry);
                    continue;
                }
                if (entry.stream.readableLength >= MAX_BUFFERED_BYTES)
                    continue;
                bytes ??= frameToBuffer(frame);
                entry.stream.push(bytes);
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
        for (const jid of [...this.speaking.users.keys()]) {
            this.speaking.users.delete(jid);
            this.speaking.emit('end', jid);
        }
    }
}
