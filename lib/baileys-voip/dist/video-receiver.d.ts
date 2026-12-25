import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';

export interface ReceivedVideoFrame {
    
    data: Uint8Array;
    keyframe: boolean;
    
    orientation: number;
    
    sender: string;
    
    device: string;
    
    timestamp: number;
}
export interface VideoSubscribeOptions {
    
    waitForKeyframe?: boolean;
}
export interface VideoReceiverOptions {
    
    requestKeyframe?: (jid: string) => void;
}

export declare class VideoReceiver extends EventEmitter {
    private readonly options;
    private readonly streams;
    private readonly lastKeyframeRequest;
    private closed;
    constructor(options?: VideoReceiverOptions);
    
    subscribe(jid: string, options?: VideoSubscribeOptions): Readable;
    
    video(jid: string, options?: VideoSubscribeOptions): Readable;
    
    frame(frame: ReceivedVideoFrame): void;
    
    close(): void;
    private askForKeyframe;
}
