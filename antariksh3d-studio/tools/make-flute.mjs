// Makes public/audio/flute.wav: an ORIGINAL, seamlessly looping bansuri-style melody, synthesised
// here with no samples, so there is no third-party recording to license. The notes follow Raag
// Bhupali (Sa Re Ga Pa Dha), a traditional scale. Usage: npm run flute
// To use a real flute instead, replace the file with a recording you have the rights to.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const sr = 44100;
const beat = 0.92; // seconds per beat, slow and calm
const tonic = 293.66; // Sa = D4, a common bansuri pitch
const SEMI = { S: 0, R: 2, G: 4, P: 7, D: 9, "S'": 12, "R'": 14, "G'": 16, ".D": -3, ".P": -5 };

// [note, beats]. "-" is a breath. Meend (glide) comes from gliding into each new note.
const melody = [
  ["S", 3], ["R", 1], ["G", 3], ["-", 1],
  ["P", 2], ["G", 1], ["R", 1], ["G", 2], ["S", 2], ["-", 1],
  [".D", 2], ["S", 2], ["R", 1], ["G", 1], ["P", 3], ["-", 1],
  ["D", 2], ["S'", 3], ["D", 1], ["P", 2], ["G", 2], ["-", 1],
  ["P", 1], ["D", 1], ["S'", 2], ["R'", 1], ["S'", 1], ["D", 2], ["P", 3], ["-", 1],
  ["G", 2], ["R", 1], ["S", 1], [".D", 2], ["S", 5], ["-", 2],
];

const beats = melody.reduce((n, [, b]) => n + b, 0);
const total = Math.round(beats * beat * sr);
const dry = new Float64Array(total);

// Repeatable noise, so running this twice makes the same file.
let seed = 22222;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };

let cursor = 0;
let prevHz = tonic;
let phase = 0;
for (const [note, b] of melody) {
  const len = Math.round(b * beat * sr);
  if (note === "-") { cursor += len; continue; }
  const hz = tonic * 2 ** (SEMI[note] / 12);
  const glide = Math.min(0.16 * sr, len * 0.25);
  const body = len - Math.round(0.05 * sr); // tiny gap so notes breathe
  let low = 0;
  for (let i = 0; i < body && cursor + i < total; i++) {
    const t = i / sr;
    const u = i / body;
    const g = Math.min(1, i / glide);
    const eased = g * g * (3 - 2 * g);
    const base = prevHz + (hz - prevHz) * eased;
    // Vibrato grows only on held notes, as a player would do it.
    const vibAmount = 0.006 * Math.min(1, Math.max(0, (t - 0.45) / 0.7));
    const f = base * (1 + vibAmount * Math.sin(2 * Math.PI * 5.1 * t));
    phase += (2 * Math.PI * f) / sr;
    const env = Math.min(1, t / 0.09) * Math.min(1, (1 - u) / 0.14) * (0.82 + 0.18 * Math.sin(Math.PI * u));
    const tone = Math.sin(phase) + 0.2 * Math.sin(2 * phase + 0.4) + 0.07 * Math.sin(3 * phase + 1.1) + 0.015 * Math.sin(4 * phase);
    // Breath: soft filtered noise, a little stronger at the start of each note.
    low += 0.09 * (rand() - low);
    const breath = low * (1.5 + 2.5 * Math.exp(-t / 0.12));
    dry[cursor + i] += env * (tone * 0.62 + breath * 0.5);
  }
  prevHz = hz;
  cursor += len;
}

// Reverb: feedback delays that wrap around, so the tail runs into the start and the loop has no click.
const wet = new Float64Array(total);
for (const [ms, fb] of [[97, 0.72], [131, 0.7], [173, 0.66], [229, 0.62]]) {
  const d = Math.round((ms / 1000) * sr);
  const line = new Float64Array(total);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < total; i++) line[i] = dry[i] * (pass === 0 ? 1 : 0) + line[i] * (pass === 0 ? 0 : 1) + fb * line[(i - d + total) % total];
  }
  for (let i = 0; i < total; i++) wet[i] += line[i] * 0.2;
}

const mix = new Float64Array(total);
let peak = 0;
for (let i = 0; i < total; i++) { mix[i] = dry[i] * 0.72 + wet[i]; peak = Math.max(peak, Math.abs(mix[i])); }
const gain = 0.7 / peak;

const pcm = Buffer.alloc(44 + total * 2);
pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + total * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 2, 28);
pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(total * 2, 40);
for (let i = 0; i < total; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mix[i] * gain * 32767))), 44 + i * 2);

const dir = path.join(root, "public/audio");
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, "flute.wav");
fs.writeFileSync(out, pcm);
const p = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" });
console.log(`Wrote ${out} (${parseFloat(p.stdout).toFixed(1)} s loop)`);
