// "Make next": runs Claude Code unattended in a studio folder to make its next reel end to end.
// It uses the user's own Claude sign-in for the command-line tool (separate from the desktop app's),
// is limited to file edits and the studio's own commands, and never posts or queues anything.
//
// Runs are detached from the hub's server: a restart of the hub never kills a reel in progress.
// Progress is read back from each run's log file, and a run that was cut off can be continued.
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as store from "./store.mjs";

const LOGS = path.join(store.DATA, "make-jobs");
const REGISTRY = "make-jobs.json";

/** The newest Claude Code binary shipped with the desktop app, or one on PATH. */
export const claudeBin = () => {
  const base = path.join(os.homedir(), "Library/Application Support/Claude/claude-code");
  const found = [];
  try {
    for (const v of fs.readdirSync(base)) {
      const vdir = path.join(base, v);
      for (const h of fs.readdirSync(vdir)) {
        const bin = path.join(vdir, h, "claude.app/Contents/MacOS/claude");
        if (fs.existsSync(bin)) found.push({ bin, v });
      }
    }
  } catch {}
  found.sort((a, b) => b.v.localeCompare(a.v, undefined, { numeric: true }));
  if (found[0]) return found[0].bin;
  for (const p of ["/opt/homebrew/bin/claude", "/usr/local/bin/claude", path.join(os.homedir(), ".local/bin/claude")]) if (fs.existsSync(p)) return p;
  return null;
};

export const signedIn = () => {
  const bin = claudeBin();
  if (!bin) return { ok: false, reason: "Claude Code isn't installed on this Mac." };
  const r = spawnSync(bin, ["auth", "status"], { encoding: "utf8", timeout: 15000, cwd: os.homedir() });
  try { const j = JSON.parse(r.stdout); return { ok: !!j.loggedIn, bin }; } catch { return { ok: false, bin }; }
};

/** Opens Terminal with the sign-in command. The user signs in there with their own account. */
export const openSignIn = () => {
  const bin = claudeBin();
  if (!bin) throw new Error("Claude Code isn't installed on this Mac.");
  const cmd = `'${bin.replace(/'/g, "'\\''")}' auth login`;
  spawn("osascript", ["-e", `tell application "Terminal" to do script ${JSON.stringify(cmd)}`, "-e", 'tell application "Terminal" to activate'], { stdio: "ignore", detached: true }).unref();
};

export const TOOLS = ["Read", "Write", "Edit", "MultiEdit", "Glob", "Grep", "WebSearch", "WebFetch", "TodoWrite", "Skill",
  "Bash(npm run:*)", "Bash(npm install:*)", "Bash(node:*)", "Bash(npx remotion:*)", "Bash(ffmpeg:*)", "Bash(ffprobe:*)",
  "Bash(ls:*)", "Bash(mkdir:*)", "Bash(cp:*)", "Bash(mv:*)", "Bash(cat:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(wc:*)", "Bash(python3:*)", "Bash(sleep:*)"];

const RULES = `- Follow CLAUDE.md, BRIEF.md/STRATEGY.md and this folder's skills for how a reel is researched, written, voiced, synced, rendered and checked.
- The script approval gate is approved in advance for this run only: write the script, check it against the skill's rules yourself, then go straight on to voice, sync, scenes and the pre-render self-check (\`npm run check -- <id> --mp4 /nonexistent\`). Fix anything the check finds.
- Do NOT render. Reels Hub renders the video and runs the full check itself after you finish (a render takes longer than your command time limit).
- Use the voice set in .env (ELEVENLABS_VOICE_ID). Write the caption and hashtags in projects/<id>/post.md.
- Do not post, approve, schedule or queue anything for Instagram, and don't touch .instagram/.
- Keep every change inside this folder.
- When everything up to the render is done, end with exactly one line: READY <reel-id>. If you have to stop, end with: FAILED <short reason>.`;

const promptFor = (ideas) => `Make the next reel for this folder, end to end, without asking me anything. I'm not watching this run; it was started from Reels Hub's "Make next" button.

- Pick the idea yourself: ${ideas.length ? `first one of these I saved in Reels Hub: ${ideas.map((i) => `"${i.idea}"${i.format ? ` (${i.format})` : ""}${i.notes ? `, notes: ${i.notes}` : ""}`).join("; ")}. If none fits, ` : ""}the best next idea from the strategy and what has already been made (don't repeat a topic that already exists in projects/).
${RULES}`;

