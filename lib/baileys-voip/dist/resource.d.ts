import { Readable } from 'node:stream';
export declare enum StreamType {
    Raw = "raw",
    Arbitrary = "arbitrary"
}
export interface CreateAudioResourceOptions<T> {
    inputType?: StreamType;
    inlineVolume?: boolean;
    metadata?: T;
    downmix?: 'phase-aware' | 'average';
}
export declare class AudioResource<T = unknown> {
    readonly metadata: T;
    playbackDuration: number;
    readonly volume?: {
        volume: number;
        setVolume(volume: number): void;
    };
    private readonly frames;
    private readonly splitter;
    private sourceEnded;
    error: Error | undefined;
    private readonly stream;
    constructor(stream: Readable, options: {
        inlineVolume?: boolean;
        metadata: T;
    });
    get ended(): boolean;
    get readable(): boolean;
    get ready(): boolean;
    read(): Int16Array | undefined;
    destroy(): void;
}
export declare function createAudioResource<T = undefined>(input: string | Readable, options?: CreateAudioResourceOptions<T>): AudioResource<T>;
