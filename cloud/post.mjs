// Posts each page's next queued reel at that day's chosen time (runs every 30 minutes on GitHub Actions).
//   node cloud/post.mjs                     scheduled run: posts what's due, retries failed accounts
//   node cloud/post.mjs --now <folder>      posts that page's next reel right away (an extra post; today's times still post)
//   node cloud/post.mjs --now <folder> --reel <id> [--accounts k1,k2]   posts that reel (queued or posted before) by hand
// One post per page per day. Every result is written to db/<folder>.json.
import fs from "node:fs";
import path from "node:path";
import { addRun, config, isMadeForKids, loadAccounts, loadDb, localDate, localMinutes, pageAccounts, queueOf, postingOf, refreshTiming, removeFromQueue, ROOT, saveDb, slotsFor, slotMinutes } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] || "" : ""; };
const nowFolder = opt("--now") || null;
const pickReel = opt("--reel") || null;
const pickAccounts = opt("--accounts").split(",").map((s) => s.trim()).filter(Boolean);
if (nowFolder && !config.pages[nowFolder]) { console.error(`::error::Unknown page ${nowFolder}`); process.exit(1); }

const accounts = loadAccounts();
const platforms = {
  instagram: await import("../reels-hub/platforms/instagram.mjs"),
  facebook: await import("../reels-hub/platforms/facebook.mjs"),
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

// Which accounts an entry goes to is fixed when it is first posted. An account added to the page later the same day
// (such as a new Facebook Page) starts with the next reel, instead of getting all of today's reels at once.
const wanted = (folder, entry) => entry.accounts || (entry.results?.length ? entry.results.map((r) => r.account) : pageAccounts(folder));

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
  for (const key of wanted(folder, entry)) {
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

const finished = (folder, entry) => wanted(folder, entry).every((k) => {
  const r = (entry.results || []).find((x) => x.account === k);
  return r && (r.permalink || r.tries >= MAX_TRIES);
});

let failures = 0;
for (const folder of Object.keys(config.pages)) {
  if (nowFolder && folder !== nowFolder) continue;
  const db = loadDb(folder);
  const date = localDate();
  const slots = slotsFor(db, date, postingOf(folder));
  const today = db.posts.filter((p) => p.date === date);
  const touched = [];

  if (pickReel || nowFolder) {
    // By hand from the dashboard: a chosen reel (or the queue's next one) right now. It is an extra post: it
    // doesn't use up one of today's times, and it doesn't count in the time test.
    const queued = pickReel ? queueOf(folder).find((q) => q.id === pickReel) : queueOf(folder)[0];
    const before = pickReel && [...db.posts].reverse().find((p) => p.id === pickReel && p.url);
    const src = queued || before;
    if (!src) { console.log(pickReel ? `::error::${pickReel} has no stored video on GitHub (only reels made here can be posted from here).` : `::warning::${folder}: nothing in the queue to post.`); process.exitCode = pickReel ? 1 : 0; continue; }
    const manual = { id: src.id, title: src.title, caption: src.caption, url: src.url, asset: src.asset, madeAt: src.madeAt, date, slot: "manual", onTime: false, postedAt: new Date().toISOString(), results: [], views: {}, accounts: pickAccounts.length ? pickAccounts : undefined };
    db.posts.push(manual);
    if (queued) removeFromQueue(folder, src.id);
    console.log(`${folder}: posting ${src.id} by hand`);
    await postTo(folder, manual);
    touched.push(manual);
  } else {
    // Retry today's posts whose accounts failed.
    for (const e of today.filter((p) => !finished(folder, p))) { console.log(`${folder}: retrying accounts that failed for ${e.id}`); await postTo(folder, e); touched.push(e); }
    // The latest of today's times that has come and isn't posted yet. Earlier missed times are skipped, so a late
    // run never posts several reels at once.
    const now = localMinutes();
    const scheduledToday = today.filter((p) => p.slot !== "manual").length;
    const due = scheduledToday >= slots.length ? [] : slots.filter((s) => now >= slotMinutes(s) && !today.some((p) => p.slot === s));
    const slot = due.at(-1);
    if (!slot) console.log(`${folder}: today's times ${slots.join(", ")}; ${today.length} posted so far.`);
    else {
      for (const s of due.slice(0, -1)) console.log(`${folder}: skipped ${s} (missed).`);
      const next = queueOf(folder)[0];
      if (!next) {
        if (!db.runs.some((r) => r.kind === "post" && r.date === date && r.slot === slot && r.empty)) { addRun(db, { kind: "post", date, slot, ok: false, empty: true, error: `No reel was ready to post at ${slot}.` }); touched.push(null); }
        console.log(`::warning::${folder}: nothing in the queue to post at ${slot}.`);
      } else {
        const late = now - slotMinutes(slot);
        const entry = { id: next.id, title: next.title, caption: next.caption, url: next.url, asset: next.asset, madeAt: next.madeAt, date, slot, onTime: late <= 75, postedAt: new Date().toISOString(), results: [], views: {}, accounts: pageAccounts(folder) };
        db.posts.push(entry);
        removeFromQueue(folder, next.id);
        console.log(`${folder}: posting ${next.id} (time ${slot})`);
        await postTo(folder, entry);
        touched.push(entry);
      }
    }
  }

  for (const entry of touched.filter(Boolean)) {
    const bad = entry.results.filter((r) => !r.permalink);
    if (bad.length) failures++;
    addRun(db, { kind: "post", date, slot: entry.slot, reelId: entry.id, ok: !bad.length, error: bad.length ? bad.map((r) => `${r.handle}: ${r.error || "not posted"}`).join(" | ") : null });
  }
  refreshTiming(db, folder);
  saveDb(folder, db);
}
if (failures) process.exitCode = 1;
