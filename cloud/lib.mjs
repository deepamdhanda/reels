import crypto from "node:crypto";
// Shared helpers for the GitHub Actions runner: the per-page database (db/<folder>.json), accounts from
// GitHub Secrets, the posting-time test, and small file helpers. Nothing here prints a secret.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const config = JSON.parse(fs.readFileSync(path.join(ROOT, "cloud", "config.json"), "utf8"));
// Accounts each page posts to = the hub's "Default accounts" (reels-hub/data/settings.json), so the dashboard edits them.
const hubSettings = () => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "reels-hub", "data", "settings.json"), "utf8")); } catch { return {}; } };
export const pageAccounts = (folder) => hubSettings().defaults?.[folder] || [];
// Share every new reel on Stories too? On for every page, new ones included, unless unticked in the dashboard's "📣 Posts to".
export const storiesOn = (folder) => hubSettings().stories?.[folder] !== false;
export const isMadeForKids = (key) => !!hubSettings().madeForKids?.[key];
// The GitHub Secret with a page's voice key. Pages made with "➕ New page" share one, so they need no new secret.
export const secretOf = (folder) => ({ "geeta-reel-studio": "ENV_GEETA", "gyaan-ka-dhamaka-studio": "ENV_GYAAN", toongappe: "ENV_TOONGAPPE", "scalexdeep-studio": "ENV_SCALEX" })[folder] || config.pages[folder]?.secret || "ENV_GYAAN";
export const studioDir = (folder) => {
  if (!config.pages[folder]) throw new Error(`Unknown page folder: ${folder}`);
  return path.join(ROOT, folder);
};

// ---------- the database: small JSON files under db/<folder>/, committed back after every run ----------
// Each workflow writes only its own files, so runs that overlap never conflict:
//   queue/<reel-id>.json  made by "Make reels", removed by "Post reels" when it posts that reel
//   make.json             "Make reels" run history
//   posts.json            posts, post-run history and the posting-time test ("Post reels" and "Stats", never at once)
const dbDir = (folder) => path.join(ROOT, "db", folder);
const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; } };
const writeJson = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n"); };

export const queueOf = (folder) => {
  const dir = path.join(dbDir(folder), "queue");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => readJson(path.join(dir, f), null)).filter(Boolean)
    .sort((a, b) => String(a.madeAt).localeCompare(String(b.madeAt)));
};
export const addToQueue = (folder, item) => writeJson(path.join(dbDir(folder), "queue", `${item.id}.json`), item);
export const removeFromQueue = (folder, id) => fs.rmSync(path.join(dbDir(folder), "queue", `${id}.json`), { force: true });

export const loadMake = (folder) => readJson(path.join(dbDir(folder), "make.json"), { runs: [] });
export const saveMake = (folder, m) => { m.runs = (m.runs || []).slice(-60); m.updatedAt = new Date().toISOString(); writeJson(path.join(dbDir(folder), "make.json"), m); };

export const loadDb = (folder) => {
  const empty = { posts: [], runs: [], timing: { plan: {}, summary: {}, best: null, mode: "testing" } };
  return { ...empty, ...readJson(path.join(dbDir(folder), "posts.json"), {}) };
};
export const saveDb = (folder, db) => {
  db.runs = (db.runs || []).slice(-60);
  db.posts = (db.posts || []).slice(-400);
  db.updatedAt = new Date().toISOString();
  writeJson(path.join(dbDir(folder), "posts.json"), db);
};
export const runUrl = () =>
  process.env.GITHUB_RUN_ID ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null;
export const addRun = (db, entry) => { db.runs = [...(db.runs || []), { at: new Date().toISOString(), runUrl: runUrl(), ...entry }]; };

// ---------- time in the pages' own time zone ----------
const parts = (d = new Date()) => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: config.timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
  .formatToParts(d).map((p) => [p.type, p.value]));
export const localDate = (d) => { const p = parts(d); return `${p.year}-${p.month}-${p.day}`; };
export const localMinutes = (d) => { const p = parts(d); return (+p.hour % 24) * 60 + +p.minute; };
export const slotMinutes = (slot) => { const [h, m] = slot.split(":").map(Number); return h * 60 + m; };