const continuePrompt = (why) => `${why || "You were cut off in the middle of making this reel."} Continue exactly where you stopped: check which files already exist (script, voice, captions, scenes) and do only what's left. Don't start a new reel.
${RULES}`;

// ---------- the registry: one entry per task (any number per folder) ----------
// make-jobs.json = { <taskId>: { id, folder, kind: "make" | "render", pid, logFile, render?, startedAt, ... } }

const registry = () => {
  const r = store.load(REGISTRY, {});
  // Older format was keyed by folder name: convert.
  let changed = false;
  for (const [k, e] of Object.entries(r)) if (!e.folder) { delete r[k]; r[e.id] = { ...e, folder: k, kind: e.logFile ? "make" : "render" }; changed = true; }
  if (changed) store.save(REGISTRY, r);
  return r;
};
const saveTask = (entry) => {
  const r = registry();
  r[entry.id] = entry;
  // Keep the newest 80 tasks.
  const keep = Object.values(r).sort((a, b) => b.startedAt - a.startedAt).slice(0, 80);
  store.save(REGISTRY, Object.fromEntries(keep.map((e) => [e.id, e])));
};
const HISTORY = "make-history.json";
export const history = () => store.load(HISTORY, []);
export const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

// Plain-words names for what the run is doing
export const describe = (tool) => {
  const cmd = String(tool.input?.command || "");
  const file = String(tool.input?.file_path || tool.input?.path || "");
  if (tool.name === "Bash") {
    if (/npm run (--silent )?voice/.test(cmd)) return "Recording the voiceover";
    if (/npm run (--silent )?sync/.test(cmd)) return "Syncing captions to the voice";
    if (/npm run (--silent )?render|remotion render/.test(cmd)) return "Rendering the video";
    if (/npm run (--silent )?images/.test(cmd)) return "Drawing the pictures";
    if (/npm run (--silent )?check/.test(cmd)) return "Self-checking the video";
    if (/npm run (--silent )?new/.test(cmd)) return "Creating the reel's files";
    if (/npm run (--silent )?(sfx|flute)/.test(cmd)) return "Making music and sound effects";
    if (/npm run (--silent )?typecheck|tsc/.test(cmd)) return "Checking the scene code";
    if (/ffmpeg|ffprobe/.test(cmd)) return "Checking audio and video";
    return tool.input?.description ? String(tool.input.description) : "Running a studio command";
  }
  if (tool.name === "WebSearch" || tool.name === "WebFetch") return "Researching the topic";
  if (/script\.md$|voice\.txt$/.test(file)) return tool.name === "Read" ? "Reading the script" : "Writing the script";
  if (/post\.md$/.test(file)) return "Writing the caption and hashtags";
  if (/src\/reels\//.test(file) && tool.name !== "Read") return "Building the scenes";
  if (/SKILL\.md|STRATEGY|BRIEF|CLAUDE\.md/.test(file)) return "Reading the folder's rules and strategy";
  if (tool.name === "Read" || tool.name === "Glob" || tool.name === "Grep") return "Looking at existing files";
  if (tool.name === "Write" || tool.name === "Edit" || tool.name === "MultiEdit") return "Editing files";
  return null;
};

const STAGES = ["Researching the topic", "Writing the script", "Recording the voiceover", "Syncing captions to the voice", "Building the scenes", "Self-checking the video", "Rendering the video", "Writing the caption and hashtags"];

/** Reads a run's log and works out where it is. Cached by file size, since logs only grow. */
const parsed = new Map();
const readLog = (file) => {
  let size = 0, mtime = 0;
  try { const s = fs.statSync(file); size = s.size; mtime = s.mtimeMs; } catch { return { lastWrite: 0 }; }
  const hit = parsed.get(file);
  if (hit && hit.size === size) return hit.info;
  const info = { lastWrite: mtime, step: null, stages: [], reelId: null, sessionId: null, result: null, limits: null, tools: 0 };
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.startsWith("{")) continue;
    let ev; try { ev = JSON.parse(line); } catch { continue; }
    if (ev.session_id) info.sessionId = ev.session_id;
    if (ev.type === "assistant") for (const c of ev.message?.content || []) {
      if (c.type === "tool_use") {
        info.tools++;
        const d = describe(c);
        if (d) { info.step = d; if (STAGES.includes(d) && !info.stages.includes(d)) info.stages.push(d); }
        // Long commands are often sent to a log file; remember it so the hub can show their live output.
        const out = c.name === "Bash" && String(c.input?.command || "").match(/>\s*("?)(\/[^\s"]+\.(?:log|txt))\1/);
        if (out) info.cmdLog = out[2];
        // The reel being made: the latest reel id it writes to or runs a command on (not the kit's samples).
        const src = c.name === "Bash" ? String(c.input?.command || "") : c.name === "Read" || c.name === "Glob" || c.name === "Grep" ? "" : String(c.input?.file_path || "");
        const ids = [...src.matchAll(/(?:projects|src\/reels|public\/reels)\/([a-z0-9][a-z0-9-]{2,60})|npm run (?:--silent )?(?:new|voice|sync|render|check|batch) -- ([a-z0-9][a-z0-9-]{2,60})/g)].map((x) => x[1] || x[2]).filter((x) => !["demo", "khali-time", "registry"].includes(x));
        if (ids.length) info.reelId = ids.at(-1);
      }
    }
    if (ev.type === "rate_limit_event" && ev.rate_limit_info?.unifiedWindows) info.limits = { t: mtime, ...ev.rate_limit_info.unifiedWindows };
    if (ev.type === "result") {
      const text = String(ev.result || "");
      // Only the closing marker line counts: "READY <id>" in capitals on a line of its own. A loose match picked up
      // words like "already exists" or "done and" and then rendered a reel called "exists" or "and".
      const done = [...text.matchAll(/^\s*\**(?:READY|DONE)\**\s+`?([a-z0-9][a-z0-9-]{2,60})`?\s*$/gm)].at(-1);
      info.result = { ok: !!done && !ev.is_error, reelId: done?.[1] || null, reason: done ? null : (text.match(/FAILED\s+(.+)/i)?.[1] || text.trim().split("\n").pop() || "Stopped").slice(0, 200), cost: ev.total_cost_usd || null };
    }
  }
  parsed.set(file, { size, info });
  return info;
};

