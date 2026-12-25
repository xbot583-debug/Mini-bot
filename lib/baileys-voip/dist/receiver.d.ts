import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import { VideoReceiver, type VideoSubscribeOptions } from './video-receiver.js';
export type EndBehavior = {
    behavior: 'manual';
} | {
    behavior: 'afterSilence';
    durationMs: number;
};

export declare class SpeakingMap extends EventEmitter {
    
    readonly users: Map<string, number>;
}

export declare class CallReceiver {
    private readonly peer;
    
    readonly videoReceiver: VideoReceiver;
    readonly speaking: SpeakingMap;
    private readonly streams;
    private lastLoud;
    private closed;
    constructor(peer: () => string, 
    
    videoReceiver?: VideoReceiver);
    
    video(jid?: string, options?: VideoSubscribeOptions): Readable;
    
    subscribe(jid?: string, options?: {
        end?: EndBehavior;
    }): Readable;
    
    frame(frame: Int16Array): void;
    
    close(): void;
}
