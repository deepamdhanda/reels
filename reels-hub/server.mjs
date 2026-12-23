// Reels Hub: one local page for every reel in Desktop/Claude. Double-click "Reels Hub" on the Desktop, or `npm start`.
// Listens on this Mac only (127.0.0.1). Tokens stay on the server and are never sent to the page.
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createFolder, setupPrompt, THEMES } from "./lib/folders.mjs";
import { scanFolders } from "./lib/scan.mjs";
import * as store from "./lib/store.mjs";
import { calibratePlan, countApi, usageReport } from "./lib/usage.mjs";
import * as wizard from "./lib/wizard.mjs";
import * as chat from "./lib/chat.mjs";
import * as voices from "./lib/voices.mjs";
import * as maker from "./lib/maker.mjs";
import * as profile from "./lib/profile.mjs";
import * as facebook from "./platforms/facebook.mjs";
import * as instagram from "./platforms/instagram.mjs";
import * as tiktok from "./platforms/tiktok.mjs";
import * as youtube from "./platforms/youtube.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const DATA = store.DATA;
const PORT = +process.env.PORT || 4545;
const ORIGIN = `http://localhost:${PORT}`;
const PLATFORMS = { instagram, facebook, youtube, tiktok };
const ANALYTICS_MAX_AGE = 30 * 60 * 1000;
const today = () => new Date().toLocaleDateString("en-CA");
const postKeyOf = (platform, permalink) => PLATFORMS[platform]?.postKey(permalink) || permalink;

// ---------- notifications ----------
// Every post (from the hub, or from a studio's own daily schedule) and every failure becomes an event.
// The page shows events as browser notifications. The Mac also gets a Notification Centre banner.

const events = [];
let eventSeq = 0;
const macNotify = (title, message) => {
  const safe = (s) => String(s).replace(/["\\]/g, "'").slice(0, 200);
  spawn("osascript", ["-e", `display notification "${safe(message)}" with title "${safe(title)}" sound name "Glass"`], { stdio: "ignore" }).on("error", () => {});
};
const emit = (kind, title, message, link) => {
  events.push({ id: ++eventSeq, t: Date.now(), kind, title, message, link });
  if (events.length > 200) events.shift();
  macNotify(title, message);
};

// Watch the studios' own posting records, so scheduled posts notify too.
const seenPosts = new Set();
const logSizes = new Map();
const watchStudios = (first) => {
  for (const f of scanFolders()) {
    for (const p of f.posted) {
      const key = `${f.name}|${p.permalink}`;
      if (seenPosts.has(key)) continue;
      seenPosts.add(key);
      if (!first) emit("posted", `Posted on @${f.env.INSTAGRAM_USERNAME || f.name}`, `${p.id} is live on Instagram.`, p.permalink);
    }
    const log = path.join(f.dir, ".instagram", "post.log");
    if (!fs.existsSync(log)) continue;
    const size = fs.statSync(log).size;
    const before = logSizes.get(log);
    logSizes.set(log, size);
    if (first || before === undefined || size <= before) continue;
    const fd = fs.openSync(log, "r");
    const buf = Buffer.alloc(size - before);
    fs.readSync(fd, buf, 0, buf.length, before);
    fs.closeSync(fd);
    for (const line of buf.toString("utf8").split("\n").filter((l) => l.includes(" FAILED "))) emit("failed", `Reel not posted (${f.name})`, line.replace(/^\S+ FAILED /, "").slice(0, 180));
  }
};
watchStudios(true);

// Reel-making runs live outside this server; check on them, notify once when each ends, and feed the
// live plan-limit readings they report into the usage meter.
maker.adoptOrphans();
const renderBusy = () => maker.makeJobs().some((x) => x.state === "running" && /Rendering the video|Drawing the pictures/.test(x.step || ""));
// Retry presses wait here while another render runs (one render at a time).
const renderQueue = () => store.load("render-queue.json", []);
const watchMakers = () => {
  const q = renderQueue();
  if (q.length && !renderBusy()) {
    const [next, ...rest] = q;
    store.save("render-queue.json", rest);
    const folder = scanFolders().find((f) => f.name === next.folder);
    if (folder) { try { maker.startRender(folder, next.reelId, next.taskId || null); emit("making", `Rendering ${next.reelId}`, `${next.folder}: retrying the render.`); } catch (e) { emit("failed", `Couldn't start the render (${next.folder})`, e.message); } }
  }
  for (const j of maker.makeJobs()) {
    if (j.limits?.five_hour && j.limits?.seven_day) planFromRun(j.limits);
    if (j.needsRender) {
      // One render at a time: rendering is heavy, and two at once can stall this Mac.
      if (renderBusy()) continue;
      const folder = scanFolders().find((f) => f.name === j.folder);
      if (folder && j.reelId) { try { maker.startRender(folder, j.reelId, j.id); emit("making", `Rendering ${j.reelId}`, `${j.folder}: script, voice and scenes are done; rendering the video now.`); } catch (e) { emit("failed", `Couldn't start the render (${j.folder})`, e.message); } }
      continue;
    }
    if (j.state === "running" || j.notified) continue;
    if (j.state === "done") {
      if (j.ideaId) store.save("ideas.json", store.load("ideas.json", []).filter((i) => i.id !== j.ideaId));
      emit("made", `New reel ready in ${j.folder}`, `${j.reelId || "A new reel"} is rendered. Open Reels Hub to post it.`);
    } else if (j.state === "failed") emit("failed", `Couldn't make the next reel (${j.folder})`, j.step);
    else if (j.state === "interrupted") emit("failed", `Reel making stopped in ${j.folder}`, "It was cut off. Press Continue in Reels Hub to pick up where it stopped.");
    maker.markNotified(j.id);
  }
};
let lastLimits = 0;
const planFromRun = (w) => {
  if (!w.t || w.t <= lastLimits) return;
  lastLimits = w.t;
  const cal = store.load("plan-calibration.json", { readings: [] });
  if ((cal.readings.at(-1)?.t || 0) >= w.t) return;
  calibratePlan({ fiveHour: Math.round(w.five_hour.utilization * 100), weekly: Math.round(w.seven_day.utilization * 100), fiveHourResetsAt: new Date(w.five_hour.resetsAt * 1000).toISOString(), weeklyResetsAt: new Date(w.seven_day.resetsAt * 1000).toISOString(), t: w.t, source: "Claude (reported during a Make next run)" });
};
setInterval(() => { try { watchMakers(); } catch {} }, 10000);
setInterval(() => { try { watchStudios(false); } catch {} }, 60000);

// ---------- accounts, analytics and the posting ledger ----------

// Accounts read from a studio's .env can't be deleted from here (the studio's own daily schedule needs them),
// so disconnecting one hides it from the hub instead. settings.hiddenAccounts holds those keys.
const everyAccount = (folders) => Object.values(PLATFORMS).flatMap((p) => p.accountsFrom(folders, store.storedAccounts()));
const hiddenKeys = () => new Set(store.load("settings.json", {}).hiddenAccounts || []);
const allAccounts = (folders) => { const h = hiddenKeys(); return everyAccount(folders).filter((a) => !h.has(a.key)); };
let analytics = store.load("analytics.json", { at: 0, accounts: {}, errors: {} });
let refreshing = null;

const refreshAnalytics = async () => {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const next = { at: Date.now(), accounts: {}, errors: {} };
    await Promise.all(allAccounts(scanFolders()).map(async (a) => {
      try {
        next.accounts[a.key] = await PLATFORMS[a.platform].fetchAccount(a);
        countApi(a.platform, "reads", next.accounts[a.key].apiCalls || 1);
      }
      catch (e) { next.errors[a.key] = e.message; if (analytics.accounts[a.key]) next.accounts[a.key] = analytics.accounts[a.key]; }
    }));
    analytics = next;
    store.save("analytics.json", analytics);
  })().finally(() => { refreshing = null; });
  return refreshing;
};

