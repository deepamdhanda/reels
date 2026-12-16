// Reels Hub front end. Plain JS, no build step.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (n) => (n == null ? "–" : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : n.toLocaleString());
const secs = (ms) => (ms == null ? "–" : `${(ms / 1000).toFixed(1)}s`);
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
const dateOf = (iso) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const api = async (url, opts) => { const r = await fetch(url, opts); const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j; };
const post = (url, data) => api(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
const toast = (text) => { const el = document.createElement("div"); el.className = "toast"; el.textContent = text; $("#toasts").append(el); setTimeout(() => el.remove(), 5000); };
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

const STATUS = { posted: "Posted", ready: "Ready to post", "no-video": "Not rendered", "no-caption": "No caption", posting: "Posting…" };
const FILTERS = [["all", "All"], ["posted", "Posted"], ["ready", "Ready to post"], ["queued", "In queue"], ["posting", "Posting now"], ["unready", "Not ready"]];
const SORTS = [
  ["folder", "Default order"], ["made", "Generated first"], ["recent", "Recently posted"], ["oldest", "Oldest posted"],
  ["views", "Most views"], ["reach", "Most reach"], ["likes", "Most likes"], ["comments", "Most comments"],
  ["shares", "Most shares"], ["saved", "Most saves"], ["watch", "Longest avg watch"], ["engagement", "Best engagement rate"],
  ["accounts", "Most accounts"], ["title", "Title A–Z"],
];
let data = null;
let ui = { folder: store.get("folder", "__all"), filter: store.get("filter", "all"), acct: store.get("acct", ""), sort: store.get("sort", "folder"), q: "", open: null };
let jobs = [];
let pollTimer = null;

const accountByKey = (k) => data.accounts.find((a) => a.key === k);
const handleOf = (k) => accountByKey(k)?.handle || k?.split(":")[1] || "?";
const reelStatus = (r) => (r.posting.length ? "posting" : r.status);
// Upload progress for one post job: bar, MB sent of total, speed and time left. After the upload, the platform's own step.
const mb = (b) => (b / 1048576).toFixed(1);
const speedOf = (bps) => (bps >= 1048576 ? `${(bps / 1048576).toFixed(1)} MB/s` : `${Math.round(bps / 1024)} KB/s`);
const leftOf = (sec) => (sec < 60 ? `${Math.max(1, Math.round(sec))} s left` : `~${Math.round(sec / 60)} min left`);
const uploadPct = (p) => (p?.total ? Math.min(100, Math.round((p.sent / p.total) * 100)) : null);
function uploadBar(p, step) {
  if (!p) return step ? `<div class="muted small">${esc(step)}</div>` : "";
  const pct = uploadPct(p);
  if (p.done) return `<div class="pbar done"><i style="width:100%"></i></div><div class="muted small">Uploaded ${mb(p.total)} MB · ${esc(step && !/^Uploading/.test(step) ? step.replace(/^Uploaded\.\s*/, "") : "the platform is processing it…")}</div>`;
  const quiet = Date.now() - p.at > 20000;
  const info = quiet ? `no data sent for ${Math.round((Date.now() - p.at) / 1000)} s, the connection may have dropped`
    : p.speed > 0 ? `${speedOf(p.speed)} · ${leftOf((p.total - p.sent) / p.speed)}` : "starting…";
  return `<div class="pbar"><i style="width:${pct}%"></i></div><div class="muted small${quiet ? " twarn" : ""}">${mb(p.sent)} / ${mb(p.total)} MB · ${pct}% · ${info}</div>`;
}
const jobById = (id) => jobs.find((j) => j.id === id);
const reelPct = (r) => { const ps = r.posting.map((j) => jobById(j.id)?.progress).filter(Boolean); if (!ps.length) return null; const sent = ps.reduce((a, p) => a + p.sent, 0), total = ps.reduce((a, p) => a + p.total, 0); return total ? Math.round((sent / total) * 100) : null; };
const sum = (posts, key) => posts.reduce((t, p) => t + (p.metrics?.[key] || 0), 0);

// ---------- load ----------

async function load() {
  data = await api("/api/state");
  if (!["__all", "__usage"].includes(ui.folder) && !data.folders.some((f) => f.name === ui.folder)) ui.folder = "__all";
  render();
  if (data.folders.some((f) => f.reels.some((r) => r.posting.length))) startPolling();
}

function render() {
  renderTop();
  renderSidebar();
  const usage = ui.folder === "__usage";
  for (const id of ["folderHead", "kpis", "grid"]) $(`#${id}`).hidden = usage;
  $(".toolbar").hidden = usage;
  $("#usageView").hidden = !usage;
  if (usage) renderUsage(); else renderMain();
  if (ui.open) renderDrawer();
}

const PF = { instagram: { short: "IG", unit: "followers" }, youtube: { short: "YT", unit: "subscribers" }, tiktok: { short: "TT", unit: "followers" } };
const platformName = (id) => data.platforms.find((p) => p.id === id)?.name || id;
const tagHtml = (platform, handle) => `<span class="tag pf-${esc(platform)}"><i class="dot"></i>@${esc(handle)}</span>`;

const LOGIN = {
  ok: { label: "Connected", cls: "ok" },
  expired: { label: "Login expired", cls: "bad" },
  error: { label: "Can't reach", cls: "warn" },
  checking: { label: "Checking…", cls: "wait" },
};
function renderTop() {
  const accts = data.accounts.map((a) => {
    const err = data.analyticsErrors?.[a.key];
    const login = a.login || { state: "checking" };
    const st = LOGIN[login.state] || LOGIN.checking;
    const pic = a.profile?.picture ? `<img src="${esc(a.profile.picture)}" alt="">` : `<span class="ph pf-${a.platform}">${PF[a.platform]?.short || "?"}</span>`;
    const where = a.homeFolder ? `Connected from ${a.homeFolder}/.env` : `Connected from the browser`;
    const checked = login.at ? ` · checked ${ago(login.at)}` : "";
    const tip = login.state === "ok" ? `${platformName(a.platform)} · ${where}${checked}${err ? `\nAnalytics: ${err}` : ""}`
      : login.reason ? `${st.label}: ${login.reason}${checked}` : st.label;
    const broken = login.state === "expired" || login.state === "error";
    return `<div class="acct pf-${a.platform}${broken ? " err" : ""}" title="${esc(tip)}">${pic}<span>@${esc(a.handle)}</span>`
      + (login.state === "ok" ? `<span class="login ok dot" aria-label="Connected"><i></i></span>` : `<span class="login ${st.cls}"><i></i>${st.label}</span>`)
      + (a.profile && !broken ? `<span class="muted small">${num(a.profile.followers)} ${PF[a.platform]?.unit || ""}</span>` : "")
      + (broken ? `<button class="btn tiny${login.state === "expired" ? " primary" : ""}" data-reconnect="${esc(a.key)}">${login.state === "expired" ? "Reconnect" : "Retry"}</button>` : "")
      + `<button class="x" data-disconnect="${esc(a.key)}" title="Disconnect">✕</button></div>`;
  });
  $("#accounts").innerHTML = accts.join("");
  const brokenCount = data.accounts.filter((a) => a.login?.state === "expired").length;
  $("#connectBtn").innerHTML = brokenCount ? `Accounts · <span class="login bad"><i></i>${brokenCount} need reconnect</span>` : "Accounts · + Add";
  $("#syncedAt").textContent = data.analyticsAt ? `Analytics updated ${ago(data.analyticsAt)}` : "Analytics not loaded yet";
}

function renderSidebar() {
  const item = (key, label, sub, reels) => {
    const posted = reels.filter((r) => r.status === "posted").length;
    const mk = data.folders.find((f) => f.name === key)?.making;
    return `<button class="folder${ui.folder === key ? " active" : ""}" data-folder="${esc(key)}">
      <div class="row"><span>${esc(label)}${mk?.state === "running" ? ` <span class="spin sm" title="Making a reel"></span>` : mk?.canContinue ? ` <span title="Reel making stopped">⏸</span>` : ""}</span><span class="muted small">${posted}/${reels.length}</span></div>
      ${sub ? `<div class="muted small">${esc(sub)}</div>` : ""}
      <div class="bar"><i style="width:${reels.length ? (posted / reels.length) * 100 : 0}%"></i></div></button>`;
  };
  $("#sidebar").innerHTML = `<div class="side-head"><h4>Folders</h4><button class="btn small-btn" data-action="new-folder" title="Create a new reel folder">${(wiz || serverDraft || store.get(DRAFT_KEY, null))?.step > 1 ? `↻ Resume ${esc((wiz || serverDraft || store.get(DRAFT_KEY, null)).folderName || "draft")}` : "+ New folder"}</button></div>${item("__all", "All folders", null, data.folders.flatMap((f) => f.reels))}${data.folders.map((f) => item(f.name, f.name, f.handle ? `@${f.handle}` : "No account of its own", f.reels)).join("")}
    <h4 class="side-sep">Account</h4>
    <button class="folder usage-link${ui.folder === "__usage" ? " active" : ""}" data-folder="__usage"><div class="row"><span>💰 Usage & costs</span><span class="muted small" title="Claude plan: 5-hour window used">${usage?.plan ? `${usage.plan.fiveHour}%` : ""}</span></div><div class="muted small">Tokens, plan limits, voice credits</div></button>`;
}

const visibleFolders = () => (ui.folder === "__all" ? data.folders : data.folders.filter((f) => f.name === ui.folder));
const passesStatus = (r, filter) => {
  const s = r.status;
  if (filter === "posted") return s === "posted";
  if (filter === "ready") return s === "ready";
  if (filter === "queued") return r.queued;
  if (filter === "posting") return r.posting.length > 0;
  if (filter === "unready") return ["no-video", "no-caption"].includes(s);
  return true;
};
// Account filter: "on:<key>" = posted on that account, "off:<key>" = not posted on it yet.
const passesAcct = (r) => {
  if (!ui.acct) return true;
  const [mode, key] = [ui.acct.slice(0, ui.acct.indexOf(":")), ui.acct.slice(ui.acct.indexOf(":") + 1)];
  const on = r.posts.some((p) => p.account === key);
  return mode === "on" ? on : !on;
};
const passesSearch = (r) => !ui.q || `${r.title} ${r.id} ${r.caption}`.toLowerCase().includes(ui.q.toLowerCase());
const matches = (r) => passesStatus(r, ui.filter) && passesAcct(r) && passesSearch(r);

// Metrics for sorting follow the account filter: with "posted on @x", sort by @x's numbers only.
const scopedPosts = (r) => (ui.acct.startsWith("on:") ? r.posts.filter((p) => p.account === ui.acct.slice(3)) : r.posts);
const lastPosted = (r) => Math.max(0, ...scopedPosts(r).map((p) => (p.at ? Date.parse(p.at) : 0)));
const firstPosted = (r) => { const t = scopedPosts(r).map((p) => (p.at ? Date.parse(p.at) : 0)).filter(Boolean); return t.length ? Math.min(...t) : Infinity; };
const sortValue = (r) => {
  const ps = scopedPosts(r);
  switch (ui.sort) {
    case "made": return r.madeAt ? Date.parse(r.madeAt) : 0;
    case "recent": return lastPosted(r);
    case "oldest": return -firstPosted(r);
    case "watch": { const w = ps.filter((p) => p.metrics?.ig_reels_avg_watch_time); return w.length ? sum(w, "ig_reels_avg_watch_time") / w.length : -1; }
    case "engagement": { const v = sum(ps, "views"); return v ? sum(ps, "total_interactions") / v : -1; }
    case "accounts": return r.posts.length;
    default: return ps.length ? sum(ps, ui.sort) : -1; // unposted reels sink to the bottom
  }
};
const sortReels = (list) => {
  if (ui.sort === "folder") return list;
  if (ui.sort === "title") return [...list].sort((a, b) => a.title.localeCompare(b.title));
  return [...list].sort((a, b) => sortValue(b) - sortValue(a) || a.title.localeCompare(b.title));
};

function renderMain() {
  const folders = visibleFolders();
  const reels = folders.flatMap((f) => f.reels);
  const posts = reels.flatMap((r) => r.posts);
  const one = folders.length === 1 && ui.folder !== "__all" ? folders[0] : null;

  const defs = one?.defaultAccounts || [];
  const defLabel = !defs.length ? "None, always ask" : defs.length <= 2 ? defs.map((k) => "@" + handleOf(k)).join(", ") : `@${handleOf(defs[0])} +${defs.length - 1} more`;
  $("#folderHead").innerHTML = `<div class="fh-title">${one ? `<button class="fh-pic" data-profile="${esc(one.name)}" title="Profile: picture, name, bio">${one.picture ? `<img src="${esc(cloudPic(one, data.accounts))}" alt="">` : `<span>👤</span>`}</button>` : ""}<div><h1>${one ? esc(one.name) : "All reels"}</h1><div class="muted">${one?.handle ? `Home account @${esc(one.handle)}` : `${folders.length} folders`}${one ? ` · <button class="link" data-profile="${esc(one.name)}">Profile, bio & picture</button>` : ""}</div></div></div>
    <div class="head-actions">
      ${one ? `<button class="btn voice-btn${one.voice?.isDefault ? " warn" : ""}" data-voice="${esc(one.name)}" title="Change the voice for this folder">🎙 ${esc(one.voice?.name || "Voice")}</button>` : ""}
      ${one ? `<label class="default-pick"><span class="muted">Default accounts</span><button type="button" class="btn" id="defaultsBtn" title="Choose the accounts Post next and Post use by default">${esc(defLabel)} ▾</button></label>` : ""}
      ${one ? `<button class="btn" data-chat="${esc(one.name)}" title="Chat with Claude about this folder">💬 Chat</button>` : ""}
      ${one ? `<button class="btn" data-postnext="${esc(one.name)}" title="Post this folder's next ready reel to all its default accounts, right away">⚡ Post next</button>
      <button class="btn" data-makenext="${esc(one.name)}" ${one.making?.state === "running" ? "disabled" : ""} title="Claude makes the next reel end to end, no questions asked">${one.making?.state === "running" ? "Making…" : "⚡ Make next"}</button>` : ""}
      <button class="btn primary" data-action="new-reel">+ New reel</button>
    </div>
    ${makingBars(one ? [one] : folders)}${cloudHead(one, folders)}`;

  const watch = posts.filter((p) => p.metrics?.ig_reels_avg_watch_time);
  const kpis = [
    [reels.length, "Reels"], [reels.filter((r) => r.status === "posted").length, "Posted"], [reels.filter((r) => r.status === "ready").length, "Ready to post"],
    [num(sum(posts, "views")), "Views"], [num(sum(posts, "likes")), "Likes"], [num(sum(posts, "comments")), "Comments"], [num(sum(posts, "shares")), "Shares"],
    [watch.length ? secs(sum(watch, "ig_reels_avg_watch_time") / watch.length) : "–", "Avg watch time"],
  ];
  $("#kpis").innerHTML = kpis.map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join("");

  // Chip counts respect the account filter and search, so they match what you'd see after clicking.
  const base = reels.filter((r) => passesAcct(r) && passesSearch(r));
  $("#filters").innerHTML = FILTERS.map(([k, l]) => {
    const n = base.filter((r) => passesStatus(r, k)).length;
    return k !== "all" && k !== ui.filter && !n ? "" : `<button class="chip${ui.filter === k ? " on" : ""}" data-filter="${k}">${l}<span class="n">${n}</span></button>`;
  }).join("");

  const acctOpts = data.accounts.map((a) => `<option value="on:${esc(a.key)}">Posted on @${esc(a.handle)}</option><option value="off:${esc(a.key)}">Not yet on @${esc(a.handle)}</option>`).join("");
  $("#acctFilter").innerHTML = `<option value="">All accounts</option>${acctOpts}`;
  $("#acctFilter").value = ui.acct;
  if ($("#acctFilter").value !== ui.acct) { ui.acct = ""; $("#acctFilter").value = ""; }
  $("#sort").innerHTML = SORTS.map(([k, l]) => `<option value="${k}">Sort: ${l}</option>`).join("");
  $("#sort").value = ui.sort;

  const html = [];
  for (const f of folders) {
    const list = sortReels(f.reels.filter(matches));
    const ideas = ui.filter === "all" && !ui.acct ? f.ideas.filter((i) => !ui.q || i.idea.toLowerCase().includes(ui.q.toLowerCase())) : [];
    const emptyFolder = !f.reels.length && !f.ideas.length && folders.length === 1;
    if (!list.length && !ideas.length && !emptyFolder) continue;
    if (folders.length > 1) html.push(`<h3 class="group-title">${esc(f.name)}${f.handle ? ` · @${esc(f.handle)}` : ""}</h3>`);
    for (const i of ideas) html.push(ideaCard(i));
    for (const r of list) html.push(card(f, r));
    if (emptyFolder) html.push(`<div class="empty">No reels here yet. <button class="btn primary" data-action="new-reel">+ New reel</button></div>`);
  }
  $("#grid").innerHTML = html.join("") || `<div class="empty">No reels match.</div>`;
}

function ideaCard(i) {
  return `<article class="card idea">
    <div class="thumb idea-thumb"><span class="badge st-idea">Requested</span><div class="idea-text">${esc(i.idea)}</div></div>
    <div class="body"><div><div class="title">${esc(i.format || "New reel")}</div><div class="id">asked ${dateOf(i.at)}</div></div>
      ${i.notes ? `<div class="muted small clamp">${esc(i.notes)}</div>` : ""}
      <div class="row-btns"><button class="btn" data-idea-prompt="${esc(i.id)}">Copy prompt</button><button class="btn ghost" data-idea-remove="${esc(i.id)}" title="Remove this request">Done</button></div></div></article>`;
}

// Retry for a reel with no video: the button, or what is happening to it now.
function retryHtml(f, r) {
  if (!r.retry) return "";
  if (r.retry.busy) return `<div class="retry-busy"><span class="spin"></span>${esc(r.retry.busy)}</div>`;
  if (!r.retry.can) return "";
  return `<button class="btn retry" data-retry="${esc(f.name)}|${esc(r.id)}" title="Render this reel again. If it has no voiceover yet, Claude finishes the missing steps first.">↻ Retry</button>`;
}

function card(f, r) {
  const st = reelStatus(r);
  const accts = r.posts.map((p) => tagHtml(p.platform, p.handle)).join("");
  const body = r.status === "posted"
    ? `<div class="metrics"><div><b>${num(sum(r.posts, "views"))}</b>views</div><div><b>${num(sum(r.posts, "likes"))}</b>likes</div><div><b>${num(sum(r.posts, "comments"))}</b>comm.</div></div>`
    : r.status === "ready" && !r.posting.length ? `<button class="btn primary" data-post="${esc(f.name)}|${esc(r.id)}">Post</button>` : retryHtml(f, r);
  return `<article class="card" data-open="${esc(f.name)}|${esc(r.id)}">
    <div class="thumb" style="${r.thumbUrl ? `background-image:url('${esc(r.thumbUrl)}')` : ""}">
      ${r.hasVideo || r.thumbUrl ? "" : `<div class="none">Not rendered yet</div>`}
      <span class="badge st-${st}">${st === "posting" && reelPct(r) !== null ? `Posting… ${reelPct(r)}%` : STATUS[st]}</span>${r.queued ? `<span class="queued">In queue</span>` : ""}
    </div>
    <div class="body"><div><div class="title">${esc(r.title)}</div><div class="id">${esc(r.id)}</div></div>
      ${accts ? `<div class="on-accts">${accts}</div>` : ""}${body}</div></article>`;
}

// ---------- drawer ----------

function findReel(key) { const [fn, id] = key.split("|"); const f = data.folders.find((x) => x.name === fn); return { f, r: f?.reels.find((x) => x.id === id) }; }

let drawerSig = "";
function renderDrawer(force) {
  const { f, r } = findReel(ui.open);
  if (!r) return closeDrawer();
  // Re-drawing replaces the video element, so skip it when nothing changed (keeps playback going).
  const sig = JSON.stringify([ui.open, r, f.handle, data.analyticsAt, usage?.at]);
  if (!force && sig === drawerSig) return;
  drawerSig = sig;
  const rows = r.posts.map((p) => {
    const m = p.metrics;
    const grid = m ? [["Views", num(m.views)], ["Reach", num(m.reach)], ["Likes", num(m.likes)], ["Comments", num(m.comments)], ["Shares", num(m.shares)], ["Saves", num(m.saved)], ["Interactions", num(m.total_interactions)], ["Avg watch", secs(m.ig_reels_avg_watch_time)]]
      .map(([l, v]) => `<div><b>${v}</b>${l}</div>`).join("") : "";
    return `<div class="post-row"><div class="hd"><span class="tag pf-${esc(p.platform)}"><i class="dot"></i>@${esc(p.handle)} · ${esc(platformName(p.platform))}</span>
      <span class="muted small">${p.at ? dateOf(p.at) : ""}${p.privacy && p.privacy !== "public" ? ` · ${esc(p.privacy)}` : ""}</span><a href="${esc(p.permalink)}" target="_blank" rel="noopener">Open ↗</a></div>
      ${p.removed ? `<div class="note">Not found on the account any more. It may have been deleted or archived.</div>` : m ? `<div class="metrics">${grid}</div>` : `<div class="muted small">No analytics yet. Click Refresh analytics.</div>`}</div>`;
  }).join("");
  const posting = r.posting.map((j) => `<div class="post-row"><div class="hd">${tagHtml(accountByKey(j.account)?.platform || "instagram", handleOf(j.account))}<span class="badge st-posting" style="position:static">${j.state === "paused" ? "⏸ Paused" : "Posting…"}</span>
    <span style="flex:1"></span>${j.live ? `<span class="muted small">Going live…</span>` : `${j.state === "paused" ? `<button class="btn primary" data-postctl="resume|${esc(j.id)}">▶ Resume</button>` : `<button class="btn ghost" data-postctl="pause|${esc(j.id)}">⏸ Pause</button>`}<button class="btn ghost danger" data-postctl="cancel|${esc(j.id)}">✕ Cancel</button>`}</div>${uploadBar(jobById(j.id)?.progress, jobById(j.id)?.log?.at(-1)?.line)}</div>`).join("");
  const canPost = r.hasVideo && r.caption;
  $("#drawer").innerHTML = `<button class="close" id="closeDrawer" aria-label="Close">✕</button>
    <div class="drawer-inner">
      <div>${r.hasVideo ? `<video controls playsinline preload="metadata" src="${esc(r.videoUrl || "")}"></video>` : cloudEmbed(r) || `<div class="thumb"><div class="none">Not rendered yet${retryHtml(f, r) ? `<div style="margin-top:10px">${retryHtml(f, r)}</div>` : ""}</div></div>`}
        ${r.archived ? `<div class="note">Showing saved version ${esc(r.version)}. The current render (out/${esc(r.id)}.mp4) is missing.</div>` : ""}</div>
      <div>
        <div class="muted small">${esc(f.name)}</div>
        <h2>${esc(r.title)}</h2>
        <div class="id muted small">${esc(r.id)}</div>
        <div style="margin-top:12px;display:flex;gap:8px;align-items:center">
          <span class="badge st-${reelStatus(r)}" style="position:static">${STATUS[reelStatus(r)]}</span>
          ${r.queued ? `<span class="tag">In ${esc(f.handle || "")} daily queue</span>` : ""}
          <span style="flex:1"></span>
          <button class="btn primary" data-post="${esc(f.name)}|${esc(r.id)}" ${canPost ? "" : "disabled"}>${r.posts.length ? "Post to another account" : "Post"}</button>
        </div>
        <div class="section"><h3>Posted on</h3>${rows || posting ? rows + posting : `<div class="muted">Not posted anywhere yet.</div>`}</div>
        <div class="section"><h3>Cost to make</h3>${reelCostHtml(f, r)}</div>
        <div class="section"><h3>Caption</h3><div class="caption">${esc(r.caption) || '<span class="muted">No caption yet (projects/' + esc(r.id) + "/post.md).</span>"}</div>
          ${r.note ? `<div class="note">${esc(r.note)}</div>` : ""}</div>
      </div>
    </div>`;
}
function openDrawer(key) { ui.open = key; renderDrawer(true); $("#drawer").classList.add("on"); $("#scrim").classList.add("on"); }
function closeDrawer() { ui.open = null; $("#drawer").classList.remove("on"); $("#scrim").classList.remove("on"); const v = $("#drawer video"); if (v) v.pause(); }

// ---------- post modal ----------

const postedToday = (key) => { const d = new Date().toDateString(); return data.folders.some((f) => f.reels.some((r) => r.posts.some((p) => p.account === key && p.at && new Date(p.at).toDateString() === d))); };
const LIVE_NOTE = {
  instagram: "Instagram: goes live publicly once processing finishes (a few minutes).",
  youtube: "YouTube: Google keeps uploads Private until your API project passes YouTube's audit.",
  tiktok: "TikTok: posts as \"Only me\" until TikTok audits your app.",
};

async function openPost(key) {
  const { f, r } = findReel(key);
  const already = new Set(r.posts.map((p) => p.account));
  const defs = (f.defaultAccounts || []).filter((k) => !already.has(k));
  const isDef = new Set(f.defaultAccounts || []);
  const def = defs.length ? defs : null;
  let mode = def ? "default" : "choose";
  const chosen = new Set();
  const ytPrivacy = {};
  const dlg = $("#postModal");
  let problems = null;

  const draw = () => {
    const selected = (mode === "default" ? defs : [...chosen]).filter(Boolean);
    const warn = selected.flatMap((k) => [
      already.has(k) ? `This reel is already on @${handleOf(k)}. Posting again makes a duplicate.` : null,
      postedToday(k) ? `@${handleOf(k)} already posted today.` : null,
    ]).filter(Boolean);
    const groups = data.platforms.map((p) => {
      const accts = data.accounts.filter((a) => a.platform === p.id);
      const rows = accts.map((a) => `<label><input type="checkbox" value="${esc(a.key)}" ${chosen.has(a.key) ? "checked" : ""}> ${tagHtml(a.platform, a.handle)} <span class="muted small">${isDef.has(a.key) ? "default" : ""}${already.has(a.key) ? " · already posted" : ""}</span>
        ${a.platform === "youtube" && chosen.has(a.key) ? `<select class="yt-privacy" data-key="${esc(a.key)}"><option value="public">Public</option><option value="unlisted"${ytPrivacy[a.key] === "unlisted" ? " selected" : ""}>Unlisted</option><option value="private"${ytPrivacy[a.key] === "private" ? " selected" : ""}>Private</option></select>` : ""}</label>`).join("");
      return `<div class="pf-group"><div class="muted small pf-title">${esc(p.name)}</div>${rows || `<button type="button" class="link" data-action="connect" data-platform="${p.id}">+ Connect a ${esc(p.name)} account</button>`}</div>`;
    }).join("");
    const platformsChosen = [...new Set(selected.map((k) => accountByKey(k)?.platform))];
    dlg.innerHTML = `<form method="dialog"><div class="mbody">
      <h2>Post “${esc(r.title)}”</h2><div class="muted small">${esc(f.name)} / ${esc(r.id)}</div>
      <div class="opt${mode === "default" ? " on" : ""}${def ? "" : " disabled"}" data-mode="default">
        <input type="radio" name="mode" ${mode === "default" ? "checked" : ""} ${def ? "" : "disabled"}>
        <div><b>Default account${defs.length > 1 ? "s" : ""}</b><div class="muted small">${def ? defs.map((k) => `@${esc(handleOf(k))} · ${esc(platformName(accountByKey(k)?.platform))}`).join("<br>") : isDef.size ? "This reel is already on every default account." : "This folder has no default account. Set them at the top of the folder."}</div></div></div>
      <div class="opt${mode === "choose" ? " on" : ""}" data-mode="choose">
        <input type="radio" name="mode" ${mode === "choose" ? "checked" : ""}>
        <div style="flex:1"><b>Choose from connected accounts</b><div class="muted small">Pick one or more, on any platform.</div>
        ${mode === "choose" ? `<div class="acct-list">${groups}</div>` : ""}</div></div>
      ${problems === null ? `<div class="muted small" style="margin-top:12px">Checking the video…</div>` : problems.length ? `<ul class="problems">${problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : `<div class="small" style="margin-top:12px;color:var(--ok)">✓ Video and caption meet the Reel specs.</div>`}
      ${warn.map((w) => `<div class="note">${esc(w)}</div>`).join("")}
      ${r.note ? `<div class="note">${esc(r.note)}</div>` : ""}
      <div class="muted small" style="margin-top:12px">${platformsChosen.map((p) => esc(LIVE_NOTE[p] || "")).join("<br>") || "Posts can't be undone from here."} You'll get a notification when it's done.</div>
      </div><div class="mfoot"><button class="btn" value="cancel">Cancel</button>
      <button class="btn primary" id="confirmPost" type="button" ${selected.length && problems && !problems.length ? "" : "disabled"}>
        ${selected.length ? `Post now to ${selected.map((k) => "@" + esc(handleOf(k))).join(", ")}` : "Choose an account"}</button></div></form>`;

    dlg.querySelectorAll(".opt").forEach((el) => el.addEventListener("click", (e) => {
      if (el.classList.contains("disabled") || e.target.closest(".acct-list")) return;
      mode = el.dataset.mode; draw();
    }));
    dlg.querySelectorAll(".acct-list input[type=checkbox]").forEach((el) => el.addEventListener("change", () => { el.checked ? chosen.add(el.value) : chosen.delete(el.value); draw(); }));
    dlg.querySelectorAll(".yt-privacy").forEach((el) => el.addEventListener("change", () => { ytPrivacy[el.dataset.key] = el.value; }));
    $("#confirmPost").addEventListener("click", async () => {
      $("#confirmPost").disabled = true;
      askNotifyPermission();
      try {
        const options = Object.fromEntries(selected.map((k) => [k, { privacy: ytPrivacy[k] || "public" }]));
        const res = await post("/api/post", { folder: f.name, id: r.id, accounts: selected, options });
        res.errors?.forEach((e) => toast(e));
        dlg.close();
        toast(`Posting ${r.title}… this takes a few minutes. You'll get a notification.`);
        await load();
        startPolling();
      } catch (e) { toast(e.message); $("#confirmPost").disabled = false; }
    });
  };
  draw();
  dlg.showModal();
  problems = (await api(`/api/check?folder=${encodeURIComponent(f.name)}&id=${encodeURIComponent(r.id)}`)).problems;
  if (dlg.open) draw();
}

