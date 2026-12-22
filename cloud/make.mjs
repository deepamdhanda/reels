// Makes one reel for a page on GitHub Actions, in steps the dashboard can follow:
//   node cloud/make.mjs write  <folder>   Claude writes the script, voice, captions and scenes (no render)
//   node cloud/make.mjs render <folder>   pictures (if any) -> render -> the studio's full self-check
//   node cloud/make.mjs queue  <folder>   checks the video against Instagram's rules, stores it, adds it to the queue
//   node cloud/make.mjs record <folder> <success|failure|cancelled> [stage]
// The reel id passes between steps in $RUNNER_TEMP/reel-id.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { addRun, addToQueue, captionOf, loadMake, queueOf, saveMake, studioDir, titleOf, writeStudioEnv } from "./lib.mjs";

const [cmd, folder, ...rest] = process.argv.slice(2);
const dir = studioDir(folder);
const tmp = process.env.RUNNER_TEMP || "/tmp";
const idFile = path.join(tmp, "reel-id");
const stageFile = path.join(tmp, "stage");
const setStage = (s) => fs.writeFileSync(stageFile, s);
// Claude's usage for this run (tokens, time, plan limit status), saved with the run for the Limits screen.
const claudeFile = path.join(tmp, "claude-usage.json");
const claudeInfo = {};

const TOOLS = ["Read", "Write", "Edit", "MultiEdit", "Glob", "Grep", "WebSearch", "WebFetch", "TodoWrite", "Skill",
  "Bash(npm run:*)", "Bash(npm install:*)", "Bash(node:*)", "Bash(npx remotion:*)", "Bash(ffmpeg:*)", "Bash(ffprobe:*)",
  "Bash(ls:*)", "Bash(mkdir:*)", "Bash(cp:*)", "Bash(mv:*)", "Bash(cat:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(wc:*)", "Bash(python3:*)", "Bash(sleep:*)"];

// Pages with this skill make their scenes in 3D.
const STYLE = fs.existsSync(path.join(dir, ".claude/skills/world3d-reels/SKILL.md"))
  ? "- Make this reel's scenes in the 3D style: load and follow the world3d-reels skill (it overrides the other skills' scene and caption-sync steps). Look at the look.mjs sheet with Read, at least two rounds, before you finish. Use the flat style only if 3D cannot be made to work.\n" : "";

const RULES = `${STYLE}- Follow CLAUDE.md, BRIEF.md/STRATEGY.md and this folder's skills for how a reel is researched, written, voiced, synced, rendered and checked. Read the "Analytics review" section of STRATEGY.md first if there is one.
- The script approval gate is approved in advance for this run only: write the script, check it against the skill's rules yourself, then go straight on to voice, sync, scenes and the pre-render self-check (\`npm run check -- <id> --mp4 /nonexistent\`). Fix anything the check finds.
- Do NOT render. The runner renders the video and runs the full check itself after you finish.
- Use the voice set in .env (ELEVENLABS_VOICE_ID). Write the caption and hashtags in projects/<id>/post.md, under the headings \`## Caption\` and \`## Hashtags\` (the queue reads only those two).
- Do not post, approve, schedule or queue anything, and don't touch .instagram/.
- Never write any API key, token or the contents of .env into any file or output.
- Keep every change inside this folder.
- When everything up to the render is done, end with exactly one line: READY <reel-id>. If you have to stop, end with: FAILED <short reason>.`;