// A Google Client ID pasted into the Instagram slot (or the other way round) can't log anyone in. Catch the obvious mix-ups.
const credsLookRight = (platformId, id) => !id ? false
  : platformId === "instagram" || platformId === "facebook" ? /^\d{6,20}$/.test(id)
  : platformId === "youtube" ? /\.apps\.googleusercontent\.com$/.test(id)
  : true;

// ---------- login status: is each account's saved login still accepted? ----------
// "expired" means the platform refused the login itself (expired, revoked, password changed): only a reconnect fixes it.
// "error" is anything else (network, rate limit, platform down), which usually clears by itself.
const LOGIN_REFUSED = /expired|revoked|invalid_grant|invalid_token|access_token_invalid|session has|validating access token|not authorized|password|unauthorized|\(401\)|Token belongs to/i;
let logins = {};
let checkingLogins = null;
const checkLogins = () => {
  if (checkingLogins) return checkingLogins;
  checkingLogins = (async () => {
    const next = {};
    await Promise.all(allAccounts(scanFolders()).map(async (a) => {
      try { await PLATFORMS[a.platform].checkLogin(a); next[a.key] = { state: "ok", at: Date.now() }; }
      catch (e) { next[a.key] = { state: LOGIN_REFUSED.test(e.message) ? "expired" : "error", reason: e.message.slice(0, 240), at: Date.now() }; }
    }));
    for (const [key, s] of Object.entries(next)) {
      if (s.state === "expired" && logins[key]?.state !== "expired") emit("failed", `Login expired: ${key.split(":")[0]} @${allAccounts(scanFolders()).find((a) => a.key === key)?.handle || key}`, "Open Reels Hub and click Reconnect next to the account.");
    }
    logins = next;
  })().finally(() => { checkingLogins = null; });
  return checkingLogins;
};
setTimeout(() => checkLogins().catch(() => {}), 3000);
setInterval(() => checkLogins().catch(() => {}), 15 * 60e3);

const ledger = () => store.load("posts.json", []);
const settings = () => store.load("settings.json", { defaults: {} });
const ownKeyOf = (f) => (f.env.INSTAGRAM_USERNAME ? `instagram:${f.env.INSTAGRAM_USERNAME.replace(/^@/, "").toLowerCase()}` : null);

/** A folder's default accounts (one or more; older settings hold a single key). Unset: the folder's own account. */
const defaultAccountsFor = (folder, accounts) => {
  const chosen = settings().defaults[folder.name];
  const keys = chosen === undefined ? [ownKeyOf(folder)] : Array.isArray(chosen) ? chosen : [chosen];
  return keys.filter((k) => k && accounts.some((a) => a.key === k));
};

/** Quick pointers from the numbers, offered as one-click notes in the New reel dialog. */
const suggestionsFor = (reels) => {
  const posted = reels.filter((r) => r.posts.some((p) => p.metrics));
  if (posted.length < 2) return [];
  const views = (r) => r.posts.reduce((t, p) => t + (p.metrics?.views || 0), 0);
  const sorted = [...posted].sort((a, b) => views(b) - views(a));
  const avg = sorted.reduce((t, r) => t + views(r), 0) / sorted.length;
  const out = [];
  const top = sorted[0];
  if (views(top) > avg * 1.3) out.push(`"${top.title}" got ${views(top)} views, ${(views(top) / avg).toFixed(1)}x this folder's average. Make more like it.`);
  if (sorted.length >= 4) out.push(`Your weakest: "${sorted.at(-1).title}" (${views(sorted.at(-1))} views). Avoid repeating its hook style.`);
  const shares = (r) => r.posts.reduce((t, p) => t + (p.metrics?.shares || 0), 0);
  const sharer = [...posted].sort((a, b) => shares(b) - shares(a))[0];
  if (shares(sharer) > 2) out.push(`"${sharer.title}" was shared ${shares(sharer)} times. Lean into shareable "send this to a friend" topics.`);
  return out;
};