// ---------- jobs + notifications ----------

function startPolling() {
  if (pollTimer) return;
  pollTimer = setInterval(async () => {
    jobs = await api("/api/jobs");
    if (!jobs.some((j) => j.state === "running")) { clearInterval(pollTimer); pollTimer = null; }
    await load();
  }, 5000);
}

// Every post and failure (from this page or a studio's daily schedule) arrives as an event from the server.
// The server also shows a Mac banner. Here it becomes a browser notification and a toast.
let lastEvent = null;
const canNotify = () => "Notification" in window && Notification.permission === "granted";
function askNotifyPermission() { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().then(renderBell); }
function renderBell() {
  const b = $("#bell");
  if (!("Notification" in window)) { b.hidden = true; return; }
  b.textContent = canNotify() ? "🔔 On" : Notification.permission === "denied" ? "🔕 Blocked" : "🔔 Turn on alerts";
  b.title = Notification.permission === "denied" ? "Browser notifications are blocked for this page. Allow them in the browser's site settings. Mac banners still work." : "Get notified when a reel is posted or fails";
}
async function pollEvents() {
  try {
    if (lastEvent === null) { lastEvent = data?.lastEvent ?? 0; return; }
    const evs = await api(`/api/events?since=${lastEvent}`);
    for (const ev of evs) {
      lastEvent = Math.max(lastEvent, ev.id);
      toast(`${ev.title}: ${ev.message}`);
      if (canNotify()) {
        const n = new Notification(ev.title, { body: ev.message, tag: `hub-${ev.id}` });
        if (ev.link) n.onclick = () => window.open(ev.link, "_blank");
      }
    }
    if (evs.some((e) => e.kind !== "test")) load();
  } catch {}
}

// ---------- default accounts per folder ----------