const prompt = () => {
  const idea = (process.env.IDEA || "").trim();
  return `Make the next reel for this folder, end to end, without asking me anything. Nobody is watching this run; it runs on a schedule in GitHub Actions.

- Pick the idea yourself: ${idea ? `use this idea: "${idea}". If it can't work, ` : ""}the best next idea from the strategy and what has already been made (don't repeat a topic that already exists in projects/).
${RULES}`;
};

const sh = (command, opts = {}) => {
  const r = spawnSync("/bin/bash", ["-c", command], { cwd: dir, stdio: "inherit", ...opts });
  if (r.status !== 0) throw new Error(`Command failed (${r.status}): ${command.split("&&")[0].trim()}`);
};

// Short, plain progress lines in the Actions log for each thing Claude does.
const describe = (c) => {
  const cmdline = String(c.input?.command || "");
  const file = String(c.input?.file_path || "");
  if (c.name === "Bash") return `$ ${cmdline.slice(0, 160)}`;
  if (["Write", "Edit", "MultiEdit"].includes(c.name)) return `${c.name} ${file.replace(dir + "/", "")}`;
  if (c.name === "WebSearch") return `Search: ${c.input?.query || ""}`;
  return null;
};

const write = async () => {
  setStage("write");
  writeStudioEnv(folder);
  const before = new Set(fs.readdirSync(path.join(dir, "projects")));
  const log = fs.createWriteStream(path.join(tmp, "claude.jsonl"));
  const proc = spawn("claude", ["-p", prompt(), "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits", "--allowedTools", ...TOOLS],
    { cwd: dir, stdio: ["ignore", "pipe", "inherit"], env: process.env });
  let result = null, buf = "";
  proc.stdout.on("data", (chunk) => {
    log.write(chunk);
    buf += chunk;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      let ev; try { ev = JSON.parse(line); } catch { continue; }
      if (ev.type === "assistant") for (const c of ev.message?.content || []) { if (c.type === "tool_use") { const d = describe(c); if (d) console.log(d); } }
      if (ev.type === "result") result = ev;
      if (ev.type === "rate_limit_event" || ev.rate_limit_info) claudeInfo.rateLimit = ev.rate_limit_info || ev;
    }
  });
  const code = await new Promise((res) => proc.on("close", res));
  log.end();
  const text = String(result?.result || "");
  const u = result?.usage || {};
  Object.assign(claudeInfo, { at: new Date().toISOString(), minutes: Math.round((result?.duration_ms || 0) / 6000) / 10, turns: result?.num_turns || 0,
    tokens: (u.input_tokens || 0) + (u.output_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), outputTokens: u.output_tokens || 0,
    costUsd: result?.total_cost_usd || null, limited: /limit|usage/i.test(result?.is_error ? text : "") || undefined });
  fs.writeFileSync(claudeFile, JSON.stringify(claudeInfo));
  if (result) console.log(`\nClaude finished in ${Math.round((result.duration_ms || 0) / 60000)} min, ${result.num_turns} turns.\n${text.slice(-600)}`);
  const failed = text.match(/FAILED\s+(.+)/)?.[1];
  if (failed) throw new Error(`Claude stopped: ${failed}`);
  let id = text.match(/READY\s+([a-z0-9][a-z0-9-]{2,80})/)?.[1];
  if (!id) id = fs.readdirSync(path.join(dir, "projects")).find((p) => !before.has(p));
  if (!id || !fs.existsSync(path.join(dir, "projects", id))) throw new Error(code ? `Claude exited with code ${code}.` : "Claude finished without saying which reel it made.");
  fs.writeFileSync(idFile, id);
  console.log(`Reel: ${id}`);
};

const render = () => {
  setStage("render");
  const id = fs.readFileSync(idFile, "utf8").trim();
  if (fs.existsSync(path.join(dir, "projects", id, "scenes.json"))) sh(`npm run --silent images -- "${id}"`);
  sh(`npm run --silent render -- "${id}"`);
  setStage("check");
  sh(`npm run --silent check -- "${id}"`);
};

const queue = async () => {
  setStage("store");
  const id = fs.readFileSync(idFile, "utf8").trim();
  const file = path.join(dir, "out", `${id}.mp4`);
  const caption = captionOf(folder, id);
  const { checkReel } = await import("../reels-hub/platforms/instagram.mjs");
  const problems = checkReel(file, caption);
  if (problems.length) throw new Error(`Not ready to post: ${problems.join("; ")}`);
  // Stored as a file on the repo's "videos" release (free, no size cap for the total).
  const asset = `${folder}--${id}.mp4`;
  const copy = path.join(tmp, asset);
  fs.copyFileSync(file, copy);
  const gh = (args) => spawnSync("gh", args, { cwd: dir, stdio: "inherit" });
  if (gh(["release", "view", "videos"]).status !== 0) gh(["release", "create", "videos", "--title", "Rendered reels", "--notes", "Videos made by the daily GitHub Actions run. Each is posted at its page's chosen time."]);
  // A small cover picture for the dashboard (same name, .jpg).
  const thumb = path.join(tmp, asset.replace(/\.mp4$/, ".jpg"));
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "1", "-i", file, "-frames:v", "1", "-vf", "scale=360:-2", thumb]);
  if (gh(["release", "upload", "videos", copy, ...(fs.existsSync(thumb) ? [thumb] : []), "--clobber"]).status !== 0) throw new Error("Could not store the video on the videos release.");
  const url = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/releases/download/videos/${encodeURIComponent(asset)}`;
  const seconds = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).stdout || null;
  addToQueue(folder, { id, title: titleOf(folder, id), caption, asset, url, seconds: seconds && Math.round(seconds), madeAt: new Date().toISOString() });
  console.log(`Queued ${id} (${queueOf(folder).length} waiting).`);
};

const record = () => {
  const [status] = rest;
  const id = fs.existsSync(idFile) ? fs.readFileSync(idFile, "utf8").trim() : null;
  const stage = fs.existsSync(stageFile) ? fs.readFileSync(stageFile, "utf8").trim() : "setup";
  const db = loadMake(folder);
  const label = { setup: "getting the machine ready", write: "Claude writing the script, voice and scenes", render: "rendering the video", check: "the video's self-check", store: "saving the video" }[stage] || stage;
  // Auto make progress, shown on the dashboard.
  const left = Number(process.env.AUTO_LEFT || 1), total = Number(process.env.AUTO_TOTAL || 1);
  db.auto = total > 1 && left > 1 && status !== "cancelled" ? { total, done: total - left + 1, at: new Date().toISOString() } : null;
  let claude = null; try { claude = JSON.parse(fs.readFileSync(claudeFile, "utf8")); } catch {}
  addRun(db, { kind: "make", ok: status === "success", reelId: id, claude, error: status === "success" ? null : status === "cancelled" ? "Cancelled" : `Stopped while ${label}. It tries again with the next reel; tap Try again to retry now.` });
  saveMake(folder, db);
};

try {
  if (cmd === "write") await write();
  else if (cmd === "render") render();
  else if (cmd === "queue") await queue();
  else if (cmd === "record") record();
  else throw new Error("Usage: make.mjs write|render|queue|record <folder>");
} catch (e) {
  console.error(`::error::${e.message}`);
  process.exit(1);
}
