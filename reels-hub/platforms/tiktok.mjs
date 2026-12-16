// TikTok through TikTok's official Login Kit (desktop) and Content Posting API.
// TikTok rule: until your app passes TikTok's audit, posts go up as "Only me" (private), and the TikTok
// account itself must be set to private. Profile stats and video stats work either way.
import crypto from "node:crypto";
import fs from "node:fs";
import { trackedBody } from "../lib/progress.mjs";
import { updateAccount } from "../lib/store.mjs";

const API = "https://open.tiktokapis.com/v2";
const SCOPES = ["user.info.basic", "user.info.profile", "user.info.stats", "video.list", "video.publish"];

export const platform = {
  id: "tiktok", name: "TikTok", ready: true,
  connect: {
    idLabel: "TikTok Client Key", secretLabel: "TikTok Client Secret",
    steps: [
      "Open developers.tiktok.com, log in and create an app (Manage apps > Connect an app).",
      "Add the products Login Kit and Content Posting API, and turn on Direct Post.",
      "Under Login Kit choose the Desktop platform and add this Redirect URI:",
      "Add the scopes user.info.basic, user.info.profile, user.info.stats, video.list and video.publish.",
      "Copy the Client Key and Client Secret and paste them below, then click Connect and approve.",
    ],
    note: "Until TikTok audits your app, every post is \"Only me\" and the account must be private. Submit the app for review in TikTok's portal to post publicly.",
  },
};

export const postKey = (url) => url?.match(/\/video\/(\d+)/)?.[1] || null;
export const accountsFrom = (folders, stored = []) => stored.filter((a) => a.platform === "tiktok").map((a) => ({ ...a, homeFolder: null, removable: true }));

// TikTok's desktop login uses PKCE with a hex-encoded SHA-256 challenge.
export const makePkce = () => {
  const verifier = crypto.randomBytes(48).toString("base64url").replace(/[^A-Za-z0-9]/g, "").slice(0, 64);
  return { verifier, challenge: crypto.createHash("sha256").update(verifier).digest("hex") };
};
export const authUrl = (creds, state, redirect, pkce) =>
  `https://www.tiktok.com/v2/auth/authorize/?${new URLSearchParams({ client_key: creds.clientId, scope: SCOPES.join(","), response_type: "code", redirect_uri: redirect, state, code_challenge: pkce.challenge, code_challenge_method: "S256", disable_auto_auth: "1" })}`;

