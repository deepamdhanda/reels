// Builds db/state.json for the dashboard: the exact data Reels Hub's own page shows (/api/state from the hub
// server, started by the Dashboard workflow), plus the cloud parts: queue, stored videos, covers, posting-time test.
//   node cloud/snapshot.mjs [--analytics]     --analytics also re-reads every account's views first
import fs from "node:fs";
import path from "node:path";
import { config, pageAccounts, loadDb, loadMake, localDate, postingOf, queueOf, ROOT, slotsFor, storiesOn, timingSummary } from "./lib.mjs";

const HUB = process.env.HUB || "http://127.0.0.1:4545";
const repo = process.env.GITHUB_REPOSITORY || "";
const raw = (p) => `https://raw.githubusercontent.com/${repo}/main/${p.split("/").map(encodeURIComponent).join("/")}`;
const call = async (p, method = "GET") => {
  const res = await fetch(`${HUB}${p}`, { method, headers: method === "POST" ? { "Content-Type": "application/json" } : {}, body: method === "POST" ? "{}" : undefined });
  if (!res.ok) throw new Error(`${p}: ${res.status} ${await res.text()}`);
  return res.json();
};

await call("/api/accounts/check", "POST").catch((e) => console.log(`::warning::login check: ${e.message}`));
if (process.argv.includes("--analytics")) {
  const r = await call("/api/analytics/refresh", "POST");
  for (const [k, e] of Object.entries(r.errors || {})) console.log(`::warning::analytics ${k}: ${e}`);
}
const state = await call("/api/state");

// Covers made on the Mac (reels-hub/data/thumbs/<folder>__<id>__<time>.jpg): newest per reel.
const thumbs = new Map();
const renderedAt = new Map(); // when the Mac rendered each reel (from the cover's file name)
const tdir = path.join(ROOT, "reels-hub", "data", "thumbs");
for (const f of fs.existsSync(tdir) ? fs.readdirSync(tdir).sort() : []) {
  const m = f.match(/^(.+?)__(.+)__\d+\.jpg$/);
  if (m) { thumbs.set(`${m[1]}|${m[2]}`, raw(`reels-hub/data/thumbs/${f}`)); renderedAt.set(`${m[1]}|${m[2]}`, +f.match(/__(\d+)\.jpg$/)[1]); }
}

const today = localDate();
for (const folder of state.folders) {
  const page = config.pages[folder.name];
  const queue = page ? queueOf(folder.name) : [];
  const db = page ? loadDb(folder.name) : { posts: [], runs: [], timing: {} };
  const make = page ? loadMake(folder.name) : { runs: [] };
  const stored = new Map();
  for (const p of db.posts) if (p.url) stored.set(p.id, p);
  for (const q of queue) stored.set(q.id, q);
  for (const r of folder.reels) {
    const s = stored.get(r.id);
    r.videoUrl = s?.url || null;
    r.hasVideo = !!r.videoUrl;
    r.thumbUrl = r.videoUrl ? r.videoUrl.replace(/\.mp4$/, ".jpg") : thumbs.get(`${folder.name}|${r.id}`) || null;
    r.queued = queue.some((q) => q.id === r.id);
    // When the reel was made: from GitHub's records, else when the Mac rendered it, else its first post.
    const firstPost = r.posts.map((p) => p.at).filter(Boolean).sort()[0];
    r.madeAt = s?.madeAt || (renderedAt.has(`${folder.name}|${r.id}`) ? new Date(renderedAt.get(`${folder.name}|${r.id}`)).toISOString() : firstPost || null);
    if (r.status !== "posted") r.status = r.hasVideo ? (r.caption ? "ready" : "no-caption") : "no-video";
    r.retry = null;
    r.posting = [];
  }
  folder.making = null;
  // On GitHub there is no studio .env, so the home account is the folder's default Instagram account.
  if (!folder.handle) {
    const ig = (folder.defaultAccounts || []).map((k) => state.accounts.find((a) => a.key === k)).find((a) => a?.platform === "instagram");
    if (ig) { folder.handle = ig.handle; ig.homeFolder = ig.homeFolder || folder.name; }
  }
  folder.cloud = page ? {
    title: config.pages[folder.name]?.name || folder.name,
    postsTo: pageAccounts(folder.name).length,
    stories: storiesOn(folder.name),
    // 🎥 Film this: the face-reel scripts Claude wrote for the owner to shoot (newest first).
    film: (() => {
      const dir = path.join(ROOT, folder.name, "projects", "film");
      if (!fs.existsSync(dir)) return [];
      return fs.readdirSync(dir).filter((x) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(x)).sort().reverse().slice(0, 8).map((x) => {
        const text = fs.readFileSync(path.join(dir, x), "utf8");
        return { file: x, title: (text.match(/^#\s+(.+)$/m)?.[1] || x).trim(), text: text.slice(0, 6000) };
      });
    })(),
    posting: postingOf(folder.name),
    slots: postingOf(folder.name).times,
    timing: { ...(() => { const t = timingSummary(db, postingOf(folder.name)); return { mode: t.mode, best: t.best, summary: Object.fromEntries(Object.entries(t.summary).map(([k, v]) => [k, { n: v.n, median: v.median }])) }; })(), today: db.timing?.plan?.[today] ? [].concat(db.timing.plan[today]) : slotsFor(JSON.parse(JSON.stringify(db)), today, postingOf(folder.name)), postedToday: db.posts.filter((p) => p.date === today).map((p) => p.slot) },
    samplesPerSlot: postingOf(folder.name).samples,
    exploreEvery: config.timing.exploreEvery,
    queue: queue.map((q) => ({ id: q.id, title: q.title, madeAt: q.madeAt, seconds: q.seconds, thumbUrl: q.url?.replace(/\.mp4$/, ".jpg") })),
    lastMake: make.runs.at(-1) || null,
    auto: make.auto || null,
    makeRuns: make.runs.slice(-10),
    postRuns: db.runs.slice(-10),
    posts: db.posts.slice(-15).map(({ caption, ...p }) => p),
  } : null;
}
state.cloud = { builtAt: Date.now(), repo, timezone: config.timezone, today };
state.lastEvent = 0;
fs.writeFileSync(path.join(ROOT, "db", "state.json"), JSON.stringify(state));
console.log(`Dashboard data: ${state.folders.length} folders, ${state.folders.reduce((n, f) => n + f.reels.length, 0)} reels, ${state.accounts.length} accounts.`);
