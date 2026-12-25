export function forwardEngineLogs(wasm, logger) {
    if (!logger)
        return wasm.setVoipLogger(undefined, 'silent');
    const target = logger.child?.({ module: 'baileys-voip' }) ?? logger;
    wasm.setVoipLogger((level, origin, message) => {
        target[level]?.({ target: origin }, message);
    }, logger.level ?? 'info');
}
let ready;
export function loadEngine() {
    if (ready)
        return ready;
    const loading = (async () => {
        const wasm = await import('../pkg/baileys_voip.js');
        const url = new URL('../pkg/baileys_voip_bg.wasm', import.meta.url);
        if (url.protocol === 'file:') {
            const { readFile } = await import('node:fs/promises');
            wasm.initSync({ module: await readFile(url) });
        }
        else {
            await wasm.default({ module_or_path: url });
        }
        return wasm;
    })();
    ready = loading;
    loading.catch(() => {
        if (ready === loading)
            ready = undefined;
    });
    return loading;
}
