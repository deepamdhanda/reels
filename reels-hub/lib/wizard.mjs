// The New folder wizard: niche -> names free on Instagram and YouTube -> profile picture and bio
// -> trending reels in the niche -> a skill built from the 5 reels the user picks.
// AI work uses the Gemini key already in a studio .env (ai-story-reels). Keys stay on the server.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as store from "./store.mjs";
import { countApi } from "./usage.mjs";

const TEXT_MODEL = "gemini-3.8-flash";
const IMAGE_MODELS = ["gemini-3.1-flash-image", "gemini-3.1-flash-image-preview", "gemini-2.5-flash-image"];
const GRAPH = "https://graph.facebook.com/v27.0";
const UA = "Mozilla/5.0 (Macintosh) Chrome/130";
export const WIZ_DIR = path.join(store.DATA, "wizard");

// Every studio may hold its own Gemini key, and an old one may be out of credit. Keys are tried newest .env first;
// a key Gemini refuses for billing or validity is set aside and the next one is used, so one dead key never blocks the wizard.
let keyPool = [];
// Refused keys are skipped for 5 minutes only, so a key that has just been topped up works again without a restart.
const refusedAt = new Map();
const deadKeys = { has: (k) => Date.now() - (refusedAt.get(k) || 0) < 5 * 60e3, add: (k) => refusedAt.set(k, Date.now()) };
const KEY_REFUSED = /credits are depleted|billing|API key not valid|API_KEY_INVALID|expired|PERMISSION_DENIED|has been suspended|prepayment/i;
const keyFrom = (folders) => {
  const mtime = (f) => { try { return fs.statSync(path.join(f.dir, ".env")).mtimeMs; } catch { return 0; } };
  keyPool = [...new Set([...folders].sort((x, y) => mtime(y) - mtime(x)).map((f) => f.env.GEMINI_API_KEY?.trim()).filter(Boolean))];
  return keyPool.find((k) => !deadKeys.has(k)) || keyPool[0];
};
/** The Gemini key that last worked (for new folders' .env), or null. */
export const workingGeminiKey = (folders) => { const k = keyFrom(folders); return k && !deadKeys.has(k) ? k : null; };

// ---------- Gemini ----------

// Gemini sometimes holds a connection open without answering, or returns a bare 404/5xx for a moment.
// Every call has a time limit, and a stuck or flaky call is retried once before giving up.
const FALLBACK_TEXT = "gemini-3.5-flash";
const callOnce = async (key, model, body, ms) => {
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms),
    });
  } catch (e) {
    const err = new Error(e.name === "TimeoutError" ? `Gemini didn't answer within ${Math.round(ms / 1000)} s` : `Couldn't reach Gemini (${e.message})`);
    err.retry = true;
    throw err;
  }
  const j = await res.json().catch(() => ({}));
  countApi("gemini", "reads");
  if (!res.ok || j.error) {
    if (KEY_REFUSED.test(j.error?.message || "") || res.status === 403) {
      deadKeys.add(key);
      const next = keyPool.find((k) => !deadKeys.has(k));
      if (next) return callOnce(next, model, body, ms);
      throw new Error(`Gemini refused every saved key (${keyPool.length}). Latest reason: ${j.error?.message?.slice(0, 160) || res.status} Add credit at ai.studio/projects, or put a working GEMINI_API_KEY in a studio's .env.`);
    }
    const err = new Error(`Gemini said: ${j.error?.message?.slice(0, 200) || res.status}`);
    err.retry = res.status >= 500 || res.status === 429 || (res.status === 404 && !j.error);
    throw err;
  }
  return j;
};
const callGemini = async (key, model, body, { ms = 60000, fallback } = {}) => {
  try { return await callOnce(key, model, body, ms); } catch (e) {
    if (!e.retry) throw e;
    await new Promise((r) => setTimeout(r, 1500));
    return callOnce(key, fallback || model, body, ms);
  }
};
const textOf = (j) => (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
const jsonOf = (t) => {
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, t.slice(t.search(/[[{]/))];
  try { return JSON.parse(m[1]); } catch { throw new Error("Gemini's answer wasn't readable. Try again."); }
};
const ask = async (key, prompt, { search = false, parts = [] } = {}) =>
  textOf(await callGemini(key, TEXT_MODEL, { contents: [{ parts: [...parts, { text: prompt }] }], ...(search ? { tools: [{ google_search: {} }] } : {}) }, { ms: search ? 90000 : 45000, fallback: FALLBACK_TEXT }));

const pool = async (items, n, fn) => {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k).catch(() => null); } }));
  return out;
};