/** The last line of a long command's own log (render frames, bundling %), and whether it has gone quiet. */
const liveOutput = (file) => {
  if (!file) return {};
  try {
    const st = fs.statSync(file);
    const fd = fs.openSync(file, "r");
    const len = Math.min(st.size, 4000);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, st.size - len);
    fs.closeSync(fd);
    const lines = buf.toString("utf8").split(/[\r\n]+/).map((l) => l.replace(/\x1b\[[0-9;]*m/g, "").trim()).filter(Boolean);
    const frames = [...lines].reverse().map((l) => l.match(/Rendered\s+(\d+)\/(\d+)/)).find(Boolean);
    const encoded = [...lines].reverse().map((l) => l.match(/Encoded\s+(\d+)\/(\d+)/)).find(Boolean);
    const last = lines.at(-1) || "";
    const quietFor = Date.now() - st.mtimeMs;
    return {
      output: { line: (/^\s*[a-z0-9-]+… ?$|done \(\d+ s\)$/.test(last) ? `Drawing pictures: ${last}` : last).slice(0, 140), frames: frames ? [+frames[1], +frames[2]] : null, encoded: encoded ? [+encoded[1], +encoded[2]] : null, quietFor },
      // Stuck opening the browser: the render tool prints "Getting composition" and then nothing.
      stalled: /Getting composition$/.test(last) && quietFor > 3 * 60e3,
    };
  } catch { return {}; }
};

// ---------- the render stage, run by the hub itself ----------

/** Renders and fully checks a reel in its own detached process (no time limit, survives hub restarts). */
export const startRender = (folder, reelId, taskId = null) => {
  if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(reelId)) throw new Error("Bad reel id.");
  fs.mkdirSync(LOGS, { recursive: true });
  const logFile = path.join(LOGS, `${folder.name}-${reelId}-render.log`);
  fs.writeFileSync(logFile, `Rendering ${reelId} (started by Reels Hub ${new Date().toISOString()})\n`);
  const fd = fs.openSync(logFile, "a");
  // The studio's own commands: render (retries with Chrome if needed), then the full self-check.
  // Photo-animation reels (projects/<id>/scenes.json) get their pictures drawn first; existing ones are kept.
  const proc = spawn("/bin/sh", ["-c", `{ [ ! -f "projects/$1/scenes.json" ] || npm run --silent images -- "$1"; } && npm run --silent render -- "$1" && npm run --silent check -- "$1"; echo "HUB_EXIT $?"`, "sh", reelId],
    { cwd: folder.dir, detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, FORCE_COLOR: "0" } });
  proc.unref();
  fs.closeSync(fd);
  // Claude's hand-over: the render belongs to that task. Otherwise it's a task of its own.
  const owner = taskId && registry()[taskId];
  saveTask({ ...(owner || { id: crypto.randomBytes(6).toString("hex"), folder: folder.name, kind: "render", startedAt: Date.now(), logFile: null }), render: { pid: proc.pid, logFile, reelId, startedAt: Date.now() }, notified: false, stopped: false });
};

