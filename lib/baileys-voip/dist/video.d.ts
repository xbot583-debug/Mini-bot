import { type Readable, type Writable } from 'node:stream';

export declare const VIDEO_CLOCK_RATE = 90000;

export declare const VIDEO_CODEC = "avc1.42E01F";

export interface VideoFrame {
    
    data: Buffer;
    keyframe: boolean;
    
    timestamp: number;
    
    duration: number;
}
export declare enum VideoStreamType {
    
    Arbitrary = "arbitrary",
    
    Raw = "raw",
    
    H264 = "h264"
}
export interface CreateVideoResourceOptions<T> {
    width: number;
    height: number;
    
    fps?: number;
    
    inputType?: VideoStreamType;
    
    bitrate?: number;
    
    keyframeInterval?: number;
    
    inputArgs?: string[];
    metadata?: T;
}

export declare class VideoResource<T = unknown> {
    readonly metadata: T;
    readonly width: number;
    readonly height: number;
    readonly fps: number;
    
    playbackDuration: number;
    
    error: Error | undefined;
    
    private readonly sources;
    private readonly input;
    private readonly frameBytes;
    private readonly encoderArgs;
    private pendingRaw;
    private inputEnded;
    private keyframeWanted;
    private frames;
    private destroyed;
    
    constructor(input: Readable, options: {
        width: number;
        height: number;
        fps: number;
        metadata: T;
        encoderArgs?: string[];
    });
    
    get ended(): boolean;
    
    get readable(): boolean;
    
    requestKeyframe(): boolean;
    
    read(): VideoFrame | undefined;
    
    destroy(): void;
    private readonly fail;
    private spawnEncoder;
    private raw;
    
    private get queued();
    
    private readonly flow;
}

export declare function createVideoResource<T = undefined>(input: string | Readable, options: CreateVideoResourceOptions<T>): VideoResource<T>;
export interface VideoFileWriterOptions {
    
    fps?: number;
    
    transcode?: boolean;
    
    outputArgs?: string[];
}

export type VideoFileWriter = Writable & {
    finished: Promise<void>;
};

export declare function createVideoFileWriter(path: string, options?: VideoFileWriterOptions): VideoFileWriter;
