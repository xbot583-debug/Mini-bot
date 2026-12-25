export const SAMPLE_RATE = 16_000;
export const FRAME_SAMPLES = 960;
export const FRAME_MS = 60;
export const FRAME_BYTES = FRAME_SAMPLES * 2;
export function frameLevel(frame) {
    let sum = 0;
    for (const sample of frame)
        sum += sample * sample;
    return Math.sqrt(sum / Math.max(1, frame.length)) / 32768;
}
export class FrameSplitter {
    pending = Buffer.alloc(0);
    push(chunk) {
        this.pending = this.pending.length ? Buffer.concat([this.pending, chunk]) : chunk;
        const frames = [];
        while (this.pending.length >= FRAME_BYTES) {
            const bytes = this.pending.subarray(0, FRAME_BYTES);
            const frame = new Int16Array(FRAME_SAMPLES);
            for (let i = 0; i < FRAME_SAMPLES; i++)
                frame[i] = bytes.readInt16LE(i * 2);
            frames.push(frame);
            this.pending = this.pending.subarray(FRAME_BYTES);
        }
        return frames;
    }
    flush() {
        if (this.pending.length < 2) {
            this.pending = Buffer.alloc(0);
            return undefined;
        }
        const frame = new Int16Array(FRAME_SAMPLES);
        for (let i = 0; i + 1 < this.pending.length; i += 2)
            frame[i / 2] = this.pending.readInt16LE(i);
        this.pending = Buffer.alloc(0);
        return frame;
    }
}
export function frameToBuffer(frame) {
    const out = Buffer.alloc(frame.length * 2);
    for (let i = 0; i < frame.length; i++)
        out.writeInt16LE(frame[i], i * 2);
    return out;
}
