import { type WASocket } from '@xof/skelton';
import type { RelayDialer, VoipHost } from './host.js';
export declare function createVoipHost(sock: WASocket, dialRelay: RelayDialer): VoipHost;

export type CallStanzaAck = 'baileys' | 'handled';

export declare function tapCallStanzas(sock: WASocket, onNode: (encoded: Uint8Array) => CallStanzaAck | void | Promise<CallStanzaAck | void>): () => void;