// ---------- accounts: one GitHub Secret (ACCOUNTS_JSON) holding the hub's accounts.json ----------
// Accounts added by logging in from the GitHub dashboard live in db/accounts-extra.enc, encrypted with the
// ACCOUNTS_KEY secret (AES-256-GCM), because a workflow can't rewrite a secret. They win over ACCOUNTS_JSON by key.
const EXTRA = path.join(ROOT, "db", "accounts-extra.enc");
const accountsKey = () => { const k = process.env.ACCOUNTS_KEY || ""; return /^[0-9a-f]{64}$/i.test(k) ? Buffer.from(k, "hex") : null; };
export const loadExtraAccounts = () => {
  const key = accountsKey();
  if (!key || !fs.existsSync(EXTRA)) return [];
  const buf = Buffer.from(fs.readFileSync(EXTRA, "utf8").trim(), "base64");
  const d = crypto.createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8"));
};
export const saveExtraAccounts = (list) => {
  const key = accountsKey();
  if (!key) throw new Error("ACCOUNTS_KEY secret is missing.");
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([c.update(JSON.stringify(list), "utf8"), c.final()]);
  fs.writeFileSync(EXTRA, Buffer.concat([iv, c.getAuthTag(), body]).toString("base64") + "\n");
};
export const mergeAccounts = (base, extra) => { const m = new Map(base.map((a) => [a.key, a])); for (const a of extra) m.set(a.key, { ...m.get(a.key), ...a }); return [...m.values()]; };
export const loadAccounts = () => {
  const raw = process.env.ACCOUNTS_JSON;
  if (!raw) throw new Error("ACCOUNTS_JSON secret is missing.");
  const list = mergeAccounts(JSON.parse(raw), loadExtraAccounts());
  // The hub's platform code reads and updates reels-hub/data/accounts.json (never committed).
  const dataDir = path.join(ROOT, "reels-hub", "data");
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, "accounts.json"), JSON.stringify(list), { mode: 0o600 });
  return list;
};

/** Writes the studio's .env from its GitHub Secret, without the Mac-only lines. */
export const writeStudioEnv = (folder) => {
  const raw = process.env.STUDIO_ENV || "";
  if (!raw.trim()) throw new Error(`The ENV secret for ${folder} is missing.`);
  const lines = raw.split(/\r?\n/).filter((l) => !/^\s*(BROWSER_EXECUTABLE|HF_HOME|HF_HUB_OFFLINE)\s*=/.test(l))
    // A page that shares another page's secret gets its voice key only, never that page's Instagram login.
    .filter((l) => !config.pages[folder].secret || !/^\s*INSTAGRAM_/.test(l));
  // A voice picked in the app (db/<folder>/voice.json) wins over the secret's ELEVENLABS_VOICE_ID.
  try {
    const v = JSON.parse(fs.readFileSync(path.join(ROOT, "db", folder, "voice.json"), "utf8")).voiceId;
    if (/^[A-Za-z0-9]{16,32}$/.test(v || "")) { for (let i = lines.length - 1; i >= 0; i--) if (/^\s*ELEVENLABS_VOICE_ID\s*=/.test(lines[i])) lines.splice(i, 1); lines.push(`ELEVENLABS_VOICE_ID=${v}`); }
  } catch {}
  fs.writeFileSync(path.join(studioDir(folder), ".env"), lines.join("\n") + "\n", { mode: 0o600 });
};

