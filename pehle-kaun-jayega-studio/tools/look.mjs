// Quick look at a reel: small stills on one sheet, much faster than a render.
// Usage: node tools/look.mjs <id> [--n 24] [--from 0] [--to 999] [--scale 0.3] [--out file.jpg]   (from/to in seconds)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { root } from "./env.mjs";
import { browserFlag, glFlag } from "./browser.mjs";
const a = process.argv.slice(2), id = a[0], opt = (n, d) => { const i = a.indexOf(`--${n}`); return i >= 0 ? a[i + 1] : d; };
const n = +opt("n", 24), scale = +opt("scale", 0.3), out = path.resolve(opt("out", path.join(root, "out", `${id}.look.jpg`)));
const browserExecutable = browserFlag() || undefined, gl = glFlag(id);
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl } });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const inputProps = {}, composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
const fps = composition.fps, A = Math.round(+opt("from", 0) * fps), B = Math.min(composition.durationInFrames - 1, Math.round(+opt("to", 999) * fps));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "look-")), t0 = Date.now(), times = [];
for (let i = 0; i < n; i++) { const frame = Math.round(A + ((B - A) * i) / Math.max(1, n - 1)); times.push((frame / fps).toFixed(1)); await renderStill({ composition, serveUrl, frame, inputProps, puppeteerInstance: browser, scale, chromiumOptions: { gl }, output: path.join(dir, `${String(i).padStart(3, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 88, onBrowserLog: (l) => { if (l.type === "error") console.log("PAGE", l.text.slice(0, 300)); } }); }
await browser.close({ silent: true });
const cols = Math.min(8, n);
spawnSync("ffmpeg", ["-y", "-v", "error", "-framerate", "1", "-i", path.join(dir, "%03d.jpg"), "-vf", `tile=${cols}x${Math.ceil(n / cols)}:padding=4`, "-frames:v", "1", out]);
fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
console.log(`${out}  ${composition.durationInFrames / fps}s  ${((Date.now() - t0) / n).toFixed(0)} ms/frame  times ${times.join(" ")}`);