const buildState = () => {
  const folders = scanFolders();
  const accounts = allAccounts(folders);
  const hubPosts = ledger();
  const ideas = store.load("ideas.json", []);
  const creds = store.credentials();
  const running = [...jobs.values()].filter((j) => j.state === "running" || j.state === "paused");
  const jobsNow = maker.makeJobs();
  const queuedNow = renderQueue();
  return {
    analyticsAt: analytics.at,
    analyticsErrors: analytics.errors,
    lastEvent: eventSeq,
    themes: Object.fromEntries(Object.entries(THEMES).map(([k, t]) => [k, { name: t.name, colors: t.colors }])),
    platforms: Object.values(PLATFORMS).map((p) => ({ ...p.platform, hasCredentials: !!creds[p.platform.id]?.clientId, credentialsLookRight: credsLookRight(p.platform.id, creds[p.platform.id]?.clientId), redirect: `${ORIGIN}/oauth/${p.platform.id}/callback` })),
    accounts: accounts.map((a) => ({ key: a.key, platform: a.platform, handle: a.handle, homeFolder: a.homeFolder, removable: true, profile: analytics.accounts[a.key]?.profile || null, login: logins[a.key] || { state: "checking" } })),
    hiddenAccounts: everyAccount(folders).filter((a) => hiddenKeys().has(a.key)).map((a) => ({ key: a.key, platform: a.platform, handle: a.handle, homeFolder: a.homeFolder })),
    folders: folders.map((f) => {
      const ownKey = ownKeyOf(f);
      const reels = f.reels.map((r) => {
        const seen = new Set();
        const posts = [
          ...f.posted.filter((p) => p.id === r.id).map((p) => ({ account: ownKey, platform: "instagram", permalink: p.permalink, at: p.at, via: "studio" })),
          ...hubPosts.filter((p) => p.folder === f.name && p.reelId === r.id),
        ].filter((p) => {
          const code = postKeyOf(p.platform, p.permalink);
          if (seen.has(code)) return false;
          seen.add(code);
          return true;
        }).map((p) => {
          const live = analytics.accounts[p.account]?.posts?.[postKeyOf(p.platform, p.permalink)];
          const known = analytics.accounts[p.account] && postKeyOf(p.platform, p.permalink);
          return { ...p, handle: accounts.find((a) => a.key === p.account)?.handle || p.account?.split(":")[1], metrics: live?.metrics || null, privacy: live?.privacy, removed: known && !live ? true : undefined };
        });
        const posting = running.filter((j) => j.folder === f.name && j.reelId === r.id).map((j) => ({ account: j.account, id: j.id, state: j.state, live: !!j.live }));
        const status = posts.length ? "posted" : !r.video ? "no-video" : !r.caption ? "no-caption" : "ready";
        const job = !r.video ? jobsNow.find((j) => j.folder === f.name && j.reelId === r.id && j.state === "running") : null;
        const retry = !r.video ? { busy: job ? job.step || "Working" : queuedNow.some((q) => q.folder === f.name && q.reelId === r.id) ? "Waiting for another render" : null, can: f.kind === "remotion" } : null;
        return { retry, id: r.id, title: r.title, caption: r.caption, note: r.note, hasVideo: !!r.video, archived: !!r.video?.archived, version: r.video?.version || null, status, queued: f.queue.includes(r.id), posts, posting };
      });
      const vs = store.load("settings.json", {}).voices?.[f.name];
      const voice = f.env.VOICE_PROVIDER === "edge" ? { name: "Free Edge voice", provider: "edge" } : !f.env.ELEVENLABS_VOICE_ID ? { name: "Sarah (ElevenLabs default, English)", isDefault: true } : { name: vs?.id === f.env.ELEVENLABS_VOICE_ID ? vs.name : Object.values(store.load("settings.json", {}).voices || {}).find((v) => v.id === f.env.ELEVENLABS_VOICE_ID)?.name || f.env.ELEVENLABS_VOICE_ID };
      const mk = maker.currentFor(f.name);
      const making = mk && (mk.state === "running" || mk.canContinue || Date.now() - (mk.endedAt || 0) < 2 * 3600e3) ? mk : null;
      const pic = profile.pictureFile(f);
      return { name: f.name, handle: f.env.INSTAGRAM_USERNAME || null, voice, making, picture: pic ? Math.round(fs.statSync(pic).mtimeMs) : null, defaultAccounts: defaultAccountsFor(f, accounts), reels, ideas: ideas.filter((i) => i.folder === f.name), suggestions: suggestionsFor(reels) };
    }),
  };
};

// ---------- posting jobs ----------

const jobs = new Map();

const startPost = (folderName, reelId, accountKey, options = {}) => {
  const folders = scanFolders();
  const folder = folders.find((f) => f.name === folderName) || (() => { throw new Error("Unknown folder."); })();
  const reel = folder.reels.find((r) => r.id === reelId) || (() => { throw new Error("Unknown reel."); })();
  const account = allAccounts(folders).find((a) => a.key === accountKey) || (() => { throw new Error("That account is not connected."); })();
  if ([...jobs.values()].some((j) => (j.state === "running" || j.state === "paused") && j.folder === folderName && j.reelId === reelId && j.account === accountKey)) throw new Error("Already posting this reel to that account.");
  const problems = instagram.checkReel(reel.video?.file, reel.caption);
  if (problems.length) throw new Error(`Not ready: ${problems.join("; ")}.`);

  const platformName = PLATFORMS[account.platform].platform.name;
  const job = { id: crypto.randomUUID(), folder: folderName, reelId, title: reel.title, account: accountKey, platform: account.platform, handle: account.handle, state: "running", log: [], startedAt: Date.now() };
  const log = (line) => job.log.push({ t: Date.now(), line });
  jobs.set(job.id, job);
  log("Checked the video and caption: OK.");
  // Upload progress: bytes sent, total, and speed over the last few seconds (for the progress bar).
  const samples = [];
  const onProgress = (sent, total) => {
    const now = Date.now();
    samples.push([now, sent]);
    while (samples.length > 2 && now - samples[0][0] > 5000) samples.shift();
    const [t0, s0] = samples[0];
    const speed = now > t0 ? ((sent - s0) / (now - t0)) * 1000 : 0;
    job.progress = { sent, total, speed: Math.round(speed), at: now, done: sent >= total };
  };
  // Pause and cancel: the platform calls gate() while uploading and before the step that makes the post live.
  // A pause holds there; a cancel throws, which ends the upload, so nothing goes live.
  const cancelled = () => Object.assign(new Error("Cancelled. Nothing was posted."), { cancelled: true });
  const gate = async () => {
    if (job.cancelled) throw cancelled();
    if (job.paused) job.pausedInAttempt = true;
    while (job.paused) { await new Promise((r) => setTimeout(r, 400)); if (job.cancelled) throw cancelled(); }
  };
  const opts = { ...options, madeForKids: !!settings().madeForKids?.[accountKey], aiGenerated: !!reel.note?.startsWith("AI-generated"), onProgress, gate, goingLive: () => { job.live = true; } };
  const attempt = async () => {
    for (let restarts = 0; ; restarts++) {
      job.pausedInAttempt = false;
      try { return await PLATFORMS[account.platform].publish(account, reel.video.file, reel.caption, log, opts); }
      catch (e) {
        if (job.cancelled) throw cancelled();
        // A long pause can make the platform drop the upload connection: start the upload again after the resume.
        if (job.pausedInAttempt && !job.live && restarts < 3) { log("The upload connection dropped during the pause. Starting the upload again…"); samples.length = 0; job.progress = null; await gate(); continue; }
        throw e;
      }
    }
  };
  attempt().then((permalink) => {
    const entry = { folder: folderName, reelId, platform: account.platform, account: accountKey, permalink, at: new Date().toISOString(), via: "hub" };
    store.save("posts.json", [...ledger(), entry]);
    // Posting to the studio's own Instagram account also goes in its state.json, so its daily schedule
    // knows a reel went out today and drops it from the queue.
    const statePath = path.join(folder.dir, ".instagram", "state.json");
    if (ownKeyOf(folder) === accountKey && fs.existsSync(statePath)) {
      seenPosts.add(`${folder.name}|${permalink}`); // the hub notifies for this one itself
      const state = JSON.parse(fs.readFileSync(statePath, "utf8"));
      state.queue = (state.queue || []).filter((q) => q.id !== reelId);
      state.posted = [...(state.posted || []), { id: reelId, date: today(), permalink, at: entry.at }];
      fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
      fs.appendFileSync(path.join(folder.dir, ".instagram", "post.log"), `${entry.at} PUBLISHED ${reelId} ${permalink} (from Reels Hub)\n`);
      logSizes.set(path.join(folder.dir, ".instagram", "post.log"), fs.statSync(path.join(folder.dir, ".instagram", "post.log")).size);
    }
    countApi(account.platform, "posts");
    job.state = "done";
    job.permalink = permalink;
    log(`Published: ${permalink}`);
    emit("posted", `Posted on ${platformName} @${account.handle}`, `${reel.title} is live.`, permalink);
    refreshAnalytics().catch(() => {});
  }).catch((e) => {
    if (e.cancelled) { job.state = "cancelled"; log(e.message); return; }
    job.state = "failed";
    log(`Stopped: ${e.message}`);
    emit("failed", `Not posted to @${account.handle}`, `${reel.title}: ${e.message}`);
  });
  return job;
};

