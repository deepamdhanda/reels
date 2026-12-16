// Makes public/audio/music-playful.wav and public/audio/music-adventure.wav: ORIGINAL background loops
// for kids' stories, synthesised here with no samples, so there is nothing to license.
//   playful   : bouncy marimba tune, pizzicato bass, shaker and soft kick (C major, 108 bpm)
//   adventure : plucked minor ostinato, low pad, toms and a horn-like line (A minor, 96 bpm)
// Both loop seamlessly. Usage: npm run music
import fs from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const sr = 44100;
const TAU = Math.PI * 2;
let seed = 7;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const track = (bpm, bars) => {
  const beat = 60 / bpm;
  const total = Math.round(bars * 4 * beat * sr);
  const buf = new Float64Array(total);
  // Adds a note at a time (in beats), wrapping round so the loop has no seam.
  const add = (atBeat, seconds, fn, gain = 1) => {
    const start = Math.round(atBeat * beat * sr);
    const n = Math.round(seconds * sr);
    for (let i = 0; i < n; i++) buf[(start + i) % total] += fn(i / sr, i / n) * gain;
  };
  return { beat, total, buf, add };
};

// Instruments
const marimba = (f) => (t) => (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 3.99 * t) * Math.exp(-t / 0.05)) * Math.exp(-t / 0.28);
const pluck = (f) => (t) => { let s = 0; for (let k = 1; k <= 6; k++) s += Math.sin(TAU * f * k * t) * Math.exp(-t * (6 + k * 5)) / k; return s; };
const bass = (f) => (t) => (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2 * t)) * Math.exp(-t / 0.22) * Math.min(1, t / 0.004);
const kick = () => { let ph = 0; return (t) => { ph += (TAU * (50 + 110 * Math.exp(-t / 0.03))) / sr; return Math.sin(ph) * Math.exp(-t / 0.16); }; };
const shaker = () => (t) => noise() * Math.exp(-t / 0.025) * (1 - Math.exp(-t / 0.002));
const tom = (f) => { let ph = 0; return (t) => { ph += (TAU * f * (1 + 0.5 * Math.exp(-t / 0.04))) / sr; return Math.sin(ph) * Math.exp(-t / 0.25); }; };
const pad = (fs_) => (t, u) => fs_.reduce((s, f) => s + Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 1.005 * t) + 0.25 * Math.sin(TAU * f * 2 * t), 0) / fs_.length * Math.min(1, t / 0.4, (1 - u) / 0.15);
const horn = (f) => (t, u) => { let s = 0; for (let k = 1; k <= 5; k++) s += Math.sin(TAU * f * k * t * (1 + 0.003 * Math.sin(TAU * 5 * t))) / (k * k); return s * Math.min(1, t / 0.08) * Math.min(1, (1 - u) / 0.2); };

const write = (name, { buf, total }) => {
  // Light reverb that wraps round (the tail runs into the start, so the loop stays seamless).
  const wet = new Float64Array(total);
  for (const [ms, fb] of [[89, 0.5], [127, 0.45], [163, 0.4]]) {
    const d = Math.round((ms / 1000) * sr);
    const line = new Float64Array(total);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < total; i++) line[i] = (pass ? line[i] : buf[i]) + fb * line[(i - d + total) % total];
    for (let i = 0; i < total; i++) wet[i] += line[i] * 0.12;
  }
  let peak = 0;
  const out = new Float64Array(total);
  for (let i = 0; i < total; i++) { out[i] = buf[i] * 0.8 + wet[i]; peak = Math.max(peak, Math.abs(out[i])); }
  const pcm = Buffer.alloc(44 + total * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + total * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 2, 28);
  pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i++) pcm.writeInt16LE(Math.round((out[i] / peak) * 0.7 * 32767), 44 + i * 2);
  const dir = path.join(root, "public/audio");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `music-${name}.wav`), pcm);
  console.log(`music-${name}.wav ${(total / sr).toFixed(1)} s loop`);
};

