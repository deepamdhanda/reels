// Makes public/audio/sfx/*.wav: ORIGINAL sound effects synthesised here, with no samples to license.
// Kid-story set: impacts and whooshes plus roar, trumpet (elephant), pop, boing, sparkle, footsteps, giggle-ding.
// Usage: npm run sfx
import fs from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const sr = 44100;
let seed = 108;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const TAU = Math.PI * 2;

const render = (seconds, fn) => {
  const n = Math.round(seconds * sr);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / sr, i / n);
  return out;
};

const lowpass = (input, amount) => {
  const out = new Float64Array(input.length);
  let y = 0;
  for (let i = 0; i < input.length; i++) { y += amount * (input[i] - y); out[i] = y; }
  return out;
};

const mix = (...tracks) => {
  const n = Math.max(...tracks.map((t) => t.length));
  const out = new Float64Array(n);
  for (const t of tracks) for (let i = 0; i < t.length; i++) out[i] += t[i];
  return out;
};

const delayed = (track, seconds, gain = 1) => {
  const d = Math.round(seconds * sr);
  const out = new Float64Array(track.length + d);
  for (let i = 0; i < track.length; i++) out[i + d] = track[i] * gain;
  return out;
};

// Deep drum body: pitch falls fast, like a big drum struck hard.
const drum = (seconds, startHz, endHz, drop, decay, gain = 1) => {
  let phase = 0;
  return render(seconds, (t) => {
    phase += (TAU * (endHz + (startHz - endHz) * Math.exp(-t / drop))) / sr;
    return Math.sin(phase) * Math.exp(-t / decay) * gain;
  });
};
const crack = (seconds, decay, amount, gain) => lowpass(render(seconds, (t) => noise() * Math.exp(-t / decay)), amount).map((x) => x * gain);

const dholHit = () => mix(drum(0.5, 170, 78, 0.03, 0.13), crack(0.1, 0.012, 0.5, 0.5));

