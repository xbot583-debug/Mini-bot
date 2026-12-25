import { EventEmitter } from 'node:events';
import type { AudioPlayer } from './player.js';
import { CallReceiver } from './receiver.js';
import { VideoPlayer } from './video-player.js';
import { VideoReceiver } from './video-receiver.js';
import type { WasmCall } from './wasm.js';
import type { GroupCallParticipant, GroupCallState, VideoState, WaitingRoom } from './wire.js';
export declare enum CallStatus {
    
    Offering = "offering",
    
    Ringing = "ringing",
    
    Waiting = "waiting",
    
    Connecting = "connecting",
    
    Active = "active",
    Ended = "ended"
}
export type CallEndReason = {
    by: 'local';
} | {
    by: 'peer';
    reason?: string;
} | {
    by: 'media';
    reason: string;
    detail?: string;
}

 | {
    by: 'connection';
};
export interface CallState {
    status: CallStatus;
    
    endReason?: CallEndReason;
}
export interface CallStats {
    codec: 'mlow';
    rtpReceived: number;
    audioFramesDecoded: number;
    audioFramesDelivered: number;
    audioFramesConcealed: number;
    
    foreignFramesDecoded: number;
    
    audioFramesWithoutDecoder: number;
    srtpUnprotectFailed: number;
    inboundDropped: number;
    sinkDropped: number;
    videoRtpReceived: number;
    videoAccessUnitsCompleted: number;
    videoSinkDropped: number;
    videoRtpLost: number;
    peerKeyframeRequests: number;
    
    framesDropped: number;
    framesBackpressured: number;
    videoFramesDropped: number;
}

export type CallKind = 'direct' | 'group';
export interface VideoOptions {
    
    fps?: number;
}

export interface CallReaction {
    participant: string;
    device: string;
    
    emoji?: string;
    removed: boolean;
}

export declare class Call extends EventEmitter {
    private readonly wasm;
    readonly direction: 'outgoing' | 'incoming';
    readonly receiver: CallReceiver;
    
    readonly videoReceiver: VideoReceiver;
    private current;
    private player;
    private videoPlayer;
    
    private audioSubscription;
    private videoSubscription;
    private framesDropped;
    private videoFramesDropped;
    private localHangup;
    private hangingUp;
    private peerReason;
    private mediaClose;
    private lostConnection;
    private eventsDrained;
    private sendingVideo;
    
    private videoStops;
    
    private videoQueue;
    private grouped;
    
    private connected;
    private readonly sink;
    private readonly videoSink;
    
    constructor(wasm: WasmCall, direction: 'outgoing' | 'incoming', options?: {
        kind?: CallKind;
        video?: boolean;
    });
    get id(): string;
    
    get peer(): string;
    
    get creator(): string;
    get kind(): CallKind;
    get isGroup(): boolean;
    get state(): CallState;
    get status(): CallStatus;
    get muted(): boolean;
    
    get videoEnabled(): boolean;
    
    get videoStates(): {
        local: VideoState;
        peer: VideoState;
    } | undefined;
    
    get mediaStats(): string;
    
    get groupState(): GroupCallState | undefined;
    
    get participants(): GroupCallParticipant[];
    
    get waitingRoom(): WaitingRoom | undefined;
    
    subscribe(player: AudioPlayer): {
        player: AudioPlayer;
        unsubscribe(): void;
    };
    subscribe(player: VideoPlayer): {
        player: VideoPlayer;
        unsubscribe(): void;
    };
    
    setMuted(muted: boolean): Promise<void>;
    
    startVideo(options?: VideoOptions): Promise<void>;
    
    acceptVideo(options?: VideoOptions): Promise<void>;
    
    resumeVideo(options?: VideoOptions): Promise<void>;
    
    private videoStarted;
    
    stopVideo(): Promise<void>;
    
    private queueVideo;
    
    reRequestVideoUpgrade(): Promise<void>;
    
    setVideoOrientation(quarterTurns: 0 | 1 | 2 | 3): Promise<void>;
    
    requestKeyframe(): void;
    
    setVideoFec(enabled: boolean): void;
    
    invite(jid: string): Promise<void>;
    
    ring(jid: string): Promise<void>;
    
    raiseHand(raised?: boolean): Promise<void>;
    
    react(emoji: string): void;
    
    startScreenShare(screenShareId?: number): Promise<void>;
    stopScreenShare(): Promise<void>;
    
    setApprovalRequired(required: boolean): Promise<void>;
    
    admit(jid: string): Promise<void>;
    
    deny(jid: string): Promise<void>;
    stats(): CallStats;
    
    hangup(): Promise<void>;
    
    destroy(): Promise<void>;
    
    signal(action: {
        type: string;
        reason?: string;
    }): void;
    
    ringing(): void;
    
    connectionLost(): void;
    
    refresh(): void;
    private fps;
    
    private endedByEngine;
    private setStatus;
    private end;
    
    private roster;
    private handle;
    private pumpEvents;
    private pumpAudio;
    private pumpVideo;
}
