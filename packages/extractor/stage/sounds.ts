import * as audio from "@game/client/src/audioManager.ts";
import sprite from "@game/client/sounds/sfx.json";
import spriteUrl from "@game/client/sounds/sfx.mp3?url";

const RATE = 44100;
const LOOP_SECONDS = 3;
const PEAK = 0.6;

interface Tone { freq: number; endFreq?: number; duration: number; type: OscillatorType; volume: number; delay?: number }
const { SAMPLES, SOUNDS } = audio as unknown as { SAMPLES: Record<string, [string, number]>; SOUNDS: Record<string, Tone[]> };
const slices = sprite.sounds as unknown as Record<string, [number, number][]>;
const loops = sprite.loops as unknown as Record<string, [number, number]>;

let loading: Promise<{ buffer: AudioBuffer; shift: number }> | undefined;
const loadSprite = () => (loading ??= (async () => {
    const data = await (await fetch(spriteUrl)).arrayBuffer();
    const buffer = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(data);
    const start = buffer.getChannelData(0).subarray(0, Math.floor(RATE * 0.22));
    let peak = 0;
    start.forEach((value, i) => { if (Math.abs(value) > Math.abs(start[peak])) peak = i; });
    return { buffer, shift: Math.abs(start[peak]) > 0.03 ? peak / RATE - sprite.marker : 0 };
})());

async function render(name: string): Promise<Float32Array> {
    const context = (seconds: number) => new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
    const slice = loops[name] ?? slices[SAMPLES[name]?.[0]]?.[0];
    if (slice) {
        const { buffer, shift } = await loadSprite();
        const looped = name in loops;
        const seconds = looped ? LOOP_SECONDS : slice[1];
        const ctx = context(seconds);
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        source.connect(gain).connect(ctx.destination);
        if (looped) {
            source.loop = true;
            source.loopStart = slice[0] + shift;
            source.loopEnd = source.loopStart + slice[1];
            gain.gain.setValueAtTime(0, 0);
            gain.gain.linearRampToValueAtTime(1, 0.05);
            gain.gain.setValueAtTime(1, seconds - 0.4);
            gain.gain.linearRampToValueAtTime(0, seconds);
        }
        source.start(0, Math.max(0, slice[0] + shift));
        return (await ctx.startRendering()).getChannelData(0);
    }
    const tones = SOUNDS[name];
    if (!tones) throw new Error(`The game has no sound called ${name}.`);
    const ctx = context(Math.max(...tones.map((t) => (t.delay ?? 0) + t.duration)) + 0.02);
    for (const tone of tones) {
        const start = tone.delay ?? 0;
        const end = start + tone.duration;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tone.type;
        osc.frequency.setValueAtTime(tone.freq, start);
        if (tone.endFreq) osc.frequency.exponentialRampToValueAtTime(tone.endFreq, end);
        gain.gain.setValueAtTime(tone.volume, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(end + 0.02);
    }
    return (await ctx.startRendering()).getChannelData(0);
}

export async function sound(name: string): Promise<string> {
    const samples = await render(name);
    const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
    if (peak < 0.001) throw new Error(`${name} is silent.`);
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
    const text = (at: number, value: string) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    text(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    text(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true);
    view.setUint32(28, RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    text(36, "data");
    view.setUint32(40, samples.length * 2, true);
    samples.forEach((value, i) => view.setInt16(44 + i * 2, (value / peak) * PEAK * 32767, true));
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(new Blob([view]));
    });
}
