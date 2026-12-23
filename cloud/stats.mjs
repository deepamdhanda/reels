// Reads views for the last week's posts (every 3 hours on GitHub Actions) and updates each page's
// posting-time test. The test uses the Instagram view count closest to 24 hours after posting.
import { reelViews } from "../reels-hub/platforms/facebook.mjs";
import { config, loadAccounts, loadDb, refreshTiming, saveDb } from "./lib.mjs";

const GRAPH = `https://graph.facebook.com/${process.env.INSTAGRAM_API_VERSION || "v27.0"}`;
const accounts = loadAccounts();
const byKey = Object.fromEntries(accounts.map((a) => [a.key, a]));

const igGet = async (a, url, params = {}) => {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`, { headers: { Authorization: `OAuth ${a.token}` } });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(String(j.error?.message || res.status).split(a.token).join("<secret>"));
  return j;
};
const igMedia = new Map();
const igMediaId = async (a, permalink) => {
  if (!igMedia.has(a.key)) {
    const list = await igGet(a, `${GRAPH}/${a.accountId}/media`, { fields: "id,permalink", limit: "50" });
    igMedia.set(a.key, new Map((list.data || []).map((m) => [m.permalink, m.id])));
  }
  return igMedia.get(a.key).get(permalink);
};
const igViews = async (a, mediaId) => {
  const ins = await igGet(a, `${GRAPH}/${mediaId}/insights`, { metric: "views,reach" });
  const out = {};
  for (const row of ins.data || []) out[row.name] = row.values?.[0]?.value ?? row.total_value?.value ?? 0;
  return out;
};

const ytTokens = new Map();
const ytViews = async (a, permalink) => {
  if (!ytTokens.has(a.key)) {
    const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: a.clientId, client_secret: a.clientSecret, refresh_token: a.refreshToken, grant_type: "refresh_token" }) });
    const j = await res.json();
    if (!res.ok) throw new Error(`Google login: ${j.error_description || j.error}`);
    ytTokens.set(a.key, j.access_token);
  }
  const id = permalink.match(/shorts\/([\w-]+)/)?.[1];
  const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${id}`, { headers: { Authorization: `Bearer ${ytTokens.get(a.key)}` } });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error?.message || res.status);
  return { views: +j.items?.[0]?.statistics?.viewCount || 0 };
};

for (const folder of Object.keys(config.pages)) {
  const db = loadDb(folder);
  for (const p of db.posts) {
    const ageH = (Date.now() - Date.parse(p.postedAt)) / 36e5;
    if (ageH > 24 * 8) continue;
    p.views = p.views || {};
    for (const r of p.results || []) {
      if (!r.permalink) continue;
      const a = byKey[r.account];
      if (!a) continue;
      try {
        let v;
        if (r.platform === "instagram") {
          r.mediaId = r.mediaId || (await igMediaId(a, r.permalink));
          if (!r.mediaId) continue;
          v = await igViews(a, r.mediaId);
        } else if (r.platform === "youtube") v = await ytViews(a, r.permalink);
        else if (r.platform === "facebook") v = await reelViews(a, r.permalink);
        else continue;
        const cur = p.views[r.account] || {};
        cur.latest = v.views; cur.reach = v.reach ?? cur.reach; cur.at = new Date().toISOString();
        // The 24-hour number: the first reading taken 20+ hours after posting (runs are 3 hours apart).
        if (cur.h24 === undefined && ageH >= 20 && ageH <= 36) { cur.h24 = v.views; cur.h24At = Math.round(ageH * 10) / 10; }
        p.views[r.account] = cur;
      } catch (e) { console.log(`::warning::${folder} ${r.handle}: ${e.message}`); }
    }
  }
  refreshTiming(db, folder);
  saveDb(folder, db);
  const t = db.timing;
  console.log(`${folder}: ${t.mode === "best" ? `best time ${t.best}` : "still testing"} — ${Object.entries(t.summary).map(([s, v]) => `${s}: ${v.n} posts, median ${v.median ?? "-"}`).join("; ")}`);
}
