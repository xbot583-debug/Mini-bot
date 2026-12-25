import type { RelayChannel, RelayEvents } from '../host.js';
export interface RelayDialerOptions {
    
    timeoutMs?: number;
    
    onSendStats?: (stats: RelaySendStats) => void;
}

export interface RelaySendStats {
    sentPackets: number;
    sentBytes: number;
    
    shedAll: number;
    
    maxBacklog: number;
}
export declare const RELAY_CHANNEL_LABEL = "pre-negotiated";
export declare const RELAY_CHANNEL_OPTIONS: {
    negotiated: boolean;
    id: number;
    maxRetransmits: number;
};
interface RelayConnection {
    readonly closed: boolean;
    open(send: RelayChannel['send'], bufferedAmount?: () => number): void;
    packet(packet: Uint8Array): void;
    fail(reason: string): void;
    close(): void;
}
export declare function openRelay(events: RelayEvents, { timeoutMs }: RelayDialerOptions, start: (connection: RelayConnection) => Promise<void>, cleanup: () => void): Promise<RelayChannel>;
export {};
