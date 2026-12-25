



export class VoipCall {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    
    acceptVideo(fps?: number | null): Promise<any>;
    admitWaitingUser(jid: string): Promise<any>;
    denyWaitingUser(jid: string): Promise<any>;
    
    groupState(): any;
    
    inviteParticipant(jid: string): Promise<any>;
    isMuted(): boolean;
    
    mediaConnected(): boolean;
    
    mediaStats(): string;
    
    nextEvent(): Promise<any>;
    
    phase(): string;
    
    pullPcm(): Promise<any>;
    
    pullVideo(): Promise<any>;
    
    pushPcm(frame: Int16Array): boolean;
    
    pushVideo(access_unit: Uint8Array, timestamp: number): boolean;
    
    reRequestVideoUpgrade(): Promise<any>;
    
    requestPeerKeyframe(immediate: boolean): void;
    
    resumeVideo(fps?: number | null): Promise<any>;
    
    ringParticipant(jid: string): Promise<any>;
    
    sendReaction(emoji: string): void;
    
    setApprovalRequired(enabled: boolean): Promise<any>;
    setHandRaised(raised: boolean): Promise<any>;
    setMuted(muted: boolean): Promise<any>;
    
    setVideoFec(enabled: boolean): void;
    
    setVideoOrientation(orientation: number): Promise<any>;
    startScreenShare(screen_share_id?: number | null): Promise<any>;
    
    startVideo(fps?: number | null): Promise<any>;
    stats(): any;
    stopScreenShare(): Promise<any>;
    
    stopVideo(): Promise<any>;
    
    terminate(): Promise<any>;
    
    videoStates(): any;
    
    waitEnded(): Promise<any>;
    readonly creator: string;
    readonly id: string;
    
    readonly initialPeer: string;
    
    readonly peer: string;
}


export class VoipEngine {
    free(): void;
    [Symbol.dispose](): void;
    
    acceptGroupInvite(call_id: string): Promise<any>;
    
    accept(call_id: string, video: boolean, fps?: number | null): Promise<any>;
    
    callLink(link: string, media: string, video: boolean, fps?: number | null): Promise<any>;
    
    call(peer: string, video: boolean, fps?: number | null): Promise<any>;
    
    createCallLink(media: string): Promise<any>;
    
    disconnect(): void;
    
    forget(call_id: string): void;
    
    groupCallById(group: string, video: boolean, fps?: number | null): Promise<any>;
    
    groupCall(targets: Array<any>, group: string | null | undefined, video: boolean, fps?: number | null): Promise<any>;
    
    ingest(stanza: Uint8Array | number[]): Promise<any>;
    constructor(host: any);
    
    preacceptGroupInvite(call_id: string): Promise<any>;
    
    previewCallLink(link: string, media: string): Promise<any>;
    
    rejectCall(call_id: string, peer: string, creator: string): Promise<any>;
    
    reject(call_id: string): Promise<any>;
}

export function install_clocks(): void;


export function setVoipLogger(sink: Function | null | undefined, level: string): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_voipcall_free: (a: number, b: number) => void;
    readonly __wbg_voipengine_free: (a: number, b: number) => void;
    readonly install_clocks: () => void;
    readonly setVoipLogger: (a: number, b: number, c: number) => void;
    readonly voipcall_acceptVideo: (a: number, b: number, c: number) => any;
    readonly voipcall_admitWaitingUser: (a: number, b: number, c: number) => any;
    readonly voipcall_creator: (a: number) => [number, number];
    readonly voipcall_denyWaitingUser: (a: number, b: number, c: number) => any;
    readonly voipcall_groupState: (a: number) => any;
    readonly voipcall_id: (a: number) => [number, number];
    readonly voipcall_initialPeer: (a: number) => [number, number];
    readonly voipcall_inviteParticipant: (a: number, b: number, c: number) => any;
    readonly voipcall_isMuted: (a: number) => number;
    readonly voipcall_mediaConnected: (a: number) => number;
    readonly voipcall_mediaStats: (a: number) => [number, number];
    readonly voipcall_nextEvent: (a: number) => any;
    readonly voipcall_peer: (a: number) => [number, number];
    readonly voipcall_phase: (a: number) => [number, number];
    readonly voipcall_pullPcm: (a: number) => any;
    readonly voipcall_pullVideo: (a: number) => any;
    readonly voipcall_pushPcm: (a: number, b: any) => number;
    readonly voipcall_pushVideo: (a: number, b: any, c: number) => number;
    readonly voipcall_reRequestVideoUpgrade: (a: number) => any;
    readonly voipcall_requestPeerKeyframe: (a: number, b: number) => void;
    readonly voipcall_resumeVideo: (a: number, b: number, c: number) => any;
    readonly voipcall_ringParticipant: (a: number, b: number, c: number) => any;
    readonly voipcall_sendReaction: (a: number, b: number, c: number) => [number, number];
    readonly voipcall_setApprovalRequired: (a: number, b: number) => any;
    readonly voipcall_setHandRaised: (a: number, b: number) => any;
    readonly voipcall_setMuted: (a: number, b: number) => any;
    readonly voipcall_setVideoFec: (a: number, b: number) => void;
    readonly voipcall_setVideoOrientation: (a: number, b: number) => any;
    readonly voipcall_startScreenShare: (a: number, b: number) => any;
    readonly voipcall_startVideo: (a: number, b: number, c: number) => any;
    readonly voipcall_stats: (a: number) => any;
    readonly voipcall_stopScreenShare: (a: number) => any;
    readonly voipcall_stopVideo: (a: number) => any;
    readonly voipcall_terminate: (a: number) => any;
    readonly voipcall_videoStates: (a: number) => any;
    readonly voipcall_waitEnded: (a: number) => any;
    readonly voipengine_accept: (a: number, b: number, c: number, d: number, e: number, f: number) => any;
    readonly voipengine_acceptGroupInvite: (a: number, b: number, c: number) => any;
    readonly voipengine_call: (a: number, b: number, c: number, d: number, e: number, f: number) => any;
    readonly voipengine_callLink: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => any;
    readonly voipengine_createCallLink: (a: number, b: number, c: number) => any;
    readonly voipengine_disconnect: (a: number) => void;
    readonly voipengine_forget: (a: number, b: number, c: number) => void;
    readonly voipengine_groupCall: (a: number, b: any, c: number, d: number, e: number, f: number, g: number) => any;
    readonly voipengine_groupCallById: (a: number, b: number, c: number, d: number, e: number, f: number) => any;
    readonly voipengine_ingest: (a: number, b: number, c: number) => any;
    readonly voipengine_new: (a: any) => number;
    readonly voipengine_preacceptGroupInvite: (a: number, b: number, c: number) => any;
    readonly voipengine_previewCallLink: (a: number, b: number, c: number, d: number, e: number) => any;
    readonly voipengine_reject: (a: number, b: number, c: number) => any;
    readonly voipengine_rejectCall: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => any;
    readonly wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined___js_sys_62c4848bdc3ceed3___Function_fn_wasm_bindgen_13ee6a147c6270a5___JsValue_____wasm_bindgen_13ee6a147c6270a5___sys__Undefined_______true_: (a: number, b: number, c: any, d: any) => void;
    readonly wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue__core_d941ad8722425d2e___result__Result_____wasm_bindgen_13ee6a147c6270a5___JsError___true_: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke___wasm_bindgen_13ee6a147c6270a5___JsValue______true_: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_13ee6a147c6270a5___convert__closures_____invoke_______true_: (a: number, b: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;


export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;


export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