const renderStatus = (rd) => {
  let text = "";
  try { text = fs.readFileSync(rd.logFile, "utf8"); } catch {}
  const exit = [...text.matchAll(/HUB_EXIT (\d+)/g)].at(-1);
  const running = !exit && rd.pid && alive(rd.pid);
  const tailLines = text.split(/[\r\n]+/).map((l) => l.replace(/\x1b\[[0-9;]*m/g, "").trim()).filter(Boolean);
  const problem = [...tailLines].reverse().find((l) => /error|fail|✗|problem/i.test(l) && !/HUB_EXIT/.test(l)) || tailLines.at(-2) || "";
  return { exit: exit ? +exit[1] : null, running, problem: problem.slice(0, 220), drawing: /Drawing \d+ picture/.test(text) && !/Rendered \d+\//.test(text) && !/Bundling/.test(text) };
};

/** Status of every task, newest first. state: running | done | failed | interrupted | stopped */
export const makeJobs = () => Object.values(registry()).sort((a, b) => b.startedAt - a.startedAt).map((e) => {
  const folder = e.folder;
  const log = e.logFile ? readLog(e.logFile) : { lastWrite: e.startedAt, stages: [], step: null, reelId: null, result: null, sessionId: null };
  const claudeRunning = !log.result && e.pid && alive(e.pid);
  let state = log.result ? (log.result.ok ? "done" : "failed") : claudeRunning ? "running" : e.stopped ? "stopped" : "interrupted";
  let needsRender = false, renderInfo = null;
  if (e.render) {
    // Claude's part is done (or was handed over); the hub's render decides the state now.
    const rs = renderStatus(e.render);
    renderInfo = rs;
    state = rs.running ? "running" : rs.exit === 0 ? "done" : rs.exit !== null ? "failed" : e.stopped ? "stopped" : "interrupted";
    if (!log.stages.includes("Rendering the video")) log.stages.push("Rendering the video");
    log.step = rs.running ? (rs.drawing ? "Drawing the pictures" : "Rendering the video") : rs.exit === 0 ? "Rendered and checked" : rs.exit !== null ? `Render or check failed: ${rs.problem}` : "Render was cut off";
    log.reelId = e.render.reelId;
    log.lastWrite = (() => { try { return fs.statSync(e.render.logFile).mtimeMs; } catch { return log.lastWrite; } })();
    if (rs.exit === 0 && log.result) log.result.reelId = e.render.reelId;
  } else if (log.result?.ok) { state = "running"; needsRender = true; log.step = "Waiting to render (one render at a time)"; }
  if (e.cancelled) { state = "cancelled"; needsRender = false; log.step = `Cancelled at: ${log.step || "the start"}`; }
  return {
    folder, id: e.id, kind: e.kind || "make", state, startedAt: e.startedAt, endedAt: state === "running" ? null : (e.endedAt || log.lastWrite), lastActivity: log.lastWrite,
    step: state === "failed" && !e.render ? log.result?.reason : log.step || "Starting Claude…", needsRender, renderFailed: !!(e.render && renderInfo?.exit > 0), stages: log.stages, stageCount: STAGES.length,
    reelId: log.result?.reelId || log.reelId, idea: e.idea, sessionId: log.sessionId, canContinue: !e.cancelled && !!log.sessionId && (state === "interrupted" || state === "stopped" || (state === "failed" && !!e.render)), canRerender: !e.cancelled && !!e.render && !renderInfo?.running && renderInfo?.exit !== 0,
    limits: log.limits, notified: e.notified, ideaId: e.ideaId,
    ...(state === "running" ? liveOutput(e.render?.logFile || log.cmdLog) : {}),
  };
});

export const markNotified = (id) => { const r = registry(); if (r[id]) { r[id].notified = true; r[id].endedAt ??= Date.now(); store.save(REGISTRY, r); } };
/** The task a folder shows at the top: a running one first, else its newest. */
export const currentFor = (folderName) => { const all = makeJobs().filter((j) => j.folder === folderName); return all.find((j) => j.state === "running") || all[0] || null; };

const launch = (folder, args, extra) => {
  const auth = signedIn();
  if (!auth.ok) { const e = new Error("Sign in Claude Code for the hub first."); e.needsLogin = true; throw e; }
  fs.mkdirSync(LOGS, { recursive: true });
  const id = crypto.randomBytes(6).toString("hex");
  const logFile = path.join(LOGS, `${folder.name}-${id}.jsonl`);
  const fd = fs.openSync(logFile, "a");
  // detached + its own log file: the run keeps going if the hub restarts.
  const proc = spawn(auth.bin, [...args, "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits", "--allowedTools", ...TOOLS],
    { cwd: folder.dir, detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, CLAUDE_CODE_ENTRYPOINT: "reels-hub" } });
  proc.unref();
  fs.closeSync(fd);
  const entry = { id, folder: folder.name, kind: "make", pid: proc.pid, logFile, startedAt: Date.now(), ...extra };
  saveTask(entry);
  return entry;
};

export const startMake = (folder, ideas) => {
  if (makeJobs().some((j) => j.folder === folder.name && j.kind === "make" && j.state === "running")) throw new Error("Already making a reel in this folder.");
  return launch(folder, ["-p", promptFor(ideas)], { idea: ideas[0]?.idea || null, ideaId: ideas[0]?.id || null });
};

export const continueMake = (folder, taskId) => {
  const cur = taskId ? makeJobs().find((j) => j.id === taskId) : makeJobs().find((j) => j.folder === folder.name && (j.canContinue || j.canRerender));
  if (!cur || !(cur.canContinue || cur.canRerender)) throw new Error("There's no stopped reel to continue in this folder.");
  const e = registry()[cur.id];
  // A cut-off render needs no Claude: just render again (same task).
  if (e.render && !cur.renderFailed) return startRender(folder, e.render.reelId, cur.id);
  if (!cur.sessionId) return startRender(folder, e.render.reelId, cur.id);
  const why = cur.renderFailed ? `Reels Hub rendered ${e.render.reelId} and the render or full self-check failed: "${cur.step}". Fix the cause.` : null;
  return launch(folder, ["-p", continuePrompt(why), "--resume", cur.sessionId], { idea: cur.idea, ideaId: cur.ideaId, resumeOf: cur.id });
};

export const stopMake = (folderName, taskId) => {
  const r = registry();
  for (const e of Object.values(r)) {
    if (taskId ? e.id !== taskId : e.folder !== folderName) continue;
    let hit = false;
    for (const pid of [e.pid, e.render?.pid]) if (pid && alive(pid)) { hit = true; try { process.kill(-pid, "SIGTERM"); } catch { try { process.kill(pid, "SIGTERM"); } catch {} } }
    if (hit) { e.stopped = true; e.endedAt = Date.now(); }
  }
  store.save(REGISTRY, r);
};
/** Cancel: stops the task for good. It can't be continued, and it leaves the folder's "needs you" list. Files made so far stay. */
export const cancelMake = (folderName, taskId) => {
  const id = taskId || currentFor(folderName)?.id;
  if (!id) return;
  stopMake(folderName, id);
  const r = registry();
  const e = r[id];
  if (e) { e.cancelled = true; e.stopped = true; e.notified = true; e.endedAt ??= Date.now(); }
  store.save(REGISTRY, r);
};
const _unusedStop = (e, r) => {
  for (const pid of [e.pid, e.render?.pid]) if (pid && alive(pid)) { try { process.kill(-pid, "SIGTERM"); } catch { try { process.kill(pid, "SIGTERM"); } catch {} } }
  e.stopped = true; e.endedAt = Date.now();
  store.save(REGISTRY, r);
};

/** Registers runs that started before the registry existed (cut off by a hub restart), so they can be continued. */
export const adoptOrphans = () => {
  const r = registry();
  let changed = false;
  let files = [];
  try { files = fs.readdirSync(LOGS).filter((f) => f.endsWith(".jsonl")); } catch {}
  const known = new Set(Object.values(r).map((e) => e.logFile));
  for (const f of files) {
    const m = f.match(/^(.+)-([a-f0-9]{12})\.jsonl$/);
    const file = path.join(LOGS, f);
    if (!m || known.has(file)) continue;
    const t = fs.statSync(file).mtimeMs;
    // Old runs that a newer task in the same folder has replaced aren't worth listing.
    if (Object.values(r).some((e) => e.folder === m[1] && e.startedAt > t)) continue;
    r[m[2]] = { id: m[2], folder: m[1], kind: "make", pid: null, logFile: file, startedAt: fs.statSync(file).birthtimeMs || t, idea: null, endedAt: t, notified: true };
    changed = true;
  }
  if (changed) store.save(REGISTRY, r);
};