// ---------- connecting accounts (OAuth) ----------

const pendingAuth = new Map(); // state -> { platform, pkce, at }
const tokenLookups = new Map(); // id -> { at, accounts (with tokens) }: a pasted token's accounts, waiting for the user to tick which to keep

const startAuth = (platformId) => {
  const p = PLATFORMS[platformId];
  const creds = store.credentials()[platformId];
  if (!p || !creds?.clientId || !creds?.clientSecret) throw new Error("Save the app credentials first.");
  const state = crypto.randomBytes(16).toString("hex");
  const pkce = p.makePkce ? p.makePkce() : null;
  pendingAuth.set(state, { platform: platformId, pkce, at: Date.now() });
  return p.authUrl(creds, state, `${ORIGIN}/oauth/${platformId}/callback`, pkce);
};

/**
 * An account that also lives in a studio's .env (that studio's own daily schedule posts with it) gets its new token
 * written there too, whichever way it was connected. Otherwise the studio keeps posting with the old, expired one.
 * Returns the folders whose .env was updated.
 */
const syncStudioEnv = (accounts) => {
  const folders = scanFolders();
  const homes = new Map(everyAccount(folders).filter((a) => a.homeFolder).map((a) => [a.key, a.homeFolder]));
  const updated = [];
  for (const a of accounts) {
    if (a.platform !== "instagram" || !a.token) continue;
    const folder = folders.find((f) => f.name === homes.get(a.key));
    if (!folder) continue;
    const envFile = path.join(folder.dir, ".env");
    let env = fs.readFileSync(envFile, "utf8");
    const line = (k) => new RegExp(`^${k}=.*$`, "m");
    const put = (k, v) => { env = line(k).test(env) ? env.replace(line(k), () => `${k}=${v}`) : `${env.trimEnd()}\n${k}=${v}\n`; };
    put("INSTAGRAM_ACCESS_TOKEN", a.token);
    put("INSTAGRAM_ACCOUNT_ID", a.accountId);
    fs.writeFileSync(envFile, env.endsWith("\n") ? env : `${env}\n`, { mode: 0o600 });
    updated.push(folder.name);
  }
  return updated;
};

const finishAuth = async (platformId, query) => {
  const pending = pendingAuth.get(query.state);
  pendingAuth.delete(query.state);
  if (!pending || pending.platform !== platformId || Date.now() - pending.at > 15 * 60 * 1000) throw new Error("This login link expired. Start Connect again.");
  if (query.error) throw new Error(query.error_description || query.error);
  const creds = store.credentials()[platformId];
  const accounts = await PLATFORMS[platformId].handleCallback(creds, query, `${ORIGIN}/oauth/${platformId}/callback`, pending.pkce);
  store.upsertAccounts(accounts);
  syncStudioEnv(accounts);
  refreshAnalytics().catch(() => {}); checkLogins().catch(() => {});
  return accounts;
};

// ---------- new reels and Claude ----------

const triggerFor = (folder, format) => {
  const md = fs.existsSync(path.join(folder.dir, "CLAUDE.md")) ? fs.readFileSync(path.join(folder.dir, "CLAUDE.md"), "utf8") : "";
  if (/quiz|puzzle/i.test(format || "") && /puzzle reel banao/i.test(md)) return "puzzle reel banao";
  return md.match(/^- `([^`:]+reel banao):/m)?.[1] || "reel banao";
};

const reelPrompt = (folder, idea) => [
  `${triggerFor(folder, idea.format)}: ${idea.idea}`,
  idea.format ? `Format: ${idea.format}` : null,
  idea.notes ? `\nMy notes and recommendations for this reel${idea.savedToStrategy ? " (I've also added them to STRATEGY.md for future reels)" : ""}:\n${idea.notes}` : null,
  `\nThis is for the folder Desktop/Claude/${folder.name}${folder.env.INSTAGRAM_USERNAME ? ` (@${folder.env.INSTAGRAM_USERNAME})` : ""}. Follow its CLAUDE.md workflow, including the script approval gate.`,
].filter(Boolean).join("\n");

const appendStrategy = (folder, notes) => {
  const file = path.join(folder.dir, "STRATEGY.md");
  const head = fs.existsSync(file) ? "" : `# ${folder.name}: content strategy\n`;
  fs.appendFileSync(file, `${head}\n## Notes from Reels Hub (${today()})\n\n${notes.trim()}\n`);
};

const openClaude = () => spawn("open", ["-a", "Claude"], { stdio: "ignore" }).on("error", () => {});

// ---------- media ----------

