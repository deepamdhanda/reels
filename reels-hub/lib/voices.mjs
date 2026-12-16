// Per-folder ElevenLabs voice: what each folder uses now, the best-fitting voices for its niche from
// ElevenLabs' public voice library, a sample read from the folder's own script, and switching.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as store from "./store.mjs";

const API = "https://api.elevenlabs.io";
const DEFAULT_ID = "EXAVITQu4vr4xnSDxMaL"; // what the studios' voice tool uses when ELEVENLABS_VOICE_ID is empty
const SAMPLES = path.join(store.DATA, "voice-samples");

export const STYLES = {
  devotional: { name: "Calm devotional", q: ["devotional", "spiritual", "bhagavad", "calm narrator"] },
  mythology: { name: "Mythology storyteller", q: ["mythology", "mahabharata", "storyteller"] },
  facts: { name: "Energetic facts", q: ["facts", "knowledge", "energetic"] },
  explainer: { name: "Explainer", q: ["explainer", "educational"] },
  documentary: { name: "Documentary", q: ["documentary"] },
  horror: { name: "Horror / mystery", q: ["horror", "mystery"] },
  news: { name: "News anchor", q: ["news"] },
  creator: { name: "Friendly creator", q: ["social media creator", "conversational"] },
};

/** Which style fits a folder: its name and handle first, then what its CLAUDE.md says the folder makes. */
export const styleFor = (folder) => {
  const rules = [[/gita|geeta|krishna|bhakti|devotional|spiritual|vasudev/, "devotional"], [/myth|ramayan|mahabharat/, "mythology"], [/horror|mystery|bhoot|crime/, "horror"],
    [/finance|paisa|money|tech|study|career/, "explainer"], [/gyaan|fact|knowledge|science|history|gk\b/, "facts"], [/story|kahani/, "mythology"]];
  const pick = (t) => rules.find(([re]) => re.test(t))?.[1];
  let claude = "";
  try { claude = fs.readFileSync(path.join(folder.dir, "CLAUDE.md"), "utf8").slice(0, 1500).toLowerCase(); } catch {}
  return pick(`${folder.name} ${folder.env.INSTAGRAM_USERNAME || ""}`.toLowerCase()) || pick(claude) || "explainer";
};

const keyOf = (folder, folders) => folder.env.ELEVENLABS_API_KEY || folders.map((f) => f.env.ELEVENLABS_API_KEY).find(Boolean);
const el = async (key, url, opts = {}) => {
  const res = await fetch(`${API}${url}`, { ...opts, headers: { "xi-api-key": key, "Content-Type": "application/json", ...(opts.headers || {}) } });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(`ElevenLabs said: ${j.detail?.message || j.detail || res.status}`);
  }
  return res;
};

const slim = (v, extra = {}) => ({
  id: v.voice_id, name: v.name, gender: v.gender || v.labels?.gender || "", age: (v.age || v.labels?.age || "").replace("_", " "),
  accent: v.accent || v.labels?.accent || "", useCase: (v.use_case || v.labels?.use_case || "").replace("_", " "), descriptive: v.descriptive || v.labels?.descriptive || "",
  preview: v.preview_url, users: v.cloned_by_count || 0, chars1y: v.usage_character_count_1y || 0, ...extra,
});

const libCache = new Map();
const searchLibrary = async (key, q, language, gender) => {
  const k = `${q}|${language}|${gender}`;
  const hit = libCache.get(k);
  if (hit && Date.now() - hit.at < 6 * 3600e3) return hit.list;
  const params = new URLSearchParams({ search: q, page_size: "12", sort: "usage_character_count_1y" });
  if (language) params.set("language", language);
  if (gender) params.set("gender", gender);
  const j = await (await el(key, `/v1/shared-voices?${params}`)).json();
  const list = (j.voices || []).filter((v) => v.free_users_allowed !== false).map((v) => slim(v, { library: true }));
  libCache.set(k, { at: Date.now(), list });
  return list;
};

const voiceSettings = () => store.load("settings.json", {}).voices || {};