function openDefaults(folderName) {
  const f = data.folders.find((x) => x.name === folderName);
  if (!f) return;
  const chosen = new Set(f.defaultAccounts || []);
  const dlg = $("#postModal");
  const groups = data.platforms.map((p) => {
    const rows = data.accounts.filter((a) => a.platform === p.id).map((a) => `<label class="def-row"><input type="checkbox" value="${esc(a.key)}" ${chosen.has(a.key) ? "checked" : ""}> ${tagHtml(a.platform, a.handle)}
      <span class="muted small">${a.profile ? `${num(a.profile.followers)} ${PF[a.platform]?.unit || ""}` : ""}</span></label>`).join("");
    return rows ? `<div class="pf-group"><div class="muted small pf-title">${esc(p.name)}</div>${rows}</div>` : "";
  }).join("");
  dlg.innerHTML = `<form method="dialog"><div class="mbody">
    <h2>Default accounts: ${esc(folderName)}</h2>
    <div class="muted small">⚡ Post next posts this folder's next reel to <b>every</b> account ticked here, and Post picks them all by default. Tick none to always choose by hand.</div>
    <div class="acct-list" style="margin-top:12px">${groups || `<div class="muted small">No accounts connected yet.</div>`}</div>
    </div><div class="mfoot"><button class="btn" value="cancel">Cancel</button><button class="btn primary" type="button" id="defSave">Save</button></div></form>`;
  $("#defSave").addEventListener("click", async () => {
    const keys = [...dlg.querySelectorAll(".acct-list input:checked")].map((i) => i.value);
    try {
      await post("/api/settings", { folder: folderName, defaultAccounts: keys });
      toast(keys.length ? `Defaults for ${folderName}: @${keys.map(handleOf).join(", @")}` : `${folderName} has no default now`);
      dlg.close(); await load();
    } catch (e) { toast(e.message); }
  });
  if (!dlg.open) dlg.showModal();
}

// ---------- connect accounts ----------

// Paste-a-token: the server checks it and lists the accounts (no tokens come back); the user ticks which to store.
async function checkToken() {
  const btn = $("#tokCheck"), msg = $("#tokMsg"), list = $("#tokList");
  const token = $("#tokIn").value.trim();
  if (!token) return toast("Paste the token first.");
  btn.disabled = true; msg.textContent = "Checking with Facebook…"; list.innerHTML = "";
  try {
    const r = await post("/api/connect/token", { token });
    $("#tokIn").value = "";
    const life = r.expiresAt === 0 ? "never expires" : r.expiresAt ? `valid till ${new Date(r.expiresAt).toLocaleDateString()}` : "expiry unknown";
    msg.textContent = `${r.owner ? `${r.owner} · ` : ""}${r.accounts.length} account${r.accounts.length === 1 ? "" : "s"} found · token ${life}${r.swapped ? " (made long-lasting)" : ""}`;
    const soon = r.expiresAt > 0 && r.expiresAt - Date.now() < 7 * 864e5;
    const warn = soon ? `<div class="note warn">This token runs out ${r.expiresAt - Date.now() < 864e5 ? "within a day" : "in a few days"}${r.canSwap ? "" : ": the hub can make it permanent once your Meta App ID and App Secret are saved (Your app's details, below)"}. Save the app details first, then paste the token again.</div>` : "";
    const label = { new: "New", connected: "Connected · gets the new token", disconnected: "Disconnected · will reconnect" };
    list.innerHTML = warn + r.accounts.map((a) => `<label class="tok-row"><input type="checkbox" value="${esc(a.key)}" ${a.status === "disconnected" ? "" : "checked"}>
      ${a.picture ? `<img src="${esc(a.picture)}" alt="">` : `<span class="ph pf-instagram">IG</span>`}
      <span class="grow"><b>@${esc(a.handle)}</b><span class="muted small"> · ${esc(a.page || "")}${a.followers != null ? ` · ${num(a.followers)} followers` : ""}</span>
      <span class="muted small tok-st st-${a.status}">${label[a.status]}${a.homeFolder ? ` (also updates ${esc(a.homeFolder)}/.env)` : ""}</span></span></label>`).join("")
      + `<div class="row"><button type="button" class="btn primary" id="tokSave">Store selected</button></div>`;
    $("#tokSave").addEventListener("click", async () => {
      const keys = [...list.querySelectorAll("input:checked")].map((i) => i.value);
      if (!keys.length) return toast("Tick at least one account.");
      try {
        const s = await post("/api/connect/token/save", { id: r.id, keys });
        toast(`Stored: @${s.saved.join(", @")}${s.envUpdated.length ? ` · updated ${s.envUpdated.join(", ")}/.env` : ""}`);
        await load(); openConnect("instagram");
      } catch (e) { toast(e.message); }
    });
  } catch (e) { msg.textContent = ""; toast(e.message); }
  btn.disabled = false;
}

function openConnect(platformId, editCreds = false) {
  const dlg = $("#postModal");
  let pid = platformId || "instagram";
  let editing = editCreds;
  const draw = () => {
    const p = data.platforms.find((x) => x.id === pid);
    const accts = data.accounts.filter((a) => a.platform === pid);
    const c = p.connect;
    const showForm = !p.hasCredentials || !p.credentialsLookRight || editing;
    const row = (a, hidden) => `<div class="conn-row${hidden ? " off" : ""}"><span class="ph pf-${a.platform}">${PF[a.platform].short}</span>${tagHtml(a.platform, a.handle)}
      <span class="muted small grow">${hidden ? "Disconnected" : a.profile ? `${num(a.profile.followers)} ${PF[a.platform].unit}` : ""} · ${a.homeFolder ? `from ${esc(a.homeFolder)}/.env` : "from the browser"}</span>
      ${hidden ? "" : (() => { const st = LOGIN[a.login?.state] || LOGIN.checking; return `<span class="login ${st.cls}" title="${esc(a.login?.reason || "")}"><i></i>${st.label}</span>${a.login?.state === "expired" || a.login?.state === "error" ? `<button type="button" class="btn tiny${a.login.state === "expired" ? " primary" : ""}" data-reconnect="${esc(a.key)}">${a.login.state === "expired" ? "Reconnect" : "Retry"}</button>` : ""}`; })()}
      ${hidden ? `<button type="button" class="btn" data-restore="${esc(a.key)}">Reconnect</button>` : `<button type="button" class="btn ghost danger" data-disconnect="${esc(a.key)}">Disconnect</button>`}</div>`;
    const hidden = data.hiddenAccounts || [];
    dlg.innerHTML = `<form method="dialog"><div class="mbody">
      <h2>Accounts</h2>
      <div class="section"><h3>Your accounts (${data.accounts.length})</h3>
        ${data.accounts.length || hidden.length ? data.accounts.map((a) => row(a, false)).join("") + hidden.map((a) => row(a, true)).join("") : `<div class="muted small">None yet. Add one below.</div>`}</div>
      <h3 class="add-h">Add ${accts.length ? "another" : "an"} account</h3>
      <div class="tabs">${data.platforms.map((x) => `<button type="button" class="tab${x.id === pid ? " on" : ""}" data-pid="${x.id}"><span class="ph pf-${x.id}">${PF[x.id].short}</span>${esc(x.name)} <span class="muted small">${data.accounts.filter((a) => a.platform === x.id).length || ""}</span></button>`).join("")}</div>
      ${p.hasCredentials ? `<div class="note">${{ instagram: "Each login adds every Instagram account linked to that Facebook profile's Pages. To add accounts from a different Facebook profile, log out of facebook.com in this browser first.", youtube: "Google will ask which Google account to use, so you can add as many channels as you like. A brand-account channel: pick it on Google's channel chooser.", tiktok: "TikTok will ask you to log in each time, so you can add as many accounts as you like." }[pid]}</div>` : ""}
      <div class="section"><h3>One-time setup</h3><ol class="steps">${c.steps.map((s) => `<li>${esc(s)}${/redirect uri/i.test(s) ? `<div class="copy-row"><code>${esc(p.redirect)}</code><button type="button" class="btn" data-copy="${esc(p.redirect)}">Copy</button></div>` : ""}</li>`).join("")}</ol>
      <div class="note">${esc(c.note)}</div></div>
      ${pid === "instagram" ? `<div class="section tokbox"><h3>Or paste a new token</h3>
        <div class="muted small">Paste a token (for example from Graph API Explorer). The hub finds every Instagram account behind it, and you tick which ones to store. Already-connected accounts get the new token.</div>
        <textarea id="tokIn" rows="2" placeholder="EAA…" autocomplete="off" spellcheck="false"></textarea>
        <div class="row"><button type="button" class="btn" id="tokCheck">Check token</button><span class="muted small" id="tokMsg"></span></div>
        <div id="tokList"></div></div>` : ""}
      ${showForm ? `<div class="section"><h3>Your app's details</h3>
        <label class="field"><span>${esc(c.idLabel)}</span><input id="cid" autocomplete="off" spellcheck="false"></label>
        <label class="field"><span>${esc(c.secretLabel)}</span><input id="csecret" type="password" autocomplete="off"></label>
        ${pid === "tiktok" ? `<label class="check"><input type="checkbox" id="caudited"> My TikTok app has passed TikTok's audit (posts can be public)</label>` : ""}
        <div class="muted small">Stored only on this Mac (reels-hub/data/credentials.json, readable only by you). Never shown again.</div></div>`
        : `<div class="muted small">App details saved. <button type="button" class="link" id="editCreds">Change them</button></div>`}
      </div><div class="mfoot"><button class="btn" value="cancel">Close</button>
      <button class="btn primary" type="button" id="goConnect">${showForm ? "Save and connect" : `Connect ${accts.length ? "another " : ""}${esc(p.name)} account`}</button></div></form>`;
    dlg.querySelectorAll("[data-pid]").forEach((b) => b.addEventListener("click", () => { pid = b.dataset.pid; editing = false; draw(); }));
    dlg.querySelector("#editCreds")?.addEventListener("click", () => { editing = true; draw(); });
    dlg.querySelector("#tokCheck")?.addEventListener("click", checkToken);
    $("#goConnect").addEventListener("click", async () => {
      try {
        if (showForm) await post("/api/connect/credentials", { platform: pid, clientId: $("#cid").value, clientSecret: $("#csecret").value, audited: $("#caudited")?.checked });
        location.href = `/oauth/${pid}/start`;
      } catch (e) { toast(e.message); }
    });
  };
  draw();
  if (!dlg.open) dlg.showModal();
}

// ---------- new reel ----------

