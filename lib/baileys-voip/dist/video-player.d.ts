import { EventEmitter } from 'node:events';
import { type VideoFrame, type VideoResource } from './video.js';
export declare enum VideoPlayerStatus {
    
    Idle = "idle",
    
    Buffering = "buffering",
    Playing = "playing",
    
    Paused = "paused",
    
    AutoPaused = "autopaused"
}
export type VideoPlayerState = {
    status: VideoPlayerStatus.Idle;
} | {
    status: Exclude<VideoPlayerStatus, VideoPlayerStatus.Idle>;
    resource: VideoResource<unknown>;
};
export interface CreateVideoPlayerOptions {
    behaviors?: {
        
        noSubscriber?: 'pause' | 'play' | 'stop';
    };
}

export interface VideoFrameSink {
    
    ready(): boolean;
    writeVideoFrame(frame: VideoFrame): void;
}

export declare class VideoPlayer extends EventEmitter {
    private current;
    private readonly sinks;
    private readonly noSubscriber;
    private timer;
    
    
    private held;
    private ticking;
    private nextTick;
    
    private clock;
    constructor(options?: CreateVideoPlayerOptions);
    get state(): VideoPlayerState;
    
    get playable(): number;
    
    play<T>(resource: VideoResource<T>): void;
    pause(): boolean;
    unpause(): boolean;
    
    stop(): boolean;
    
    requestKeyframe(): boolean;
    
    subscribe(sink: VideoFrameSink): void;
    
    unsubscribe(sink: VideoFrameSink): void;
    private setState;
    
    private isPlaying;
    private start;
    private halt;
    private tick;
    
    private readySinks;
    private step;
}
export declare function createVideoPlayer(options?: CreateVideoPlayerOptions): VideoPlayer;