const thumbFor = (folderName, reelId) => {
  const folder = scanFolders().find((f) => f.name === folderName);
  const reel = folder?.reels.find((r) => r.id === reelId);
  if (!reel) return null;
  if (reel.cover) return reel.cover;
  if (!reel.video) return null;
  const stat = fs.statSync(reel.video.file);
  const out = path.join(DATA, "thumbs", `${folderName}__${reelId}__${Math.round(stat.mtimeMs)}.jpg`);
  if (!fs.existsSync(out)) spawnSync("ffmpeg", ["-v", "error", "-ss", "2", "-i", reel.video.file, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", "-y", out]);
  return fs.existsSync(out) ? out : null;
};

const sendFile = (req, res, file, type) => {
  const size = fs.statSync(file).size;
  const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const start = range[1] ? +range[1] : 0;
    const end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
    res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes", "Cache-Control": "max-age=300" });
  fs.createReadStream(file).pipe(res);
};

// ---------- http ----------

const STATIC = { "/": "index.html", "/app.js": "app.js", "/styles.css": "styles.css" };
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };
const json = (res, code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
const body = (req) => new Promise((resolve) => { let s = ""; req.on("data", (c) => (s += c)); req.on("end", () => { try { resolve(JSON.parse(s || "{}")); } catch { resolve({}); } }); });
const redirect = (res, to) => { res.writeHead(302, { Location: to }); res.end(); };
const findFolder = (name) => scanFolders().find((f) => f.name === name) || (() => { throw new Error("Unknown folder."); })();

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname;
  try {
    // Only this page may call the API: refuse writes coming from other sites.
    if (req.method === "POST" && req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin)) return json(res, 403, { error: "Forbidden origin." });
    if (STATIC[p]) { res.writeHead(200, { "Content-Type": TYPES[path.extname(STATIC[p])], "Cache-Control": "no-cache" }); return res.end(fs.readFileSync(path.join(HERE, "public", STATIC[p]))); }
    if (p === "/api/state") {
      if (Date.now() - analytics.at > ANALYTICS_MAX_AGE) refreshAnalytics().catch(() => {});
      return json(res, 200, buildState());
    }
    if (p === "/api/usage") return json(res, 200, await usageReport({ force: url.searchParams.get("force") === "1" }));
    if (p === "/api/usage/calibrate" && req.method === "POST") {
      const b = await body(req);
      if (!(+b.fiveHour >= 0) || !(+b.weekly >= 0)) return json(res, 400, { error: "Type both percentages." });
      return json(res, 200, calibratePlan(b));
    }
    if (p === "/api/settings/currency" && req.method === "POST") {
      const { usdInr } = await body(req);
      const s = settings();
      s.usdInr = +usdInr > 0 ? +usdInr : null;
      store.save("settings.json", s);
      return json(res, 200, { ok: true });
    }
    if (p === "/api/events")return json(res, 200, events.filter((e) => e.id > +(url.searchParams.get("since") || 0)));
    if (p === "/api/notify-test" && req.method === "POST") { emit("test", "Reels Hub", "Notifications are working."); return json(res, 200, { ok: true }); }
    if (p === "/api/accounts/check" && req.method === "POST") { await checkLogins(); return json(res, 200, { ok: true, logins }); }
    if (p === "/api/analytics/refresh" && req.method === "POST") { await refreshAnalytics(); return json(res, 200, { ok: true, at: analytics.at, errors: analytics.errors }); }
    if (p === "/api/check") {
      const reel = scanFolders().find((f) => f.name === url.searchParams.get("folder"))?.reels.find((r) => r.id === url.searchParams.get("id"));
      return json(res, 200, { problems: reel ? instagram.checkReel(reel.video?.file, reel.caption) : ["unknown reel"] });
    }
    if (p === "/api/settings" && req.method === "POST") {
      const { folder, defaultAccount, defaultAccounts } = await body(req);
      const s = settings();
      s.defaults[folder] = Array.isArray(defaultAccounts) ? [...new Set(defaultAccounts.filter((k) => typeof k === "string"))] : defaultAccount ? [defaultAccount] : [];
      store.save("settings.json", s);
      return json(res, 200, { ok: true });
    }
    if (p === "/api/post" && req.method === "POST") {
      const { folder, id, accounts, options } = await body(req);
      if (!Array.isArray(accounts) || !accounts.length) return json(res, 400, { error: "Choose at least one account." });
      const started = [];
      const errors = [];
      for (const key of accounts) { try { started.push(startPost(folder, id, key, options?.[key]).id); } catch (e) { errors.push(`${key.split(":")[1]}: ${e.message}`); } }
      return json(res, started.length ? 200 : 400, { jobs: started, errors, error: started.length ? undefined : errors.join(" ") });
    }
    // Everything going on, for the Tasks panel: reel making (Claude + hub render), posts, and recent history.
    if (p === "/api/tasks") {
      const tasks = [];
      for (const j of maker.makeJobs()) tasks.push({ key: `task-${j.id}`, id: j.id, kind: j.state === "running" && j.step === "Drawing the pictures" ? "draw" : j.kind === "render" || (j.stages || []).includes("Rendering the video") ? "render" : "make", folder: j.folder, title: j.reelId || j.idea || "Next reel", state: j.state === "interrupted" || j.state === "stopped" ? "paused" : j.state, step: j.step, startedAt: j.startedAt, endedAt: j.endedAt, lastActivity: j.lastActivity, output: j.output || null, stages: j.stages, stalled: j.stalled, canContinue: j.canContinue || j.canRerender });
      for (const h of maker.history()) if (!maker.makeJobs().some((j) => j.id === h.id)) tasks.push({ key: `hist-${h.folder}-${h.id}-${h.reelId}`, kind: "make", folder: h.folder, title: h.reelId || h.idea || "Reel", state: h.state === "interrupted" || h.state === "stopped" ? "paused" : h.state, step: h.step, startedAt: h.startedAt, endedAt: h.endedAt });
      for (const j of jobs.values()) tasks.push({ key: `post-${j.id}`, id: j.id, live: !!j.live, kind: "post", folder: j.folder, title: j.title, account: j.handle, platform: j.platform, state: j.state, progress: j.state === "running" || j.state === "paused" ? j.progress || null : null, step: j.log.at(-1)?.line || "", startedAt: j.startedAt, endedAt: j.state === "running" || j.state === "paused" ? null : j.log.at(-1)?.t, permalink: j.permalink });
      const seen = new Set(tasks.filter((t) => t.kind === "post").map((t) => t.permalink).filter(Boolean));
      const handles = Object.fromEntries(allAccounts(scanFolders()).map((a) => [a.key, a.handle]));
      for (const x of ledger().slice(-15)) if (!seen.has(x.permalink)) tasks.push({ key: `posted-${x.permalink}`, kind: "post", folder: x.folder, title: x.reelId, account: handles[x.account] || x.account?.split(":")[1], platform: x.platform, state: "done", step: "Posted", startedAt: Date.parse(x.at), endedAt: Date.parse(x.at), permalink: x.permalink });
      return json(res, 200, tasks.sort((a, b) => (b.endedAt || b.lastActivity || Date.now()) - (a.endedAt || a.lastActivity || Date.now())));
    }
    // Pause, resume or cancel an upload
    const pj = p.match(/^\/api\/post\/(pause|resume|cancel)$/);
    if (pj && req.method === "POST") {
      const { id } = await body(req);
      const job = jobs.get(id);
      if (!job) return json(res, 404, { error: "That upload isn't running any more." });
      if (job.state !== "running" && job.state !== "paused") return json(res, 400, { error: "That upload has already finished." });
      if (job.live) return json(res, 409, { error: "Too late: it's already going live." });
      const say = (line) => job.log.push({ t: Date.now(), line });
      if (pj[1] === "pause") { job.paused = true; job.state = "paused"; job.pausedAt = Date.now(); say("Paused. Nothing goes live until you resume."); }
      if (pj[1] === "resume") { job.paused = false; job.state = "running"; say("Resumed."); }
      if (pj[1] === "cancel") { job.cancelled = true; job.paused = false; job.state = "cancelled"; say("Cancelled. Nothing was posted."); }
      return json(res, 200, { ok: true, state: job.state });
    }
    if (p === "/api/jobs") return json(res, 200, [...jobs.values()].sort((a, b) => b.startedAt - a.startedAt));

    // Connect accounts
    if (p === "/api/connect/credentials" && req.method === "POST") {
      const { platform, clientId, clientSecret, audited } = await body(req);
      if (!PLATFORMS[platform]) return json(res, 400, { error: "Unknown platform." });
      if (!clientId?.trim() || !clientSecret?.trim()) return json(res, 400, { error: "Both fields are needed." });
      if (!credsLookRight(platform, clientId.trim())) return json(res, 400, { error: platform === "instagram"
        ? (/googleusercontent/.test(clientId) ? "That's a Google Client ID (it belongs in the YouTube tab). " : "") + "A Meta App ID is only digits: developers.facebook.com/apps > your app > App settings > Basic."
        : "A Google Client ID ends in .apps.googleusercontent.com: console.cloud.google.com > APIs & Services > Credentials." });
      store.setCredentials(platform, { clientId: clientId.trim(), clientSecret: clientSecret.trim(), audited: !!audited });
      return json(res, 200, { ok: true });
    }
    if (p === "/api/accounts/remove" && req.method === "POST") {
      const { key } = await body(req);
      const acct = everyAccount(scanFolders()).find((a) => a.key === key);
      if (!acct) return json(res, 404, { error: "That account isn't connected." });
      const s = settings();
      if (acct.homeFolder) s.hiddenAccounts = [...new Set([...(s.hiddenAccounts || []), key])];
      else store.removeAccount(key);
      for (const [folder, k] of Object.entries(s.defaults || {})) {
        const left = (Array.isArray(k) ? k : [k]).filter((x) => x && x !== key);
        if (left.length) s.defaults[folder] = left; else delete s.defaults[folder];
      }
      store.save("settings.json", s);
      delete analytics.accounts[key]; delete analytics.errors[key];
      return json(res, 200, { ok: true, hidden: !!acct.homeFolder });
    }
    if (p === "/api/accounts/restore" && req.method === "POST") {
      const { key } = await body(req);
      const s = settings();
      s.hiddenAccounts = (s.hiddenAccounts || []).filter((k) => k !== key);
      store.save("settings.json", s);
      refreshAnalytics().catch(() => {});
      return json(res, 200, { ok: true });
    }
    // Paste a token: step 1 lists the accounts behind it (tokens stay here), step 2 stores the ticked ones.
    if (p === "/api/connect/token" && req.method === "POST") {
      const { token } = await body(req);
      try {
        const found = await instagram.fromToken(store.credentials().instagram, token);
        const id = crypto.randomBytes(12).toString("hex");
        tokenLookups.set(id, { at: Date.now(), accounts: found.accounts });
        for (const [k, v] of tokenLookups) if (Date.now() - v.at > 15 * 60e3) tokenLookups.delete(k);
        const folders = scanFolders();
        const current = new Map(everyAccount(folders).map((a) => [a.key, a]));
        const hidden = hiddenKeys();
        return json(res, 200, {
          id, owner: found.owner, swapped: found.swapped, canSwap: found.canSwap, pageToken: found.pageToken, expiresAt: found.expiresAt,
          accounts: found.accounts.map((a) => {
            const now = current.get(a.key);
            return { key: a.key, handle: a.handle, page: a.page, picture: a.picture, followers: a.followers,
              status: !now ? "new" : hidden.has(a.key) ? "disconnected" : "connected", homeFolder: now?.homeFolder || null };
          }),
        });
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    if (p === "/api/connect/token/save" && req.method === "POST") {
      const { id, keys } = await body(req);
      const look = tokenLookups.get(id);
      if (!look || Date.now() - look.at > 15 * 60e3) return json(res, 400, { error: "This check expired. Paste the token again." });
      const pick = look.accounts.filter((a) => (keys || []).includes(a.key));
      if (!pick.length) return json(res, 400, { error: "Tick at least one account." });
      const folders = scanFolders();
      const envUpdated = syncStudioEnv(pick);
      store.upsertAccounts(pick.map(({ picture, followers, ...a }) => a));
      const s = settings();
      s.hiddenAccounts = (s.hiddenAccounts || []).filter((k) => !pick.some((a) => a.key === k));
      store.save("settings.json", s);
      tokenLookups.delete(id);
      refreshAnalytics().catch(() => {}); checkLogins().catch(() => {});
      return json(res, 200, { ok: true, saved: pick.map((a) => a.handle), envUpdated });
    }
    const oauth = p.match(/^\/oauth\/(instagram|facebook|youtube|tiktok)\/(start|callback)$/);
    if (oauth) {
      const [, platformId, step] = oauth;
      if (step === "start") {
        try { return redirect(res, startAuth(platformId)); } catch (e) { return redirect(res, `/?connect_error=${encodeURIComponent(e.message)}`); }
      }
      try {
        const added = await finishAuth(platformId, Object.fromEntries(url.searchParams));
        return redirect(res, `/?connected=${encodeURIComponent(added.map((a) => a.handle).join(", "))}&platform=${platformId}`);
      } catch (e) { return redirect(res, `/?connect_error=${encodeURIComponent(e.message)}`); }
    }

    // New reels (ideas) and folders
    if (p === "/api/ideas" && req.method === "POST") {
      const { folder: name, idea, format, notes, saveToStrategy } = await body(req);
      const folder = findFolder(name);
      if (!idea?.trim()) return json(res, 400, { error: "Write the reel idea first." });
      const entry = { id: crypto.randomUUID(), folder: name, idea: idea.trim(), format: format || "", notes: notes?.trim() || "", savedToStrategy: !!(saveToStrategy && notes?.trim()), at: new Date().toISOString() };
      if (entry.savedToStrategy) appendStrategy(folder, entry.notes);
      store.save("ideas.json", [...store.load("ideas.json", []), entry]);
      return json(res, 200, { idea: entry, prompt: reelPrompt(folder, entry) });
    }
    if (p === "/api/ideas/prompt") {
      const idea = store.load("ideas.json", []).find((i) => i.id === url.searchParams.get("id"));
      if (!idea) return json(res, 404, { error: "Idea not found." });
      return json(res, 200, { prompt: reelPrompt(findFolder(idea.folder), idea) });
    }
    if (p === "/api/ideas/remove" && req.method === "POST") {
      const { id } = await body(req);
      store.save("ideas.json", store.load("ideas.json", []).filter((i) => i.id !== id));
      return json(res, 200, { ok: true });
    }
    if (p === "/api/open-claude" && req.method === "POST") { openClaude(); return json(res, 200, { ok: true }); }
    // Page profile per folder (picture, name, bio), saved in the folder for reuse
    if (p.startsWith("/api/profile")) {
      const b = req.method === "POST" ? await body(req) : Object.fromEntries(url.searchParams);
      const folders = scanFolders();
      const folder = folders.find((f) => f.name === b.folder);
      if (!folder) return json(res, 400, { error: "Unknown folder." });
      try {
        if (p === "/api/profile" && req.method === "GET") {
          const own = ownKeyOf(folder);
          const live = own ? analytics.accounts[own]?.profile || null : null;
          return json(res, 200, { ...profile.readProfile(folder), niche: profile.nicheOf(folder), live: live && { handle: live.handle, name: live.name || "", bio: live.bio || "", website: live.website || "", picture: live.picture || null, followers: live.followers } });
        }
        if (p === "/api/profile" && req.method === "POST") return json(res, 200, profile.saveProfile(folder, b));
        if (p === "/api/profile/generate" && req.method === "POST") {
          const session = crypto.createHash("sha1").update(`profile|${folder.name}|${Date.now()}`).digest("hex").slice(0, 16);
          const out = await wizard.makeProfile(folders, { session, niche: b.niche || profile.nicheOf(folder), language: b.language || "Hinglish", handle: folder.env.INSTAGRAM_USERNAME || b.handle || folder.name, name: b.name || folder.name, part: b.part, themeColors: b.themeColors });
          return json(res, 200, out);
        }
        if (p === "/api/profile/picture" && req.method === "POST") {
          const m = String(b.from || "").match(/^\/media\/wizard\/([a-f0-9]{16})\/(avatar-\d+\.png)$/);
          if (!m) return json(res, 400, { error: "Bad picture." });
          profile.setPicture(folder, path.join(wizard.WIZ_DIR, m[1], m[2]));
          return json(res, 200, { ok: true });
        }
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    const profMedia = p.match(/^\/media\/profile\/([^/]+)$/);
    if (profMedia) {
      const folder = scanFolders().find((f) => f.name === decodeURIComponent(profMedia[1]));
      const file = folder && profile.pictureFile(folder);
      if (!file) { res.writeHead(404); return res.end(); }
      const ext = path.extname(file).slice(1).toLowerCase();
      res.writeHead(200, { "Content-Type": ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`, "Cache-Control": "no-cache" });
      return fs.createReadStream(file).pipe(res);
    }
    // Post next: the folder's next ready reel (its queue first, then the oldest rendered) to every default account
    if (p === "/api/post-next") {
      const st = buildState();
      const name = req.method === "POST" ? (await body(req)) : Object.fromEntries(url.searchParams);
      const f = st.folders.find((x) => x.name === name.folder);
      if (!f) return json(res, 400, { error: "Unknown folder." });
      if (!f.defaultAccounts.length) return json(res, 400, { error: "This folder has no default account. Pick them in \"Default accounts\" at the top first." });
      const raw = scanFolders().find((x) => x.name === f.name);
      const mtime = (id) => { try { return fs.statSync(raw.reels.find((r) => r.id === id).video.file).mtimeMs; } catch { return Infinity; } };
      const ready = f.reels.filter((r) => r.status === "ready" && !r.posting.length);
      const next = [...ready.filter((r) => r.queued).sort((a, b) => f.reels.indexOf(a) - f.reels.indexOf(b)), ...ready.filter((r) => !r.queued).sort((a, b) => mtime(a.id) - mtime(b.id))][0];
      if (!next) return json(res, 400, { error: "Nothing ready to post in this folder. Make a reel first." });
      const accts = f.defaultAccounts.map((k) => st.accounts.find((a) => a.key === k)).filter(Boolean);
      if (req.method !== "POST") return json(res, 200, { reelId: next.id, title: next.title, accounts: accts.map((a) => ({ key: a.key, handle: a.handle, platform: a.platform })) });
      if (name.reelId !== next.id) return json(res, 409, { error: "The next reel changed. Click again." });
      const started = [], errors = [];
      for (const a of accts) {
        try { startPost(f.name, next.id, a.key, {}); started.push(a.handle); } catch (e) { errors.push(`@${a.handle}: ${e.message}`); }
      }
      if (!started.length) return json(res, 400, { error: errors.join(" · ") });
      return json(res, 200, { title: next.title, handles: started, errors });
    }
    // Make next: unattended Claude Code run in the folder
    if (p === "/api/make-next/signin" && req.method === "POST") { try { maker.openSignIn(); return json(res, 200, { ok: true }); } catch (e) { return json(res, 400, { error: e.message }); } }
    if (p === "/api/make-next/stop" && req.method === "POST") { const b = await body(req); maker.stopMake(b.folder, b.taskId); return json(res, 200, { ok: true }); }
    if (p === "/api/make-next/cancel" && req.method === "POST") {
      const b = await body(req);
      maker.cancelMake(b.folder, b.taskId);
      store.save("render-queue.json", renderQueue().filter((q) => !(q.folder === b.folder && (!b.taskId || q.taskId === b.taskId))));
      return json(res, 200, { ok: true });
    }
    // Folder chat
    if (p === "/api/chat") {
      const b = req.method === "POST" ? await body(req) : Object.fromEntries(url.searchParams);
      const folder = scanFolders().find((x) => x.name === b.folder);
      if (!folder) return json(res, 400, { error: "Unknown folder." });
      if (req.method === "POST") { try { chat.send(folder, b.text); } catch (e) { return json(res, 400, { error: e.message }); } }
      return json(res, 200, chat.history(folder.name));
    }
    if (p === "/api/chat/stop" && req.method === "POST") { const b = await body(req); chat.stop(b.folder); return json(res, 200, { ok: true }); }
    if (p === "/api/chat/new" && req.method === "POST") { const b = await body(req); chat.reset(b.folder); return json(res, 200, { ok: true }); }
    // Retry a reel that has no video: render it again, or let Claude finish the steps that are missing.
    if (p === "/api/reels/retry" && req.method === "POST") {
      const { folder: name, reelId } = await body(req);
      const folder = scanFolders().find((x) => x.name === name);
      const reel = folder?.reels.find((r) => r.id === reelId);
      if (!reel) return json(res, 400, { error: "Unknown reel." });
      if (folder.kind !== "remotion") return json(res, 400, { error: "This folder renders with its own tool, so the hub can't retry it." });
      if (reel.video) return json(res, 400, { error: "This reel already has a video." });
      const tasks = maker.makeJobs().filter((j) => j.folder === folder.name && j.reelId === reelId);
      if (tasks.some((j) => j.state === "running")) return json(res, 409, { error: "This reel is already being worked on." });
      if (renderQueue().some((q) => q.folder === folder.name && q.reelId === reelId)) return json(res, 409, { error: "This reel is already waiting to render." });
      const hasVoice = ["wav", "mp3"].some((x) => fs.existsSync(path.join(folder.dir, "public/reels", reelId, `vo.${x}`)));
      try {
        if (hasVoice) {
          const own = tasks.find((j) => j.canRerender || j.canContinue);
          if (renderBusy()) {
            store.save("render-queue.json", [...renderQueue(), { folder: folder.name, reelId, taskId: own?.id || null, at: Date.now() }]);
            return json(res, 200, { ok: true, how: "queued" });
          }
          maker.startRender(folder, reelId, own?.id || null);
          emit("making", `Rendering ${reelId}`, `${folder.name}: retrying the render.`);
          return json(res, 200, { ok: true, how: "render" });
        }
        // No voiceover yet: the reel stopped before its voice. Resume Claude's run if there is one, else start one for this reel.
        const own = tasks.find((j) => j.canContinue);
        if (own) maker.continueMake(folder, own.id);
        else maker.startMake(folder, [{ id: null, idea: `Finish the existing reel "${reelId}" (projects/${reelId}/ already has its script). Keep that id and that script; do only the steps still missing (voice, sync, scenes), then READY ${reelId}.` }]);
        emit("making", `Finishing ${reelId}`, `${folder.name}: Claude is doing the missing steps (voice, sync, scenes), then the hub renders.`);
        return json(res, 200, { ok: true, how: "claude" });
      } catch (e) { return json(res, e.needsLogin ? 409 : 400, { error: e.message, needsLogin: !!e.needsLogin }); }
    }
    if ((p === "/api/make-next" || p === "/api/make-next/continue") && req.method === "POST") {
      const { folder: name, taskId } = await body(req);
      const folder = scanFolders().find((x) => x.name === name);
      if (!folder) return json(res, 400, { error: "Unknown folder." });
      try {
        if (p.endsWith("/continue")) { maker.continueMake(folder, taskId); emit("making", `Continuing the reel in ${folder.name}`, "Picking up where it stopped."); }
        else {
          const ideas = store.load("ideas.json", []).filter((i) => i.folder === folder.name);
          const job = maker.startMake(folder, ideas);
          emit("making", `Making the next reel in ${folder.name}`, job.idea ? `Idea: ${job.idea}` : "Claude is picking the best next idea.");
        }
        return json(res, 200, { ok: true });
      } catch (e) { return json(res, e.needsLogin ? 409 : 400, { error: e.message, needsLogin: !!e.needsLogin }); }
    }
    // Voices per folder
    if (p === "/api/voices") {
      try { return json(res, 200, await voices.voicesFor(scanFolders(), url.searchParams.get("folder"), Object.fromEntries(url.searchParams))); } catch (e) { return json(res, 400, { error: e.message }); }
    }
    if (p === "/api/voices/sample" && req.method === "POST") {
      const b = await body(req);
      try {
        const { file, chars } = await voices.sample(scanFolders(), b.folder, b.voiceId, b.text);
        countApi("elevenlabs", "reads");
        return json(res, 200, { url: `/media/voice-sample/${path.basename(file)}`, chars });
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    if (p === "/api/voices/set" && req.method === "POST") {
      const b = await body(req);
      try { return json(res, 200, voices.setVoice(scanFolders(), b.folder, b.voice, b)); } catch (e) { return json(res, 400, { error: e.message }); }
    }
    const vsMedia = p.match(/^\/media\/voice-sample\/([a-f0-9]{16}\.mp3)$/);
    if (vsMedia) {
      const f = path.join(store.DATA, "voice-samples", vsMedia[1]);
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": "audio/mpeg" });
      return fs.createReadStream(f).pipe(res);
    }
    // New folder wizard: the draft is kept on the server, so it survives reloads and other browsers
    if (p === "/api/wizard/draft") {
      if (req.method === "POST") {
        const b = await body(req);
        if (b && b.clear) { fs.rmSync(path.join(store.DATA, "wizard-draft.json"), { force: true }); return json(res, 200, { ok: true }); }
        if (b && b.step) store.save("wizard-draft.json", b);
        return json(res, 200, { ok: true });
      }
      const draft = store.load("wizard-draft.json", null);
      // A draft whose folder has since been created is finished: drop it.
      const slug = String(draft?.folderName || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
      if (draft && slug && draft.step >= 2 && fs.existsSync(path.join(path.dirname(HERE), slug, "package.json"))) { fs.rmSync(path.join(store.DATA, "wizard-draft.json"), { force: true }); return json(res, 200, null); }
      return json(res, 200, draft);
    }
    const wiz = p.match(/^\/api\/wizard\/(names|check|profile|trending|skill)$/);
    if (wiz && req.method === "POST") {
      const b = await body(req);
      try {
        const folders = scanFolders();
        const out = wiz[1] === "names" ? await wizard.suggestNames(folders, b)
          : wiz[1] === "check" ? await wizard.checkNames([b.handle])
          : wiz[1] === "profile" ? await wizard.makeProfile(folders, b)
          : wiz[1] === "trending" ? await wizard.findTrending(folders, allAccounts(folders), b)
          : await wizard.buildSkill(folders, b);
        return json(res, 200, out);
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    const wizMedia = p.match(/^\/media\/wizard\/([a-f0-9]{16})\/(avatar-\d+\.png)$/);
    if (wizMedia) {
      const f = path.join(wizard.WIZ_DIR, wizMedia[1], wizMedia[2]);
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "max-age=3600" });
      return fs.createReadStream(f).pipe(res);
    }
    if (p === "/api/folders" && req.method === "POST") {
      const form = await body(req);
      const { slug } = await createFolder(form);
      return json(res, 200, { slug, prompt: setupPrompt(slug, form) });
    }

    const media = p.match(/^\/media\/(video|thumb)\/([^/]+)\/([^/]+)$/);
    if (media) {
      const [, kind, folderName, reelId] = media.map(decodeURIComponent);
      if (kind === "thumb") { const f = thumbFor(folderName, reelId); return f ? sendFile(req, res, f, "image/jpeg") : json(res, 404, {}); }
      const reel = scanFolders().find((f) => f.name === folderName)?.reels.find((r) => r.id === reelId);
      return reel?.video ? sendFile(req, res, reel.video.file, "video/mp4") : json(res, 404, {});
    }
    json(res, 404, { error: "Not found" });
  } catch (e) { json(res, 500, { error: e.message }); }
}).listen(PORT, "127.0.0.1", () => console.log(`Reels Hub: ${ORIGIN}`));