const FORMATS = ["Explainer", "Story", "Quiz / puzzle", "List / tips", "Myth vs fact", "Series episode"];
function openNewReel() {
  const dlg = $("#postModal");
  let folderName = ui.folder !== "__all" ? ui.folder : data.folders[0]?.name;
  let format = "";
  const draw = () => {
    const f = data.folders.find((x) => x.name === folderName);
    const idea = $("#nrIdea")?.value || "";
    const notes = $("#nrNotes")?.value || "";
    dlg.innerHTML = `<form method="dialog"><div class="mbody">
      <h2>New reel</h2>
      <label class="field"><span>Folder</span><select id="nrFolder">${data.folders.map((x) => `<option${x.name === folderName ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
      <label class="field"><span>What's the reel about?</span><input id="nrIdea" placeholder="e.g. krodh par kaabu, 3 sleep mistakes, why pyramids are pointed" value="${esc(idea)}"></label>
      <div class="field"><span>Format (optional)</span><div class="chips">${FORMATS.map((x) => `<button type="button" class="chip${format === x ? " on" : ""}" data-format="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>
      <label class="field"><span>Recommendations, strategy changes or anything to update</span>
        <textarea id="nrNotes" rows="4" placeholder="e.g. Hooks with a question work best. Keep it under 40s. Start a Day-6 series. Use more shareable endings.">${esc(notes)}</textarea></label>
      ${f?.suggestions?.length ? `<div class="field"><span>From your numbers (click to add)</span><div class="sugs">${f.suggestions.map((s) => `<button type="button" class="sug" data-sug="${esc(s)}">+ ${esc(s)}</button>`).join("")}</div></div>` : ""}
      <label class="check"><input type="checkbox" id="nrSave" checked> Also save these notes to ${esc(folderName)}/STRATEGY.md, so every future reel follows them</label>
      <div class="muted small" style="margin-top:10px">Claude makes this reel on GitHub right away (script, voice, render), and it joins the queue for the next posting time.</div>
      </div><div class="mfoot"><button class="btn" value="cancel">Cancel</button><button class="btn primary" type="button" id="nrGo">Make this reel now</button></div></form>`;
    $("#nrFolder").addEventListener("change", (e) => { folderName = e.target.value; draw(); });
    dlg.querySelectorAll("[data-format]").forEach((b) => b.addEventListener("click", () => { format = format === b.dataset.format ? "" : b.dataset.format; draw(); }));
    dlg.querySelectorAll("[data-sug]").forEach((b) => b.addEventListener("click", () => { const t = $("#nrNotes"); t.value = `${t.value.trim()}${t.value.trim() ? "\n" : ""}${b.dataset.sug}`; b.remove(); }));
    $("#nrGo").addEventListener("click", async () => {
      try {
        const res = await post("/api/ideas", { folder: folderName, idea: $("#nrIdea").value, format, notes: $("#nrNotes").value, saveToStrategy: $("#nrSave").checked });
        await copyAndOpenClaude(res.prompt, folderName);
        dlg.close();
        load();
      } catch (e) { toast(e.message); }
    });
  };
  draw();
  dlg.showModal();
  $("#nrIdea").focus();
}

async function copyAndOpenClaude(prompt, folderName) {
  toast(`Started: Claude is making this reel for ${folderName} on GitHub. Follow it in Tasks.`);
}

// ---------- new folder ----------

const NICHES = ["Bhakti & spirituality", "Mythology stories", "Mind-blowing facts", "Money & finance tips", "Horror & mystery stories", "AI & tech tips", "Motivation & self-growth", "Fitness & home workouts", "Desi health remedies", "Study & career hacks", "Psychology & relationships", "Quick recipes", "Untold history", "Comedy skits", "Book summaries", "Business case studies", "Cricket & sports facts", "Kids stories"];
const LANGS = ["Hinglish", "Hindi", "English", "Punjabi", "Tamil", "Telugu", "Bengali", "Marathi"];
const TONES = ["Funny", "Calm / devotional", "Dramatic", "Informative", "Motivational", "Mysterious", "Friendly"];
const STRATS = ["Hook in the first 2 seconds", "Comment-keyword CTA (e.g. comment LIST)", "Series format (Day 1, Day 2…)", "Quiz / puzzle reels for comments", "Trending audio in the background", "Shareable \"send this to a friend\" endings", "One reel a day at the same time", "Reply to comments with new reels"];
const AUDIENCES = ["Gen Z", "College students", "Working professionals", "Parents", "Small business owners", "Everyone"];

// The wizard keeps its state while the page is open, so closing the popup and reopening it resumes where you were.
let wiz = null;
// The draft is saved in this browser after every change, so a reload, a closed tab or a stray click doesn't lose it.
const DRAFT_KEY = "newFolderDraft";
let draftTimer = null;
const saveDraft = (st) => {
  clearTimeout(draftTimer);
  if (!st) { try { localStorage.removeItem(DRAFT_KEY); } catch {} post("/api/wizard/draft", { clear: true }).catch(() => {}); return; }
  const { busy, picBusy, _t, ...rest } = st;
  const d = { ...rest, tones: [...st.tones], strategies: [...st.strategies], savedAt: Date.now() };
  store.set(DRAFT_KEY, d);
  draftTimer = setTimeout(() => post("/api/wizard/draft", d).catch(() => {}), 600);
};
let serverDraft = null;
const fetchDraft = () => api("/api/wizard/draft").then((d) => {
  serverDraft = d;
  // The server drops drafts whose folder already exists; drop this browser's copy too.
  const local = store.get(DRAFT_KEY, null);
  if (!d && local && data?.folders.some((f) => f.name === slugOf(local.folderName))) { try { localStorage.removeItem(DRAFT_KEY); } catch {} }
}).catch(() => {});
const loadDraft = () => {
  const local = store.get(DRAFT_KEY, null);
  const d = [local, serverDraft].filter((x) => x && typeof x === "object" && x.step).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
  if (!d) return null;
  const w = { ...newWiz(), ...d, tones: new Set(d.tones || []), strategies: new Set(d.strategies || []), busy: "", picBusy: false };
  // A reload in the middle of a slow step lands on the step before it, with everything already made.
  if (w.step === 5 && !w.skill) w.step = 4;
  if (w.step === 4 && !w.trending) w.step = 3;
  if (w.step === 3 && !w.profile) w.step = 2;
  if (w.step === 2 && !w.names.length) w.step = 1;
  return w;
};
const newWiz = () => ({ step: 1, niche: "", customNiches: [], language: "Hinglish", audience: "", tones: new Set(), names: [], avoid: [], myName: "", pick: null, folderName: "", theme: "bold-dark", profile: null, session: null, trending: null, picks: [], skill: null, watched: 0, length: "35-55 s", voice: "AI voice", frequency: "1 reel a day", time: "19:00", strategies: new Set(["Hook in the first 2 seconds"]), notes: "", busy: "" });
const WSTEPS = ["Niche", "Name", "Profile", "Trending reels", "Skill & create"];

function openNewFolder() {
  const dlg = $("#postModal");
  if (!wiz) {
    wiz = loadDraft();
    if (wiz && wiz.step > 1) setTimeout(() => toast(`Picked up your draft (saved ${ago(wiz.savedAt)}).`), 200);
    wiz ||= newWiz();
  }
  const st = wiz;
  const chipsOf = (items, isOn, attr) => items.map((x) => `<button type="button" class="chip${isOn(x) ? " on" : ""}" data-${attr}="${esc(x)}">${esc(x)}</button>`).join("");
  const keep = () => {
    for (const [id, k] of [["nf_myname", "myName"], ["nf_audience", "audience"], ["nf_notes", "notes"], ["nf_time", "time"], ["nf_folder", "folderName"]]) { const el = $(`#${id}`); if (el) st[k] = el.value; }
    if (st.profile) for (const [id, k] of [["nf_dname", "displayName"], ["nf_bio", "igBio"], ["nf_ytd", "ytDescription"]]) { const el = $(`#${id}`); if (el) st.profile[k] = el.value; }
  };
  const base = () => ({ niche: st.niche, language: st.language, audience: st.audience, tone: [...st.tones].join(", "), myName: st.myName });
  const busy = async (label, fn) => {
    keep(); st.busy = label; draw();
    try { await fn(); } catch (e) { toast(e.message); }
    st.busy = ""; if (dlg.open) draw();
  };
  const pill = (s) => `<span class="avail ${s}">${s === "free" ? "✓ free" : s === "taken" ? "✕ taken" : "? unknown"}</span>`;

  const stepBody = () => {
    if (st.step === 1) return `
      <div class="field"><span>Pick the niche</span><div class="chips">${chipsOf([...NICHES, ...st.customNiches], (x) => st.niche === x, "niche")}
        <span class="add-new"><input id="nf_newniche" placeholder="Add your own…"><button type="button" class="chip" id="nf_addniche">+ Add</button></span></div></div>
      <label class="field"><span>Your name, or a name you already have in mind (optional)</span><input id="nf_myname" placeholder="e.g. Rohit, or Paisa Wala Rohit" value="${esc(st.myName)}"><small class="muted">It's checked on Instagram and YouTube exactly as typed, and about half the suggestions are built around it.</small></label>
      <div class="grid2">
        <div class="field"><span>Language</span><div class="chips">${chipsOf(LANGS, (x) => st.language === x, "lang")}</div></div>
        <label class="field"><span>Audience (optional)</span><input id="nf_audience" list="nf_aud" placeholder="Who is it for?" value="${esc(st.audience)}"><datalist id="nf_aud">${AUDIENCES.map((a) => `<option value="${esc(a)}">`).join("")}</datalist></label>
      </div>
      <div class="field"><span>Tone (optional)</span><div class="chips">${chipsOf(TONES, (x) => st.tones.has(x), "tone")}</div></div>`;
    if (st.step === 2) {
      const both = st.names.filter((n) => n.instagram === "free" && n.youtube === "free");
      const row = (n) => `<button type="button" class="name-row${st.pick?.handle === n.handle ? " on" : ""}" data-name="${esc(n.handle)}">
        <span class="nm"><b>@${esc(n.handle)}</b>${n.own ? ` <span class="badge-cur">yours</span>` : ""}<span class="muted small">${esc(n.name || "")}${n.why ? ` · ${esc(n.why)}` : ""}</span></span>
        <span class="pf">IG ${pill(n.instagram)}</span><span class="pf">YT ${pill(n.youtube)}</span></button>`;
      return `<div class="own-name"><span class="add-new"><input id="nf_own" placeholder="Type your own name or handle…"><button type="button" class="btn" id="nf_check">Check & use it</button></span></div>
        <div class="muted small">Checked just now on instagram.com and youtube.com. "Free" means no account uses that name today; grab it soon, since anyone can take it. ${both.length} of ${st.names.length} are free on both.</div>
        <div class="name-list">${st.names.map(row).join("") || `<div class="muted">No names yet.</div>`}</div>
        <div class="row-btns"><button type="button" class="btn" id="nf_more">↻ More names</button></div>
        ${st.pick ? `<label class="field"><span>Folder name</span><input id="nf_folder" value="${esc(st.folderName)}"><small class="muted">Desktop/Claude/${esc(slugOf(st.folderName))}</small></label>` : ""}`;
    }
    if (st.step === 3) {
      const p = st.profile;
      return `<div class="field"><span>Theme for the reels and the picture</span><div class="themes">${Object.entries(data.themes).map(([k, t]) => `<button type="button" class="theme${st.theme === k ? " on" : ""}" data-theme="${k}">
        <span class="sw" style="background:${t.colors.bg}"><i style="background:${t.colors.accent}"></i><i style="background:${t.colors.accent2}"></i><b style="color:${t.colors.text}">Aa</b></span>${esc(t.name)}</button>`).join("")}</div></div>
        ${p ? `<div class="profile-box">
          <div class="avatar-col">${st.picBusy ? `<div class="avatar ph-big"><span class="spin"></span><br>Drawing the picture…<br><small>~20–40 s</small></div>` : p.image ? `<img class="avatar" src="${esc(p.image)}" alt="Profile picture">` : `<div class="avatar ph-big">No picture yet<br><small>${esc(p.imageError || "")}</small></div>`}
            <button type="button" class="btn" id="nf_newpic" ${st.picBusy ? "disabled" : ""}>${p.image ? "↻ New picture" : "↻ Try again"}</button>${p.image ? `<a class="btn ghost" href="${esc(p.image)}" download="${esc(st.pick.handle)}-profile.png">Download</a>` : ""}</div>
          <div class="grow">
            <label class="field"><span>Instagram name field</span><input id="nf_dname" maxlength="30" value="${esc(p.displayName || "")}"></label>
            <label class="field"><span>Instagram bio <small class="muted" id="nf_biolen">${(p.igBio || "").length}/150</small></span><textarea id="nf_bio" rows="4" maxlength="150">${esc(p.igBio || "")}</textarea></label>
            <label class="field"><span>YouTube description</span><textarea id="nf_ytd" rows="3">${esc(p.ytDescription || "")}</textarea></label>
            ${p.pinnedIdea ? `<div class="note">First reel to post and pin: ${esc(p.pinnedIdea)}</div>` : ""}
            <div class="row-btns"><button type="button" class="btn ghost" id="nf_newbio">↻ Rewrite bio</button></div>
          </div></div>` : `<div class="muted">Making the picture and bio…</div>`}`;
    }
    if (st.step === 4) {
      const t = st.trending;
      if (!t) return `<div class="muted">Searching…</div>`;
      const card = (r) => `<button type="button" class="tcard${st.picks.includes(r.id) ? " on" : ""}" data-trend="${esc(r.id)}">
        <span class="th"><img src="${esc(r.thumb)}" ${r.thumbAlt ? `data-alt="${esc(r.thumbAlt)}"` : ""} referrerpolicy="no-referrer" loading="lazy" alt=""><span class="pfb pf-${r.platform}">${r.platform === "youtube" ? "YT" : "IG"}</span>${st.picks.includes(r.id) ? `<span class="pickn">${st.picks.indexOf(r.id) + 1}</span>` : ""}</span>
        <span class="tm"><b>${num(r.views)} views</b>${r.outlier ? ` <span class="outl" title="Compared with this account's usual reel">${r.outlier}× usual</span>` : ""}</span>
        <span class="muted small">${r.platform === "youtube" ? "" : "@"}${esc(r.creator)}</span><span class="tt">${esc(r.title)}</span>
        <a href="${esc(r.url)}" target="_blank" rel="noopener" class="small" data-stop="1">Watch ↗</a></button>`;
      return `<div class="row-btns" style="float:right;margin:0 0 6px 10px"><button type="button" class="btn ghost" id="nf_retrend">↻ Search again</button></div><div class="muted small">${t.reels.length} reels working right now. Instagram ones are ranked by how far they beat their own account's usual views (from ${t.sources.instagram.length} creators via @${esc(t.sources.igAccount || "?")}'s API access); YouTube Shorts by views, from #${t.sources.hashtags.map(esc).join(", #")}. <b>Pick the best 5.</b></div>
        <div class="tgrid">${t.reels.map(card).join("")}</div>`;
    }
    return `${st.skill ? `<div class="field"><span>Skill: viral-playbook <small class="muted">learned from your ${st.picks.length} picks${st.watched ? `, ${st.watched} watched as video` : ""}. Saved to .claude/skills/viral-playbook/SKILL.md</small></span>
        <pre class="skill">${esc(st.skill)}</pre><div class="row-btns"><button type="button" class="btn ghost" id="nf_reskill">↻ Remake the skill</button></div></div>` : `<div class="muted">Making the skill…</div>`}
      <div class="grid3">
        <div class="field"><span>Reel length</span><div class="chips">${chipsOf(["15-30 s", "30-45 s", "35-55 s"], (x) => st.length === x, "len")}</div></div>
        <div class="field"><span>Voice</span><div class="chips">${chipsOf(["AI voice", "My own voice", "No voice, text only"], (x) => st.voice === x, "voice")}</div></div>
        <div class="field"><span>Posting</span><div class="chips">${chipsOf(["1 reel a day", "3 a week", "2 a day"], (x) => st.frequency === x, "freq")}</div><input id="nf_time" type="time" value="${esc(st.time)}"></div>
      </div>
      <div class="field"><span>Strategies to use</span><div class="chips">${chipsOf(STRATS, (x) => st.strategies.has(x), "strat")}</div></div>
      <label class="field"><span>Goals or anything else (optional)</span><textarea id="nf_notes" rows="2" placeholder="e.g. 10k followers in 3 months. Avoid politics.">${esc(st.notes)}</textarea></label>`;
  };

  const nextBtn = () => {
    const can = { 1: !!st.niche, 2: !!st.pick && !!slugOf(st.folderName), 3: !!st.profile, 4: st.picks.length === Math.min(5, st.trending?.reels.length || 5), 5: !!st.skill }[st.step];
    const label = { 1: "Suggest names →", 2: "Make profile →", 3: "Find trending reels →", 4: `Make the skill (${st.picks.length}/5) →`, 5: "Create folder" }[st.step];
    return `<button class="btn primary" type="button" id="nf_next" ${can && !st.busy ? "" : "disabled"}>${label}</button>`;
  };

  const draw = () => {
    dlg.innerHTML = `<form method="dialog" class="wide"><div class="mbody">
      <h2>New folder</h2>
      <div class="wsteps">${WSTEPS.map((s, i) => `<button type="button" class="ws${st.step === i + 1 ? " on" : ""}${i + 1 < st.step ? " done" : ""}" data-wstep="${i + 1}" ${i + 1 < st.step && !st.busy ? "" : "disabled"}><i>${i + 1 < st.step ? "✓" : i + 1}</i>${s}</button>`).join("")}</div>
      ${st.busy ? `<div class="busy"><span class="spin"></span>${esc(st.busy)}</div>` : ""}
      ${stepBody()}
      </div><div class="mfoot"><button type="button" class="btn ghost" id="nf_reset" style="margin-right:auto">Start over</button><span class="muted small draft-note">Draft saved</span>
        ${st.step > 1 ? `<button type="button" class="btn" id="nf_back" ${st.busy ? "disabled" : ""}>← Back</button>` : `<button class="btn" value="cancel">Close</button>`}${nextBtn()}</div></form>`;
    wire();
    if (wiz === st) saveDraft(st);
  };

  const goNames = (more) => busy("Thinking of names and checking each one on Instagram and YouTube… (~30 s)", async () => {
    if (more) st.avoid.push(...st.names.map((n) => n.handle));
    const names = await post("/api/wizard/names", { ...base(), avoid: st.avoid });
    st.names = more ? [...st.names.filter((n) => n.instagram === "free" || n.youtube === "free"), ...names] : names;
    st.step = 2;
  });
  // The bio comes back in a few seconds; the picture is drawn after it without blocking the popup.
  const drawPic = async () => {
    if (!st.profile || st.picBusy) return;
    keep(); st.picBusy = true; if (dlg.open) draw();
    try {
      const p = await post("/api/wizard/profile", { ...base(), session: st.session, handle: st.pick.handle, name: st.folderName, themeColors: data.themes[st.theme].colors, part: "image", regen: st.profile.image ? "image" : undefined });
      if (st.profile) Object.assign(st.profile, { image: p.image || st.profile.image, imageError: p.image ? null : p.imageError });
    } catch (e) { if (st.profile) st.profile.imageError = e.message; }
    st.picBusy = false;
    if (dlg.open && wiz === st) { keep(); draw(); }
  };
  const goProfile = (regen) => {
    if (regen === "image") return drawPic();
    return busy("Writing the bio… (~10 s)", async () => {
      st.step = 3;
      const p = await post("/api/wizard/profile", { ...base(), session: st.session, handle: st.pick.handle, name: st.folderName, part: "text" });
      st.session = p.session; st.profile = p;
    }).then(() => drawPic());
  };
  const goTrending = () => busy("Finding reels that are working right now: asking Google for the top creators, reading their reels' views, and scanning YouTube Shorts… (~1–2 min)", async () => {
    st.step = 4;
    const t = await post("/api/wizard/trending", { ...base(), session: st.session });
    st.session = t.session; st.trending = t; st.picks = [];
  });
  const goSkill = () => busy("Watching your 5 reels and writing the skill… (~1 min)", async () => {
    st.step = 5;
    const s = await post("/api/wizard/skill", { ...base(), session: st.session, picks: st.picks, handle: st.pick.handle, name: st.folderName });
    st.skill = s.skill; st.watched = s.watched;
  });
  const create = () => busy("Creating the folder…", async () => {
    const res = await post("/api/folders", {
      name: st.folderName, handle: st.pick.handle, niches: [st.niche], theme: st.theme, accent: "", language: st.language, audience: st.audience, tones: [...st.tones],
      length: st.length, voice: st.voice, frequency: st.frequency, time: st.time, strategies: [...st.strategies], pillars: "", notes: st.notes,
      session: st.session, avatar: st.profile?.image?.split("/").pop(), profile: st.profile,
    });
    wiz = null; serverDraft = null; saveDraft(null);
    dlg.close();
    ui.folder = res.slug; store.set("folder", ui.folder);
    await load();
    toast(`Created ${res.slug}: profile picture in brand/, bio in PROFILE.md, skill in .claude/skills/viral-playbook.`);
    await copyAndOpenClaude(res.prompt, res.slug);
  });

  function wire() {
    const on = (sel, ev, fn) => dlg.querySelectorAll(sel).forEach((el) => el.addEventListener(ev, fn));
    on("[data-niche]", "click", (e) => { keep(); const v = e.currentTarget.dataset.niche; if (v !== st.niche) Object.assign(st, { niche: v, names: [], avoid: [], pick: null, profile: null, trending: null, picks: [], skill: null }); draw(); });
    on("[data-lang]", "click", (e) => { keep(); st.language = e.currentTarget.dataset.lang; draw(); });
    on("[data-tone]", "click", (e) => { keep(); const v = e.currentTarget.dataset.tone; st.tones.has(v) ? st.tones.delete(v) : st.tones.add(v); draw(); });
    on("[data-strat]", "click", (e) => { keep(); const v = e.currentTarget.dataset.strat; st.strategies.has(v) ? st.strategies.delete(v) : st.strategies.add(v); draw(); });
    for (const [attr, k] of [["len", "length"], ["voice", "voice"], ["freq", "frequency"]]) on(`[data-${attr}]`, "click", (e) => { keep(); st[k] = e.currentTarget.dataset[attr]; draw(); });
    const addNiche = () => { keep(); const v = $("#nf_newniche").value.trim(); if (v) { if (!NICHES.includes(v) && !st.customNiches.includes(v)) st.customNiches.push(v); st.niche = v; } draw(); };
    on("#nf_addniche", "click", addNiche);
    on("#nf_newniche", "keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addNiche(); } });
    on("[data-wstep]", "click", (e) => { keep(); st.step = +e.currentTarget.dataset.wstep; draw(); });
    on("[data-name]", "click", (e) => { keep(); const n = st.names.find((x) => x.handle === e.currentTarget.dataset.name); if (st.pick?.handle !== n.handle) { st.pick = n; st.folderName = n.name || n.handle; st.profile = null; } draw(); });
    on("#nf_more", "click", () => goNames(true));
    const checkOwn = () => { const h = $("#nf_own").value.trim(); if (!h) return; busy(`Checking @${h}…`, async () => { const [r] = await post("/api/wizard/check", { handle: h.replace(/\s+/g, "") }); if (!r) throw new Error("Use 3-30 letters, digits, . or _."); const n = { ...r, name: h, why: "your own name", own: true }; st.names = [n, ...st.names.filter((x) => x.handle !== r.handle)]; st.pick = n; st.folderName = h; st.profile = null; }); };
    on("#nf_check", "click", checkOwn);
    on("#nf_own", "keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); checkOwn(); } });
    on("#nf_folder", "input", (e) => { st.folderName = e.target.value; dlg.querySelector("#nf_folder + small").textContent = `Desktop/Claude/${slugOf(st.folderName)}`; $("#nf_next").disabled = !slugOf(st.folderName); });
    on("[data-theme]", "click", (e) => { keep(); st.theme = e.currentTarget.dataset.theme; draw(); });
    on("#nf_newpic", "click", () => goProfile("image"));
    on("#nf_newbio", "click", () => { st.profile = null; goProfile(); });
    on("#nf_bio", "input", (e) => { $("#nf_biolen").textContent = `${e.target.value.length}/150`; });
    on(".tcard img", "error", (e) => { const a = e.target.dataset.alt; if (a && e.target.src !== a) e.target.src = a; });
    on("[data-stop]", "click", (e) => e.stopPropagation());
    on("[data-trend]", "click", (e) => {
      const id = e.currentTarget.dataset.trend;
      if (st.picks.includes(id)) st.picks = st.picks.filter((x) => x !== id);
      else if (st.picks.length < 5) st.picks.push(id);
      else return toast("You've picked 5. Untick one to swap.");
      const y = dlg.querySelector(".mbody").scrollTop; draw(); dlg.querySelector(".mbody").scrollTop = y;
    });
    on("#nf_reskill", "click", goSkill);
    on("#nf_retrend", "click", goTrending);
    on("#nf_reset", "click", () => { if (confirm("Start the new folder over? Your draft will be deleted.")) { wiz = newWiz(); serverDraft = null; saveDraft(null); openNewFolder(); renderSidebar(); } });
    on("#nf_back", "click", () => { keep(); st.step = Math.max(1, st.step - 1); draw(); });
    // Save typing too, not only clicks.
    dlg.querySelectorAll("input, textarea").forEach((el) => el.addEventListener("input", () => { clearTimeout(st._t); st._t = setTimeout(() => { if (wiz === st) { keep(); saveDraft(st); } }, 400); }));
    on("#nf_next", "click", () => {
      keep();
      if (st.step === 1) goNames(false);
      else if (st.step === 2) { if (st.profile) { st.step = 3; draw(); } else goProfile(); }
      else if (st.step === 3) { if (st.trending) { st.step = 4; draw(); } else goTrending(); }
      else if (st.step === 4) goSkill();
      else create();
    });
  }

  draw();
  if (!dlg.open) dlg.showModal();
  dlg.addEventListener("close", () => renderSidebar(), { once: true });
}
const slugOf = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

// ---------- voice per folder ----------

let player = null, playingSrc = "";
const play = (src, btn) => {
  if (player) { player.pause(); document.querySelectorAll(".playing").forEach((b) => b.classList.remove("playing")); }
  if (player && playingSrc === src && !player.ended) { player = null; playingSrc = ""; return; }
  player = new Audio(src); playingSrc = src;
  btn?.classList.add("playing");
  player.addEventListener("ended", () => btn?.classList.remove("playing"));
  player.play().catch(() => toast("Couldn't play that sample."));
};

async function openVoice(folderName) {
  const dlg = $("#postModal");
  const st = { style: "", gender: "", search: "", info: null, loading: true, text: "", busy: new Set() };
  const fetchList = async () => {
    st.loading = true; draw();
    try {
      st.info = await api(`/api/voices?${new URLSearchParams({ folder: folderName, style: st.style, gender: st.gender, search: st.search })}`);
      st.style = st.info.style; if (!st.text) st.text = st.info.sampleText;
    } catch (e) { toast(e.message); }
    st.loading = false; draw();
  };
  const row = (v) => {
    const cur = st.info.current.id === v.id;
    const tags = [v.gender, v.age, v.useCase, v.descriptive, v.accent].filter(Boolean).map(esc).join(" · ");
    return `<div class="voice-row${cur ? " on" : ""}">
      <div class="grow"><b>${esc(v.name)}</b>${cur ? ` <span class="badge-cur">In use</span>` : ""}<div class="muted small">${tags}${v.chars1y ? ` · used for ${num(v.chars1y)} characters this year` : ""}</div></div>
      ${v.preview ? `<button type="button" class="btn ghost" data-vprev="${esc(v.preview)}" title="ElevenLabs' own sample">▶ Sample</button>` : ""}
      <button type="button" class="btn ghost" data-vtry="${esc(v.id)}" ${st.busy.has(v.id) ? "disabled" : ""}>${st.busy.has(v.id) ? "Making…" : "▶ My script"}</button>
      ${cur ? "" : `<button type="button" class="btn" data-vuse="${esc(v.id)}">Use</button>`}</div>`;
  };
  const draw = () => {
    const i = st.info;
    dlg.innerHTML = `<form method="dialog" class="wide"><div class="mbody">
      <h2>Voice for ${esc(folderName)}</h2>
      ${i ? `<div class="muted small">Now: <b>${esc(i.current.name)}</b>${i.current.isDefault ? " (no voice chosen, so the studio falls back to ElevenLabs' English default)" : ""}.${i.provider === "edge" ? " This folder uses the free Edge voice; choosing one here switches it to ElevenLabs, which uses credits." : ""} Every new voiceover in this folder uses the voice you pick. Reels already made keep their voice.</div>
      <div class="field"><span>Style <small class="muted">(suggested for this folder: ${esc(i.styles[i.detected])})</small></span><div class="chips">${Object.entries(i.styles).map(([k, n]) => `<button type="button" class="chip${st.style === k && !st.search ? " on" : ""}" data-vstyle="${k}">${esc(n)}${k === i.detected ? " ★" : ""}</button>`).join("")}</div></div>
      <div class="grid2"><div class="field"><span>Voice</span><div class="chips">${[["", "Any"], ["male", "Male"], ["female", "Female"]].map(([k, n]) => `<button type="button" class="chip${st.gender === k ? " on" : ""}" data-vgender="${k}">${n}</button>`).join("")}</div></div>
        <label class="field"><span>Or search the library</span><span class="add-new"><input id="v_search" placeholder="e.g. deep, sadhguru-like, female narrator" value="${esc(st.search)}" style="width:100%!important"><button type="button" class="chip" id="v_go">Search</button></span></label></div>
      <label class="field"><span>Line for "▶ My script" <small class="muted">(from your latest reel; each new voice reads it once, about ${st.text.length} credits, and replays are free)</small></span><textarea id="v_text" rows="2">${esc(st.text)}</textarea></label>
      <h3 class="add-h">Best fits from ElevenLabs' Hindi library, most used first</h3>
      ${st.loading ? `<div class="busy"><span class="spin"></span>Searching ElevenLabs…</div>` : `<div class="voice-list">${i.recommended.map(row).join("") || `<div class="muted">No matches. Try another style or search.</div>`}</div>`}
      ${i.mine.length ? `<h3 class="add-h">Your own voices</h3><div class="voice-list">${i.mine.map(row).join("")}</div>` : ""}`
      : `<div class="busy"><span class="spin"></span>Looking up voices…</div>`}
      </div><div class="mfoot"><button class="btn" value="cancel">Close</button></div></form>`;
    const on = (sel, fn) => dlg.querySelectorAll(sel).forEach((el) => el.addEventListener("click", fn));
    const keepText = () => { const t = $("#v_text"); if (t) st.text = t.value; };
    on("[data-vstyle]", (e) => { keepText(); st.style = e.currentTarget.dataset.vstyle; st.search = ""; fetchList(); });
    on("[data-vgender]", (e) => { keepText(); st.gender = e.currentTarget.dataset.vgender; fetchList(); });
    const doSearch = () => { keepText(); st.search = $("#v_search").value; fetchList(); };
    on("#v_go", doSearch);
    $("#v_search")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doSearch(); } });
    on("[data-vprev]", (e) => play(e.currentTarget.dataset.vprev, e.currentTarget));
    on("[data-vtry]", async (e) => {
      keepText();
      const id = e.currentTarget.dataset.vtry;
      st.busy.add(id); draw();
      try { const r = await post("/api/voices/sample", { folder: folderName, voiceId: id, text: st.text }); st.busy.delete(id); draw(); play(r.url, dlg.querySelector(`[data-vtry="${id}"]`)); }
      catch (err) { st.busy.delete(id); draw(); toast(err.message); }
    });
    on("[data-vuse]", async (e) => {
      const v = [...st.info.recommended, ...st.info.mine].find((x) => x.id === e.currentTarget.dataset.vuse);
      if (!confirm(`Use "${v.name}" for every new voiceover in ${folderName}?\n\nThis sets ELEVENLABS_VOICE_ID in ${folderName}/.env.`)) return;
      try {
        await post("/api/voices/set", { folder: folderName, voice: { id: v.id, name: v.name, preview: v.preview }, switchProvider: st.info.provider === "edge" });
        toast(`${folderName} now speaks with ${v.name}.`);
        keepText(); await fetchList(); load();
      } catch (err) { toast(err.message); }
    });
  };
  draw();
  if (!dlg.open) dlg.showModal();
  dlg.addEventListener("close", () => { if (player) { player.pause(); player = null; } }, { once: true });
  fetchList();
}

// ---------- one-click: Post next / Make next ----------

const secsAgo = (t) => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? `${s} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`; };
const STAGE_SHORT = { "Researching the topic": "Research", "Writing the script": "Script", "Recording the voiceover": "Voice", "Syncing captions to the voice": "Captions", "Building the scenes": "Scenes", "Self-checking the video": "Check", "Rendering the video": "Render", "Writing the caption and hashtags": "Caption" };
function makingBars(list) {
  return list.filter((f) => f.making && f.making.state !== "cancelled").map((f) => {
    const m = f.making;
    const mins = Math.max(1, Math.round(((m.endedAt || Date.now()) - m.startedAt) / 60000));
    const quiet = m.state === "running" && Date.now() - m.lastActivity > 3 * 60e3;
    const stages = `<div class="stages">${Object.entries(STAGE_SHORT).map(([k, v]) => `<span class="stg${m.stages?.includes(k) ? " done" : ""}${m.state === "running" && m.step === k ? " now" : ""}">${v}</span>`).join("")}</div>`;
    const who = list.length > 1 || ui.folder === "__all" ? `<b>${esc(f.name)}</b> · ` : "";
    const reel = m.reelId ? ` <span class="muted">(${esc(m.reelId)})</span>` : "";
    const out = m.output;
    const pct = out?.frames ? Math.round((out.frames[0] / out.frames[1]) * 100) : null;
    const live = out ? `<div class="mk-live">${out.frames ? `Rendered <b>${out.frames[0]}/${out.frames[1]}</b> frames (${pct}%)${out.encoded ? ` · encoded ${out.encoded[0]}/${out.encoded[1]}` : ""}<div class="pbar"><i style="width:${pct}%"></i></div>` : `<span class="muted small">${esc(out.line)}</span>`}</div>` : "";
    if (m.state === "running" && m.stalled) return `<div class="making failed"><div class="mk-row">⚠ ${who}The render looks stuck at "Getting composition" (no output for ${Math.round(out.quietFor / 60000)} min). That's the video browser failing to open. Stop it and press Continue; if it happens again, set BROWSER_EXECUTABLE in the folder's .env to your Google Chrome. <button class="btn ghost" data-makestop="${esc(f.name)}">Stop</button></div></div>`;
    if (m.state === "running") return `<div class="making running"><div class="mk-row"><span class="spin"></span>${who}<b>${esc(m.step || "Starting…")}</b>${reel}
      <span class="muted small">· ${mins} min so far · last activity ${secsAgo(m.lastActivity)}</span><button class="btn ghost" data-makestop="${esc(f.name)}" title="Pause: stop here, continue later from the same point">⏸ Pause</button><button class="btn ghost danger" data-makecancel="${esc(f.name)}|${esc(m.id)}" title="Cancel for good">✕ Cancel</button></div>
      ${live}${quiet && !out?.frames ? `<div class="muted small">No new output for a few minutes. That's normal while a render or caption sync is working; it's still running.</div>` : ""}${stages}</div>`;
    if (m.state === "done") return `<div class="making done"><div class="mk-row">✓ ${who}Made <b>${esc(m.reelId || "a new reel")}</b> in ${mins} min. It's in the list, ready to post.</div></div>`;
    if (m.state === "failed") return `<div class="making failed"><div class="mk-row">✕ ${who}Couldn't finish${reel}: ${esc(m.step || "")} <button class="btn ghost" data-makenext="${esc(f.name)}">Try again</button><button class="btn ghost" data-makecancel="${esc(f.name)}|${esc(m.id)}" title="Dismiss">✕ Cancel</button></div>${stages}</div>`;
    return `<div class="making interrupted"><div class="mk-row">⏸ ${who}${m.state === "stopped" ? "Paused" : "Cut off"} at <b>${esc(m.step || "the start")}</b>${reel}, ${secsAgo(m.endedAt || m.lastActivity)}.
      ${m.canContinue ? `<button class="btn primary" data-makecontinue="${esc(f.name)}">▶ Resume</button>` : ""}<button class="btn ghost" data-makenext="${esc(f.name)}">Start a new one</button><button class="btn ghost danger" data-makecancel="${esc(f.name)}|${esc(m.id)}" title="Cancel for good">✕ Cancel</button></div>${stages}</div>`;
  }).join("");
}

async function postNext(folderName) {
  let next;
  try { next = await api(`/api/post-next?folder=${encodeURIComponent(folderName)}`); } catch (e) { return toast(e.message); }
  // No questions, but a 5-second window to undo a stray click: a post can't be taken back.
  const el = document.createElement("div");
  el.className = "toast toast-act";
  let left = 5, cancelled = false;
  const to = next.accounts.map((a) => "@" + a.handle).join(", ");
  const paint = () => { el.innerHTML = `Posting <b>${esc(next.title)}</b> to ${esc(to)} in ${left} s <button class="btn">Undo</button>`; el.querySelector("button").onclick = () => { cancelled = true; el.remove(); toast("Not posted."); }; };
  paint(); $("#toasts").append(el);
  const tick = setInterval(async () => {
    if (cancelled) return clearInterval(tick);
    if (--left > 0) return paint();
    clearInterval(tick); el.remove();
    try {
      const r = await post("/api/post-next", { folder: folderName, reelId: next.reelId });
      toast(`Posting "${next.title}" to @${r.handles.join(", @")}. You'll get a notification when it's live.`);
      r.errors?.forEach((e) => toast(e));
      load();
    }
    catch (e) { toast(e.message); }
  }, 1000);
}

async function makeNext(folderName) {
  try {
    await post("/api/make-next", { folder: folderName });
    toast(`Making the next reel in ${folderName}. Takes about 20–40 min on GitHub; follow it in Tasks.`);
    load();
  } catch (e) {
    if (!/sign in/i.test(e.message)) return toast(e.message);
    if (!confirm("One-time setup: the hub needs Claude Code signed in on this Mac (separate from the Claude app).\n\nClick OK to open Terminal, sign in with your Claude account, then come back and press Make next again.")) return;
    try { await post("/api/make-next/signin", {}); toast("Terminal opened. Finish signing in there, then press Make next again."); } catch (err) { toast(err.message); }
  }
}

// ---------- page profile per folder ----------

async function openProfile(folderName) {
  const dlg = $("#postModal");
  const f = data.folders.find((x) => x.name === folderName);
  const st = { p: null, gen: null, busy: "", dirty: false };
  const keep = () => { for (const k of ["displayName", "igBio", "ytName", "ytDescription", "pinnedIdea"]) { const el = $(`#pf_${k}`); if (el) st.p[k] = el.value; } };
  const fieldRow = (k, label, multi, max) => `<div class="field pf-field"><span>${label}${max ? ` <small class="muted" id="pf_${k}_n">${(st.p[k] || "").length}/${max}</small>` : ""}<button type="button" class="link" data-pfcopy="${k}">Copy</button></span>
    ${multi ? `<textarea id="pf_${k}" rows="${multi}" ${max ? `maxlength="${max}"` : ""}>${esc(st.p[k] || "")}</textarea>` : `<input id="pf_${k}" ${max ? `maxlength="${max}"` : ""} value="${esc(st.p[k] || "")}">`}</div>`;
  const draw = () => {
    const p = st.p;
    if (!p) { dlg.innerHTML = `<form method="dialog" class="wide"><div class="mbody"><h2>Profile</h2><div class="busy"><span class="spin"></span>Loading…</div></div></form>`; return; }
    const picSrc = p.picture ? `/media/profile/${encodeURIComponent(folderName)}?v=${p.picture.v}` : null;
    const live = p.live;
    dlg.innerHTML = `<form method="dialog" class="wide"><div class="mbody">
      <h2>Profile: ${esc(folderName)}</h2>
      <div class="muted small">Saved in the folder (brand/profile.png, brand/profile.json and PROFILE.md), so you can reuse it whenever you set up or update ${p.handle ? `@${esc(p.handle)}` : "the page"} on Instagram or YouTube.</div>
      ${st.busy ? `<div class="busy"><span class="spin"></span>${esc(st.busy)}</div>` : ""}
      <div class="profile-box">
        <div class="avatar-col">
          ${picSrc ? `<img class="avatar" src="${esc(picSrc)}" alt="Profile picture">` : `<div class="avatar ph-big">No picture yet</div>`}
          ${picSrc ? `<a class="btn" href="${esc(picSrc)}" download="${esc(p.handle || folderName)}-profile.${esc((p.picture.name.split(".").pop() || "png"))}">Download</a>` : ""}
          <button type="button" class="btn ghost" id="pf_genpic" ${st.busy ? "disabled" : ""}>✨ ${picSrc ? "New picture" : "Make a picture"}</button>
          ${st.gen ? `<div class="gen-pic"><img class="avatar" src="${esc(st.gen)}" alt="New picture"><div class="row-btns"><button type="button" class="btn primary" id="pf_usepic">Use this</button><button type="button" class="btn ghost" id="pf_droppic">Discard</button></div></div>` : ""}
          ${p.picture?.shared ? `<div class="muted small" style="text-align:center">Found in Desktop/Claude/Reels</div>` : ""}
        </div>
        <div class="grow">
          ${fieldRow("displayName", "Instagram name field", 0, 30)}
          ${fieldRow("igBio", "Instagram bio", 4, 150)}
          ${fieldRow("ytName", "YouTube channel name", 0, 100)}
          ${fieldRow("ytDescription", "YouTube description", 3, 1000)}
          ${fieldRow("pinnedIdea", "First reel to post and pin", 2, 300)}
          <div class="row-btns"><button type="button" class="btn ghost" id="pf_gentext" ${st.busy ? "disabled" : ""}>✨ ${p.saved ? "Rewrite with AI" : "Write with AI"}</button>${!p.saved && live?.bio ? `<button type="button" class="btn ghost" id="pf_fromlive">Fill from Instagram</button>` : ""}<button type="button" class="btn ghost" id="pf_copyall">Copy all</button></div>
        </div>
      </div>
      ${live ? `<div class="section live-box"><h3>Live on Instagram now (@${esc(live.handle)}${live.followers != null ? `, ${num(live.followers)} followers` : ""})</h3>
        <div class="live-row">${live.picture ? `<img src="${esc(live.picture)}" referrerpolicy="no-referrer" alt="">` : ""}<div><b>${esc(live.name || "")}</b><div class="pre">${esc(live.bio || "(no bio)")}</div>${live.website ? `<div class="muted small">${esc(live.website)}</div>` : ""}</div></div></div>` : ""}
      </div><div class="mfoot"><button class="btn" value="cancel">Close</button><button type="button" class="btn primary" id="pf_save" ${st.dirty ? "" : "disabled"}>Save to folder</button></div></form>`;
    wire();
  };
  const busy = async (label, fn) => { keep(); st.busy = label; draw(); try { await fn(); } catch (e) { toast(e.message); } st.busy = ""; draw(); };
  const textAll = () => { keep(); const p = st.p; return `Instagram name: ${p.displayName}\n\nInstagram bio:\n${p.igBio}\n\nYouTube channel: ${p.ytName}\n\nYouTube description:\n${p.ytDescription}${p.pinnedIdea ? `\n\nFirst reel to pin: ${p.pinnedIdea}` : ""}`; };
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); toast("Copied."); } catch { window.prompt("Copy:", t); } };
  function wire() {
    const on = (sel, fn) => dlg.querySelectorAll(sel).forEach((el) => el.addEventListener("click", fn));
    dlg.querySelectorAll(".pf-field input, .pf-field textarea").forEach((el) => el.addEventListener("input", () => {
      st.dirty = true; $("#pf_save").disabled = false;
      const n = $(`#${el.id}_n`); if (n) n.textContent = `${el.value.length}/${el.maxLength}`;
    }));
    on("[data-pfcopy]", (e) => { keep(); copy(st.p[e.currentTarget.dataset.pfcopy] || ""); });
    on("#pf_copyall", () => copy(textAll()));
    on("#pf_fromlive", () => { keep(); Object.assign(st.p, { displayName: st.p.live.name || st.p.displayName, igBio: st.p.live.bio || st.p.igBio }); st.dirty = true; draw(); });
    on("#pf_gentext", () => busy("Writing the name field, bio and descriptions… (~10 s)", async () => {
      const g = await post("/api/profile/generate", { folder: folderName, part: "text", handle: st.p.handle, name: st.p.ytName || folderName });
      Object.assign(st.p, { displayName: g.displayName, igBio: g.igBio, ytDescription: g.ytDescription, pinnedIdea: g.pinnedIdea, ytName: st.p.ytName || folderName });
      st.dirty = true; st.lastGen = g;
    }));
    on("#pf_genpic", () => busy("Drawing a picture… (~20–40 s)", async () => {
      const g = await post("/api/profile/generate", { folder: folderName, part: "image", handle: st.p.handle, name: st.p.ytName || folderName });
      if (!g.image) throw new Error(g.imageError || "No picture came back. Try again.");
      st.gen = g.image;
    }));
    on("#pf_usepic", () => busy("Saving the picture…", async () => {
      await post("/api/profile/picture", { folder: folderName, from: st.gen });
      st.gen = null; Object.assign(st.p, await api(`/api/profile?folder=${encodeURIComponent(folderName)}`), pick(st.p));
      toast("Saved as brand/profile.png (the old one is kept next to it)."); load();
    }));
    on("#pf_droppic", () => { keep(); st.gen = null; draw(); });
    on("#pf_save", () => busy("Saving…", async () => { await post("/api/profile", { folder: folderName, ...pick(st.p) }); st.dirty = false; st.p.saved = true; toast("Saved to the folder."); }));
  }
  const pick = (p) => ({ displayName: p.displayName, igBio: p.igBio, ytName: p.ytName, ytDescription: p.ytDescription, pinnedIdea: p.pinnedIdea });
  draw();
  if (!dlg.open) dlg.showModal();
  try { st.p = await api(`/api/profile?folder=${encodeURIComponent(folderName)}`); if (!st.p.ytName) st.p.ytName = st.p.saved ? folderName : ""; } catch (e) { toast(e.message); dlg.close(); return; }
  draw();
}


