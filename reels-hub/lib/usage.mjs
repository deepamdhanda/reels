// Usage & costs: what making reels costs in Claude tokens, voice credits and platform API calls.
//
// Claude: read from Claude Code's own session transcripts (~/.claude/projects/*/*.jsonl). Every assistant
// message carries its model and token usage. Messages are attributed to a folder (from the session's
// working directory) and to a reel (the reel the session was last working on, found from file paths and
// npm commands in its tool calls). Dollar figures are pay-as-you-go API prices. Someone on a Claude plan
// doesn't pay per token: their real limit is the plan usage the Claude app records (plan-usage-history.json).
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { scanFolders } from "./scan.mjs";
import * as store from "./store.mjs";

const PROJECTS = path.join(os.homedir(), ".claude", "projects");
const PLAN_FILE = path.join(os.homedir(), "Library", "Application Support", "Claude", "plan-usage-history.json");

// USD per million tokens: input, output, cache read. Cache writes are 1.25x input (5-minute) or 2x (1-hour).
// From Anthropic's published pricing (checked 2026-11-16). Fast mode costs 2x.
const PRICES = {
  "claude-fable-5-2": [8, 40, 0.2], "claude-mythos-5-2": [8, 40, 0.2],
  "claude-fable-5-1": [10, 50, 0.25], "claude-mythos-5-1": [10, 50, 0.25],
  "claude-fable-5": [10, 50, 1], "claude-mythos-5": [10, 50, 1],
  "claude-opus-5-5": [4, 20, 0.2], "claude-opus-5": [5, 25, 0.5],
  "claude-opus-4-8": [5, 25, 0.5], "claude-opus-4-7": [5, 25, 0.5], "claude-opus-4-6": [5, 25, 0.5],
  "claude-sonnet-5-5": [2, 10, 0.1], "claude-sonnet-5": [2, 10, 0.2], "claude-sonnet-4-6": [3, 15, 0.3],
  "claude-haiku-5-5": [0.1, 0.5, 0.01], "claude-haiku-4-5": [1, 5, 0.1],
};
const priceFor = (model) => PRICES[model] || PRICES[Object.keys(PRICES).find((k) => model?.startsWith(k))] || null;

export const costOf = (model, u, speed) => {
  const p = priceFor(model);
  if (!p) return 0;
  const [inp, out, read] = p.map((x) => (x * (speed === "fast" ? 2 : 1)) / 1e6);
  const w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? (u.cache_creation ? 0 : u.cache_creation_input_tokens || 0);
  const w1 = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  return (u.input_tokens || 0) * inp + (u.output_tokens || 0) * out + (u.cache_read_input_tokens || 0) * read + w5 * inp * 1.25 + w1 * inp * 2;
};

// ---------- reading transcripts (cached per file by size + mtime) ----------

