// Picks one picture per scene for photo-animation reels, WITHOUT any paid image API (no Gemini).
// Usage: npm run images -- <id> [--only scene1,scene2] [--force]
//
// Toongappe decision (2026-12-02): Gemini is too costly, so this tool never calls it. Instead it reuses the
// illustrated pictures already made for earlier episodes (public/reels/*/img/*.png), which share the same
// characters and look. For each scene in projects/<id>/scenes.json:
//   - if the scene has "reuse": "<reel-id>/<scene-name>", that picture is used;
//   - otherwise the best match is chosen from the library by cast (characters) and the words of "image",
//     never using the same picture twice in one reel. The choice is written back into scenes.json as "reuse"
//     so it is visible and can be changed by hand.
// Pictures land in public/reels/<id>/img/<scene>.png. Existing real pictures are kept (use --force or --only
// to re-pick). Tiny flat placeholder files (< 100 KB) are always replaced.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--") && !(args[args.indexOf(a) - 1] === "--only"));
if (!id) { console.error("Usage: npm run images -- <id> [--only a,b] [--force]"); process.exit(1); }
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const force = args.includes("--force");

const MIN_REAL = 100 * 1024; // smaller files are flat placeholders, not real pictures
const specFile = path.join(root, "projects", id, "scenes.json");
const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
const outDir = path.join(root, "public/reels", id, "img");
fs.mkdirSync(outDir, { recursive: true });

const STOP = new Set("a an the and or of to in on at by for with from into its his her their is are was be as that this while who which he she it they them very little big small one two kid friendly kid-friendly scary looks look like exciting mysterious".split(" "));
const words = (t = "") => new Set(t.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
const isReal = (f) => fs.existsSync(f) && fs.statSync(f).size >= MIN_REAL;

// Library: every real picture from other reels, with the description it was drawn from.
const library = [];
const seen = new Set();
const reelsDir = path.join(root, "public/reels");
// Oldest reels first, so the original of a reused picture is the one kept.
const order = (r) => Number((r.match(/(\d+)$/) || [0, 0])[1]);
for (const reel of fs.readdirSync(reelsDir).sort((a, b) => order(a) - order(b))) {
  if (reel === id) continue;
  const imgDir = path.join(reelsDir, reel, "img");
  if (!fs.existsSync(imgDir)) continue;
  let scenes = [];
  try { scenes = JSON.parse(fs.readFileSync(path.join(root, "projects", reel, "scenes.json"), "utf8")).scenes; } catch { /* no spec */ }
  for (const file of fs.readdirSync(imgDir).filter((f) => f.endsWith(".png"))) {
    const full = path.join(imgDir, file);
    if (!isReal(full)) continue;
    // Skip copies (a picture reused by a later reel): keep only one entry per actual image.
    const hash = crypto.createHash("md5").update(fs.readFileSync(full)).digest("hex");
    if (seen.has(hash)) continue;
    seen.add(hash);
    const name = file.replace(/\.png$/, "");
    const s = scenes.find((x) => x.name === name) || {};
    // A picture that was itself reused carries the original description through "reuse".
    library.push({ key: `${reel}/${name}`, file: full, cast: new Set(s.cast || []), words: words(`${s.image || ""} ${s.title || ""} ${name}`) });
  }
}
if (!library.length) { console.error("No pictures in the library (public/reels/*/img)."); process.exit(1); }

const score = (s, pic) => {
  const want = words(`${s.image || ""} ${s.title || ""}`);
  let n = 0;
  for (const w of want) if (pic.words.has(w)) n++;
  let c = 0;
  for (const k of s.cast || []) if (pic.cast.has(k)) c++;
  const extra = [...pic.cast].filter((k) => !(s.cast || []).includes(k)).length;
  return c * 4 - extra * 1.5 + n;
};

const used = new Set(spec.scenes.map((s) => s.reuse).filter(Boolean));
let made = 0, skipped = 0;
for (const s of spec.scenes) {
  if (only && !only.includes(s.name)) continue;
  const file = path.join(outDir, `${s.name}.png`);
  if (isReal(file) && !force && !only) { skipped++; continue; }
  let pic = s.reuse && library.find((p) => p.key === s.reuse);
  if (s.reuse && !pic) console.warn(`  ${s.name}: "${s.reuse}" not found, picking another`);
  if (!pic) {
    // Question pictures ("options", "kal-sawaal") have that day's answer choices painted in bubbles: never auto-pick them.
    const auto = library.filter((p) => !used.has(p.key) && !/\/(options|kal-sawaal|question|kaid)$/.test(p.key));
    pic = auto.sort((a, b) => score(s, b) - score(s, a))[0] || library[0];
    s.reuse = pic.key;
  }
  used.add(pic.key);
  fs.copyFileSync(pic.file, file);
  made++;
  console.log(`  ${s.name} <- ${pic.key}`);
}
fs.writeFileSync(specFile, JSON.stringify(spec, null, 2) + "\n");
console.log(`Pictures: ${made} picked from earlier episodes (no Gemini), ${skipped} already there. ${outDir}`);
