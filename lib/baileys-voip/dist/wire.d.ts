

export type CallMedia = 'audio' | 'video';

export interface CallLink {
    token: string;
    media: CallMedia;
    
    url: string;
}

export interface CallLinkPreview {
    token: string;
    media: CallMedia;
    
    creator: string;
    creatorPn?: string;
    
    waitingRoomEnabled: boolean;
    
    isAdmin: boolean;
}
export interface GroupCallDevice {
    jid: string;
    platform?: string;
    
    pid?: number;
}

export interface GroupCallParticipant {
    
    jid: string;
    
    state?: string;
    type?: string;
    
    error?: number;
    devices: GroupCallDevice[];
}

export interface GroupCallRoster {
    callId: string;
    callCreator: string;
    
    groupJid?: string;
    transactionId: number;
    media: CallMedia | string;
    connectedLimit: number;
    joinable: boolean;
    avUpgradable: boolean;
    participants: GroupCallParticipant[];
}
export interface WaitingRoomUser {
    jid: string;
    pn?: string;
    state: string;
}

export interface WaitingRoom {
    callId: string;
    callCreator: string;
    linkToken: string;
    media: CallMedia;
    
    enabled: boolean;
    
    isAdmin: boolean;
    transactionId?: number;
    users: WaitingRoomUser[];
}
export type ScreenShareState = 'started' | 'stopped';

export interface GroupCallState {
    snapshot: GroupCallRoster | null;
    waitingRoom: WaitingRoom | null;
    raisedHands: string[];
    screenShares: {
        participant: string;
        state: ScreenShareState;
        screenShareId?: number;
    }[];
}

export type VideoState = 'disabled' | 'enabled' | 'paused' | 'upgradeRequest' | 'upgradeAccept' | 'upgradeReject' | 'stopped' | 'upgradeRejectByTimeout' | 'upgradeCancel' | 'upgradeCancelByTimeout' | 'unknownPeer' | 'error' | 'unknown';

export interface WireAction {
    type: string;
    call_id: string;
    call_creator: string;
    caller_pn?: string;
    is_video?: boolean;
    is_group?: boolean;
    joinable?: boolean;
    group_jid?: string;
    reason?: string;
    state?: VideoState;
    orientation?: number;
    update?: GroupCallRoster;
    room?: WaitingRoom;
    raised?: boolean;
}

export interface WireCall {
    from: string;
    stanza_id: string;
    notify?: string;
    offline: boolean;
    timestamp?: number;
    video_orientation?: number;
    
    group?: GroupCallRoster;
    action: WireAction;
}

export type WireNotice = {
    type: 'missed';
    from: string;
    call_id: string;
    timestamp: number;
    reason: 'offline' | 'remote' | 'unknown';
} | {
    type: 'ended_elsewhere';
    from: string;
    call_id: string;
    timestamp: number;
    outcome: 'accepted' | 'rejected' | 'unknown';
};

export interface WireIngested {
    
    ack: 'host' | 'engine';
    notices: WireNotice[];
    call?: WireCall;
    controls: WireCall[];
}

export interface WireVideoFrame {
    data: Uint8Array;
    keyframe: boolean;
    
    orientation: number;
    sender?: string;
    device?: string;
    pid?: number;
    timestamp: number;
    generation: number;
}

export type CallEngineEvent = {
    type: 'relayAllocated' | 'mediaConnected' | 'relayAllocateTimedOut' | 'relayReconnectTimedOut';
} | {
    type: 'relayAllocateFailed';
    code: number;
} | {
    type: 'mediaSetupFailed';
    reason: string;
} | {
    type: 'closed';
    reason: string;
    detail?: string;
} | {
    type: 'peerVideoStateChanged';
    source: string;
    callCreator: string;
    state: VideoState;
    orientation?: number;
    
    upgradeRequest: boolean;
} | {
    type: 'videoKeyframeNeeded' | 'waitingRoomHeartbeatFailed' | 'groupRekeyFailed';
} | {
    type: 'groupUpdated';
    update: GroupCallRoster;
} | {
    type: 'waitingRoomUpdated';
    room: WaitingRoom;
} | {
    type: 'groupControlRejected';
    control: 'update' | 'epoch' | 'reaction' | 'unknown';
} | {
    type: 'handRaised';
    participant: string;
    raised: boolean;
} | {
    type: 'screenShareChanged';
    participant: string;
    state: ScreenShareState;
    screenShareId?: number;
} | {
    type: 'reaction';
    participant: string;
    device: string;
    pid?: number;
    emoji?: string;
    removed: boolean;
} | {
    type: 'audioSilent';
    silentForMs: number;
    rtpReceived: number;
    framesProduced: number;
    reason: string;
} | {
    type: 'audioStalled';
    silentForMs: number;
} | {
    type: string;
    [key: string]: unknown;
};