const IGNORE_IDS = new Set(["demo", "preview", "check", "reels", "out", "public", "src", "projects", "registry", "_v1", "_v2"]);
const REEL_RE = [
  /(?:projects|src\/reels|public\/reels|stories)\/([a-z0-9][a-z0-9-]{2,60})(?=[/"'\s.]|$)/g,
  /\bout\/([a-z0-9][a-z0-9-]{2,60})(?=[/.]mp4|\/check)/g,
  /npm run (?:voice|sync|check|render|lipsync|new|preview)\s+--\s+([a-z0-9][a-z0-9-]{2,60})/g,
  /npm run instagram\s+--\s+(?:queue add|publish|check|test-upload)\s+([a-z0-9][a-z0-9-]{2,60})/g,
];
const BATCH_RE = /npm run batch\s+--\s+((?:[a-z0-9][a-z0-9-]{2,60}\s*)+)/g;
/** Reel ids a tool call works on. A batch command lists several reels: they share that message's cost. */
const reelRefs = (text) => {
  const batches = [...text.matchAll(BATCH_RE)].map((m) => m[1].trim().split(/\s+/).filter((id) => !IGNORE_IDS.has(id)));
  if (batches.length) return { ids: batches.flat(), batch: true };
  const out = [];
  for (const re of REEL_RE) for (const m of text.matchAll(re)) if (!IGNORE_IDS.has(m[1])) out.push(m[1]);
  return { ids: out, batch: false };
};

const HUB_DIRS = new Set(["reels-hub", "zz-hub-test", "Claude"]);
const folderOfCwd = (cwd) => {
  if (!cwd) return "Other";
  if (/\/Desktop\/Claude\/?$/.test(cwd)) return "Reels Hub & setup";
  const m = cwd.match(/\/Desktop\/(?:Claude\/)?([^/]+)/);
  if (!m) return "Other";
  return HUB_DIRS.has(m[1]) ? "Reels Hub & setup" : m[1];
};

async function parseFile(file) {
  const messages = new Map(); // message id -> record
  const sticky = new Map(); // sessionId -> reel id it's working on
  const titles = {};
  const costState = {};
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.includes('"usage"') && !line.includes('"custom-title"') && !line.includes('"cost-state"')) continue;
    let j;
    try { j = JSON.parse(line); } catch { continue; }
    if (j.type === "custom-title" && j.customTitle) { titles[j.sessionId] = j.customTitle; continue; }
    if (j.type === "cost-state") { costState[j.sessionId] = { usd: j.totalCostUSD, start: j.startTime }; continue; }
    if (j.type !== "assistant" || !j.message?.usage || !j.message.id || j.message.model === "<synthetic>") continue;
    const sid = j.sessionId;
    let refs = null;
    for (const b of j.message.content || []) {
      if (b.type !== "tool_use") continue;
      const r = reelRefs(JSON.stringify(b.input || {}));
      if (r.ids.length && (!refs || r.batch)) refs = r;
    }
    const prev = messages.get(j.message.id);
    // A message counts towards the reel(s) its own tool calls name, otherwise the reel(s) the session was last working on.
    const reels = prev?.reels?.length ? prev.reels : refs ? (refs.batch ? refs.ids : [refs.ids[0]]) : sticky.get(sid) || [];
    if (refs) sticky.set(sid, refs.batch ? refs.ids : [refs.ids.at(-1)]);
    const u = j.message.usage;
    messages.set(j.message.id, {
      id: j.message.id, t: Date.parse(j.timestamp), session: sid, folder: folderOfCwd(j.cwd), reels, model: j.message.model, speed: u.speed,
      in: u.input_tokens || 0, out: u.output_tokens || 0, cr: u.cache_read_input_tokens || 0, cw: u.cache_creation_input_tokens || 0,
      cost: costOf(j.message.model, u, u.speed),
    });
  }
  return { messages: [...messages.values()], titles, costState };
}

const listTranscripts = () => {
  const out = [];
  const walk = (dir, depth) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory() && depth < 3 && e.name !== "memory") walk(p, depth + 1);
      else if (e.isFile() && e.name.endsWith(".jsonl")) out.push(p);
    }
  };
  if (fs.existsSync(PROJECTS)) walk(PROJECTS, 0);
  return out;
};

const fileCache = new Map(); // path -> { sig, parsed }
async function readAllTranscripts() {
  const files = listTranscripts();
  for (const f of files) {
    const st = fs.statSync(f);
    const sig = `${st.size}:${st.mtimeMs}`;
    if (fileCache.get(f)?.sig !== sig) fileCache.set(f, { sig, parsed: await parseFile(f) });
  }
  for (const f of fileCache.keys()) if (!files.includes(f)) fileCache.delete(f);
  // The same message can appear in a fork's copy of a transcript, so keep each message once.
  const seen = new Set();
  const messages = [];
  const titles = {};
  const costState = {};
  for (const { parsed } of fileCache.values()) {
    Object.assign(titles, parsed.titles);
    Object.assign(costState, parsed.costState);
    for (const m of parsed.messages) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      messages.push(m);
    }
  }
  return { messages, titles, costState };
}

// ---------- voice (ElevenLabs) ----------

const elevenCache = { at: 0, value: null };
async function elevenLabs(folders) {
  if (Date.now() - elevenCache.at < 10 * 60 * 1000 && elevenCache.value) return elevenCache.value;
  const keys = new Map(); // hash -> { key, folders }
  for (const f of folders) {
    const k = f.env.ELEVENLABS_API_KEY;
    if (!k) continue;
    const h = crypto.createHash("sha256").update(k).digest("hex").slice(0, 8);
    if (!keys.has(h)) keys.set(h, { key: k, folders: [] });
    keys.get(h).folders.push(f.name);
  }
  const accounts = await Promise.all([...keys.values()].map(async ({ key, folders: fs_ }) => {
    try {
      const res = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": key } });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) return { folders: fs_, error: j.detail?.message || j.detail?.status || `ElevenLabs said ${res.status}` };
      return { folders: fs_, tier: j.tier, used: j.character_count, limit: j.character_limit, resetAt: j.next_character_count_reset_unix ? j.next_character_count_reset_unix * 1000 : null, status: j.status, canExtend: j.can_extend_character_limit };
    } catch (e) { return { folders: fs_, error: e.message }; }
  }));
  elevenCache.at = Date.now();
  elevenCache.value = accounts;
  return accounts;
}

