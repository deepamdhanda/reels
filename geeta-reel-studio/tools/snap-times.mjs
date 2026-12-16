// Usage: node tools/snap-times.mjs <reel-id>
// Moves each sentence's first word to where the speech really restarts after a pause, measured from vo.wav.
// Whisper often misplaces these, mostly around Sanskrit. A re-sync overwrites the result, so run this after it.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
if (!id) { console.error("Usage: node tools/snap-times.mjs <reel-id>"); process.exit(1); }
const dir = path.join(root, "public/reels", id);
const file = path.join(dir, "captions.words.json");
const words = JSON.parse(fs.readFileSync(file, "utf8"));
const log = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path.join(dir, "vo.wav"), "-af", "silencedetect=noise=-28dB:d=0.08", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const restarts = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));

const WINDOW = 1.2;
const moved = [];
for (let i = 1; i < words.length; i++) {
  if (!/[.!?:।॥]$/.test(words[i - 1].word)) continue;
  const near = restarts.filter((r) => Math.abs(r - words[i].start) <= WINDOW).sort((a, b) => Math.abs(a - words[i].start) - Math.abs(b - words[i].start))[0];
  if (near === undefined || Math.abs(near - words[i].start) < 0.05) continue;
  moved.push(`${i} ${words[i].word} ${words[i].start} -> ${near.toFixed(2)}`);
  words[i].start = Math.round(near * 100) / 100;
  words[i].end = Math.max(words[i].end, words[i].start + 0.15);
}
for (let i = 1; i < words.length; i++) {
  if (words[i].start <= words[i - 1].start) words[i].start = Math.round((words[i - 1].start + 0.05) * 100) / 100;
  words[i].end = Math.max(words[i].end, words[i].start + 0.05);
  if (words[i - 1].end > words[i].start) words[i - 1].end = words[i].start;
}
fs.writeFileSync(file, JSON.stringify(words, null, 2));
console.log(`${id}: ${moved.length} sentence starts moved`);
for (const line of moved) console.log(`  ${line}`);
