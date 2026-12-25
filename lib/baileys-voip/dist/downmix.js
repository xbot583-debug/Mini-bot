import { Transform } from 'node:stream';
const WINDOW_SAMPLES = 960;
const WINDOW_BYTES = WINDOW_SAMPLES * 4;
export class StereoDownmix extends Transform {
    mode;
    pending = Buffer.alloc(0);
    lastMode = 'average';
    constructor(mode = 'phase-aware') {
        super();
        this.mode = mode;
    }
    _transform(chunk, encoding, callback) {
        try {
            const data = this.pending.length ? Buffer.concat([this.pending, chunk]) : chunk;
            const completeBytes = data.length - (data.length % 4);
            const processBytes = completeBytes - (completeBytes % WINDOW_BYTES);
            if (processBytes) {
                const output = Buffer.allocUnsafe(processBytes / 2);
                for (let offset = 0; offset < processBytes; offset += WINDOW_BYTES)
                    this.processWindow(data, offset, WINDOW_SAMPLES, output, offset / 2);
                this.push(output);
            }
            this.pending = data.subarray(processBytes);
            callback();
        }
        catch (error) {
            callback(error);
        }
    }
    _flush(callback) {
        try {
            const completeBytes = this.pending.length - (this.pending.length % 4);
            if (completeBytes) {
                const output = Buffer.allocUnsafe(completeBytes / 2);
                this.processWindow(this.pending, 0, completeBytes / 4, output, 0);
                this.push(output);
            }
            this.pending = Buffer.alloc(0);
            callback();
        }
        catch (error) {
            callback(error);
        }
    }
    processWindow(input, inputOffset, samples, output, outputOffset) {
        let leftEnergy = 0;
        let rightEnergy = 0;
        let crossEnergy = 0;
        if (this.mode === 'phase-aware') {
            for (let i = 0; i < samples; i++) {
                const offset = inputOffset + i * 4;
                const left = input.readInt16LE(offset);
                const right = input.readInt16LE(offset + 2);
                leftEnergy += left * left;
                rightEnergy += right * right;
                crossEnergy += left * right;
            }
        }
        const energyScale = Math.max(leftEnergy, rightEnergy);
        const correlation = energyScale > 1
            ? crossEnergy / Math.sqrt(Math.max(1, leftEnergy * rightEnergy))
            : 1;
        let mode = this.mode;
        if (mode === 'phase-aware') {
            if (leftEnergy < rightEnergy * 0.0001)
                mode = 'right';
            else if (rightEnergy < leftEnergy * 0.0001)
                mode = 'left';
            else {
                if (correlation < -0.35)
                    this.lastMode = 'difference';
                else if (correlation > -0.15)
                    this.lastMode = 'average';
                mode = this.lastMode;
            }
        }
        for (let i = 0; i < samples; i++) {
            const inputIndex = inputOffset + i * 4;
            const left = input.readInt16LE(inputIndex);
            const right = input.readInt16LE(inputIndex + 2);
            let mixed;
            if (mode === 'left')
                mixed = left;
            else if (mode === 'right')
                mixed = right;
            else if (mode === 'difference')
                mixed = (left - right) * 0.5;
            else
                mixed = (left + right) * 0.5;
            const sample = Math.max(-32768, Math.min(32767, Math.round(mixed)));
            output.writeInt16LE(sample, outputOffset + i * 2);
        }
    }
}
