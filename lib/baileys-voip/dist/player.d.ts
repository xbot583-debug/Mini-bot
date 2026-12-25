import { EventEmitter } from 'node:events';
import type { AudioResource } from './resource.js';
export declare enum AudioPlayerStatus {
    
    Idle = "idle",
    
    Buffering = "buffering",
    Playing = "playing",
    
    Paused = "paused",
    
    AutoPaused = "autopaused"
}
export type AudioPlayerState = {
    status: AudioPlayerStatus.Idle;
} | {
    status: Exclude<AudioPlayerStatus, AudioPlayerStatus.Idle>;
    resource: AudioResource<unknown>;
};
export interface CreateAudioPlayerOptions {
    behaviors?: {
        
        noSubscriber?: 'pause' | 'play' | 'stop';
    };
}

export interface FrameSink {
    
    ready(): boolean;
    writeFrame(frame: Int16Array): boolean | void;
}

export declare class AudioPlayer extends EventEmitter {
    private current;
    private readonly sinks;
    private readonly noSubscriber;
    private timer;
    
    
    private held;
    private ticking;
    private nextTick;
    constructor(options?: CreateAudioPlayerOptions);
    get state(): AudioPlayerState;
    
    get playable(): number;
    
    play<T>(resource: AudioResource<T>): void;
    pause(): boolean;
    unpause(): boolean;
    
    stop(): boolean;
    
    subscribe(sink: FrameSink): void;
    
    unsubscribe(sink: FrameSink): void;
    private setState;
    
    private isPlaying;
    private start;
    private halt;
    private tick;
    private step;
}
export declare function createAudioPlayer(options?: CreateAudioPlayerOptions): AudioPlayer;
