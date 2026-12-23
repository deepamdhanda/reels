// One chat turn on GitHub: runs Claude inside a studio folder (or the whole project), then saves the reply in
// db/chat/<scope>.json and commits any files Claude changed (skills, strategy, scripts…).
// Usage: node cloud/chat.mjs <folder|__project> <turnId>   (the message comes from $CHAT_MESSAGE)
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, config } from "./lib.mjs";

const [scope, turnId] = process.argv.slice(2);
const message = String(process.env.CHAT_MESSAGE || "").trim();
const project = scope === "__project";
if (!project && !config.pages[scope]) throw new Error(`Unknown folder: ${scope}`);
if (!message) throw new Error("Empty message.");

const file = path.join(ROOT, "db", "chat", `${scope}.json`);
const chat = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { turns: [] };
const cwd = project ? ROOT : path.join(ROOT, scope);

const TOOLS = ["Read", "Write", "Edit", "MultiEdit", "Glob", "Grep", "WebSearch", "WebFetch", "TodoWrite", "Skill",
  "Bash(node:*)", "Bash(ls:*)", "Bash(cat:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(wc:*)", "Bash(grep:*)",
  "Bash(mkdir:*)", "Bash(cp:*)", "Bash(mv:*)", "Bash(python3:*)", "Bash(ffprobe:*)"];

const where = project
  ? `the whole Reels Hub project (this working directory). It holds the studio folders ${Object.keys(config.pages).join(", ")}, the Mac dashboard in reels-hub/, and the GitHub automation in cloud/, .github/workflows/ and docs/ (the phone dashboard). cloud/config.json sets the posting-time test.`
  : `the studio folder "${scope}" (this working directory): its CLAUDE.md, BRIEF.md/STRATEGY.md, .claude/skills/, reel scripts and assets.`;

const SYSTEM = `You are chatting with the owner from the Reels Hub dashboard on their phone. You run on GitHub Actions inside ${where}
- Everything now runs on GitHub: every night at 01:00 IST GitHub asks Claude to make each page's next reel (following that folder's CLAUDE.md, strategy and skills), renders it and queues it; posting is automatic at the tested time. So changes you make to skills, strategy or briefs shape every future reel.
- Read the files you need; don't guess. When the owner asks for a change, make it in the files, then say in one or two lines what you changed and where.
- Reply in the owner's language and style (often Hinglish: then answer in Hinglish). Keep it short and plain: it is read on a phone.
- Never post, schedule or queue anything, never touch .instagram/ or any .env file, and never print keys or tokens.
- New pages: the owner taps ➕ New page on Home and everything is set up automatically, so point them there and fill in what to type. If a page folder already exists but isn't switched on, add it to "pages" in cloud/config.json yourself ({ name, makeEveryDay: true, instagram: handle, secret: "ENV_GYAAN" }); no workflow file needs a change.
- The owner is busy and not technical. Do every step you can yourself. Only ask them for what a person must do (creating an account, logging in, a real choice), in at most 3 short steps, and never send them to files, code or the Mac.
- Don't render videos here. To make a reel now, tell them to press ⚡ Make next.
- Your changes are saved to the repo automatically when you finish.`;

// The last turns, so the conversation carries on.
const recent = chat.turns.filter((t) => t.at > (chat.resetAt || 0)).slice(-8)
  .map((t) => `Owner: ${t.user}\nYou: ${(t.text || t.error || "").slice(0, 2500)}`).join("\n\n");
const prompt = (recent ? `Our conversation so far:\n\n${recent}\n\n---\nNew message from the owner:\n` : "") + message;

const describe = (c) => {
  const i = c.input || {};
  const p = (x) => (x ? path.relative(cwd, path.resolve(cwd, x)) : "");
  if (c.name === "Read") return `Read ${p(i.file_path)}`;
  if (c.name === "Edit" || c.name === "MultiEdit") return `Edited ${p(i.file_path)}`;
  if (c.name === "Write") return `Wrote ${p(i.file_path)}`;
  if (c.name === "Bash") return `Ran ${String(i.command || "").slice(0, 60)}`;
  if (c.name === "Grep" || c.name === "Glob") return `Searched ${i.pattern || ""}`;
  if (c.name === "WebSearch") return `Searched the web: ${i.query || ""}`;
  if (c.name === "Skill") return `Used skill ${i.skill || i.name || ""}`;
  return c.name;
};

const started = Date.now();
const turn = { id: turnId, user: message, at: started, text: "", steps: [], changed: [], done: true, error: null };
const texts = [];
await new Promise((resolve) => {
  const proc = spawn("claude", ["-p", prompt, "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits",
    "--allowedTools", ...TOOLS, "--append-system-prompt", SYSTEM], { cwd, stdio: ["ignore", "pipe", "inherit"] });
  let buf = "";
  proc.stdout.on("data", (d) => {
    buf += d;
    let n;
    while ((n = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, n); buf = buf.slice(n + 1);
      let ev; try { ev = JSON.parse(line); } catch { continue; }
      if (ev.type === "assistant") for (const c of ev.message?.content || []) {
        if (c.type === "text" && c.text.trim()) texts.push(c.text.trim());
        if (c.type === "tool_use") { const s = describe(c); if (turn.steps.at(-1) !== s) { turn.steps.push(s); console.log("•", s); } }
      }
      if (ev.type === "rate_limit_event" || ev.rate_limit_info) turn.claude = { ...(turn.claude || {}), rateLimit: ev.rate_limit_info || ev };
      if (ev.type === "result") {
        const u = ev.usage || {};
        turn.claude = { ...(turn.claude || {}), at: new Date().toISOString(), minutes: Math.round((ev.duration_ms || 0) / 6000) / 10, turns: ev.num_turns || 0,
          tokens: (u.input_tokens || 0) + (u.output_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), outputTokens: u.output_tokens || 0, costUsd: ev.total_cost_usd || null };
        if (ev.is_error) turn.error = String(ev.result || ev.subtype || "Claude stopped with an error.").slice(0, 400);
        else if (ev.result) texts.push(String(ev.result).trim());
      }
    }
  });
  proc.on("close", (code) => { if (code && !turn.error && !texts.length) turn.error = `Claude stopped (exit ${code}).`; resolve(); });
});
turn.text = texts.filter((x, i) => texts.indexOf(x) === i).at(-1) || "";
turn.seconds = Math.round((Date.now() - started) / 1000);
turn.runUrl = process.env.GITHUB_RUN_ID ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null;

// Which files Claude changed (shown under the reply).
const { spawnSync } = await import("node:child_process");
turn.changed = spawnSync("git", ["status", "--porcelain", "--", project ? "." : scope], { cwd: ROOT, encoding: "utf8" }).stdout
  .split("\n").filter(Boolean).map((l) => l.slice(3)).filter((f) => !f.startsWith("db/chat/")).slice(0, 30);

chat.turns.push(turn);
chat.turns = chat.turns.slice(-60);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(chat, null, 1) + "\n");
console.log(turn.error ? `Error: ${turn.error}` : `Reply:\n${turn.text}`);