const tokenCall = async (params) => {
  const res = await fetch(`${API}/oauth/token/`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(`TikTok said: ${j.error_description || j.error || res.status}`);
  return j;
};
const call = async (token, path, body) => {
  const res = await fetch(`${API}${path}`, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" }, body: body ? JSON.stringify(body) : undefined });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || (j.error?.code && j.error.code !== "ok")) throw new Error(`TikTok said (${res.status}): ${j.error?.message || j.error?.code || ""}`);
  return j.data;
};

export const handleCallback = async (creds, query, redirect, pkce) => {
  const t = await tokenCall({ client_key: creds.clientId, client_secret: creds.clientSecret, code: query.code, grant_type: "authorization_code", redirect_uri: redirect, code_verifier: pkce.verifier });
  const user = (await call(t.access_token, "/user/info/?fields=open_id,display_name,username,avatar_url")).user;
  return [{
    key: `tiktok:${t.open_id}`, platform: "tiktok", handle: user.username || user.display_name, openId: t.open_id,
    accessToken: t.access_token, expiresAt: Date.now() + (t.expires_in - 60) * 1000, refreshToken: t.refresh_token,
    clientId: creds.clientId, clientSecret: creds.clientSecret, audited: !!creds.audited, connectedAt: new Date().toISOString(),
  }];
};

const access = async (a) => {
  if (a.accessToken && a.expiresAt > Date.now()) return a.accessToken;
  const t = await tokenCall({ client_key: a.clientId, client_secret: a.clientSecret, grant_type: "refresh_token", refresh_token: a.refreshToken });
  Object.assign(a, { accessToken: t.access_token, expiresAt: Date.now() + (t.expires_in - 60) * 1000, refreshToken: t.refresh_token || a.refreshToken });
  updateAccount(a.key, { accessToken: a.accessToken, expiresAt: a.expiresAt, refreshToken: a.refreshToken });
  return a.accessToken;
};

export const fetchAccount = async (a) => {
  const token = await access(a);
  const user = (await call(token, "/user/info/?fields=open_id,username,display_name,avatar_url,follower_count,video_count")).user;
  const posts = {};
  let cursor;
  for (let i = 0; i < 10; i++) {
    const page = await call(token, "/video/list/?fields=id,title,video_description,share_url,create_time,view_count,like_count,comment_count,share_count", { max_count: 20, ...(cursor ? { cursor } : {}) });
    for (const v of page.videos || []) {
      posts[v.id] = { mediaId: v.id, permalink: v.share_url, at: new Date(v.create_time * 1000).toISOString(), caption: v.video_description || v.title || "",
        metrics: { views: v.view_count || 0, likes: v.like_count || 0, comments: v.comment_count || 0, shares: v.share_count || 0 } };
    }
    if (!page.has_more) break;
    cursor = page.cursor;
  }
  return { profile: { handle: user.username || user.display_name, followers: user.follower_count, mediaCount: user.video_count, picture: user.avatar_url }, posts };
};

/** Direct Post: upload the file in one piece (TikTok allows that under 64 MB), then wait for TikTok to publish it. */
export const publish = async (a, file, caption, log, opts = {}) => {
  const gate = opts.gate || (async () => {});
  await gate();
  const token = await access(a);
  const creator = await call(token, "/post/publish/creator_info/query/", {});
  const options = creator.privacy_level_options || [];
  const privacy = a.audited && options.includes("PUBLIC_TO_EVERYONE") ? "PUBLIC_TO_EVERYONE" : options.includes("SELF_ONLY") ? "SELF_ONLY" : options[0];
  if (privacy === "SELF_ONLY") log("Posting as \"Only me\". TikTok requires that until your app passes its audit.");
  const data = fs.readFileSync(file);
  if (data.length > 64 * 1024 * 1024) throw new Error("Video is over 64 MB. The hub uploads in one piece, so render a smaller file.");
  await gate();
  const init = await call(token, "/post/publish/video/init/", {
    post_info: { title: caption.slice(0, 2200), privacy_level: privacy, disable_comment: false, disable_duet: false, disable_stitch: false, is_aigc: !!opts.aiGenerated },
    source_info: { source: "FILE_UPLOAD", video_size: data.length, chunk_size: data.length, total_chunk_count: 1 },
  });
  log(`Uploading ${(data.length / 1048576).toFixed(1)} MB to TikTok @${a.handle}…`);
  const put = await fetch(init.upload_url, { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(data.length), "Content-Range": `bytes 0-${data.length - 1}/${data.length}` }, ...trackedBody(data, opts.onProgress, gate) });
  if (!put.ok) throw new Error(`TikTok refused the upload (${put.status}).`);
  opts.goingLive?.(); // TikTok publishes it on its own from here
  log("Uploaded. TikTok is processing it…");
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 15000));
    const st = await call(token, "/post/publish/status/fetch/", { publish_id: init.publish_id });
    if (st.status === "PUBLISH_COMPLETE") {
      const id = st.publicaly_available_post_id?.[0];
      return id ? `https://www.tiktok.com/@${a.handle}/video/${id}` : `https://www.tiktok.com/@${a.handle}#publish-${init.publish_id}`;
    }
    if (st.status === "FAILED") throw new Error(`TikTok could not publish it: ${st.fail_reason || "unknown reason"}.`);
    log(`Processing: ${String(st.status).toLowerCase().replace(/_/g, " ")}`);
  }
  throw new Error("TikTok is still processing after 10 minutes. Check the TikTok app.");
};

/** Login check: always renews the token with TikTok, so an expired or revoked login shows up at once. */
export const checkLogin = async (a) => {
  a.expiresAt = 0;
  await access(a);
};
