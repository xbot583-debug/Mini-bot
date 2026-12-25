import type * as Glue from '../pkg/baileys_voip.js';
export type WasmCall = Glue.VoipCall;
export type VoipEngine = Glue.VoipEngine;

export type WasmModule = typeof Glue;
type EngineLogger = {
    level?: string;
    child?: (bindings: Record<string, unknown>) => EngineLogger;
} & Partial<Record<'trace' | 'debug' | 'info' | 'warn' | 'error', (obj: unknown, msg?: string) => void>>;

export declare function forwardEngineLogs(wasm: WasmModule, logger: EngineLogger | undefined): void;

export declare function loadEngine(): Promise<WasmModule>;
export {};
