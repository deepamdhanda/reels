// Limits screen data: what's used and what's left on GitHub, Claude, Instagram, YouTube and ElevenLabs.
// Runs after snapshot.mjs in the Dashboard workflow and adds `limits` to db/state.json.
// Only reads numbers; it never pauses or stops anything when a limit is reached.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { config, loadDb, loadMake, ROOT } from "./lib.mjs";

const STATE = path.join(ROOT, "db", "state.json");
const state = JSON.parse(fs.readFileSync(STATE, "utf8"));
const repo = process.env.GITHUB_REPOSITORY;
const now = Date.now();
const day = 864e5;
const safe = async (fn) => { try { return await fn(); } catch (e) { return { error: String(e.message || e).slice(0, 200) }; } };
const getJson = async (url, headers = {}) => {
  const r = await fetch(url, { headers });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || j.message || j.detail?.message || `HTTP ${r.status}`);
  return j;
};

// ---------- GitHub ----------
const gh = (p) => getJson(`https://api.github.com${p}`, { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json" });
const github = await safe(async () => {
  const r = await gh(`/repos/${repo}`);
  const monthStart = new Date(new Date().toISOString().slice(0, 7) + "-01T00:00:00Z");
  const runs = [];
  for (let page = 1; page <= 10; page++) {
    const j = await gh(`/repos/${repo}/actions/runs?per_page=100&page=${page}&created=>=${monthStart.toISOString().slice(0, 10)}`);
    runs.push(...j.workflow_runs);
    if (j.workflow_runs.length < 100) break;
  }
  const mins = (x) => (x.run_started_at && x.updated_at ? Math.max(0, (Date.parse(x.updated_at) - Date.parse(x.run_started_at)) / 60000) : 0);
  const byWorkflow = {};
  for (const x of runs) { const w = (byWorkflow[x.name.replace(/^Chat .*/, "Chat").replace(/^Make reels .*/, "Make reels")] ||= { runs: 0, minutes: 0, failed: 0 }); w.runs++; w.minutes += mins(x); if (x.conclusion === "failure") w.failed++; }
  for (const w of Object.values(byWorkflow)) w.minutes = Math.round(w.minutes);
  const cache = await gh(`/repos/${repo}/actions/cache/usage`).catch(() => ({}));
  const rel = await gh(`/repos/${repo}/releases/tags/videos`).catch(() => ({ assets: [] }));
  return {
    public: !r.private,
    minutesUsed: Math.round(runs.reduce((a, x) => a + mins(x), 0)),
    minutesLimit: r.private ? 2000 : null, // public repos: unlimited
    runs: runs.length, byWorkflow,
    cacheMB: Math.round((cache.active_caches_size_in_bytes || 0) / 1048576), cacheLimitMB: 10240,
    repoMB: Math.round((r.size || 0) / 1024), repoSoftLimitMB: 1024,
    videosMB: Math.round(rel.assets.reduce((a, x) => a + x.size, 0) / 1048576), videos: rel.assets.filter((x) => x.name.endsWith(".mp4")).length,
    maxJobHours: 6, concurrentJobs: 20, pagesBandwidthGB: 100,
  };
});

// ---------- Claude (from the make and chat runs' own records) ----------
const claude = await safe(async () => {
  const items = [];
  for (const f of Object.keys(config.pages)) for (const r of loadMake(f).runs || []) if (r.claude) items.push({ ...r.claude, at: r.claude.at || r.at, kind: "make", page: f, ok: r.ok, error: r.error });
  const chatDir = path.join(ROOT, "db", "chat");
  for (const f of fs.existsSync(chatDir) ? fs.readdirSync(chatDir) : []) {
    let c; try { c = JSON.parse(fs.readFileSync(path.join(chatDir, f), "utf8")); } catch { continue; }
    for (const t of c.turns || []) if (t.claude) items.push({ ...t.claude, at: t.claude.at || new Date(t.at).toISOString(), kind: "chat", page: f.replace(/\.json$/, ""), ok: !t.error, error: t.error });
  }
  items.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const since = (ms) => items.filter((x) => now - Date.parse(x.at) < ms);
  const sum = (xs, k) => xs.reduce((a, x) => a + (x[k] || 0), 0);
  const window = (xs) => ({ runs: xs.length, minutes: Math.round(sum(xs, "minutes")), tokens: sum(xs, "tokens"), apiValueUsd: Math.round(sum(xs, "costUsd") * 100) / 100 });
  const last = [...items].reverse().find((x) => x.rateLimit);
  const limitHits = items.filter((x) => /limit|usage cap|rate/i.test(x.error || "")).slice(-5).map((x) => ({ at: x.at, page: x.page, error: x.error }));
  return { last5h: window(since(5 * 3600e3)), today: window(since(day)), week: window(since(7 * day)), rateLimit: last?.rateLimit || null, rateLimitAt: last?.at || null, limitHits };
});

// ---------- Instagram (content publishing limit per account) and YouTube (upload quota) ----------
let accounts = [];
try { accounts = JSON.parse(fs.readFileSync(path.join(ROOT, "reels-hub", "data", "accounts.json"), "utf8")); accounts = Array.isArray(accounts) ? accounts : accounts.accounts || Object.values(accounts); } catch {}
const postsToday = (platform, key) => {
  let n = 0;
  for (const f of Object.keys(config.pages)) for (const p of loadDb(f).posts || []) for (const r of p.results || [])
    if (r.account === key && r.permalink && now - Date.parse(p.postedAt || 0) < day) n++;
  return n;
};
const instagram = [];
const youtube = [];
for (const a of accounts) {
  if (a.platform === "instagram") instagram.push({ handle: a.handle, ...(await safe(async () => {
    const j = await getJson(`https://graph.facebook.com/v27.0/${a.accountId}/content_publishing_limit?fields=config,quota_usage&access_token=${encodeURIComponent(a.token)}`);
    const d = j.data?.[0] || {};
    return { used: d.quota_usage ?? postsToday("instagram", a.key), limit: d.config?.quota_total ?? 50, windowHours: Math.round((d.config?.quota_duration || 86400) / 3600) };
  })) });
  if (a.platform === "youtube") {
    const uploads = postsToday("youtube", a.key);
    youtube.push({ handle: a.handle, project: a.clientId ? crypto.createHash("sha1").update(a.clientId).digest("hex").slice(0, 6) : "?", uploads });
  }
}
// YouTube quota: 10,000 units a day per Google Cloud project; an upload costs about 1,600 units.
const projects = {};
for (const y of youtube) { const p = (projects[y.project] ||= { uploads: 0, accounts: [] }); p.uploads += y.uploads; p.accounts.push(y.handle); }
const youtubeQuota = Object.values(projects).map((p) => ({ accounts: p.accounts, unitsUsed: p.uploads * 1600 + 200, unitsLimit: 10000, uploadsLeft: Math.max(0, Math.floor((10000 - 200 - p.uploads * 1600) / 1600)), resets: "midnight US Pacific (13:30 India time)" }));

// ---------- ElevenLabs (voice characters per studio key) ----------
const eleven = [];
const seen = new Set();
for (const [folder, secret] of [["geeta-reel-studio", "ENV_GEETA"], ["gyaan-ka-dhamaka-studio", "ENV_GYAAN"], ["toongappe", "ENV_TOONGAPPE"], ["scalexdeep-studio", "ENV_SCALEX"]]) {
  const key = (process.env[secret] || "").match(/^ELEVENLABS_API_KEY=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "");
  if (!key) continue;
  const id = crypto.createHash("sha1").update(key).digest("hex");
  if (seen.has(id)) { eleven.find((e) => e.id === id)?.pages.push(folder); continue; }
  seen.add(id);
  eleven.push({ id, pages: [folder], ...(await safe(async () => {
    const s = await getJson("https://api.elevenlabs.io/v1/user/subscription", { "xi-api-key": key });
    return { used: s.character_count, limit: s.character_limit, tier: s.tier, resetsAt: s.next_character_count_reset_unix ? new Date(s.next_character_count_reset_unix * 1000).toISOString() : null };
  })) });
  // The voices on this account, for the app's voice picker (names and public preview clips only).
  if (!state.voiceLibrary) await safe(async () => {
    const v = await getJson("https://api.elevenlabs.io/v1/voices", { "xi-api-key": key });
    state.voiceLibrary = (v.voices || []).filter((x) => x.category !== "premade" || /^(Adam|Brian|Daniel|George|Sarah|Alice)/.test(x.name))
      .map((x) => ({ id: x.voice_id, name: x.name, preview: x.preview_url || null, language: x.labels?.language || null, gender: x.labels?.gender || null, useCase: x.labels?.use_case || null }));
  });
}
// The voice each page uses: db/<folder>/voice.json if set (from the app), otherwise its ENV secret.
state.pageVoices = {};
for (const [folder, secret] of [["geeta-reel-studio", "ENV_GEETA"], ["gyaan-ka-dhamaka-studio", "ENV_GYAAN"], ["toongappe", "ENV_TOONGAPPE"], ["scalexdeep-studio", "ENV_SCALEX"]]) {
  let id = (process.env[secret] || "").match(/^ELEVENLABS_VOICE_ID=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "") || null;
  try { id = JSON.parse(fs.readFileSync(path.join(ROOT, "db", folder, "voice.json"), "utf8")).voiceId || id; } catch {}
  state.pageVoices[folder] = id;
}
for (const e of eleven) delete e.id;

state.limits = { at: new Date().toISOString(), github, claude, instagram, youtube: youtubeQuota, elevenlabs: eleven };
fs.writeFileSync(STATE, JSON.stringify(state));
console.log("Limits:", JSON.stringify(state.limits, null, 1).slice(0, 3000));