const SOUNDS = {
  // Cinematic impact: sub drop, a body and a burst of air.
  boom: () => mix(drum(2.2, 130, 38, 0.09, 0.55), drum(0.5, 240, 90, 0.02, 0.09, 0.55), crack(0.7, 0.09, 0.22, 0.45)),
  // Metal on metal: inharmonic partials with a sharp attack.
  clang: () => mix(
    render(1.5, (t) => [1420, 2130, 3370, 4610, 6150].reduce((s, f, k) => s + Math.sin(TAU * f * t) * Math.exp(-t / (0.32 - k * 0.05)) * (0.3 - k * 0.04), 0)),
    crack(0.08, 0.008, 0.9, 0.7),
    drum(0.5, 200, 90, 0.02, 0.12, 0.5),
  ),
  // Two quick drum strokes.
  dhol: () => mix(dholHit(), delayed(dholHit(), 0.16, 0.75)),
  // Air rushing past: filtered noise that opens and closes.
  whoosh: () => {
    let y = 0;
    return render(0.6, (t, u) => {
      const open = Math.sin(Math.PI * u) ** 2;
      y += (0.02 + 0.3 * open) * (noise() - y);
      return y * open * 1.5;
    });
  },
  // Rising tension that leads into a hit.
  riser: () => {
    let y = 0;
    let phase = 0;
    return render(2.2, (t, u) => {
      y += (0.02 + 0.4 * u * u) * (noise() - y);
      phase += (TAU * (70 + 520 * u * u)) / sr;
      return (y * 0.75 + Math.sin(phase) * 0.35) * u * u * Math.min(1, (1 - u) / 0.03);
    });
  },
  // Conch-like horn: slow rise in pitch and breath, synthesised and not a recording.
  shankh: () => {
    let phase = 0;
    let y = 0;
    return render(2.8, (t, u) => {
      const hz = 240 * (1 - 0.1 * Math.exp(-t / 0.2)) * (1 + 0.004 * Math.sin(TAU * 4.5 * t));
      phase += (TAU * hz) / sr;
      y += 0.25 * (noise() - y);
      const env = Math.min(1, t / 0.28) * Math.min(1, (1 - u) / 0.28);
      const tone = Math.sin(phase) + 0.55 * Math.sin(2 * phase) + 0.38 * Math.sin(3 * phase) + 0.2 * Math.sin(4 * phase) + 0.09 * Math.sin(5 * phase);
      return env * (tone * 0.42 + y * 0.12);
    });
  },
  // Animal roar: low growl with a rough throat and a rising-falling pitch (synthesised, not a recording).
  roar: () => {
    let phase = 0, y = 0;
    return render(1.6, (t, u) => {
      const hz = 95 + 70 * Math.sin(Math.PI * Math.min(1, u * 1.3));
      phase += (TAU * hz) / sr;
      y += 0.35 * (noise() - y);
      const env = Math.min(1, t / 0.12) * (1 - u) ** 1.4;
      const tone = Math.sign(Math.sin(phase)) * 0.5 + Math.sin(2 * phase) * 0.4 + Math.sin(3.01 * phase) * 0.25;
      return env * (tone * (0.55 + 0.45 * Math.abs(y)) + y * 0.5);
    });
  },
  // Elephant trumpet: bright brassy tone that bends up, with breath.
  trumpet: () => {
    let phase = 0, y = 0;
    return render(1.4, (t, u) => {
      const hz = 420 + 380 * Math.min(1, t / 0.25) - 120 * u + 18 * Math.sin(TAU * 7 * t);
      phase += (TAU * hz) / sr;
      y += 0.5 * (noise() - y);
      const env = Math.min(1, t / 0.05) * (1 - u) ** 0.8;
      let tone = 0;
      for (let k = 1; k <= 7; k++) tone += Math.sin(k * phase) / k;
      return env * (tone * 0.55 + y * 0.18);
    });
  },
  // Bubble pop for things appearing.
  pop: () => {
    let phase = 0;
    return render(0.16, (t) => { phase += (TAU * (520 + 900 * Math.exp(-t / 0.03))) / sr; return Math.sin(phase) * Math.exp(-t / 0.035); });
  },
  // Cartoon boing: a spring wobbling down.
  boing: () => {
    let phase = 0;
    return render(0.7, (t, u) => { phase += (TAU * (180 + 120 * Math.sin(TAU * 9 * t) * (1 - u))) / sr; return Math.sin(phase) * (1 - u) ** 1.5; });
  },
  // Magic sparkle: quick rising bell notes.
  sparkle: () => mix(...[1568, 1976, 2349, 3136, 3951].map((f, k) => delayed(render(0.5, (t) => (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2.01 * t)) * Math.exp(-t / 0.16) * 0.5), k * 0.055))),
  // Heavy footsteps, three thuds.
  steps: () => mix(drum(0.4, 90, 45, 0.03, 0.12), delayed(drum(0.4, 90, 45, 0.03, 0.12, 0.9), 0.42), delayed(drum(0.4, 90, 45, 0.03, 0.12, 0.85), 0.84)),
  // Happy two-note ding for a twist or a reveal.
  ding: () => mix(render(0.9, (t) => Math.sin(TAU * 1046.5 * t) * Math.exp(-t / 0.3) * 0.6), delayed(render(1.0, (t) => Math.sin(TAU * 1568 * t) * Math.exp(-t / 0.35) * 0.6), 0.14)),
  // Small tick for counters.
  tick: () => render(0.06, (t) => Math.sin(TAU * 2200 * t) * Math.exp(-t / 0.008)),
};

const dir = path.join(root, "public/audio/sfx");
fs.mkdirSync(dir, { recursive: true });
for (const [name, make] of Object.entries(SOUNDS)) {
  const x = make();
  const peak = x.reduce((p, v) => Math.max(p, Math.abs(v)), 0) || 1;
  const pcm = Buffer.alloc(44 + x.length * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + x.length * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 2, 28);
  pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) pcm.writeInt16LE(Math.round((x[i] / peak) * 0.89 * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(dir, `${name}.wav`), pcm);
  console.log(`${name}.wav ${(x.length / sr).toFixed(2)} s`);
}
