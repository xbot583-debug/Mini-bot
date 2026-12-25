import type { RelayEndpoint } from '../host.js';

export declare function buildRelayAnswerSdp(offer: string, { ip, port, iceUfrag, icePwd }: RelayEndpoint): string;
