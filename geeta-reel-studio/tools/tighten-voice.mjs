// Usage: node tools/tighten-voice.mjs <from-id> <to-id> [--tempo 1.15] [--drop 0.35]
// Makes a faster copy of a reel's voice with the SAME words, so no new voice is generated.
// Hinglish: silences trimmed and tempo raised, pitch kept. Sanskrit: original speed, never trimmed.
// A short silence goes in before the shloka. Word times are remapped and written with the new vo.wav.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [from, to] = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : fallback;
};
if (!from || !to) { console.error("Usage: node tools/tighten-voice.mjs <from-id> <to-id> [--tempo 1.15] [--drop 0.35]"); process.exit(1); }
const TEMPO = opt("tempo", 1.15);
const DROP = opt("drop", 0.35);
const KEEP_GAP = opt("gap", 0.05); // silence left on each side of a trimmed gap

const srcDir = path.join(root, "public/reels", from);
const dstDir = path.join(root, "public/reels", to);
const wav = path.join(srcDir, "vo.wav");
const words = JSON.parse(fs.readFileSync(path.join(srcDir, "captions.words.json"), "utf8"));

const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate:format=duration", "-of", "json", wav], { encoding: "utf8" });
const info = JSON.parse(probe.stdout);
const total = Number(info.format.duration);
const rate = Number(info.streams[0].sample_rate);

const silent = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", wav, "-af", "silencedetect=noise=-35dB:d=0.14", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const starts = [...silent.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const ends = [...silent.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));

const isSanskrit = (w) => /[ऀ-ॿ]/.test(w.word);
const first = words.findIndex(isSanskrit);
const last = words.findLastIndex(isSanskrit);
// no Sanskrit (quiz reels): trim the whole voice
const sanskritStart = first < 0 ? total : Math.max(0, words[first].start - 0.08);
const sanskritEnd = first < 0 ? total : words[last].end;

// Pieces of source audio to keep, each with its tempo.
const pieces = [];
const keep = (a, b, tempo) => { if (b - a > 0.01) pieces.push({ a, b, tempo }); };
const addTrimmed = (a, b) => {
  let cursor = a;
  starts.forEach((s, i) => {
    const e = ends[i] ?? total;
    if (e <= a || s >= b) return;
    const cutFrom = Math.max(cursor, s + KEEP_GAP);
    const cutTo = Math.min(b, e - KEEP_GAP);
    if (cutTo <= cutFrom) return;
    keep(cursor, cutFrom, TEMPO);
    cursor = cutTo;
  });
  keep(cursor, b, TEMPO);
};
addTrimmed(0, sanskritStart);
const beforeShloka = first < 0 ? -1 : pieces.length;
keep(sanskritStart, sanskritEnd, 1);
addTrimmed(sanskritEnd, total);

// Source time -> new time.
const mapTime = (x) => {
  let out = 0;
  for (let i = 0; i < pieces.length; i++) {
    if (i === beforeShloka) out += DROP;
    const p = pieces[i];
    if (x < p.a) return out;
    if (x <= p.b) return out + (x - p.a) / p.tempo;
    out += (p.b - p.a) / p.tempo;
  }
  return out;
};

const parts = [];
const labels = [];
pieces.forEach((p, i) => {
  if (i === beforeShloka) {
    parts.push(`aevalsrc=0:d=${DROP}:s=${rate}[drop]`);
    labels.push("[drop]");
  }
  const tempo = p.tempo === 1 ? "" : `,atempo=${p.tempo}`;
  parts.push(`[0:a]atrim=${p.a.toFixed(4)}:${p.b.toFixed(4)},asetpts=PTS-STARTPTS${tempo},aformat=channel_layouts=mono[p${i}]`);
  labels.push(`[p${i}]`);
});
parts.push(`${labels.join("")}concat=n=${labels.length}:v=0:a=1[out]`);

fs.mkdirSync(dstDir, { recursive: true });
const out = path.join(dstDir, "vo.wav");
const run = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-filter_complex", parts.join(";"), "-map", "[out]", "-ar", String(rate), out], { encoding: "utf8" });
if (run.status !== 0) { console.error(run.stderr); process.exit(1); }

const round = (n) => Math.round(n * 100) / 100;
const mapped = words.map((w) => ({ word: w.word, start: round(mapTime(w.start)), end: round(mapTime(w.end)) }));
fs.writeFileSync(path.join(dstDir, "captions.words.json"), JSON.stringify(mapped, null, 2));
const newTotal = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).stdout.trim();
console.log(`${from} ${total.toFixed(1)} s -> ${to} ${Number(newTotal).toFixed(1)} s, ${pieces.length} pieces, shloka at ${first < 0 ? "-" : mapped[first].start + " s"}`);