// ---------- playful: C major, 108 bpm, 8 bars ----------
{
  const T = track(108, 8);
  const chords = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55], [57, 60, 64], [53, 57, 60], [55, 59, 62], [48, 52, 55]];
  // [beat in bar, midi, beats]
  const tune = [
    [[0, 72, 0.5], [0.5, 74, 0.5], [1, 76, 1], [2, 79, 0.5], [2.5, 76, 0.5], [3, 74, 1]],
    [[0, 77, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 72, 1.5]],
    [[0, 74, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 81, 0.5], [2.5, 79, 0.5], [3, 76, 1]],
    [[0, 74, 1], [1, 72, 0.5], [1.5, 74, 0.5], [2, 76, 2]],
    [[0, 76, 0.5], [0.5, 79, 0.5], [1, 81, 1], [2, 84, 0.5], [2.5, 81, 0.5], [3, 79, 1]],
    [[0, 77, 0.5], [0.5, 76, 0.5], [1, 74, 1], [2, 72, 1], [3, 74, 1]],
    [[0, 76, 0.5], [0.5, 74, 0.5], [1, 72, 0.5], [1.5, 74, 0.5], [2, 79, 2]],
    [[0, 76, 1], [1, 74, 1], [2, 72, 2]],
  ];
  for (let bar = 0; bar < 8; bar++) {
    const b0 = bar * 4;
    for (const [at, m] of tune[bar]) T.add(b0 + at, 0.9, marimba(hz(m)), 0.32);
    const root = chords[bar][0] - 12;
    for (const [at, m] of [[0, root], [1.5, root + 7], [2, root], [3, root + 7]]) T.add(b0 + at, 0.4, bass(hz(m)), 0.5);
    for (const at of [1, 3]) for (const m of chords[bar]) T.add(b0 + at, 0.35, pluck(hz(m + 12)), 0.08);
    for (const at of [0, 2]) T.add(b0 + at, 0.4, kick(), 0.45);
    for (let e = 0; e < 8; e++) T.add(b0 + e / 2, 0.08, shaker(), e % 2 ? 0.05 : 0.09);
  }
  write("playful", T);
}

// ---------- adventure: A minor, 96 bpm, 8 bars ----------
{
  const T = track(96, 8);
  const chords = [[45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48], [43, 47, 50], [44, 47, 52]];
  for (let bar = 0; bar < 8; bar++) {
    const b0 = bar * 4;
    const [r, third, fifth] = chords[bar];
    const ost = [r + 24, fifth + 12, third + 24, fifth + 12];
    for (let e = 0; e < 8; e++) T.add(b0 + e / 2, 0.5, pluck(hz(ost[e % 4])), e % 4 === 0 ? 0.2 : 0.13);
    T.add(b0, 4 * (60 / 96), pad(chords[bar].map((m) => hz(m))), 0.12);
    T.add(b0, 0.8, bass(hz(r - 12)), 0.45);
    T.add(b0 + 2.5, 0.5, bass(hz(r - 12)), 0.3);
    for (const [at, f, g] of [[0, 70, 0.5], [1.5, 95, 0.3], [2, 70, 0.45], [3, 110, 0.25], [3.5, 95, 0.3]]) T.add(b0 + at, 0.4, tom(f), g);
    for (let e = 0; e < 8; e++) T.add(b0 + e / 2 + 0.25, 0.06, shaker(), 0.04);
  }
  // A horn line over bars 5-8
  for (const [at, m, len] of [[16, 69, 1.5], [17.5, 72, 0.5], [18, 76, 2], [20, 74, 1.5], [21.5, 72, 0.5], [22, 71, 2], [24, 69, 1], [25, 72, 1], [26, 76, 1], [27, 79, 1], [28, 76, 3]]) T.add(at, len * (60 / 96), horn(hz(m)), 0.16);
  write("adventure", T);
}