/** Characters sent for each reel's voice: its voice.txt, counted only when a voice file was actually made. */
const voiceChars = (folder, reelId) => {
  const txt = path.join(folder.dir, "projects", reelId, "voice.txt");
  const made = fs.existsSync(path.join(folder.dir, "public", "reels", reelId, "vo.wav")) || fs.existsSync(path.join(folder.dir, "out", `${reelId}.mp4`));
  return made && fs.existsSync(txt) ? fs.readFileSync(txt, "utf8").trim().length : 0;
};

const geminiImages = (folder, reelId) => {
  const dir = path.join(folder.dir, "stories", reelId, "work");
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).length;
};

// ---------- platform API calls (free, but rate-limited) ----------

export const countApi = (platform, kind, n = 1) => {
  const day = new Date().toLocaleDateString("en-CA");
  const u = store.load("api-usage.json", {});
  u[day] ??= {};
  u[day][platform] ??= { reads: 0, posts: 0 };
  u[day][platform][kind] += n;
  for (const d of Object.keys(u).sort().slice(0, -60)) delete u[d];
  store.save("api-usage.json", u);
};

// ---------- the report ----------

// ---------- plan limits ----------

const H5 = 5 * 3600e3, D7 = 7 * 864e5;
const costIn = (messages, a, b) => messages.reduce((t, m) => (m.t >= a && m.t <= b ? t + m.cost : t), 0);

export const calibratePlan = (reading) => {
  const cal = store.load("plan-calibration.json", { readings: [] });
  const last = cal.readings.at(-1) || {};
  const r = { t: reading.t || Date.now(), source: reading.source || "typed in Reels Hub",
    fiveHour: { pct: Math.max(0, Math.min(100, +reading.fiveHour)), resetsAt: reading.fiveHourResetsAt || last.fiveHour?.resetsAt || null },
    weekly: { pct: Math.max(0, Math.min(100, +reading.weekly)), resetsAt: reading.weeklyResetsAt || last.weekly?.resetsAt || null } };
  cal.readings = [...cal.readings, r].slice(-50);
  store.save("plan-calibration.json", cal);
  cached.at = 0;
  return r;
};

