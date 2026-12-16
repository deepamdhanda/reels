// Posts each page's next queued reel at that day's chosen time (runs every 30 minutes on GitHub Actions).
//   node cloud/post.mjs                     scheduled run: posts what's due, retries failed accounts
//   node cloud/post.mjs --now <folder>      posts that page's next reel right away (counts as today's post)
//   node cloud/post.mjs --now <folder> --reel <id> [--accounts k1,k2]   posts that reel (queued or posted before) by hand
// One post per page per day. Every result is written to db/<folder>.json.
import fs from "node:fs";
import path from "node:path";
import { addRun, config, isMadeForKids, loadAccounts, loadDb, localDate, localMinutes, pageAccounts, queueOf, refreshTiming, removeFromQueue, ROOT, saveDb, slotFor, slotMinutes } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] || "" : ""; };
const nowFolder = opt("--now") || null;
const pickReel = opt("--reel") || null;
const pickAccounts = opt("--accounts").split(",").map((s) => s.trim()).filter(Boolean);
if (nowFolder && !config.pages[nowFolder]) { console.error(`::error::Unknown page ${nowFolder}`); process.exit(1); }

const accounts = loadAccounts();
const platforms = {
  instagram: await import("../reels-hub/platforms/instagram.mjs"),
  youtube: await import("../reels-hub/platforms/youtube.mjs"),
};
const tmp = process.env.RUNNER_TEMP || "/tmp";
const MAX_TRIES = 3;

const download = async (url, name) => {
  const file = path.join(tmp, name);
  if (fs.existsSync(file)) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not download the video (${res.status}).`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
};

/** Posts to every account of the page that hasn't succeeded yet. Returns true if anything was attempted. */
// The hub's posting ledger (reels-hub/data/posts.json) gets every success too, so the dashboard shows it like before.
const LEDGER = path.join(ROOT, "reels-hub", "data", "posts.json");
const ledger = (folder, reelId, r) => {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(LEDGER, "utf8")); } catch {}
  list.push({ folder, reelId, platform: r.platform, account: r.account, permalink: r.permalink, at: new Date().toISOString(), via: "cloud" });
  fs.writeFileSync(LEDGER, JSON.stringify(list, null, 2));
};

const postTo = async (folder, entry) => {
  const file = await download(entry.url, entry.asset);
  entry.results = entry.results || [];
  for (const key of entry.accounts || pageAccounts(folder)) {
    const prev = entry.results.find((r) => r.account === key);
    if (prev?.permalink || (prev?.tries || 0) >= MAX_TRIES) continue;
    const account = accounts.find((a) => a.key === key);
    const result = prev || { account: key, platform: key.split(":")[0], handle: account?.handle || key, tries: 0 };
    if (!prev) entry.results.push(result);
    result.tries++;
    result.at = new Date().toISOString();
    try {
      if (!account) throw new Error("This account isn't in the ACCOUNTS_JSON secret.");
      const log = (line) => console.log(`  [${result.handle}] ${line}`);
      const opts = { madeForKids: isMadeForKids(key) };
      result.permalink = await platforms[account.platform].publish(account, file, entry.caption, log, opts);
      result.error = null;
      ledger(folder, entry.id, result);
      console.log(`  Posted to ${result.handle}: ${result.permalink}`);
    } catch (e) {
      // YouTube's duplicate guard: it's already there, so count it as posted.
      const dup = e.message.match(/Already on this channel: (\S+)\./);
      if (dup) { result.permalink = dup[1]; result.error = null; }
      else { result.error = e.message.slice(0, 300); console.log(`::warning::${folder} → ${result.handle}: ${result.error}`); }
    }
  }
  return true;
};

const finished = (folder, entry) => (entry.accounts || pageAccounts(folder)).every((k) => {
  const r = (entry.results || []).find((x) => x.account === k);
  return r && (r.permalink || r.tries >= MAX_TRIES);
});

let failures = 0;
for (const folder of Object.keys(config.pages)) {
  if (nowFolder && folder !== nowFolder) continue;
  const db = loadDb(folder);
  const date = localDate();
  const slot = slotFor(db, date);
  let entry = db.posts.find((p) => p.date === date);
  let changed = false;

  if (pickReel) {
    // By hand from the dashboard: that reel, to the chosen accounts (or the page's defaults).
    const queued = queueOf(folder).find((q) => q.id === pickReel);
    const before = [...db.posts].reverse().find((p) => p.id === pickReel && p.url);
    const src = queued || before;
    if (!src) { console.log(`::error::${pickReel} has no stored video on GitHub (only reels made here can be posted from here).`); process.exitCode = 1; continue; }
    const manual = { id: pickReel, title: src.title, caption: src.caption, url: src.url, asset: src.asset, madeAt: src.madeAt, date, slot: "manual", onTime: false, postedAt: new Date().toISOString(), results: [], views: {}, accounts: pickAccounts.length ? pickAccounts : undefined };
    db.posts.push(manual);
    if (queued) removeFromQueue(folder, pickReel);
    console.log(`${folder}: posting ${pickReel} by hand`);
    await postTo(folder, manual);
    entry = manual; changed = true;
  } else if (entry && !finished(folder, entry)) {
    console.log(`${folder}: retrying accounts that failed for ${entry.id}`);
    await postTo(folder, entry);
    changed = true;
  } else if (!entry) {
    const due = nowFolder || localMinutes() >= slotMinutes(slot);
    if (!due) { console.log(`${folder}: today's post is at ${slot}.`); saveDb(folder, db); continue; }
    const next = queueOf(folder)[0];
    if (!next) {
      if (!db.runs.some((r) => r.kind === "post" && r.date === date && r.empty)) { addRun(db, { kind: "post", date, ok: false, empty: true, error: "No reel was ready to post today." }); changed = true; }
      console.log(`::warning::${folder}: nothing in the queue to post.`);
    } else {
      const late = localMinutes() - slotMinutes(slot);
      entry = { id: next.id, title: next.title, caption: next.caption, url: next.url, asset: next.asset, madeAt: next.madeAt, date, slot: nowFolder ? "manual" : slot, onTime: !nowFolder && late <= 75, postedAt: new Date().toISOString(), results: [], views: {} };
      db.posts.push(entry);
      removeFromQueue(folder, next.id);
      console.log(`${folder}: posting ${next.id} (${nowFolder ? "right now, by hand" : `slot ${slot}`})`);
      await postTo(folder, entry);
      changed = true;
    }
  } else {
    console.log(`${folder}: already posted today (${entry.id}).`);
  }

  if (changed && entry) {
    const bad = entry.results.filter((r) => !r.permalink);
    if (bad.length) failures++;
    addRun(db, { kind: "post", date, reelId: entry.id, ok: !bad.length, error: bad.length ? bad.map((r) => `${r.handle}: ${r.error || "not posted"}`).join(" | ") : null });
  }
  refreshTiming(db);
  saveDb(folder, db);
}
if (failures) process.exitCode = 1;