// ---------- Tasks panel (right side) ----------

let tasks = [];
const KIND = { make: ["✍️", "Making"], render: ["🎬", "Rendering"], draw: ["🎨", "Drawing pictures"], post: ["📤", "Posting"] };
const taskOpen = () => !$("#taskPanel").hidden;
async function loadTasks() {
  try { tasks = await api("/api/tasks"); } catch { return; }
  const running = tasks.filter((t) => t.state === "running").length;
  const attention = tasks.filter((t) => t.state === "failed" || t.state === "paused").length;
  $("#tasksBtn").innerHTML = `📋 Tasks${running ? ` <span class="tbadge run">${running} running</span>` : ""}${attention ? ` <span class="tbadge warn">${attention}</span>` : ""}`;
  if (taskOpen()) renderTasks();
}
function taskRow(t) {
  const [icon, verb] = KIND[t.kind] || ["•", ""];
  const mins = (a, b) => { const m = Math.round(((b || Date.now()) - a) / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
  const out = t.output;
  const pct = out?.frames ? Math.round((out.frames[0] / out.frames[1]) * 100) : null;
  const where = `<span class="muted small">${esc(t.folder)}${t.account ? ` → @${esc(t.account)}` : ""}</span>`;
  const reelLink = t.title && data?.folders.some((f) => f.name === t.folder && f.reels.some((r) => r.id === t.title)) ? `data-open="${esc(t.folder)}|${esc(t.title)}"` : "";
  let body = "", actions = "";
  const cancelBtn = t.kind === "post" ? (t.live ? "" : `<button class="btn ghost danger" data-postctl="cancel|${esc(t.id)}">✕ Cancel</button>`) : t.id ? `<button class="btn ghost danger" data-taskcancel="${esc(t.id)}" data-folder-of="${esc(t.folder)}">✕ Cancel</button>` : "";
  if (t.state === "paused" && t.kind === "post") {
    body = `<div class="tstep">⏸ Paused. Nothing goes live until you resume.</div>${uploadBar(t.progress, "")}`;
    actions = `<button class="btn primary" data-postctl="resume|${esc(t.id)}">▶ Resume</button>${cancelBtn}`;
  } else if (t.state === "running") {
    body = t.kind === "post" ? `<div class="tstep">${esc(t.progress && !t.progress.done ? "Uploading" : t.step || "")}</div>${uploadBar(t.progress, t.step)}<div class="muted small">${mins(t.startedAt)} so far</div>` : `<div class="tstep">${esc(t.step || "")}</div>${pct !== null ? `<div class="pbar"><i style="width:${pct}%"></i></div><div class="muted small">${out.frames[0]}/${out.frames[1]} frames · ${pct}%</div>` : out?.line && t.kind !== "make" ? `<div class="muted small tline">${esc(out.line)}</div>` : ""}
      <div class="muted small">${mins(t.startedAt)} so far${t.lastActivity ? ` · active ${secsAgo(t.lastActivity)}` : ""}</div>${t.stalled ? `<div class="terr">Looks stuck.</div>` : ""}`;
    actions = t.kind === "post"
      ? t.live ? `<span class="muted small">Going live…</span>` : `<button class="btn ghost" data-postctl="pause|${esc(t.id)}">⏸ Pause</button>${cancelBtn}`
      : `<button class="btn ghost" data-taskstop="${esc(t.id)}" data-folder-of="${esc(t.folder)}">⏸ Pause</button>${cancelBtn}`;
  } else if (t.state === "failed") {
    body = `<div class="terr">${esc(t.step || "Failed")}</div><div class="muted small">${t.endedAt ? secsAgo(t.endedAt) : ""}</div>`;
    actions = t.kind === "post" ? "" : `${t.canContinue ? `<button class="btn" data-taskcontinue="${esc(t.id)}" data-folder-of="${esc(t.folder)}">↻ Fix & continue</button>` : ""}<button class="btn ghost" data-makenext="${esc(t.folder)}">Start new</button>${cancelBtn}`;
  } else if (t.state === "paused") {
    body = `<div class="tstep">Paused at: ${esc(t.step || "the start")}</div><div class="muted small">${t.endedAt ? secsAgo(t.endedAt) : ""}</div>`;
    actions = (t.canContinue ? `<button class="btn primary" data-taskcontinue="${esc(t.id)}" data-folder-of="${esc(t.folder)}">▶ Resume</button>` : `<button class="btn ghost" data-makenext="${esc(t.folder)}">Start new</button>`) + cancelBtn;
  } else {
    body = `<div class="muted small">${t.state === "cancelled" ? "✕ " : ""}${esc(t.state === "cancelled" ? (t.kind === "post" ? "Cancelled. Nothing was posted." : t.step || "Cancelled") : t.kind === "post" ? "Posted" : t.step || "Done")} · ${t.endedAt ? secsAgo(t.endedAt) : ""}${t.startedAt && t.endedAt && t.kind !== "post" ? ` · took ${mins(t.startedAt, t.endedAt)}` : ""}</div>`;
    actions = t.permalink ? `<a class="btn ghost" href="${esc(t.permalink)}" target="_blank" rel="noopener">View ↗</a>` : reelLink ? `<button class="btn ghost" ${reelLink}>Open</button>` : "";
  }
  return `<div class="trow ${t.state}"><div class="thead">${t.state === "running" ? `<span class="spin sm"></span>` : `<span>${icon}</span>`}<b ${reelLink} class="${reelLink ? "clickable" : ""}">${esc(t.title || "")}</b></div>
    <div class="muted small">${verb}${t.state === "running" ? "" : ""} · ${where}</div>${body}${actions ? `<div class="tact">${actions}</div>` : ""}</div>`;
}
function renderTasks() {
  const g = (f) => tasks.filter(f);
  const running = g((t) => t.state === "running");
  const attention = g((t) => t.state === "failed" || t.state === "paused");
  const done = g((t) => t.state === "done" || t.state === "cancelled").slice(0, 15);
  const sec = (title, list, empty) => `<div class="tsec"><h4>${title} <span class="muted">${list.length}</span></h4>${list.length ? list.map(taskRow).join("") : `<div class="muted small tempty">${empty}</div>`}</div>`;
  $("#taskPanel").innerHTML = `<div class="tp-head"><b>Tasks</b><span class="muted small">updates every few seconds</span><button class="btn ghost" id="tasksClose" title="Close">✕</button></div>
    ${sec("Running", running, "Nothing running right now.")}
    ${sec("Needs you", attention, "Nothing failed or paused.")}
    ${sec("Done", done, "Nothing finished yet.")}`;
}
$("#tasksBtn").addEventListener("click", () => { const p = $("#taskPanel"); p.hidden = !p.hidden; store.set("tasksOpen", !p.hidden); document.body.classList.toggle("tasks-on", !p.hidden); if (!p.hidden) { renderTasks(); loadTasks(); } });
document.addEventListener("click", async (e) => {
  const t = e.target.closest("#tasksClose,[data-taskstop],[data-taskcontinue],[data-taskcancel],[data-postctl],[data-makecancel]");
  if (!t) return;
  e.stopPropagation();
  if (t.id === "tasksClose") { $("#taskPanel").hidden = true; store.set("tasksOpen", false); document.body.classList.remove("tasks-on"); return; }
  try {
    if (t.dataset.taskstop) { await post("/api/make-next/stop", { folder: t.dataset.folderOf, taskId: t.dataset.taskstop }); toast("Paused. Press Resume to carry on from here."); }
    if (t.dataset.taskcancel || t.dataset.makecancel) {
      const [folder, taskId] = t.dataset.makecancel ? t.dataset.makecancel.split("|") : [t.dataset.folderOf, t.dataset.taskcancel];
      if (!confirm("Cancel this for good? It can't be resumed. Files made so far stay in the folder.")) return;
      await post("/api/make-next/cancel", { folder, taskId }); toast("Cancelled.");
    }
    if (t.dataset.postctl) {
      const [what, id] = t.dataset.postctl.split("|");
      if (what === "cancel" && !confirm("Cancel this upload? Nothing will be posted.")) return;
      await post(`/api/post/${what}`, { id });
      toast({ pause: "Upload paused. Nothing goes live until you resume.", resume: "Upload resumed.", cancel: "Upload cancelled. Nothing was posted." }[what]);
    }
    if (t.dataset.taskcontinue) { await post("/api/make-next/continue", { folder: t.dataset.folderOf, taskId: t.dataset.taskcontinue }); toast("Resuming."); }
  } catch (err) { toast(err.message); }
  setTimeout(() => { loadTasks(); load(); }, 800);
}, true);
if (store.get("tasksOpen", false)) { $("#taskPanel").hidden = false; document.body.classList.add("tasks-on"); }
loadTasks();
setInterval(() => { if (!document.hidden) loadTasks(); }, 4000);

// ---------- events ----------

document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-folder],[data-filter],[data-post],[data-open],[data-action],[data-disconnect],[data-restore],[data-voice],[data-postnext],[data-retry],[data-chat],[data-makenext],[data-makestop],[data-makecontinue],[data-profile],[data-copy],[data-idea-prompt],[data-idea-remove],#closeDrawer,#scrim");
  if (!t) return;
  if (t.dataset.folder) { ui.folder = t.dataset.folder; store.set("folder", ui.folder); render(); if (ui.folder === "__usage") loadUsage(); if (!$("#chatPanel").hidden && data.folders.some((x) => x.name === ui.folder)) openChat(ui.folder); }
  else if (t.dataset.filter) { ui.filter = t.dataset.filter; store.set("filter", ui.filter); renderMain(); }
  else if (t.dataset.post) { e.stopPropagation(); openPost(t.dataset.post); }
  else if (t.dataset.open) openDrawer(t.dataset.open);
  else if (t.dataset.action === "new-reel") openNewReel();
  else if (t.dataset.action === "new-folder") openNewFolder();
  else if (t.dataset.chat) openChat(t.dataset.chat);
  else if (t.dataset.retry) {
    const [folder, reelId] = t.dataset.retry.split("|");
    t.disabled = true; t.textContent = "Starting…";
    try {
      const r = await post("/api/reels/retry", { folder, reelId });
      toast({ render: `Rendering ${reelId}. Follow it in Tasks.`, queued: `${reelId} will render after the one running now.`, claude: `${reelId} has no voiceover yet: Claude is finishing it, then it renders. Follow it in Tasks.` }[r.how]);
      await load(); if (typeof loadTasks === "function") loadTasks();
    } catch (err) { t.disabled = false; t.textContent = "↻ Retry"; toast(err.message); }
  }
  else if (t.dataset.action === "connect") openConnect(t.dataset.platform);
  else if (t.dataset.copy) { await navigator.clipboard.writeText(t.dataset.copy).catch(() => {}); toast("Copied."); }
  else if (t.dataset.disconnect) {
    const a = accountByKey(t.dataset.disconnect);
    const msg = a?.homeFolder
      ? `Disconnect @${a.handle} from Reels Hub?\n\nIts posts stay online, and ${a.homeFolder}'s own daily schedule keeps working (its .env isn't touched). You can reconnect it any time from Accounts.`
      : `Disconnect @${handleOf(t.dataset.disconnect)} from Reels Hub?\n\nIts posts stay online. The saved login is deleted from this Mac; to add it back, connect it again.`;
    if (!confirm(msg)) return;
    try { await post("/api/accounts/remove", { key: t.dataset.disconnect }); toast(`Disconnected @${a?.handle || ""}.`); } catch (err) { return toast(err.message); }
    await load();
    if ($("#postModal").open) openConnect(a?.platform);
  }
  else if (t.dataset.voice) openVoice(t.dataset.voice);
  else if (t.dataset.profile) openProfile(t.dataset.profile);
  else if (t.dataset.postnext) postNext(t.dataset.postnext);
  else if (t.dataset.makenext) makeNext(t.dataset.makenext);
  else if (t.dataset.makecontinue) { try { await post("/api/make-next/continue", { folder: t.dataset.makecontinue }); toast("Resuming where it paused."); load(); } catch (err) { toast(err.message); } }
  else if (t.dataset.makestop) { await post("/api/make-next/stop", { folder: t.dataset.makestop }); toast("Paused. Press Resume to carry on from here."); setTimeout(load, 1000); }
  else if (t.dataset.restore) {
    await post("/api/accounts/restore", { key: t.dataset.restore }); toast("Reconnected."); await load();
    if ($("#postModal").open) openConnect((data.accounts.find((x) => x.key === t.dataset.restore) || {}).platform);
  }
  else if (t.dataset.ideaPrompt) { const { prompt } = await api(`/api/ideas/prompt?id=${t.dataset.ideaPrompt}`); const i = data.folders.flatMap((f) => f.ideas).find((x) => x.id === t.dataset.ideaPrompt); await copyAndOpenClaude(prompt, i?.folder || ""); }
  else if (t.dataset.ideaRemove) { await post("/api/ideas/remove", { id: t.dataset.ideaRemove }); load(); }
  else closeDrawer();
});
document.addEventListener("change", async (e) => {
  if (e.target.id === "acctFilter") { ui.acct = e.target.value; store.set("acct", ui.acct); return renderMain(); }
  if (e.target.id === "sort") { ui.sort = e.target.value; store.set("sort", ui.sort); return renderMain(); }
  return; // default accounts are picked in their own popup now (openDefaults)
  load();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ui.open && !$("#postModal").open) closeDrawer(); });