function planEstimate(messages) {
  const now = Date.now();
  const readings = (store.load("plan-calibration.json", { readings: [] }).readings || []).map((r) => ({ ...r, f5: r.fiveHour, fw: r.weekly }));
  try {
    for (const smp of JSON.parse(fs.readFileSync(PLAN_FILE, "utf8")).samples || []) if (smp.u && "fh" in smp.u) readings.push({ t: smp.t, source: "Claude app", f5: { pct: smp.u.fh }, fw: { pct: smp.u.sd } });
  } catch {}
  readings.sort((a, b) => a.t - b.t);
  if (!readings.length) return null;
  const latest = readings.at(-1);
  const withReset = [...readings].reverse().find((r) => r.f5?.resetsAt && r.fw?.resetsAt);

  // Window boundaries: start from a known reset time and roll forward. A 5-hour window starts with the first
  // message after the previous one ended; the weekly one simply repeats every 7 days.
  const window5 = (resetMs) => {
    let start = resetMs - H5, end = resetMs;
    while (now >= end) {
      const first = messages.find((m) => m.t >= end)?.t;
      if (!first) return { start: now, end: null, idle: true };
      start = first; end = first + H5;
    }
    return { start, end };
  };
  const windowW = (resetMs) => { let end = resetMs; while (now >= end) end += D7; return { start: end - D7, end }; };

  const est = (key, winOf, cap) => {
    const rReset = withReset ? Date.parse(withReset[key].resetsAt) : null;
    if (!rReset) return { pct: latest[key].pct, estimated: false, asOf: latest.t };
    const win = winOf(rReset);
    // %-per-$ from the newest reading taken inside a window we can place (needs enough use to be meaningful)
    let ratio = null;
    for (const r of [...readings].reverse()) {
      const w = key === "f5" ? (() => { let s = rReset - H5, e = rReset; while (r.t >= e) { const f = messages.find((m) => m.t >= e)?.t; if (!f || f > r.t) return null; s = f; e = f + H5; } return r.t >= s ? { start: s } : null; })()
        : (() => { let e = rReset; while (r.t >= e) e += D7; while (r.t < e - D7) e -= D7; return { start: e - D7 }; })();
      if (!w) continue;
      const spent = costIn(messages, w.start, r.t);
      if (spent >= cap) { ratio = r[key].pct / spent; break; }
    }
    if (win.idle) return { pct: 0, estimated: true, resetsAt: null, note: "No Claude use since the last window ended." };
    const spentNow = costIn(messages, win.start, now);
    if (ratio === null) return { pct: latest[key].pct, estimated: false, asOf: latest.t, resetsAt: win.end };
    // If the newest reading is inside the current window, never show less than it said.
    const floor = latest.t >= win.start ? latest[key].pct : 0;
    return { pct: Math.min(100, Math.max(floor, Math.round(spentNow * ratio))), estimated: true, resetsAt: win.end, since: win.start, spent: spentNow, perDollar: ratio };
  };
  const fiveHour = est("f5", window5, 0.5);
  const weekly = est("fw", windowW, 2);
  return { fiveHour: fiveHour.pct, weekly: weekly.pct, detail: { fiveHour, weekly }, at: latest.t, lastReading: { t: latest.t, source: latest.source, fiveHour: latest.f5.pct, weekly: latest.fw.pct }, history: readings.slice(-12).map((r) => ({ t: r.t, fh: r.f5.pct, sd: r.fw.pct })) };
}

let cached = { at: 0, value: null, running: null };

