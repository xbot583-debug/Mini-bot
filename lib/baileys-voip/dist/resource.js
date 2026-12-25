import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { PassThrough } from 'node:stream';
import { FRAME_MS, FrameSplitter, SAMPLE_RATE } from './audio.js';
const PREBUFFER_FRAMES = 8;
const MAX_BUFFERED_FRAMES = 64;
const RESUME_BUFFERED_FRAMES = 16;
import { StereoDownmix } from './downmix.js';
export var StreamType;
(function (StreamType) {
    StreamType["Raw"] = "raw";
    StreamType["Arbitrary"] = "arbitrary";
})(StreamType || (StreamType = {}));
export class AudioResource {
    metadata;
    playbackDuration = 0;
    volume;
    frames = [];
    splitter = new FrameSplitter();
    sourceEnded = false;
    error;
    stream;
    constructor(stream, options) {
        this.metadata = options.metadata;
        this.stream = stream;
        if (options.inlineVolume) {
            this.volume = {
                volume: 1,
                setVolume(volume) {
                    this.volume = Math.max(0, volume);
                }
            };
        }
        stream.on('data', chunk => {
            for (const frame of this.splitter.push(chunk))
                this.frames.push(frame);
            if (this.frames.length >= MAX_BUFFERED_FRAMES)
                stream.pause();
        });
        stream.once('end', () => {
            const last = this.splitter.flush();
            if (last)
                this.frames.push(last);
            this.sourceEnded = true;
        });
        stream.once('error', error => {
            this.sourceEnded = true;
            this.error = error;
        });
        stream.once('close', () => {
            this.sourceEnded = true;
        });
    }
    get ended() {
        return this.sourceEnded && this.frames.length === 0;
    }
    get readable() {
        return this.frames.length > 0;
    }
    get ready() {
        return this.frames.length >= PREBUFFER_FRAMES || (this.sourceEnded && this.frames.length > 0);
    }
    read() {
        const frame = this.frames.shift();
        if (this.frames.length <= RESUME_BUFFERED_FRAMES && this.stream.isPaused())
            this.stream.resume();
        if (!frame)
            return undefined;
        this.playbackDuration += FRAME_MS;
        const gain = this.volume?.volume ?? 1;
        if (gain !== 1) {
            for (let i = 0; i < frame.length; i++)
                frame[i] = Math.max(-32768, Math.min(32767, Math.round(frame[i] * gain)));
        }
        return frame;
    }
    destroy() {
        this.stream.destroy();
    }
}
function ffmpegPath() {
    return process.env.FFMPEG_PATH ?? 'ffmpeg';
}
function transcode(input, downmix) {
    const ffmpeg = spawn(ffmpegPath(), [
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        typeof input === 'string' ? input : 'pipe:0',
        '-map',
        '0:a:0',
        '-vn',
        '-sn',
        '-dn',
        '-af',
        'aresample=16000:resampler=swr:filter_size=96:phase_shift=10:cutoff=0.97',
        '-f',
        's16le',
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        '2',
        'pipe:1'
    ], { stdio: ['pipe', 'pipe', 'inherit'] });
    const output = new StereoDownmix(downmix);
    ffmpeg.stdout.pipe(output);
    ffmpeg.once('close', (code, signal) => {
        if (code !== 0)
            output.destroy(new Error(`FFmpeg exited with ${code ?? signal}`));
    });
    ffmpeg.once('error', error => output.destroy(error));
    ffmpeg.stdin.on('error', () => { });
    if (typeof input !== 'string') {
        input.on('error', error => output.destroy(error));
        input.pipe(ffmpeg.stdin);
    }
    else {
        ffmpeg.stdin.end();
    }
    output.once('close', () => {
        ffmpeg.stdout.unpipe(output);
        if (typeof input !== 'string') {
            input.unpipe(ffmpeg.stdin);
            input.destroy();
        }
        if (ffmpeg.exitCode === null)
            ffmpeg.kill('SIGKILL');
    });
    return output;
}
export function createAudioResource(input, options = {}) {
    const type = options.inputType ?? StreamType.Arbitrary;
    let stream;
    if (type === StreamType.Raw) {
        stream = typeof input === 'string' ? createReadStream(input) : input;
    }
    else {
        stream = transcode(input, options.downmix ?? 'phase-aware');
    }
    return new AudioResource(stream, { inlineVolume: options.inlineVolume, metadata: options.metadata });
}
