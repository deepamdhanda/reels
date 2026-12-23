// YouTube Shorts through Google's official YouTube Data API v3 and YouTube Analytics API.
// Google rule: a Google Cloud project that hasn't passed YouTube's API audit can upload, but every upload
// is locked to Private. Stats and analytics work either way.
import fs from "node:fs";
import { trackedBody } from "../lib/progress.mjs";
import { updateAccount } from "../lib/store.mjs";

const API = "https://www.googleapis.com/youtube/v3";
const UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos";
const SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly", "https://www.googleapis.com/auth/yt-analytics.readonly"];

export const platform = {
  id: "youtube", name: "YouTube Shorts", ready: true,
  connect: {
    idLabel: "Google OAuth Client ID", secretLabel: "Google OAuth Client Secret",
    steps: [
      "Open console.cloud.google.com and create a project, or pick one.",
      "APIs & Services > Library: enable YouTube Data API v3 and YouTube Analytics API.",
      "OAuth consent screen: choose External and add your own Google account under Test users.",
      "Credentials > Create credentials > OAuth client ID > Web application. Under Authorized redirect URIs add:",
      "Copy the Client ID and Client Secret and paste them below, then click Connect and choose your channel.",
    ],
    note: "Google locks uploads from new API projects to Private until the project passes YouTube's API audit (a free form in Google's console). Analytics work right away.",
  },
};

export const postKey = (url) => url?.match(/(?:shorts\/|watch\?v=|youtu\.be\/)([\w-]{6,})/)?.[1] || null;
export const accountsFrom = (folders, stored = []) => stored.filter((a) => a.platform === "youtube").map((a) => ({ ...a, homeFolder: null, removable: true }));

export const authUrl = (creds, state, redirect) =>
  `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: creds.clientId, redirect_uri: redirect, response_type: "code", scope: SCOPES.join(" "), access_type: "offline", prompt: "select_account consent", include_granted_scopes: "true", state })}`;

const tokenCall = async (params) => {
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(`Google said: ${j.error_description || j.error || res.status}`);
  return j;
};

export const handleCallback = async (creds, query, redirect) => {
  const t = await tokenCall({ code: query.code, client_id: creds.clientId, client_secret: creds.clientSecret, redirect_uri: redirect, grant_type: "authorization_code" });
  // Google lets people untick single permissions; without the upload one, every post would fail later.
  if (t.scope && !t.scope.split(" ").includes(SCOPES[0])) throw new Error("YouTube uploads weren't allowed. Log in again and tick every permission.");
  if (!t.refresh_token) throw new Error("Google didn't return a refresh token. Remove the app's access at myaccount.google.com/permissions and connect again.");
  const res = await fetch(`${API}/channels?part=snippet&mine=true`, { headers: { Authorization: `Bearer ${t.access_token}` } });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error?.message || "Could not read your channel.");
  if (!j.items?.length) throw new Error("That Google account has no YouTube channel.");
  return j.items.map((c) => ({
    key: `youtube:${c.id}`, platform: "youtube", handle: c.snippet.customUrl?.replace(/^@/, "") || c.snippet.title, channelId: c.id, title: c.snippet.title,
    refreshToken: t.refresh_token, accessToken: t.access_token, expiresAt: Date.now() + (t.expires_in - 60) * 1000,
    clientId: creds.clientId, clientSecret: creds.clientSecret, connectedAt: new Date().toISOString(),
  }));
};

