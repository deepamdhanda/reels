// Usage: node tools/fetch-fonts.mjs
// Downloads the Google fonts the reels use (the same files @remotion/google-fonts loads) into public/fonts/,
// with public/fonts/manifest.json. src/fonts.ts then loads them from this folder, so renders and checks
// do not depend on a fast connection to fonts.gstatic.com. Re-run only to refresh the files.
// Fonts are under the SIL Open Font License (Mukta, Hind, Noto Serif Devanagari), which allows bundling.
import fs from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const FAMILIES = [
  { family: "Mukta", query: "Mukta:wght@500;700;800" },
  { family: "Hind", query: "Hind:wght@500;700" },
  { family: "Noto Serif Devanagari", query: "Noto+Serif+Devanagari:wght@500;700" },
];
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const dir = path.join(root, "public/fonts");
fs.mkdirSync(dir, { recursive: true });

const manifest = [];
for (const { family, query } of FAMILIES) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=block`, { headers: { "user-agent": UA } })).text();
  // Each block: /* subset */ @font-face { font-family; font-style; font-weight; src: url(...); unicode-range: ...; }
  for (const m of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g)) {
    const [, subset, body] = m;
    const weight = body.match(/font-weight:\s*(\d+)/)[1];
    const url = body.match(/url\((https:[^)]+)\)/)[1];
    const unicodeRange = body.match(/unicode-range:\s*([^;]+);/)?.[1].trim();
    const file = `${family.replace(/\s+/g, "")}-${weight}-${subset}.woff2`;
    manifest.push({ family, weight, subset, file, unicodeRange, url });
  }
}
console.log(`Downloading ${manifest.length} files...`);
await Promise.all(manifest.map(async (f) => {
  const r = await fetch(f.url, { signal: AbortSignal.timeout(180000) });
  if (!r.ok) throw new Error(`${f.url}: HTTP ${r.status}`);
  fs.writeFileSync(path.join(dir, f.file), Buffer.from(await r.arrayBuffer()));
}));
fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest.map(({ url, ...rest }) => rest), null, 2) + "\n");
console.log(`Wrote ${manifest.length} fonts and public/fonts/manifest.json`);
