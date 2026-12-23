// Finishes a Facebook (or, with PLATFORM=youtube, a Google) login started from the GitHub dashboard ("➕ Add more via login"):
//   CODE, STATE, REDIRECT (env)  ->  every Instagram account behind that Facebook profile's Pages,
// stored encrypted in db/accounts-extra.enc. A page whose config names that handle ("instagram") and has
// no posting account yet gets it as its account. The result (handles only, never tokens) goes to db/connect/<state>.json.
import fs from "node:fs";
import path from "node:path";
import { config, loadExtraAccounts, mergeAccounts, ROOT, saveExtraAccounts } from "./lib.mjs";
import { handleCallback } from "../reels-hub/platforms/instagram.mjs";
import { handleCallback as youtubeCallback } from "../reels-hub/platforms/youtube.mjs";

const youtube = process.env.PLATFORM === "youtube";
const { CODE, STATE, REDIRECT, META_APP_ID, META_APP_SECRET } = process.env;
const state = String(STATE || "").replace(/[^a-z0-9]/gi, "").slice(0, 40) || "unknown";
const outDir = path.join(ROOT, "db", "connect");
fs.mkdirSync(outDir, { recursive: true });
const result = (o) => fs.writeFileSync(path.join(outDir, `${state}.json`), JSON.stringify({ at: new Date().toISOString(), ...o }, null, 2) + "\n");

try {
  if (!CODE) throw new Error("No login code came back.");
  // The Google app's id and secret are stored with each YouTube account, so they need no secret of their own.
  const base = JSON.parse(process.env.ACCOUNTS_JSON || "[]");
  const google = youtube && base.find((a) => a.platform === "youtube" && a.clientId && a.clientSecret);
  if (youtube && !google) throw new Error("The Google app's details are missing from the ACCOUNTS_JSON secret.");
  if (!youtube && (!META_APP_ID || !META_APP_SECRET)) throw new Error("META_APP_ID / META_APP_SECRET secrets are missing.");
  const found = youtube ? await youtubeCallback(google, { code: CODE }, REDIRECT) : await handleCallback({ clientId: META_APP_ID, clientSecret: META_APP_SECRET }, { code: CODE }, REDIRECT);
  const before = new Set((youtube ? mergeAccounts(base, loadExtraAccounts()) : loadExtraAccounts()).map((a) => a.key));
  saveExtraAccounts(mergeAccounts(loadExtraAccounts(), found));

  // Give a page its account when config names the handle and nothing posts there yet.
  const settingsFile = path.join(ROOT, "reels-hub", "data", "settings.json");
  const settings = JSON.parse(fs.readFileSync(settingsFile, "utf8"));
  settings.defaults ||= {};
  const assigned = [];
  for (const [folder, page] of Object.entries(config.pages)) {
    const a = page.instagram && found.find((x) => x.platform === "instagram" && x.handle.toLowerCase() === page.instagram.toLowerCase());
    if (a && !(settings.defaults[folder] || []).includes(a.key)) {
      settings.defaults[folder] = [...(settings.defaults[folder] || []), a.key];
      assigned.push({ folder, handle: a.handle });
    }
  }
  // A Facebook Page seen for the first time posts for every page folder that uses its Instagram account.
  // Only the first time: a Page unticked later in "Posts to" stays off after another login.
  const facebook = found.filter((x) => x.platform === "facebook");
  for (const fb of facebook.filter((x) => !before.has(x.key))) for (const folder of Object.keys(config.pages)) {
    const keys = settings.defaults[folder] || [];
    if (keys.includes(`instagram:${fb.instagram.toLowerCase()}`) && !keys.includes(fb.key)) { settings.defaults[folder] = [...keys, fb.key]; assigned.push({ folder, handle: fb.handle, platform: "facebook" }); }
  }
  if (assigned.length) fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2) + "\n");
  const handles = found.map((a) => ({ key: a.key, handle: a.handle, platform: a.platform, page: a.page, isNew: !before.has(a.key) }));
  console.log(`Connected: ${handles.map((h) => (h.platform === "facebook" ? h.handle : "@" + h.handle)).join(", ")}${assigned.length ? ` · posting to ${assigned.map((x) => `${x.folder} as ${x.handle}`).join(", ")}` : ""}`);
  result({ ok: true, handles, assigned, facebook: facebook.length > 0 });
} catch (e) {
  console.error(`::error::${e.message}`);
  result({ ok: false, error: e.message });
}