/** A fresh access token (they last an hour), refreshed with the stored refresh token. */
const access = async (a) => {
  if (a.accessToken && a.expiresAt > Date.now()) return a.accessToken;
  const t = await tokenCall({ client_id: a.clientId, client_secret: a.clientSecret, refresh_token: a.refreshToken, grant_type: "refresh_token" });
  a.accessToken = t.access_token;
  a.expiresAt = Date.now() + (t.expires_in - 60) * 1000;
  updateAccount(a.key, { accessToken: a.accessToken, expiresAt: a.expiresAt });
  return a.accessToken;
};
const yt = async (a, url) => {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${await access(a)}` } });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`YouTube said (${res.status}): ${j.error?.message || ""}`);
  return j;
};

export const fetchAccount = async (a) => {
  const ch = (await yt(a, `${API}/channels?part=snippet,statistics,contentDetails&mine=true`)).items?.[0];
  if (!ch) throw new Error("Channel not found.");
  const ids = [];
  let page = "";
  do {
    const list = await yt(a, `${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${page ? `&pageToken=${page}` : ""}`);
    ids.push(...list.items.map((i) => i.contentDetails.videoId));
    page = list.nextPageToken;
  } while (page && ids.length < 500);
  const posts = {};
  for (let i = 0; i < ids.length; i += 50) {
    const vids = await yt(a, `${API}/videos?part=snippet,statistics,status&id=${ids.slice(i, i + 50).join(",")}`);
    for (const v of vids.items) {
      const s = v.statistics;
      posts[v.id] = { mediaId: v.id, permalink: `https://www.youtube.com/shorts/${v.id}`, at: v.snippet.publishedAt, caption: `${v.snippet.title}\n\n${v.snippet.description}`, privacy: v.status.privacyStatus,
        metrics: { views: +s.viewCount || 0, likes: +s.likeCount || 0, comments: +s.commentCount || 0 } };
    }
  }
  // Shares and average watch time come from YouTube Analytics. If it isn't enabled, the basic stats above still show.
  if (ids.length) {
    try {
      const end = new Date().toISOString().slice(0, 10);
      const rep = await yt(a, `https://youtubeanalytics.googleapis.com/v2/reports?${new URLSearchParams({ ids: "channel==MINE", startDate: "2020-01-01", endDate: end, metrics: "views,shares,averageViewDuration,subscribersGained", dimensions: "video", maxResults: "200", sort: "-views" })}`);
      for (const [id, , shares, avg] of rep.rows || []) if (posts[id]) Object.assign(posts[id].metrics, { shares, ig_reels_avg_watch_time: avg * 1000 });
    } catch {}
  }
  return { profile: { handle: a.handle, followers: +ch.statistics.subscriberCount || 0, mediaCount: +ch.statistics.videoCount || 0, picture: ch.snippet.thumbnails?.default?.url }, posts };
};

/** Resumable upload of the local file. The title is the caption's first line, and the description is the full caption. */
export const publish = async (a, file, caption, log, opts = {}) => {
  const data = fs.readFileSync(file);
  const firstLine = caption.split("\n").find((l) => l.trim()) || "New Short";
  const title = `${firstLine.replace(/[<>]/g, "").slice(0, 90)}${/#shorts/i.test(firstLine) ? "" : " #Shorts"}`.slice(0, 100);
  const meta = {
    snippet: { title, description: caption.replace(/[<>]/g, "").slice(0, 5000), categoryId: "22" },
    status: { privacyStatus: opts.privacy || "public", selfDeclaredMadeForKids: !!opts.madeForKids, containsSyntheticMedia: !!opts.aiGenerated },
  };
  const gate = opts.gate || (async () => {});
  await gate();
  // Duplicate guard: if this channel already has a working copy of this Short from the last 2 days, don't upload it again.
  try {
    const ch = (await yt(a, `${API}/channels?part=contentDetails&mine=true`)).items?.[0];
    const list = (await yt(a, `${API}/playlistItems?part=contentDetails&maxResults=15&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`)).items || [];
    const ids = list.map((i) => i.contentDetails.videoId).join(",");
    const vids = ids ? (await yt(a, `${API}/videos?part=snippet,status&id=${ids}`)).items || [] : [];
    const same = vids.filter((v) => v.snippet.title === title && Date.now() - Date.parse(v.snippet.publishedAt) < 48 * 3600e3);
    const ok = same.find((v) => v.status.uploadStatus === "processed");
    if (ok) throw Object.assign(new Error(`Already on this channel: https://www.youtube.com/shorts/${ok.id}. Not uploaded again.`), { dup: true });
    if (same.length) log(`Note: ${same.length} earlier upload(s) of this Short never finished processing on YouTube. Delete them in YouTube Studio → Content.`);
  } catch (e) { if (e.dup) throw e; }
  if (opts.madeForKids) log("Marked as Made for kids.");
  log(`Starting upload to YouTube channel ${a.title || a.handle}…`);
  const init = await fetch(`${UPLOAD}?uploadType=resumable&part=snippet,status`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await access(a)}`, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(data.length) },
    body: JSON.stringify(meta),
  });
  if (!init.ok) throw new Error(`YouTube refused the upload (${init.status}): ${(await init.json().catch(() => ({}))).error?.message || ""}`);
  log(`Uploading ${(data.length / 1048576).toFixed(1)} MB…`);
  const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "Content-Type": "video/mp4", "Content-Length": String(data.length) }, ...trackedBody(data, opts.onProgress, gate) });
  opts.goingLive?.(); // the upload is complete: the video exists on YouTube now
  const video = await put.json().catch(() => ({}));
  if (!put.ok || !video.id) throw new Error(`Upload failed (${put.status}): ${video.error?.message || ""}`);
  if (video.status?.privacyStatus === "private" && (opts.privacy || "public") !== "private") log("YouTube set it to Private. That's Google's rule for API projects that haven't passed the audit yet.");
  return `https://www.youtube.com/shorts/${video.id}`;
};

/** Login check: always asks Google for a new access token, so an expired or revoked login shows up at once. */
export const checkLogin = async (a) => {
  a.expiresAt = 0;
  await access(a);
};
