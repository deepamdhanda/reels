// Folder chat: talk to Claude about one studio folder from the dashboard.
// Each folder has one ongoing Claude Code conversation (resumed turn after turn) that runs inside that folder,
// so it reads the folder's CLAUDE.md, skills and files. Turns run detached from the hub's server and are read
// back from their log files, so a hub restart never cuts a reply off.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { alive, claudeBin, describe, TOOLS } from "./maker.mjs";
import * as store from "./store.mjs";

const DIR = path.join(store.DATA, "chats");
const fileOf = (folder) => path.join(DIR, `${folder.replace(/[^a-z0-9._-]/gi, "_")}.json`);
const load = (folder) => { try { return JSON.parse(fs.readFileSync(fileOf(folder), "utf8")); } catch { return { sessionId: null, turns: [] }; } };
const save = (folder, c) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(fileOf(folder), JSON.stringify(c, null, 1)); };

const SYSTEM = (folder) => `You are chatting with the user from Reels Hub's dashboard, in the chat panel for the folder "${folder.name}" (this working directory).
- Answer about this folder: its reels, scripts, strategy, voice, skills, posting and numbers. Read the files you need; don't guess.
- Reply in the user's language and style (they often write Hinglish: answer in Hinglish then). Keep replies short and plain: they read them in a narrow side panel.
- You may change files in this folder when the user asks. Follow CLAUDE.md and the folder's skills, including the script approval gate: show a script and wait for a yes in this chat.
- Never post, approve, schedule or queue anything for Instagram or YouTube, and don't touch .instagram/. Posting is done from the dashboard's Post buttons.
- Don't render videos here (a render outlasts your command time limit). When a reel is ready to render, tell the user to press "↻ Retry" on its card in the dashboard: the hub renders and checks it.
- Never print API keys or tokens.`;

const tail = (s, n) => (s.length > n ? `…${s.slice(-n)}` : s);

/** What one turn's log says: the reply so far, the steps taken, and how it ended. */
const readTurn = (t) => {
  const out = { text: "", steps: [], sessionId: null, done: false, error: null, cost: null };
  let raw = "";
  try { raw = fs.readFileSync(t.logFile, "utf8"); } catch { return out; }
  const texts = [];
  for (const line of raw.split("\n")) {
    if (!line.startsWith("{")) continue;
    let ev; try { ev = JSON.parse(line); } catch { continue; }
    if (ev.session_id) out.sessionId = ev.session_id;
    if (ev.type === "assistant") for (const c of ev.message?.content || []) {
      if (c.type === "text" && c.text.trim()) texts.push(c.text.trim());
      if (c.type === "tool_use") {
        const d = describe(c) || c.name;
        if (out.steps.at(-1) !== d) out.steps.push(d);
      }
    }
    if (ev.type === "result") {
      out.done = true;
      out.cost = ev.total_cost_usd || null;
      if (ev.is_error) out.error = String(ev.result || ev.subtype || "Claude stopped with an error.").slice(0, 400);
      if (ev.result && !ev.is_error) texts.push(String(ev.result).trim());
    }
  }
  // The result repeats the last message: drop the duplicate.
  out.text = texts.filter((x, i) => texts.indexOf(x) === i).join("\n\n");
  if (!out.done && !(t.pid && alive(t.pid))) {
    out.done = true;
    if (!out.text) out.error = t.stopped ? "Stopped." : `The reply was cut off.${/not logged in|login|authenticate/i.test(raw) ? " Claude Code isn't signed in on this Mac." : raw.trim() && !raw.trim().startsWith("{") ? ` ${tail(raw.trim(), 300)}` : ""}`;
    else if (t.stopped) out.error = "Stopped.";
  }
  return out;
};

/** The whole conversation for the panel. */
export const history = (folder) => {
  const c = load(folder);
  const turns = c.turns.map((t) => ({ id: t.id, user: t.user, at: t.at, ...readTurn(t) }));
  return { turns, running: turns.some((t) => !t.done), hasSession: !!c.sessionId };
};

/** Sends a message. One reply at a time per folder. */
export const send = (folder, text) => {
  const msg = String(text || "").trim();
  if (!msg) throw new Error("Type a message first.");
  if (msg.length > 8000) throw new Error("That message is too long (8,000 characters at most).");
  const bin = claudeBin();
  if (!bin) throw new Error("Claude Code isn't installed on this Mac.");
  const c = load(folder.name);
  if (c.turns.some((t) => !readTurn(t).done)) throw new Error("Claude is still replying. Wait for it, or press Stop.");
  // Pick up the session id from the last finished turn, so the conversation continues.
  for (const t of [...c.turns].reverse()) { const s = readTurn(t).sessionId; if (s) { c.sessionId = s; break; } }
  fs.mkdirSync(DIR, { recursive: true });
  const id = crypto.randomBytes(6).toString("hex");
  const logFile = path.join(DIR, `${folder.name}-${id}.log`);
  const fd = fs.openSync(logFile, "a");
  const args = ["-p", msg, "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits",
    "--allowedTools", TOOLS.join(","), "--append-system-prompt", SYSTEM(folder)];
  if (c.sessionId) args.push("--resume", c.sessionId);
  const proc = spawn(bin, args, { cwd: folder.dir, detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, FORCE_COLOR: "0" } });
  proc.unref();
  fs.closeSync(fd);
  c.turns.push({ id, user: msg, at: Date.now(), logFile, pid: proc.pid });
  c.turns = c.turns.slice(-60);
  save(folder.name, c);
  return { id };
};

export const stop = (folderName) => {
  const c = load(folderName);
  for (const t of c.turns) if (t.pid && alive(t.pid) && !readTurn(t).done) {
    try { process.kill(-t.pid, "SIGTERM"); } catch { try { process.kill(t.pid, "SIGTERM"); } catch {} }
    t.stopped = true;
  }
  save(folderName, c);
};

/** Starts a fresh conversation. The old one is kept on disk, renamed. */
export const reset = (folderName) => {
  stop(folderName);
  const f = fileOf(folderName);
  if (fs.existsSync(f)) fs.renameSync(f, f.replace(/\.json$/, `.${Date.now()}.json`));
};
