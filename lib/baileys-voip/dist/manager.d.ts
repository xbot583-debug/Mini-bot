import { EventEmitter } from 'node:events';
import type { WASocket } from '@xof/skelton';
import { Call } from './call.js';
import type { RelayDialer, VoipHost } from './host.js';
import { type VoipEngine } from './wasm.js';
import type { CallLink, CallLinkPreview, CallMedia, GroupCallParticipant, GroupCallRoster, WireCall } from './wire.js';
export interface CallMediaOptions {
    
    video?: boolean;
    
    fps?: number;
}
export interface GroupCallOptions extends CallMediaOptions {
    
    group?: string;
}
export interface JoinCallLinkOptions extends CallMediaOptions {
    
    media?: CallMedia;
}

export type MissedCallReason = 'offline' | 'remote' | 'unknown' | (string & {});
export interface MissedCallInfo {
    from: string;
    
    timestamp?: number;
}

export declare class IncomingCall {
    private readonly manager;
    private readonly wire;
    
    constructor(manager: CallManager, wire: WireCall);
    get id(): string;
    
    get from(): string;
    
    get caller(): string;
    
    get callerPn(): string | undefined;
    
    get name(): string | undefined;
    
    get isVideo(): boolean;
    
    get isGroup(): boolean;
    
    get groupJid(): string | undefined;
    
    get participants(): GroupCallParticipant[];
    
    accept(options?: CallMediaOptions): Promise<Call>;
    
    reject(): Promise<void>;
}

export interface GroupCallNotice {
    callId: string;
    creator: string;
    from: string;
    isVideo: boolean;
    isGroup: boolean;
}
export interface CallManagerOptions {
    
    dialRelay?: RelayDialer;
}

export declare class CallManager extends EventEmitter {
    private readonly sock;
    private engine;
    private readonly calls;
    private readonly pending;
    
    private readonly accepting;
    private destroyed;
    private readonly untap;
    private readonly onConnection;
    private readonly onCallEvent;
    private queue;
    private readonly ready;
    
    constructor(sock: WASocket, options?: CallManagerOptions, createEngine?: (host: VoipHost) => VoipEngine);
    
    get active(): ReadonlyMap<string, Call>;
    
    get ringing(): ReadonlyMap<string, IncomingCall>;
    get(callId: string): Call | undefined;
    
    place(jid: string, options?: CallMediaOptions): Promise<Call>;
    
    placeGroupCall(targets: string[] | string, options?: GroupCallOptions): Promise<Call>;
    
    joinCallLink(link: string, options?: JoinCallLinkOptions): Promise<Call>;
    
    createCallLink(media?: CallMedia): Promise<CallLink>;
    
    previewCallLink(link: string, media?: CallMedia): Promise<CallLinkPreview>;
    
    accept(incoming: IncomingCall, options: CallMediaOptions): Promise<Call>;
    
    reject(callId: string, from: string, creator: string): Promise<void>;
    
    destroy(): Promise<void>;
    
    private reportError;
    private track;
    private ingest;
    private announce;
    private notice;
    private dispatch;
}
export declare function createCallManager(sock: WASocket, options?: CallManagerOptions): CallManager;
export type { GroupCallRoster };