$("#search").addEventListener("input", (e) => { ui.q = e.target.value; renderMain(); });
$("#refresh").addEventListener("click", async () => {
  const b = $("#refresh"); b.disabled = true; b.textContent = "Refreshing…";
  try { const [r] = await Promise.all([post("/api/analytics/refresh", {}), post("/api/accounts/check", {})]); Object.entries(r.errors || {}).forEach(([k, m]) => toast(`@${handleOf(k)}: ${m}`)); await load(); }
  catch (e) { toast(e.message); }
  b.disabled = false; b.textContent = "↻ Refresh analytics";
});
$("#connectBtn").addEventListener("click", () => openConnect());
document.addEventListener("click", (e) => { if (e.target.closest("#defaultsBtn")) openDefaults(ui.folder); });
async function reconnect(key, btn) {
  const a = accountByKey(key);
  if (!a) return;
  if (a.login?.state !== "expired") {
    // Not refused by the platform, just unreachable: check again.
    if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
    try { await post("/api/accounts/check", {}); } catch (err) { toast(err.message); }
    return load();
  }
  const p = data.platforms.find((x) => x.id === a.platform);
  if (p?.hasCredentials && p.credentialsLookRight) {
    toast(`Log in as @${a.handle} on the next page.`);
    location.href = `/oauth/${a.platform}/start`;
  } else {
    toast(p?.hasCredentials ? `The saved ${p.name} app details look wrong. Paste the right ones, then connect.` : `Add your ${p?.name || ""} app details first, then connect.`);
    openConnect(a.platform, true);
  }
}
$("#accounts").addEventListener("click", (e) => {
  if (e.target.closest("[data-disconnect]")) return;
  const btn = e.target.closest("[data-reconnect]");
  if (btn) return reconnect(btn.dataset.reconnect, btn);
  openConnect(e.target.closest(".acct")?.className.match(/pf-(\w+)/)?.[1]);
});
$("#postModal").addEventListener("click", (e) => { const btn = e.target.closest("[data-reconnect]"); if (btn) reconnect(btn.dataset.reconnect, btn); });
$("#bell").addEventListener("click", async () => {
  if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission();
  renderBell();
  await post("/api/notify-test", {});
  toast("Sent a test notification. You should see a Mac banner, plus a browser one if alerts are on.");
});