/** The folder's current voice and the recommendations for it. */
export const voicesFor = async (folders, folderName, { style, gender, search } = {}) => {
  const folder = folders.find((f) => f.name === folderName) || (() => { throw new Error("Unknown folder."); })();
  const key = keyOf(folder, folders);
  if (!key) throw new Error("No ELEVENLABS_API_KEY in this folder's .env.");
  const detected = styleFor(folder);
  const s = STYLES[style] ? style : detected;
  const lang = /english/i.test(folder.env.REEL_LANGUAGE || "") ? "en" : "hi";
  const queries = search?.trim() ? [search.trim()] : STYLES[s].q;
  const found = (await Promise.all(queries.map((q) => searchLibrary(key, q, lang, gender).catch(() => [])))).flat();
  const seen = new Set();
  const recommended = found.filter((v) => !seen.has(v.id) && seen.add(v.id)).sort((a, b) => b.chars1y - a.chars1y).slice(0, 12);
  const mine = (await (await el(key, "/v2/voices?page_size=100")).json()).voices.map((v) => slim(v, { mine: true, category: v.category }));
  const id = folder.env.ELEVENLABS_VOICE_ID || DEFAULT_ID;
  const known = voiceSettings()[folder.name];
  const cur = mine.find((v) => v.id === id) || recommended.find((v) => v.id === id) || (known?.id === id ? known : null);
  return {
    folder: folder.name, style: s, detected, styles: Object.fromEntries(Object.entries(STYLES).map(([k, v]) => [k, v.name])),
    provider: folder.env.VOICE_PROVIDER || "elevenlabs",
    current: { id, name: cur?.name || id, isDefault: !folder.env.ELEVENLABS_VOICE_ID, preview: cur?.preview || null, gender: cur?.gender, accent: cur?.accent },
    recommended, mine: mine.filter((v) => v.category !== "premade" || v.id === id),
    sampleText: sampleLine(folder),
  };
};

/** A line from the folder's newest script, so the sample sounds like a real reel. */
const sampleLine = (folder) => {
  try {
    const dir = path.join(folder.dir, "projects");
    const latest = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, "voice.txt")))
      .map((d) => ({ d, t: fs.statSync(path.join(dir, d, "voice.txt")).mtimeMs })).sort((a, b) => b.t - a.t)[0];
    if (latest) {
      const t = fs.readFileSync(path.join(dir, latest.d, "voice.txt"), "utf8").replace(/\[\[[^\]]*\]\]|<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const cut = t.slice(0, 220);
      const end = Math.max(cut.lastIndexOf("।"), cut.lastIndexOf("."), cut.lastIndexOf("?"), cut.lastIndexOf("!"));
      return end > 60 ? cut.slice(0, end + 1) : cut;
    }
  } catch {}
  return "Kya aap jaante hain? Ye ek chhoti si baat aapki poori soch badal sakti hai.";
};

/** Reads the sample line in a voice. Cached on disk, so playing it again costs nothing. */
export const sample = async (folders, folderName, voiceId, text) => {
  const folder = folders.find((f) => f.name === folderName) || (() => { throw new Error("Unknown folder."); })();
  if (!/^[A-Za-z0-9]{10,40}$/.test(voiceId || "")) throw new Error("Bad voice id.");
  const line = String(text || sampleLine(folder)).slice(0, 240);
  fs.mkdirSync(SAMPLES, { recursive: true });
  const file = path.join(SAMPLES, `${crypto.createHash("sha1").update(`${voiceId}|${line}`).digest("hex").slice(0, 16)}.mp3`);
  if (!fs.existsSync(file)) {
    const res = await el(keyOf(folder, folders), `/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST", body: JSON.stringify({ text: line, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.45, similarity_boost: 0.8 } }),
    });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return { file, chars: line.length };
};

/** Sets ELEVENLABS_VOICE_ID in the folder's .env (the studio's voice tool reads it). Other lines are kept as they are. */
export const setVoice = (folders, folderName, voice, { switchProvider } = {}) => {
  const folder = folders.find((f) => f.name === folderName) || (() => { throw new Error("Unknown folder."); })();
  if (!/^[A-Za-z0-9]{10,40}$/.test(voice?.id || "")) throw new Error("Bad voice id.");
  const envFile = path.join(folder.dir, ".env");
  let env = fs.existsSync(envFile) ? fs.readFileSync(envFile, "utf8") : "";
  const put = (k, v) => { env = new RegExp(`^${k}=.*$`, "m").test(env) ? env.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`) : `${env.trimEnd()}\n${k}=${v}\n`; };
  put("ELEVENLABS_VOICE_ID", voice.id);
  if (switchProvider && /^VOICE_PROVIDER=/m.test(env)) put("VOICE_PROVIDER", "elevenlabs");
  fs.writeFileSync(envFile, env.endsWith("\n") ? env : `${env}\n`);
  const s = store.load("settings.json", {});
  s.voices = { ...(s.voices || {}), [folder.name]: { id: voice.id, name: String(voice.name || "").slice(0, 80), preview: voice.preview || null, at: Date.now() } };
  store.save("settings.json", s);
  return { ok: true };
};
