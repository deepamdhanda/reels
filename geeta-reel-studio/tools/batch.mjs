// Usage: npm run batch -- <id> <id> ... [--audio] [--check] [--render]
// One command for the repeatable steps. With no step flag it runs them all, in this order for each reel:
//   --audio   voice (ElevenLabs, skipped when vo.wav exists), caption sync, sentence-start timing fix
//   --check   self-check before a render
//   --render  render, then the full self-check with the frozen-picture test
// It never approves, queues or posts anything.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const ids = args.filter((a) => !a.startsWith("--"));
const picked = ["audio", "check", "render"].filter((s) => args.includes(`--${s}`));
const steps = picked.length ? picked : ["audio", "check", "render"];
if (!ids.length) { console.error("Usage: npm run batch -- <id> <id> ... [--audio] [--check] [--render]"); process.exit(1); }

const hfCache = process.env.HF_HOME ?? path.resolve(root, "../reel-studio-kit/tools/.venv/hf-cache");
const env = { ...process.env, HF_HOME: hfCache, HF_HUB_OFFLINE: process.env.HF_HUB_OFFLINE ?? "1" };
const run = (cmd, list) => spawnSync(cmd, list, { cwd: root, env, stdio: "inherit" }).status === 0;

const started = Date.now();
const failed = [];
ids.forEach((id, n) => {
  const done = Date.now() - started;
  const left = n ? Math.ceil((done / n) * (ids.length - n) / 60000) : null;
  console.log(`\n===== Reel ${n + 1} of ${ids.length}: ${id}${left === null ? "" : `. About ${left} min left`} =====`);
  const ok = steps.every((step) => {
    if (step === "audio") {
      const hasVoice = fs.existsSync(path.join(root, "public/reels", id, "vo.wav"));
      return (hasVoice || run("npm", ["run", "--silent", "voice", "--", id, "--provider", "elevenlabs"]))
        && run("npm", ["run", "--silent", "sync", "--", id, "--lang", "hi"])
        && run("node", ["tools/snap-times.mjs", id]);
    }
    if (step === "check") return run("npm", ["run", "--silent", "check", "--", id, "--mp4", "/nonexistent"]);
    return run("npm", ["run", "--silent", "render", "--", id]) && run("npm", ["run", "--silent", "check", "--", id]);
  });
  if (!ok) failed.push(id);
});
console.log(failed.length ? `\nBATCH_FAILED: ${failed.join(", ")}` : "\nBATCH_FINISHED");
process.exit(failed.length ? 1 : 0);
