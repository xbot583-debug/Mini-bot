

export interface HostDeviceKey {
    jid: string;
    type: 'pkmsg' | 'msg';
    ciphertext: Uint8Array;
}
export interface HostCallKeys {
    deviceKeys: HostDeviceKey[];
    
    ringDevices: string[];
    
    deviceIdentity?: Uint8Array;
}

export type DeviceKeyPolicy = 'skipUnverifiablePrekeys' | 'requireAll';

export interface VoipHost {
    
    ownLid(): string | undefined;
    
    ownPn(): string | undefined;
    isConnected(): boolean;
    generateRequestId(): string;
    
    namespaceAlias(jid: string): Promise<string | undefined>;
    
    learnIdentity(lid: string, pn: string, offline: boolean, hasUsername: boolean): Promise<void>;
    
    resolvePeer(jid: string): Promise<string>;
    
    prepareKeys(peer: string, plaintext: Uint8Array): Promise<HostCallKeys>;
    
    userDevices(users: string[]): Promise<string[]>;
    
    groupParticipants(group: string): Promise<string[]>;
    
    encryptForDevices(devices: string[], plaintext: Uint8Array, policy?: DeviceKeyPolicy): Promise<HostCallKeys>;
    decrypt(from: string, type: 'pkmsg' | 'msg', ciphertext: Uint8Array): Promise<Uint8Array>;
    
    readToken(jid: string): Promise<Uint8Array | undefined>;
    
    issueToken(jid: string): Promise<void>;
    
    sendNode(node: Uint8Array): Promise<void>;
    
    watchAck(id: string): {
        promise: Promise<Uint8Array>;
        cancel(): void;
    };
    
    dialRelay: RelayDialer;
}
export interface RelayEndpoint {
    ip: string;
    port: number;
    
    iceUfrag: string;
    
    icePwd: string;
}
export interface RelayEvents {
    
    onPacket(packet: Uint8Array): void;
    onClose(reason?: string): void;
}
export interface RelayChannel {
    send(packet: Uint8Array): void;
    close(): void;
    
    bufferedAmount?(): number;
}

export type RelayDialer = (endpoint: RelayEndpoint, events: RelayEvents) => Promise<RelayChannel>;