export async function usageReport({ force } = {}) {
  if (!force && cached.value && Date.now() - cached.at < 2 * 60 * 1000) return cached.value;
  if (cached.running) return cached.running;
  cached.running = (async () => {
    const folders = scanFolders();
    const { messages, titles, costState } = await readAllTranscripts();
    const now = new Date();
    const dayKey = (t) => new Date(t).toLocaleDateString("en-CA");
    const today = dayKey(now);
    const weekAgo = Date.now() - 7 * 864e5;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const blank = () => ({ cost: 0, in: 0, out: 0, cr: 0, cw: 0, msgs: 0 });
    const add = (a, m) => { a.cost += m.cost; a.in += m.in; a.out += m.out; a.cr += m.cr; a.cw += m.cw; a.msgs++; return a; };

    const totals = { today: blank(), week: blank(), month: blank(), all: blank() };
    const byDay = {};
    const byFolder = {};
    const byModel = {};
    const byReel = {};
    const sessions = {};
    const reelIndex = new Map(folders.flatMap((f) => f.reels.map((r) => [`${f.name}|${r.id}`, { f, r }])));

    for (const m of messages) {
      add(totals.all, m);
      if (dayKey(m.t) === today) add(totals.today, m);
      if (m.t >= weekAgo) add(totals.week, m);
      if (m.t >= monthStart) add(totals.month, m);
      add((byDay[dayKey(m.t)] ??= blank()), m);
      add((byFolder[m.folder] ??= { ...blank(), sessions: new Set(), unattributed: 0 }), m).sessions.add(m.session);
      add((byModel[m.model] ??= blank()), m);
      const s = (sessions[m.session] ??= { ...blank(), id: m.session, folder: m.folder, start: m.t, end: m.t, reels: new Set() });
      add(s, m);
      s.start = Math.min(s.start, m.t);
      s.end = Math.max(s.end, m.t);
      const keys = m.reels.map((id) => `${m.folder}|${id}`).filter((k) => reelIndex.has(k));
      if (keys.length) {
        const share = 1 / keys.length; // a batch splits the message evenly across its reels
        const part = { cost: m.cost * share, in: m.in * share, out: m.out * share, cr: m.cr * share, cw: m.cw * share };
        for (const key of keys) {
          s.reels.add(key.split("|")[1]);
          const r = (byReel[key] ??= { ...blank(), sessions: new Set(), first: m.t, last: m.t });
          add(r, part).sessions.add(m.session);
          r.msgs += share - 1;
          r.first = Math.min(r.first, m.t);
          r.last = Math.max(r.last, m.t);
        }
      } else byFolder[m.folder].unattributed += m.cost;
    }

    // Voice + images per reel, and averages per folder
    const eleven = await elevenLabs(folders);
    const reels = [];
    for (const [key, { f, r }] of reelIndex) {
      const c = byReel[key];
      const chars = f.env.ELEVENLABS_API_KEY ? voiceChars(f, r.id) : 0;
      const images = f.name === "ai-story-reels" ? geminiImages(f, r.id) : 0;
      if (!c && !chars && !images) continue;
      reels.push({ folder: f.name, id: r.id, title: r.title, claude: c ? { cost: c.cost, in: c.in, out: c.out, cr: c.cr, cw: c.cw, msgs: c.msgs, sessions: c.sessions.size, first: c.first, last: c.last } : null, voiceChars: chars, images });
    }
    const folderRows = Object.entries(byFolder).map(([name, v]) => {
      const folder = folders.find((f) => f.name === name);
      // Reels made = reels with a rendered video. All of the folder's Claude work divided by them is the
      // honest "cost per reel", because setup, research and fixes are part of making reels too.
      const made = folder ? folder.reels.filter((r) => r.video).length : 0;
      const attributed = reels.filter((r) => r.folder === name && r.claude).reduce((t, r) => t + r.claude.cost, 0);
      const voiced = reels.filter((r) => r.folder === name && r.voiceChars);
      const chars = voiced.reduce((t, r) => t + r.voiceChars, 0);
      return { name, isReelFolder: !!folder, cost: v.cost, in: v.in, out: v.out, cr: v.cr, cw: v.cw, msgs: v.msgs, sessions: v.sessions.size, reelsMade: made, perReel: made ? v.cost / made : null, attributed, unattributed: v.unattributed, voiceChars: chars, avgVoiceChars: voiced.length ? chars / voiced.length : null };
    }).sort((a, b) => b.cost - a.cost);

    const sessionRows = Object.values(sessions).map((s) => ({ id: s.id, title: titles[s.id] || null, folder: s.folder, start: s.start, end: s.end, cost: s.cost, claudeOwn: costState[s.id]?.usd ?? null, msgs: s.msgs, out: s.out, reels: [...s.reels] })).sort((a, b) => b.end - a.end);

    // Plan limits. The Claude app writes plan-usage-history.json only now and then, so the hub estimates the
    // live percentage: a real reading (data/plan-calibration.json, or the app's file) tells how many % each $
    // of token use costs in that window, and the tokens used since the window started give today's %.
    const plan = planEstimate(messages);
    // Days chart: last 30 days
    const days = [];
    for (let i = 29; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toLocaleDateString("en-CA"); days.push({ day: d, cost: byDay[d]?.cost || 0, out: byDay[d]?.out || 0, msgs: byDay[d]?.msgs || 0 }); }

    const strip = (o) => ({ cost: o.cost, in: o.in, out: o.out, cr: o.cr, cw: o.cw, msgs: o.msgs });
    const value = {
      at: Date.now(),
      totals: Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, strip(v)])),
      days,
      folders: folderRows,
      models: Object.entries(byModel).map(([model, v]) => ({ model, ...strip(v), known: !!priceFor(model) })).sort((a, b) => b.cost - a.cost),
      reels: reels.sort((a, b) => (b.claude?.cost || 0) - (a.claude?.cost || 0)),
      sessions: sessionRows,
      // Claude Code also keeps its own running total per session (it includes small background calls, such
      // as title generation, that leave no message in the transcript). The larger of the two is the safer figure.
      check: {
        computed: totals.all.cost,
        claudeOwn: Object.values(costState).reduce((t, c) => t + (c.usd || 0), 0),
        best: sessionRows.reduce((t, s) => t + Math.max(s.cost, s.claudeOwn || 0), 0) + Object.entries(costState).filter(([id]) => !sessions[id]).reduce((t, [, c]) => t + (c.usd || 0), 0),
      },
      plan,
      elevenlabs: eleven,
      apiUsage: store.load("api-usage.json", {}),
      prices: PRICES,
      usdInr: store.load("settings.json", {}).usdInr || null,
    };
    cached = { at: Date.now(), value, running: null };
    return value;
  })().catch((e) => { cached.running = null; throw e; });
  return cached.running;
}