// Coming back from a Connect login
const params = new URLSearchParams(location.search);
if (params.get("connected")) setTimeout(() => toast(`Connected ${params.get("platform")}: @${params.get("connected")}`), 300);
if (params.get("connect_error")) setTimeout(() => toast(`Couldn't connect: ${params.get("connect_error")}`), 300);
if (params.size) history.replaceState(null, "", location.pathname);

renderBell();
setTimeout(() => fetchDraft().then(() => data && renderSidebar()), 800);
// Usage: refresh every 2 minutes so the plan meter and today's totals keep moving.
setInterval(() => { if (!document.hidden) loadUsage().then(() => renderSidebar()); }, 120000);
document.addEventListener("click", async (e) => {
  if (e.target.id !== "calSave") return;
  try { await post("/api/usage/calibrate", { fiveHour: $("#cal5").value, weekly: $("#calw").value }); toast("Saved. The meter is re-tuned."); await loadUsage(true); renderSidebar(); } catch (err) { toast(err.message); }
});
// While a reel is being made, refresh every 10 s so its progress line stays current.
setInterval(() => { if (data?.folders.some((f) => f.making?.state === "running") && !$("#postModal").open) load(); }, 5000);
load().then(() => { pollEvents(); loadUsage().then(() => renderSidebar()); }).catch((e) => { $("#grid").innerHTML = `<div class="empty">Could not load: ${esc(e.message)}</div>`; });
setInterval(() => { if (!pollTimer) load().catch(() => {}); }, 60000);
setInterval(pollEvents, 8000);

// ---------- usage & costs ----------

let usage = null;
let usageTab = store.get("usageTab", "reels");
const usd = (n) => (n == null ? "–" : n < 0.01 && n > 0 ? "<$0.01" : `$${n.toFixed(2)}`);
const inr = (n) => (usage?.usdInr && n != null ? `₹${Math.round(n * usage.usdInr).toLocaleString("en-IN")}` : "");
const money = (n) => `<b>${usd(n)}</b>${inr(n) ? `<span class="muted small"> · ${inr(n)}</span>` : ""}`;
const tok = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : String(Math.round(n || 0)));
const bar = (pct, cls = "") => `<div class="meter ${cls}${pct >= 90 ? " hot" : pct >= 70 ? " warm" : ""}"><i style="width:${Math.min(100, Math.max(0, pct))}%"></i></div>`;
const reelTitle = (folder, id) => data.folders.find((f) => f.name === folder)?.reels.find((r) => r.id === id)?.title || id;

async function loadUsage(force) {
  if (!usage) $("#usageView").innerHTML = `<div class="empty">Reading your Claude Code history… (a few seconds the first time)</div>`;
  try { usage = await api(`/api/usage${force ? "?force=1" : ""}`); } catch (e) { $("#usageView").innerHTML = `<div class="empty">Couldn't read usage: ${esc(e.message)}</div>`; return; }
  if (ui.folder === "__usage") renderUsage();
  if (ui.open) renderDrawer(true);
}

