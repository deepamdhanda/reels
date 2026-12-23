// "💡 Pages you could start" on the dashboard's Home: Claude reads how every reel did, checks the web for current
// demand, and suggests new pages. Every idea must name the reels it is based on; the app shows those reels' real
// views from db/state.json, so no view count on screen comes from Claude.
//   node cloud/ideas.mjs [--scheduled]   --scheduled does nothing if the last ideas are under 3 days old
// Writes db/page-ideas.json. Ideas the owner dismissed are in db/page-ideas-hidden.json (written by the app).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib.mjs";

const FILE = path.join(ROOT, "db", "page-ideas.json");
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const old = read(FILE, { ideas: [], past: [] });
if (process.argv.includes("--scheduled") && old.at && Date.now() - Date.parse(old.at) < 3 * 864e5) { console.log("Fresh ideas already there."); process.exit(0); }
const hidden = read(path.join(ROOT, "db", "page-ideas-hidden.json"), { hidden: [] }).hidden;
const state = read(path.join(ROOT, "db", "state.json"), null);
if (!state) throw new Error("db/state.json is missing.");

const median = (a) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return !b.length ? 0 : b.length % 2 ? b[m] : Math.round((b[m - 1] + b[m]) / 2); };
const known = new Set();
const pages = state.folders.map((f) => {
  const reels = f.reels.map((r) => {
    const on = {};
    for (const p of r.posts || []) if (p.metrics?.views != null) on[p.platform] = { views: p.metrics.views, likes: p.metrics.likes || 0, shares: p.metrics.shares || 0, saved: p.metrics.saved || 0, watchSec: p.metrics.ig_reels_avg_watch_time ? Math.round(p.metrics.ig_reels_avg_watch_time / 1000) : undefined };
    const at = (r.posts || []).map((p) => p.at).filter(Boolean).sort()[0];
    return Object.keys(on).length ? { reelId: r.id, title: r.title, posted: at?.slice(0, 10), views: Object.values(on).reduce((n, x) => n + x.views, 0), on } : null;
  }).filter(Boolean).sort((a, b) => b.views - a.views);
  for (const r of reels) known.add(`${f.name}/${r.reelId}`);
  const followers = Object.fromEntries((state.accounts || []).filter((a) => (f.defaultAccounts || []).includes(a.key)).map((a) => [`${a.platform} ${a.handle}`, a.profile?.followers]));
  return { folder: f.name, page: f.cloud?.title || f.name, followers, reelsWithViews: reels.length, medianViews: median(reels.map((r) => r.views)), reels: reels.slice(0, 45) };
});

const avoid = [...new Set([...(old.past || []), ...old.ideas.map((i) => i.name), ...hidden.map((h) => h.name)])].slice(-60);
const prompt = `Suggest new short-video pages (Instagram Reels, YouTube Shorts, Facebook Reels) this owner could START, chosen for growth potential.

The owner is in India and runs the pages below. Reels are made automatically every day: script, Hindi/Hinglish AI voice, and code-made video (React/Remotion: 3D scenes, quizzes, motion graphics, captions). There is no paid image or video AI and no filming, except the owner can film themselves about once a week.

HOW THE EXISTING REELS DID (all numbers are real; "views" adds the platforms together):
${JSON.stringify(pages)}

How to work:
1. Find what truly did better: topic, format, hook, 3D or not. Compare a reel with the others on its own page and near the same date. Samples are tiny and one reel can be luck, so say so when it applies, and don't read reels under 2 days old as failures.
2. Use WebSearch to check current demand and competition in India for your candidate topics. Every idea needs one real page you opened or found, with its URL.
3. Pick 5 ideas, best first, all different from each other. A new page must have its own audience: if the idea is really just more of an existing page, leave it out. Each must be possible with the setup above, every day, for months.
Leave out: medical, legal or investment advice, gambling, politics, news about real tragedies, content that needs copyrighted clips, photos or music, and anything hateful or misleading.
${avoid.length ? `Already suggested or turned down, don't repeat these or close copies: ${avoid.join("; ")}` : ""}

Write for a busy owner on a phone: plain simple English, short sentences, no jargon. Don't promise views or followers. Don't write view counts in any text field; the app shows them itself.

Reply with ONLY a JSON array of 5 objects, no other text:
{"name": page name (max 28 characters), "topic": what the page is, one line (max 90), "why": why it could grow for this owner, linked to their results (max 260), "because": [1 to 3 of {"folder","reelId"} copied exactly from the data above], "demand": what the web shows (max 200), "source": URL, "format": how the reels look (max 100), "firstReels": [3 reel ideas, each max 80], "risk": the main reason it might not work (max 160), "confidence": "high" | "medium" | "low"}`;

const str = (x, n) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const parse = (text) => {
  const list = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
  const seen = new Set();
  return list.map((i) => ({
    id: str(i.name, 28).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: str(i.name, 32), topic: str(i.topic, 120), why: str(i.why, 340),
    because: (i.because || []).filter((b) => known.has(`${b.folder}/${b.reelId}`)).slice(0, 3).map((b) => ({ folder: b.folder, reelId: b.reelId })),
    demand: str(i.demand, 280), source: /^https:\/\//.test(i.source || "") ? str(i.source, 400) : "", format: str(i.format, 140),
    firstReels: (i.firstReels || []).slice(0, 3).map((x) => str(x, 120)), risk: str(i.risk, 220), confidence: ["high", "medium", "low"].includes(i.confidence) ? i.confidence : "low",
  })).filter((i) => i.id && i.topic && i.why && i.because.length && i.source && !seen.has(i.id) && seen.add(i.id));
};

let ideas = [], error = "";
for (let n = 1; n <= 2 && ideas.length < 3; n++) {
  const r = spawnSync("claude", ["-p", "--output-format", "json", "--allowedTools", "WebSearch", "WebFetch"], { cwd: ROOT, input: prompt, encoding: "utf8", maxBuffer: 1 << 26, timeout: 12 * 60000 });
  try {
    const j = JSON.parse(r.stdout);
    if (j.is_error) throw new Error(String(j.result || j.subtype));
    ideas = parse(j.result);
    console.log(`Try ${n}: ${ideas.length} usable ideas, ${j.num_turns} turns, ${Math.round(j.duration_ms / 1000)} s.`);
  } catch (e) { error = e.message.slice(0, 300); console.log(`::warning::Try ${n}: ${error}`); }
}
if (ideas.length < 3) { console.error(`::error::No good set of ideas (${error || "too few usable"}). The old ones stay.`); process.exit(1); }
fs.writeFileSync(FILE, JSON.stringify({ at: new Date().toISOString(), reelsRead: known.size, ideas, past: avoid }, null, 1) + "\n");
for (const i of ideas) console.log(`- ${i.name} (${i.confidence}): ${i.topic}`);
