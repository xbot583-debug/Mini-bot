

export declare enum NalUnitType {
    Slice = 1,
    SliceDataA = 2,
    SliceDataB = 3,
    SliceDataC = 4,
    Idr = 5,
    Sei = 6,
    Sps = 7,
    Pps = 8,
    AccessUnitDelimiter = 9,
    EndOfSequence = 10,
    EndOfStream = 11,
    Filler = 12
}

export interface AccessUnit {
    
    nals: Buffer[];
    
    data: Buffer;
    
    keyframe: boolean;
}
export declare function nalType(nal: Uint8Array): number;

export declare function splitNalUnits(data: Uint8Array): Buffer[];

export declare function joinNalUnits(nals: readonly Uint8Array[]): Buffer;
export interface AnnexBSplitterOptions {
    
    repeatParameterSets?: boolean;
}

export declare class AnnexBSplitter {
    private pending;
    
    private nalStart;
    private scanFrom;
    private current;
    private currentHasSlice;
    private sps;
    private pps;
    private readonly repeatParameterSets;
    constructor(options?: AnnexBSplitterOptions);
    
    push(chunk: Uint8Array): AccessUnit[];
    
    flush(): AccessUnit[];
    
    private startsAccessUnit;
    private nal;
    private emit;
}

export declare function splitAccessUnits(data: Uint8Array, options?: AnnexBSplitterOptions): AccessUnit[];

export declare function spsCodec(sps: Uint8Array): {
    profile: number;
    constraints: number;
    level: number;
    codec: string;
};