// ---------- username availability ----------

const cleanHandle = (h) => String(h || "").toLowerCase().replace(/^@/, "").replace(/[^a-z0-9._]/g, "").replace(/^\.+|\.+$/g, "").slice(0, 30);

/** Instagram: a profile page's <title> carries "(@name)" when the account exists. A login wall would look the same as "free",
 *  so each batch also checks a name that certainly exists; if that one looks free, results are "unknown". */
const igExists = async (h) => {
  const html = await (await fetch(`https://www.instagram.com/${h}/`, { headers: { "User-Agent": UA, "Accept-Language": "en" }, redirect: "follow" })).text();
  const title = html.match(/<title>([^<]*)/)?.[1] || "";
  return /\(&#064;|\(@/.test(title);
};
// YouTube: yt-dlp opens the @handle page; a missing handle is a 404.
const ytExists = (h) => new Promise((resolve, reject) => {
  const p = spawn("yt-dlp", ["--flat-playlist", "--playlist-end", "1", "-J", `https://www.youtube.com/@${h}`], { stdio: ["ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => (err += d));
  const t = setTimeout(() => p.kill(), 30000);
  p.on("close", (code) => { clearTimeout(t); if (code === 0) resolve(true); else if (/404|not found/i.test(err)) resolve(false); else reject(new Error("unknown")); });
  p.on("error", reject);
});

export const checkNames = async (handles) => {
  const list = [...new Set(handles.map(cleanHandle).filter((h) => h.length >= 3))];
  const [control] = await pool(["instagram"], 1, igExists);
  const igOk = control === true;
  const res = await pool(list, 6, async (h) => {
    const [ig, yt] = await Promise.all([igOk ? igExists(h).catch(() => null) : null, ytExists(h).catch(() => null)]);
    return { handle: h, instagram: ig === null ? "unknown" : ig ? "taken" : "free", youtube: yt === null ? "unknown" : yt ? "taken" : "free" };
  });
  return res.filter(Boolean);
};

export const suggestNames = async (folders, { niche, language, audience, tone, avoid = [], myName = "" }) => {
  myName = String(myName).trim().slice(0, 40);
  const key = keyFrom(folders);
  if (!key) throw new Error("No GEMINI_API_KEY found in any studio .env.");
  const t = await ask(key, `Suggest 18 names for a brand-new Instagram + YouTube Shorts page.
Niche: ${niche}. Language of the reels: ${language || "Hinglish"}. Audience: ${audience || "general Indian audience"}. Tone: ${tone || "any"}.
Rules: short, catchy, easy to say and spell, fits the niche, works as a handle on both platforms (lowercase letters, digits, "_" or "." only, 5-20 characters, no leading/trailing dot).
Mix styles: Hinglish/Hindi words, English, wordplay, brand-like coinages. Prefer names unlikely to be taken already (avoid plain dictionary words alone).
${myName ? `The owner wants their own name or word in it: "${myName}". Make about 10 of the 18 names use it (e.g. combined with a niche word, before or after, or a Hinglish twist), and the rest anything.` : ""}
${avoid.length ? `Do not repeat these: ${avoid.join(", ")}.` : ""}
Reply with JSON only: [{"handle":"...","name":"Display Name","why":"one short line"}]`);
  const ideas = jsonOf(t).filter((x) => x?.handle).map((x) => ({ ...x, handle: cleanHandle(x.handle) }));
  // The owner's own name, exactly as typed (spaces removed), is always checked and listed first.
  const own = cleanHandle(myName.replace(/\s+/g, ""));
  if (own.length >= 3 && !avoid.includes(own)) ideas.unshift({ handle: own, name: myName, why: "your own name", own: true });
  const checks = await checkNames(ideas.map((x) => x.handle));
  const byH = Object.fromEntries(checks.map((c) => [c.handle, c]));
  const rank = (x) => ["instagram", "youtube"].reduce((s, p) => s + (x[p] === "free" ? 2 : x[p] === "unknown" ? 1 : 0), 0);
  const seen = new Set();
  return ideas.filter((x) => byH[x.handle] && !seen.has(x.handle) && seen.add(x.handle)).map((x) => ({ ...x, ...byH[x.handle] })).sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0) || rank(b) - rank(a));
};

// ---------- profile picture and bio ----------

/** part "text": bio etc. (a few seconds). part "image": the picture for the saved text (slower). No part: both. */
export const makeProfile = async (folders, { session, niche, language, audience, tone, handle, name, themeColors, regen, part }) => {
  const key = keyFrom(folders);
  if (!key) throw new Error("No GEMINI_API_KEY found in any studio .env.");
  const sid = /^[a-f0-9]{16}$/.test(session || "") ? session : crypto.randomBytes(8).toString("hex");
  const dir = path.join(WIZ_DIR, sid);
  fs.mkdirSync(dir, { recursive: true });
  const doImage = part !== "text";
  let text = (regen === "image" || part === "image") && fs.existsSync(path.join(dir, "profile.json")) ? JSON.parse(fs.readFileSync(path.join(dir, "profile.json"), "utf8")) : null;
  if (!text) {
    text = jsonOf(await ask(key, `Write the profile for a new Instagram + YouTube Shorts page.
Handle: @${handle}. Display name: ${name}. Niche: ${niche}. Language: ${language}. Audience: ${audience || "general"}. Tone: ${tone || "any"}.
Return JSON only:
{"displayName":"name field for Instagram, up to 30 chars, may include a searchable keyword like 'Name | Keyword'",
 "igBio":"Instagram bio, max 150 characters, 3-4 short lines separated by \\n: what the page gives + who it's for + posting promise + a call to action. 1-2 fitting emoji max. In ${language}.",
 "ytDescription":"YouTube channel description, 2-3 sentences, with niche keywords people search for",
 "pinnedIdea":"one line: the first reel to post and pin",
 "imagePrompt":"a prompt for the profile picture: a bold, simple, iconic avatar that reads clearly at 110px in a circle; one central subject, flat or semi-flat illustration, strong contrast, no text or letters"}`));
    fs.writeFileSync(path.join(dir, "profile.json"), JSON.stringify(text, null, 2));
  }
  if (!doImage) return { session: sid, ...text };
  const colors = themeColors ? ` Colour palette: background ${themeColors.bg}, accent ${themeColors.accent}, second accent ${themeColors.accent2}.` : "";
  const prompt = `${text.imagePrompt}.${colors} Square 1:1 image, subject centred with room to be cropped to a circle. No words, letters or watermarks.${regen === "image" ? ` Variation ${Date.now() % 97}: try a different composition.` : ""}`;
  let img = null, lastErr = "";
  for (const model of IMAGE_MODELS) {
    try {
      const j = await callOnce(key, model, { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "1:1" } } }, 50000);
      const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (part) { img = Buffer.from(part.inlineData.data, "base64"); break; }
      lastErr = "no image returned";
    } catch (e) { lastErr = e.message; }
  }
  let file = null;
  if (img) {
    file = `avatar-${Date.now()}.png`;
    fs.writeFileSync(path.join(dir, file), img);
  }
  return { session: sid, ...text, image: file ? `/media/wizard/${sid}/${file}` : null, imageError: img ? null : lastErr };
};

