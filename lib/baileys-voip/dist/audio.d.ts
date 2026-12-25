
export declare const SAMPLE_RATE = 16000;

export declare const FRAME_SAMPLES = 960;
export declare const FRAME_MS = 60;
export declare const FRAME_BYTES: number;

export declare function frameLevel(frame: Int16Array): number;

export declare class FrameSplitter {
    private pending;
    push(chunk: Buffer): Int16Array[];
    
    flush(): Int16Array | undefined;
}
export declare function frameToBuffer(frame: Int16Array): Buffer;
