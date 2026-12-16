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
export const isMadeForKids = (key) => !!hubSettings().madeForKids?.[key];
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
export const loadAccounts = () => {
  const raw = process.env.ACCOUNTS_JSON;
  if (!raw) throw new Error("ACCOUNTS_JSON secret is missing.");
  const list = JSON.parse(raw);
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
  const lines = raw.split(/\r?\n/).filter((l) => !/^\s*(BROWSER_EXECUTABLE|HF_HOME|HF_HUB_OFFLINE)\s*=/.test(l));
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

// ---------- the posting-time test ----------
// Each page tries every slot until each has `samplesPerSlot` posts with a 24-hour view count. Then it posts at the
// best slot (highest median), except every `exploreEvery`-th day, when it re-tests the slot with the fewest samples.
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };

export const timingSummary = (db) => {
  const { slots } = config.timing;
  const summary = Object.fromEntries(slots.map((s) => [s, { n: 0, median: null, views: [] }]));
  for (const p of db.posts || []) {
    if (!p.onTime || !summary[p.slot]) continue;
    const ig = (p.results || []).find((r) => r.platform === "instagram" && r.permalink);
    const v = ig && p.views?.[ig.account]?.h24;
    if (typeof v === "number") summary[p.slot].views.push(v);
  }
  for (const s of Object.values(summary)) { s.n = s.views.length; s.median = median(s.views); }
  const ready = slots.every((s) => summary[s].n >= config.timing.samplesPerSlot);
  const best = ready ? slots.reduce((a, b) => (summary[b].median > summary[a].median ? b : a)) : null;
  return { summary, best, mode: ready ? "best" : "testing" };
};

export const slotFor = (db, date) => {
  db.timing = db.timing || { plan: {} };
  db.timing.plan = db.timing.plan || {};
  if (db.timing.plan[date]) return db.timing.plan[date];
  const { summary, best, mode } = timingSummary(db);
  const { slots, exploreEvery } = config.timing;
  // Slots already planned but not yet measured count too, so the test spreads evenly.
  const planned = Object.fromEntries(slots.map((s) => [s, 0]));
  for (const [d, s] of Object.entries(db.timing.plan)) if (d < date && planned[s] !== undefined) planned[s]++;
  const fewest = () => slots.reduce((a, b) => (planned[b] < planned[a] ? b : a));
  const dayNo = Math.floor(Date.parse(date) / 864e5);
  const slot = mode === "best" && dayNo % exploreEvery !== 0 ? best : fewest();
  db.timing.plan[date] = slot;
  // Keep the plan short: the last 120 days.
  const keys = Object.keys(db.timing.plan).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 120))) delete db.timing.plan[k];
  return slot;
};

export const refreshTiming = (db) => {
  const t = timingSummary(db);
  db.timing = { ...(db.timing || {}), summary: Object.fromEntries(Object.entries(t.summary).map(([k, v]) => [k, { n: v.n, median: v.median }])), best: t.best, mode: t.mode };
};