// ---------- trending reels ----------

const ytdlp = (url, n) => new Promise((resolve) => {
  const p = spawn("yt-dlp", ["--flat-playlist", "-J", "--playlist-end", String(n), url], { stdio: ["ignore", "pipe", "ignore"] });
  let out = "";
  p.stdout.on("data", (d) => (out += d));
  const t = setTimeout(() => p.kill(), 45000);
  p.on("close", () => { clearTimeout(t); try { resolve(JSON.parse(out).entries || []); } catch { resolve([]); } });
  p.on("error", () => resolve([]));
});
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

const igCreatorReels = async (acct, username) => {
  const fields = `business_discovery.username(${username}){username,name,followers_count,profile_picture_url,media.limit(30){caption,like_count,comments_count,media_product_type,permalink,timestamp,thumbnail_url,media_url,view_count}}`;
  const res = await fetch(`${GRAPH}/${acct.accountId}?${new URLSearchParams({ fields, access_token: acct.token })}`);
  const j = await res.json();
  countApi("instagram", "reads");
  if (j.error) return [];
  const b = j.business_discovery;
  const reels = (b.media?.data || []).filter((m) => m.media_product_type === "REELS" && m.view_count);
  const usual = median(reels.map((m) => m.view_count)) || 1;
  const since = Date.now() - 120 * 864e5;
  return reels.filter((m) => new Date(m.timestamp) > since).map((m) => ({
    id: `ig_${m.permalink.match(/\/(reel|p)\/([^/]+)/)?.[2] || crypto.randomBytes(4).toString("hex")}`,
    platform: "instagram", url: m.permalink, creator: b.username, followers: b.followers_count,
    title: (m.caption || "").split("\n")[0].slice(0, 120), caption: (m.caption || "").slice(0, 600),
    views: m.view_count, likes: m.like_count, comments: m.comments_count, at: m.timestamp,
    outlier: +(m.view_count / usual).toFixed(1), thumb: m.thumbnail_url, mediaUrl: m.media_url,
  }));
};