// ---------- reel files ----------
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
export const captionOf = (folder, id) => {
  const text = read(path.join(studioDir(folder), "projects", id, "post.md"));
  const section = (name) => text.match(new RegExp(`## ${name}\\n([\\s\\S]*?)(?=\\n## |$)`))?.[1].trim() || "";
  return [section("Caption"), section("Hashtags")].filter(Boolean).join("\n\n");
};
export const titleOf = (folder, id) => {
  const heading = read(path.join(studioDir(folder), "projects", id, "script.md")).match(/^#\s+[^:\n]+:\s*(.+)$/m)?.[1]?.trim();
  return heading || id.replace(/^[a-z]\d+v?\d*-/, "").replace(/-/g, " ");
};

// ---------- posting settings + the posting-time test ----------
// db/<folder>/posting.json (edited from the dashboard's ⚙ Posting settings):
//   perDay  how many reels to post a day
//   times   the times to use, "HH:MM" India time
//   mode    "test": try every time until each has `samples` posts with a 24-hour view count, then post at the
//           best `perDay` times (re-testing one time every `exploreEvery`-th day);
//           "fixed": always post at exactly these times (perDay = how many times are listed).
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export const postingOf = (folder) => {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(path.join(ROOT, "db", folder, "posting.json"), "utf8")); } catch {}
  const times = [...new Set((saved.times || config.timing.slots).filter((t) => HHMM.test(t)))].sort();
  const mode = saved.mode === "fixed" ? "fixed" : "test";
  const perDay = mode === "fixed" ? times.length : Math.max(1, Math.min(times.length, Number(saved.perDay) || 1));
  const samples = Math.max(1, Math.min(10, Number(saved.samples) || config.timing.samplesPerSlot));
  return { perDay, times: times.length ? times : config.timing.slots, mode, samples, exploreEvery: config.timing.exploreEvery };
};

export const timingSummary = (db, posting) => {
  const { times, samples } = posting;
  const summary = Object.fromEntries(times.map((s) => [s, { n: 0, median: null, views: [] }]));
  for (const p of db.posts || []) {
    if (!p.onTime || !summary[p.slot]) continue;
    const ig = (p.results || []).find((r) => r.platform === "instagram" && r.permalink);
    const v = ig && p.views?.[ig.account]?.h24;
    if (typeof v === "number") summary[p.slot].views.push(v);
  }
  for (const s of Object.values(summary)) { s.n = s.views.length; s.median = median(s.views); }
  const ready = posting.mode === "test" && times.every((s) => summary[s].n >= samples);
  const ranked = ready ? [...times].sort((a, b) => summary[b].median - summary[a].median) : [];
  const best = ready ? ranked.slice(0, posting.perDay).sort() : null;
  return { summary, best, mode: posting.mode === "fixed" ? "fixed" : ready ? "best" : "testing" };
};

/** The times a page posts at on `date` (planned once per day, then kept). */
export const slotsFor = (db, date, posting) => {
  db.timing = db.timing || { plan: {} };
  db.timing.plan = db.timing.plan || {};
  // Keep today's plan, unless the posting settings changed since it was made.
  const known = db.timing.plan[date] && [].concat(db.timing.plan[date]);
  if (known && known.every((t) => posting.times.includes(t)) && known.length === posting.perDay) return known;
  const { best, mode } = timingSummary(db, posting);
  const { times, perDay, exploreEvery } = posting;
  let pick;
  if (mode === "fixed") pick = [...times];
  else {
    // Times already planned but not yet measured count too, so the test spreads evenly.
    const planned = Object.fromEntries(times.map((s) => [s, 0]));
    for (const [d, v] of Object.entries(db.timing.plan)) if (d < date) for (const s of [].concat(v)) if (planned[s] !== undefined) planned[s]++;
    const fewest = (n, not = []) => times.filter((t) => !not.includes(t)).sort((a, b) => planned[a] - planned[b] || times.indexOf(a) - times.indexOf(b)).slice(0, n);
    const dayNo = Math.floor(Date.parse(date) / 864e5);
    if (mode === "best") {
      pick = [...best];
      if (dayNo % exploreEvery === 0 && times.length > perDay) { pick.pop(); pick.push(...fewest(1, pick)); }
    } else pick = fewest(perDay);
  }
  pick = [...new Set(pick)].sort();
  db.timing.plan[date] = pick;
  // Keep the plan short: the last 120 days.
  const keys = Object.keys(db.timing.plan).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 120))) delete db.timing.plan[k];
  return pick;
};

export const refreshTiming = (db, folder) => {
  const t = timingSummary(db, postingOf(folder));
  db.timing = { ...(db.timing || {}), summary: Object.fromEntries(Object.entries(t.summary).map(([k, v]) => [k, { n: v.n, median: v.median }])), best: t.best, mode: t.mode };
};