function renderUsage() {
  const el = $("#usageView");
  if (!usage) { loadUsage(); return; }
  const u = usage;
  const T = u.totals;

  // When to recharge: plan limits, voice credits, posting quotas
  const timeOf = (t) => new Date(t).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  const limRow = (label, d) => `<div class="lim"><span>${label}${d.estimated ? ` <span class="est" title="Estimated from your token use since this window started">≈ live</span>` : ""}</span><b>${d.pct}%</b></div>${bar(d.pct)}
    <div class="muted small lim-sub">${d.resetsAt ? `Resets ${timeOf(d.resetsAt)}` : d.note || ""}${d.estimated && d.spent != null ? ` · ${money(d.spent)} of tokens since ${timeOf(d.since)}` : d.asOf ? ` · as of ${dateOf(d.asOf)}` : ""}</div>`;
  const plan = u.plan
    ? `<div class="ucard"><div class="uhead"><b>Claude plan limits</b><span class="muted small">updated ${ago(u.at)}</span></div>
        ${limRow("5-hour window", u.plan.detail?.fiveHour || { pct: u.plan.fiveHour })}
        ${limRow("This week", u.plan.detail?.weekly || { pct: u.plan.weekly })}
        <div class="muted small">"≈ live" is worked out from the tokens you've used since each window started, scaled by your last real reading (${esc(u.plan.lastReading?.source || "")}, ${dateOf(u.plan.lastReading?.t || u.plan.at)}: ${u.plan.lastReading?.fiveHour}% / ${u.plan.lastReading?.weekly}%). At 100% Claude pauses until the reset.</div>
        <details class="calib"><summary>Off? Type what the Claude app shows</summary>
          <div class="muted small">Claude app → Settings → Usage. Typing the two numbers re-tunes the estimate.</div>
          <div class="row-btns"><label>5-hour <input id="cal5" type="number" min="0" max="100" value="${u.plan.fiveHour}">%</label><label>Weekly <input id="calw" type="number" min="0" max="100" value="${u.plan.weekly}">%</label><button type="button" class="btn" id="calSave">Save</button></div></details></div>`
    : `<div class="ucard"><b>Claude plan limits</b><div class="muted small">No reading yet. Open the Claude app → Settings → Usage, then type the numbers here.</div>
        <div class="row-btns"><label>5-hour <input id="cal5" type="number" min="0" max="100">%</label><label>Weekly <input id="calw" type="number" min="0" max="100">%</label><button type="button" class="btn" id="calSave">Save</button></div></div>`;
  const voiceRows = u.elevenlabs.map((e) => e.error
    ? `<div class="note">ElevenLabs (${esc(e.folders.join(", "))}): ${esc(e.error)}<br>To see your credits here, open elevenlabs.io &gt; Developers &gt; API keys, edit this key and turn on <b>User: Read</b>. Until then, check credits at elevenlabs.io/app/subscription.</div>`
    : (() => { const left = e.limit - e.used; const pct = e.limit ? (e.used / e.limit) * 100 : 0; const per = u.folders.filter((f) => e.folders.includes(f.name) && f.avgVoiceChars).map((f) => f.avgVoiceChars); const avg = per.length ? per.reduce((a, b) => a + b, 0) / per.length : null;
      return `<div class="lim"><span>${esc(e.tier || "plan")} · ${num(e.used)} of ${num(e.limit)} credits used</span><b>${Math.round(pct)}%</b></div>${bar(pct)}
        <div class="muted small">${num(left)} credits left${avg ? ` ≈ <b>${Math.floor(left / avg)} more reels</b> at ~${Math.round(avg)} credits each` : ""}${e.resetAt ? ` · resets ${new Date(e.resetAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : ""}</div>`; })()).join("") || `<div class="muted small">No ElevenLabs key in any studio.</div>`;
  const voiceChars = u.reels.reduce((t, r) => t + r.voiceChars, 0);
  const voice = `<div class="ucard"><div class="uhead"><b>Voice credits (ElevenLabs)</b></div>${voiceRows}
    <div class="muted small" style="margin-top:6px">Your reels used about <b>${num(voiceChars)}</b> characters of voice so far (1 credit per character on the multilingual model), counted from each reel's voice.txt.</div></div>`;
  const igq = data.accounts.filter((a) => a.profile?.quota).map((a) => `<div class="lim"><span>@${esc(a.handle)} posts via API, last 24 h</span><b>${a.profile.quota.used}/${a.profile.quota.total ?? "?"}</b></div>${a.profile.quota.total ? bar((a.profile.quota.used / a.profile.quota.total) * 100) : ""}`).join("");
  const last30 = Object.entries(u.apiUsage).filter(([d]) => Date.parse(d) > Date.now() - 30 * 864e5);
  const apiTotals = {};
  for (const [, per] of last30) for (const [p, v] of Object.entries(per)) { apiTotals[p] ??= { reads: 0, posts: 0 }; apiTotals[p].reads += v.reads; apiTotals[p].posts += v.posts; }
  const apis = `<div class="ucard"><div class="uhead"><b>Platform APIs</b><span class="tag ok-tag">Free</span></div>
    ${igq || `<div class="muted small">Posting quota appears after the next analytics refresh.</div>`}
    <div class="muted small" style="margin-top:6px">Instagram, YouTube and TikTok don't charge for API calls; they only limit how many you make. Last 30 days from this hub: ${Object.entries(apiTotals).map(([p, v]) => `${esc(platformName(p))} ${num(v.reads)} reads, ${v.posts} posts`).join(" · ") || "none yet"}.
    ${data.folders.some((f) => f.name === "ai-story-reels") ? `<br>ai-story-reels makes its pictures with Google Gemini (${num(u.reels.reduce((t, r) => t + r.images, 0))} images so far) and its voice with free Edge voices. Gemini billing is at aistudio.google.com.` : ""}</div></div>`;

  // Totals
  const k = (label, o, sub) => `<div class="kpi"><span>${label}</span><div class="kv">${money(o.cost)}</div><span class="muted small">${sub || `${tok(o.out)} written · ${tok(o.cr + o.cw + o.in)} read`}</span></div>`;
  const mostRecent = u.folders.filter((f) => f.isReelFolder && f.perReel != null && f.reelsMade >= 3);

  // 30-day chart
  const max = Math.max(...u.days.map((d) => d.cost), 0.01);
  const chart = `<div class="chart">${u.days.map((d) => `<div class="col" title="${d.day}: ${usd(d.cost)} · ${d.msgs} replies"><i style="height:${(d.cost / max) * 100}%"></i><span>${d.day.slice(8)}</span></div>`).join("")}</div>`;

  // Where the cost goes (token types)
  const p = (u.prices["claude-opus-5-5"] || [4, 20, 0.2]).map((x) => x / 1e6); // prices are per million tokens
  const parts = [["Re-reading context (cache reads)", T.all.cr * p[2]], ["Saving context (cache writes)", null], ["Writing (output)", T.all.out * p[1]], ["New input", T.all.in * p[0]]];
  parts[1][1] = Math.max(0, T.all.cost - parts[0][1] - parts[2][1] - parts[3][1]);
  const split = `<div class="split">${parts.map(([l, v]) => `<div style="flex:${Math.max(v, 0.0001)}" title="${l}: ${usd(v)}"></div>`).join("")}</div>
    <div class="legend">${parts.map(([l, v], i) => `<span><i class="sw${i}"></i>${l}: <b>${usd(v)}</b> (${T.all.cost ? Math.round((v / T.all.cost) * 100) : 0}%)</span>`).join("")}</div>`;

  // Tabs
  const tabs = [["reels", "Per reel"], ["folders", "Per folder"], ["sessions", "Sessions"], ["models", "Models & prices"]];
  let table = "";
  if (usageTab === "reels") {
    table = `<table class="utable"><thead><tr><th>Reel</th><th>Folder</th><th class="r">Claude</th><th class="r">Tokens written</th><th class="r">Replies</th><th class="r">Voice credits</th><th>Worked on</th></tr></thead><tbody>
      ${u.reels.map((r) => `<tr data-open="${esc(r.folder)}|${esc(r.id)}" class="clickable"><td>${esc(r.title)}<div class="id muted small">${esc(r.id)}</div></td><td class="muted">${esc(r.folder)}</td><td class="r">${r.claude ? money(r.claude.cost) : "–"}</td><td class="r">${r.claude ? tok(r.claude.out) : "–"}</td><td class="r">${r.claude ? Math.round(r.claude.msgs) : "–"}</td><td class="r">${r.voiceChars ? num(r.voiceChars) : r.images ? `${r.images} images` : "–"}</td><td class="muted small">${r.claude ? dateOf(new Date(r.claude.last).toISOString()) : ""}</td></tr>`).join("")}
      </tbody></table><div class="muted small">A reel's Claude cost is the work a session did while naming that reel in its commands (voice, render, edits to its files). A batch command splits its cost across its reels. Setup and research that don't name a reel are counted per folder, so the folder table's "per reel made" is the fuller figure.</div>`;
  } else if (usageTab === "folders") {
    table = `<table class="utable"><thead><tr><th>Folder</th><th class="r">Claude total</th><th class="r">Reels made</th><th class="r">Per reel made</th><th class="r">Named a reel</th><th class="r">Setup & other</th><th class="r">Sessions</th><th class="r">Avg voice / reel</th></tr></thead><tbody>
      ${u.folders.map((f) => `<tr><td>${esc(f.name)}</td><td class="r">${money(f.cost)}</td><td class="r">${f.isReelFolder ? f.reelsMade : "–"}</td><td class="r">${f.perReel != null ? money(f.perReel) : "–"}</td><td class="r">${usd(f.attributed)}</td><td class="r">${usd(f.unattributed)}</td><td class="r">${f.sessions}</td><td class="r">${f.avgVoiceChars ? `${num(Math.round(f.avgVoiceChars))} credits` : "–"}</td></tr>`).join("")}
      </tbody></table><div class="muted small">"Per reel made" = everything Claude did in that folder ÷ reels with a rendered video, so it includes building the studio, research and fixes. Sessions run in an older folder location count under the folder they ran in (e.g. reel-studio-kit holds the sessions that first built the Gita studio).</div>`;
  } else if (usageTab === "sessions") {
    table = `<table class="utable"><thead><tr><th>Session</th><th>Folder</th><th>When</th><th class="r">Claude (traced)</th><th class="r">Claude Code's own total</th><th>Reels</th></tr></thead><tbody>
      ${u.sessions.map((s) => `<tr><td>${esc(s.title || s.id.slice(0, 8))}</td><td class="muted">${esc(s.folder)}</td><td class="muted small">${dateOf(new Date(s.start).toISOString())} – ${dateOf(new Date(s.end).toISOString())}</td><td class="r">${money(s.cost)}</td><td class="r">${s.claudeOwn != null ? usd(s.claudeOwn) : "–"}</td><td class="small">${s.reels.slice(0, 6).map((r) => esc(r)).join(", ")}${s.reels.length > 6 ? ` +${s.reels.length - 6}` : ""}</td></tr>`).join("")}
      </tbody></table><div class="muted small">Claude Code also keeps its own running total per session (${usd(u.check.claudeOwn)} across all sessions). It can be higher than the traced figure because it includes small background calls and history from resumed sessions that the transcript no longer holds.</div>`;
  } else {
    table = `<table class="utable"><thead><tr><th>Model</th><th class="r">Cost</th><th class="r">Written</th><th class="r">Cache reads</th><th class="r">Cache writes</th><th class="r">Input</th><th class="r">Price per million (in / out / cache read)</th></tr></thead><tbody>
      ${u.models.map((m) => { const pr = u.prices[m.model]; return `<tr><td>${esc(m.model)}${m.known ? "" : ' <span class="muted small">(price unknown)</span>'}</td><td class="r">${money(m.cost)}</td><td class="r">${tok(m.out)}</td><td class="r">${tok(m.cr)}</td><td class="r">${tok(m.cw)}</td><td class="r">${tok(m.in)}</td><td class="r small">${pr ? `$${pr[0]} / $${pr[1]} / $${pr[2]}` : "–"}</td></tr>`; }).join("")}
      </tbody></table><div class="muted small">Anthropic's pay-as-you-go prices (cache writes cost 1.25× input for 5 minutes, 2× for 1 hour). Most of the cost is Claude re-reading the conversation on every step, so long sessions cost more per step than fresh ones.</div>`;
  }

  el.innerHTML = `
    <div class="folder-head"><div><h1>Usage & costs</h1><div class="muted">From your Claude Code history on this Mac · updated ${ago(u.at)}</div></div>
      <div class="head-actions"><label class="default-pick"><span class="muted">₹ per $</span><input id="usdInr" type="number" min="1" step="0.01" placeholder="e.g. 88" value="${u.usdInr || ""}" class="rate"></label><button class="btn" id="usageRefresh">↻ Recalculate</button></div></div>
    <div class="explain">💡 <b>What the $ figures mean:</b> on a Claude plan (Pro/Max) you pay the subscription, not per token. So the real "recharge" signal is the <b>plan limits</b> card below. The dollar figures are what the same work would cost at Anthropic's pay-as-you-go API prices, which is a fair way to compare reels, sessions and folders.</div>
    <h3 class="sec-title">When to recharge</h3>
    <div class="ugrid">${plan}${voice}${apis}</div>
    <h3 class="sec-title">Claude usage (pay-as-you-go equivalent)</h3>
    <div class="kpis">${k("Today", T.today)}${k("Last 7 days", T.week)}${k("This month", T.month)}${k("All time", T.all, `${num(T.all.msgs)} replies · ${tok(T.all.out)} written`)}
      ${mostRecent.map((f) => `<div class="kpi"><span>Per reel · ${esc(f.name)}</span><div class="kv">${money(f.perReel)}</div><span class="muted small">${f.reelsMade} reels made, all work included</span></div>`).join("")}</div>
    <div class="ucard"><div class="uhead"><b>Last 30 days</b><span class="muted small">peak ${usd(max)} / day</span></div>${chart}</div>
    <div class="ucard"><div class="uhead"><b>Where the tokens go</b></div>${split}</div>
    <div class="tabs u-tabs">${tabs.map(([kk, l]) => `<button class="tab${usageTab === kk ? " on" : ""}" data-utab="${kk}">${l}</button>`).join("")}</div>
    <div class="ucard tablewrap">${table}</div>`;

  el.querySelectorAll("[data-utab]").forEach((b) => b.addEventListener("click", () => { usageTab = b.dataset.utab; store.set("usageTab", usageTab); renderUsage(); }));
  $("#usageRefresh").addEventListener("click", async () => { $("#usageRefresh").textContent = "Recalculating…"; await loadUsage(true); });
  $("#usdInr").addEventListener("change", async (e) => { await post("/api/settings/currency", { usdInr: e.target.value }); await loadUsage(true); });
}

/** Cost line for the reel drawer. */
function reelCostHtml(f, r) {
  const x = usage?.reels.find((y) => y.folder === f.name && y.id === r.id);
  const fr = usage?.folders.find((y) => y.name === f.name);
  if (!usage) return `<div class="muted small">Open 💰 Usage & costs once to load costs.</div>`;
  return `<div class="cost-row"><div><span class="muted small">Claude on this reel</span><div>${x?.claude ? money(x.claude.cost) : "–"}</div></div>
    <div><span class="muted small">Voice credits</span><div><b>${x?.voiceChars ? num(x.voiceChars) : "–"}</b></div></div>
    <div><span class="muted small">Folder average per reel</span><div>${fr?.perReel != null ? money(fr.perReel) : "–"}</div></div></div>`;
}


// ---------- folder chat (side panel) ----------

const chatUi = { folder: null, data: null, timer: null, sending: false };
const md = (text) => {
  // A small, safe markdown: code blocks, inline code, bold, bullet lines, links.
  const parts = String(text).split(/```(?:\w+)?\n?/);
  return parts.map((part, i) => {
    if (i % 2) return `<pre>${esc(part.replace(/\n$/, ""))}</pre>`;
    return esc(part)
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
      .replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
      .replace(/^[-*] (.*)$/gm, "• $1")
      .replace(/\n/g, "<br>");
  }).join("");
};

function openChat(folderName) {
  const p = $("#chatPanel");
  chatUi.folder = folderName || ui.folder;
  p.hidden = false;
  document.body.classList.add("chat-on");
  store.set("chatOpen", true);
  chatUi.data = null;
  drawChat();
  loadChat();
}
function closeChat() {
  $("#chatPanel").hidden = true;
  document.body.classList.remove("chat-on");
  store.set("chatOpen", false);
  clearTimeout(chatUi.timer);
}

async function loadChat() {
  clearTimeout(chatUi.timer);
  const f = chatUi.folder;
  if (!f || f === "__usage" || (f !== "__project" && !data.folders.some((x) => x.name === f))) return drawChat();
  try { chatUi.data = await api(`/api/chat?folder=${encodeURIComponent(f)}`); } catch (e) { chatUi.data = { turns: [], error: e.message }; }
  if (f !== chatUi.folder) return;
  drawChat();
  if (chatUi.data?.running) chatUi.timer = setTimeout(loadChat, 5000);
}

function drawChat() {
  const p = $("#chatPanel");
  if (p.hidden) return;
  const f = data.folders.find((x) => x.name === chatUi.folder) || (chatUi.folder === "__project" ? { name: "Whole project", main: true } : null);
  if (!f) {
    p.innerHTML = `<div class="cp-head"><b>💬 Chat</b><button class="btn ghost" id="chatClose" title="Close">✕</button></div>
      <div class="muted small" style="padding:8px 2px">Pick a folder to chat about:</div>
      <button class="btn cp-pick" data-chat="__project">🌐 Whole project</button>${data.folders.map((x) => `<button class="btn cp-pick" data-chat="${esc(x.name)}">${esc(x.name)}</button>`).join("")}`;
    return;
  }
  const d = chatUi.data;
  const draft = $("#chatIn")?.value || "";
  const turns = d?.turns || [];
  const msgs = turns.map((t) => `
    <div class="cmsg me">${md(t.user)}</div>
    <div class="cmsg bot${t.error ? " err" : ""}">
      ${t.text ? md(t.text) : ""}
      ${!t.done ? `<div class="csteps"><span class="spin sm"></span> ${esc(t.steps.at(-1) || "Thinking…")}${t.steps.length > 1 ? `<span class="muted"> · ${t.steps.length} steps</span>` : ""}</div>` : t.steps.length ? `<details class="csteps-done"><summary class="muted small">${t.steps.length} step${t.steps.length === 1 ? "" : "s"}</summary>${t.steps.map((s) => `<div class="small muted">• ${esc(s)}</div>`).join("")}</details>` : ""}
      ${t.error ? `<div class="small">${esc(t.error)}</div>` : ""}
    </div>`).join("");
  const running = d?.running;
  p.innerHTML = `<div class="cp-head">${!f.main && cloudPic(f) ? `<img class="cp-av" src="${esc(cloudPic(f))}" alt="">` : ""}<b title="${esc(f.name)}">💬 ${esc(f.name)}</b>
      <button class="btn ghost" id="chatNew" title="Start a new conversation (the old one stays saved in the repo)">New chat</button><button class="btn ghost" id="chatClose" title="Close">✕</button></div>
    <div class="cp-msgs" id="chatMsgs">${d ? msgs || `<div class="muted small cp-empty">${f.main ? `Ask or change anything in the <b>whole project</b>: "sab pages ke liye reels 35 sec se chhoti karo", "posting time test kaise chal raha hai?", "dashboard mein ... add karo".` : `Ask or change anything in <b>${esc(f.name)}</b>: "skill mein hook rule update karo", "agli reel ka idea do", "STRATEGY mein yeh add karo".`} Claude runs on GitHub, so each reply takes 1–3 minutes. Changes are saved automatically and used for every future reel. It won't post anything.</div>` : `<div class="busy"><span class="spin"></span>Loading…</div>`}</div>
    <div class="cp-input">
      <textarea id="chatIn" rows="2" placeholder="${running ? "Claude is replying…" : `Message about ${esc(f.name)}…`}"></textarea>
      ${running ? `<button class="btn" id="chatStop">Stop</button>` : `<button class="btn primary" id="chatSend">Send</button>`}
    </div>`;
  const ta = $("#chatIn");
  ta.value = draft;
  const box = $("#chatMsgs");
  box.scrollTop = box.scrollHeight;
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(); } });
}

async function sendChat() {
  const ta = $("#chatIn");
  const text = ta?.value.trim();
  if (!text || chatUi.sending || chatUi.data?.running) return;
  chatUi.sending = true;
  ta.value = "";
  try { chatUi.data = await post("/api/chat", { folder: chatUi.folder, text }); }
  catch (e) { ta.value = text; toast(e.message); }
  chatUi.sending = false;
  drawChat();
  if (chatUi.data?.running) chatUi.timer = setTimeout(loadChat, 4000);
}

document.addEventListener("click", async (e) => {
  const t = e.target.closest("#chatClose,#chatSend,#chatStop,#chatNew");
  if (!t) return;
  if (t.id === "chatClose") return closeChat();
  if (t.id === "chatSend") return sendChat();
  if (t.id === "chatStop") { await post("/api/chat/stop", { folder: chatUi.folder }); return loadChat(); }
  if (t.id === "chatNew") {
    if (!confirm(`Start a new chat for ${chatUi.folder}? Claude won't remember this conversation (it stays saved in the repo).`)) return;
    await post("/api/chat/new", { folder: chatUi.folder }); return loadChat();
  }
});

// Deep analytics: opens the whole-project chat with a ready prompt (you press Send).
document.addEventListener("click", (e) => {
  if (!e.target.closest("#deepBtn")) return;
  openChat("__project");
  const fill = setInterval(() => {
    const ta = $("#chatIn");
    if (!ta) return;
    clearInterval(fill);
    if (!ta.value.trim()) ta.value = "Deep analytics karo: har page ke reels ke views, likes, comments, shares, saves ka analysis, best/worst reels aur kyun, best posting time, aur agle reels ke liye 5 concrete suggestions. Kuch badalna nahi, sirf report.";
    ta.focus();
  }, 200);
  setTimeout(() => clearInterval(fill), 8000);
});

// Reopen the chat after a reload, once the dashboard's data is in.
if (store.get("chatOpen", false)) { const wait = setInterval(() => { if (data?.folders) { clearInterval(wait); openChat(data.folders.some((x) => x.name === ui.folder) ? ui.folder : null); } }, 300); }