const ytShorts = async (tag) => {
  const entries = await ytdlp(`https://www.youtube.com/hashtag/${encodeURIComponent(tag)}/shorts`, 15);
  return pool(entries.filter((e) => e.id), 6, async (e) => {
    const o = await (await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/shorts/${e.id}`)}`)).json().catch(() => ({}));
    return { id: `yt_${e.id}`, platform: "youtube", url: `https://www.youtube.com/shorts/${e.id}`, creator: o.author_name || "", title: o.title || e.title || "", views: e.view_count || 0, thumb: `https://i.ytimg.com/vi/${e.id}/oar2.jpg`, thumbAlt: `https://i.ytimg.com/vi/${e.id}/hqdefault.jpg`, tag };
  });
};

export const findTrending = async (folders, accounts, { session, niche, language }) => {
  const key = keyFrom(folders);
  if (!key) throw new Error("No GEMINI_API_KEY found in any studio .env.");
  const plan = jsonOf(await ask(key, `I'm starting an Instagram Reels + YouTube Shorts page. Niche: ${niche}. Language: ${language || "Hinglish"}. Market: India.
Use Google Search. Find:
1. 12 Instagram creator or business accounts that are active right now in this exact niche and language, posting Reels often (mix of big and mid-size accounts). Give exact usernames.
2. 5 specific YouTube hashtags (one word each, no #) where Shorts in exactly this niche trend, e.g. "personalfinanceindia" or "sipinvestment" rather than broad ones like "money" or "viral".
Reply with JSON only: {"instagram":["username",...],"hashtags":["tag",...]}`, { search: true }));
  const acct = accounts.find((a) => a.platform === "instagram" && a.token && a.accountId);
  const igUsers = [...new Set((plan.instagram || []).map(cleanHandle).filter(Boolean))].slice(0, 12);
  const [ig, yt] = await Promise.all([
    acct ? pool(igUsers, 4, (u) => igCreatorReels(acct, u)).then((r) => r.flat().filter(Boolean)) : [],
    pool((plan.hashtags || []).slice(0, 5).map((t) => String(t).replace(/^#/, "").replace(/\s+/g, "")), 4, ytShorts).then((r) => r.flat().filter(Boolean)),
  ]);
  // Instagram: ranked by how far a reel beat its own account's usual views (the real "viral" signal), then raw views.
  const igTop = ig.filter((m) => m.views >= 5000).sort((a, b) => b.outlier - a.outlier || b.views - a.views);
  const perCreator = {};
  const igCand = igTop.filter((m) => (perCreator[m.creator] = (perCreator[m.creator] || 0) + 1) <= 4).slice(0, 30);
  const seen = new Set();
  const ytCand = yt.filter((v) => v.views && !seen.has(v.id) && seen.add(v.id)).sort((a, b) => b.views - a.views).slice(0, 30);
  // Drop posts that aren't about the niche (personal posts, off-topic Shorts under a broad hashtag).
  let keep = null;
  try {
    const list = [...igCand, ...ytCand].map((r) => `${r.id} | @${r.creator} | ${(r.caption || r.title).replace(/\s+/g, " ").slice(0, 160)}`).join("\n");
    keep = new Set(jsonOf(await ask(key, `Niche: ${niche}. Language: ${language || "Hinglish"}, Indian audience.
Below are reels (id | creator | caption). Keep only reels whose topic is clearly this niche and that a new page in this niche could learn from. Drop personal posts, events, ads, memes, gaming, fitness or anything off-topic.
${list}
Reply with JSON only: ["id", ...]`)));
  } catch {}
  const ok = (r) => !keep || keep.has(r.id);
  const igPick = igCand.filter(ok).slice(0, 12);
  const reels = [...igPick, ...ytCand.filter(ok).slice(0, 20 - igPick.length)];
  const sid = /^[a-f0-9]{16}$/.test(session || "") ? session : crypto.randomBytes(8).toString("hex");
  fs.mkdirSync(path.join(WIZ_DIR, sid), { recursive: true });
  fs.writeFileSync(path.join(WIZ_DIR, sid, "trending.json"), JSON.stringify(reels, null, 2));
  return {
    session: sid,
    reels: reels.map(({ mediaUrl, ...r }) => r),
    sources: { instagram: igUsers, hashtags: plan.hashtags || [], igAccount: acct ? acct.handle : null },
  };
};

// ---------- the skill ----------

const download = async (url, max = 12e6) => {
  const res = await fetch(url);
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  return buf.length <= max ? buf : null;
};

export const buildSkill = async (folders, { session, picks, niche, language, audience, tone, handle, name }) => {
  const key = keyFrom(folders);
  if (!key) throw new Error("No GEMINI_API_KEY found in any studio .env.");
  if (!/^[a-f0-9]{16}$/.test(session || "")) throw new Error("Find trending reels first.");
  const all = JSON.parse(fs.readFileSync(path.join(WIZ_DIR, session, "trending.json"), "utf8"));
  const chosen = picks.map((id) => all.find((r) => r.id === id)).filter(Boolean).slice(0, 5);
  if (!chosen.length) throw new Error("Pick the reels to learn from.");
  // Gemini watches the videos: YouTube by link, Instagram by downloading the reel file (kept in memory only).
  const parts = [];
  let watched = 0;
  for (const [i, r] of chosen.entries()) {
    parts.push({ text: `Reel ${i + 1} (${r.platform}, @${r.creator}, ${r.views} views${r.outlier ? `, ${r.outlier}x the account's usual` : ""}): ${r.url}\nCaption/title: ${r.caption || r.title}` });
    try {
      if (r.platform === "youtube") { parts.push({ file_data: { file_uri: r.url.replace("/shorts/", "/watch?v=") } }); watched++; }
      else if (r.mediaUrl) { const buf = await download(r.mediaUrl); if (buf) { parts.push({ inline_data: { mime_type: "video/mp4", data: buf.toString("base64") } }); watched++; } }
    } catch {}
  }
  const prompt = `You are writing a Claude Code skill file (SKILL.md) for a reel studio that makes 9:16 Remotion reels for @${handle} ("${name}").
Niche: ${niche}. Language: ${language}. Audience: ${audience || "general"}. Tone: ${tone || "any"}.
Above are the ${chosen.length} viral reels the owner picked as the model to follow${watched ? ` (you can watch ${watched} of them)` : ""}.
Study them closely: the exact first 3 seconds (words and visuals), hook formula, structure beat by beat, pacing (cuts per 10 s), on-screen text style, captions, voice/music, length, ending/CTA, and why each beat its account's usual.

Write the SKILL.md. Start with YAML front matter:
---
name: viral-playbook
description: How this page's reels must be written and paced, learned from ${chosen.length} viral reels in the niche. Use whenever writing a reel script, hook, beat sheet or caption for this folder.
---
Then these sections, concrete and specific (no generic advice), in English with ${language} examples:
# Viral playbook: ${name}
## What the ${chosen.length} reels have in common (5-8 bullets)
## Hook formulas (4-6, each with a fill-in template and a ready ${language} example for this niche)
## Structure (a timed beat sheet, 0-3 s, 3-10 s, ... to the end)
## Pacing and visuals (cuts, motion, on-screen text, colour, captions)
## Voice, music and length
## Endings and CTAs that worked
## Caption and hashtag pattern
## 10 reel ideas in this style (each: title + its hook line)
## Do not
## The reference reels (one line each: link, creator, views, the one thing to copy)
Reply with the markdown only.`;
  let md = textOf(await callGemini(key, TEXT_MODEL, { contents: [{ parts: [...parts, { text: prompt }] }] }, { ms: 180000 }).catch(async (e) => {
    // A video Gemini can't open fails the whole call; retry without the videos.
    if (!watched) throw e;
    watched = 0;
    return callGemini(key, TEXT_MODEL, { contents: [{ parts: [...parts.filter((p) => p.text), { text: prompt }] }] }, { ms: 90000, fallback: FALLBACK_TEXT });
  }));
  md = md.replace(/^```(?:markdown|md)?\s*/, "").replace(/```\s*$/, "").trim();
  if (!md.startsWith("---")) throw new Error("Gemini didn't return a skill file. Try again.");
  fs.writeFileSync(path.join(WIZ_DIR, session, "SKILL.md"), md);
  fs.writeFileSync(path.join(WIZ_DIR, session, "picks.json"), JSON.stringify(chosen.map(({ mediaUrl, ...r }) => r), null, 2));
  return { skill: md, watched, picked: chosen.length };
};
