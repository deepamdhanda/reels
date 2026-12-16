// Runs Reels Hub's own page on GitHub Pages. The page asks "/api/..." like it does on the Mac; this file answers
// from the repo's data (db/state.json) and the GitHub Actions runs, and turns buttons into workflow runs.
(() => {
  const BRANCH = "main";
  const guessRepo = () => {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    const name = location.pathname.split("/").filter(Boolean)[0];
    return m && name ? `${m[1]}/${name}` : "";
  };
  const repo = () => localStorage.getItem("cloud.repo") || guessRepo();
  const token = () => localStorage.getItem("cloud.token") || "";
  const realFetch = window.fetch.bind(window);
  const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
  const fail = (msg, status = 400) => reply({ error: msg }, status);

  const gh = async (path, opts = {}) => {
    const res = await realFetch(`https://api.github.com/repos/${repo()}${path}`, {
      ...opts, headers: { Accept: "application/vnd.github+json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(opts.headers || {}) },
    });
    if (res.status === 204) return {};
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(res.status === 401 ? "The access token was refused. Open ⚙ Settings and paste a new one." : res.status === 403 && !token() ? "GitHub's limit for visitors without a token was reached. Add a token in ⚙ Settings." : j.message || `GitHub said ${res.status}`);
    return j;
  };

  // ---------- settings (repo + token, kept only in this browser) ----------
  const openSettings = (why) => {
    let dlg = document.getElementById("cloudSettings");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "cloudSettings"; dlg.className = "modal";
      document.body.append(dlg);
    }
    dlg.innerHTML = `<form method="dialog"><div class="mbody"><h2>Settings</h2>
      ${why ? `<div class="note">${why}</div>` : ""}
      <label class="field"><span>GitHub repo</span><input id="csRepo" value="${repo()}" placeholder="owner/repo"></label>
      <label class="field"><span>Access token (needed for buttons like Make next, Post, Retry)</span><input id="csToken" type="password" autocomplete="off" value="${token()}" placeholder="github_pat_…"></label>
      <div class="muted small">One time per phone or browser: <a href="https://github.com/settings/personal-access-tokens/new?name=Reels%20Hub%20dashboard&description=Buttons%20on%20deepamdhanda.github.io%2Freels&target_name=deepamdhanda&expires_in=365&actions=write&contents=write" target="_blank" rel="noopener"><b>Create the token on GitHub ↗</b></a>. On that page set <b>Repository access → Only select repositories → reels</b>, check that <b>Actions</b> and <b>Contents</b> say Read and write, click <b>Generate token</b>, copy it and paste it here. It stays only in this browser.</div>
      </div><div class="mfoot"><button class="btn" value="cancel">Cancel</button><button class="btn primary" id="csSave" value="ok">Save</button></div></form>`;
    dlg.querySelector("#csSave").onclick = () => {
      localStorage.setItem("cloud.repo", dlg.querySelector("#csRepo").value.trim());
      const t = dlg.querySelector("#csToken").value.trim();
      t ? localStorage.setItem("cloud.token", t) : localStorage.removeItem("cloud.token");
      cache.state = null; cache.runs = null;
      setTimeout(() => window.load?.().catch(() => {}), 50);
    };
    dlg.showModal();
  };
  window.cloudSettings = openSettings;
  const needToken = () => { if (token()) return false; openSettings("Add an access token to use this button."); return true; };

  const dispatch = async (workflow, inputs) => {
    await gh(`/actions/workflows/${workflow}/dispatches`, { method: "POST", body: JSON.stringify({ ref: BRANCH, inputs }) });
    cache.runs = null;
    setTimeout(() => { window.load?.(); window.loadTasks?.(); }, 6000);
  };

  // ---------- data ----------
  const cache = { state: null, stateAt: 0, runs: null, runsAt: 0, jobs: new Map() };
  // Testing on this computer (localhost): read the repo's files directly, no GitHub.
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const loadState = async () => {
    if (cache.state && Date.now() - cache.stateAt < 20000) return cache.state;
    let s;
    if (LOCAL) s = await (await realFetch(`../db/state.json?t=${Date.now()}`)).json();
    else if (token()) s = await gh(`/contents/db/state.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
    else { const r = await realFetch(`https://raw.githubusercontent.com/${repo()}/${BRANCH}/db/state.json?t=${Date.now()}`); if (!r.ok) throw new Error(`Can't read the dashboard data from ${repo() || "(no repo set)"}.`); s = await r.json(); }
    cache.state = s; cache.stateAt = Date.now();
    return s;
  };
  const loadRuns = async () => {
    if (LOCAL) return [];
    if (cache.runs && Date.now() - cache.runsAt < (token() ? 10000 : 240000)) return cache.runs;
    const r = await gh(`/actions/runs?per_page=25`);
    const runs = r.workflow_runs || [];
    // Jobs (one per page) for running make runs and the last few finished ones.
    const makes = runs.filter((x) => x.name === "Make reels").slice(0, 6);
    await Promise.all(makes.map(async (run) => {
      const hit = cache.jobs.get(run.id);
      if (hit && run.status === "completed" && hit.done) return;
      const j = await gh(`/actions/runs/${run.id}/jobs`).catch(() => null);
      if (j) cache.jobs.set(run.id, { done: run.status === "completed", jobs: j.jobs || [] });
    }));
    cache.runs = runs; cache.runsAt = Date.now();
    return runs;
  };

  const STEP = {
    "Write the reel (Claude)": ["Writing the script", []],
    "Render and check the video": ["Rendering the video", ["Researching the topic", "Writing the script", "Recording the voiceover", "Syncing captions to the voice", "Building the scenes"]],
    "Store the video and queue it": ["Self-checking the video", ["Researching the topic", "Writing the script", "Recording the voiceover", "Syncing captions to the voice", "Building the scenes", "Rendering the video", "Writing the caption and hashtags"]],
  };
  const makeJobs = (runs) => runs.filter((x) => x.name === "Make reels").flatMap((run) => (cache.jobs.get(run.id)?.jobs || []).filter((j) => j.name && j.name !== "pages").map((j) => ({ run, job: j })));
  const jobStep = (j) => (j.steps || []).find((s) => s.status === "in_progress")?.name || (j.status === "queued" ? "Waiting for a machine" : "Setting up the machine");

  const withLive = async () => {
    const s = structuredClone(await loadState());
    let runs = [];
    try { runs = await loadRuns(); } catch (e) { s.cloudError = e.message; }
    for (const f of s.folders) {
      const live = makeJobs(runs).find(({ job }) => job.name === f.name && job.status !== "completed");
      if (live) {
        const name = jobStep(live.job);
        const [step, stages] = STEP[name] || ["Setting up the machine", []];
        f.making = { id: String(live.run.id), state: "running", step, stages, startedAt: Date.parse(live.job.started_at || live.run.run_started_at), lastActivity: Date.now(), reelId: null };
        continue;
      }
      const last = f.cloud?.lastMake;
      const age = last ? Date.now() - Date.parse(last.at) : Infinity;
      if (last && !last.ok && age < 24 * 3600e3) f.making = { id: last.runUrl || "x", state: "failed", step: last.error, startedAt: Date.parse(last.at), endedAt: Date.parse(last.at), stages: [] };
      else if (last?.ok && age < 3 * 3600e3) f.making = { id: last.runUrl || "x", state: "done", reelId: last.reelId, startedAt: Date.parse(last.at) - 20 * 60e3, endedAt: Date.parse(last.at) };
    }
    return s;
  };

  const tasks = async () => {
    const s = await loadState();
    const runs = await loadRuns().catch(() => []);
    const out = [];
    for (const { run, job } of makeJobs(runs)) {
      const f = s.folders.find((x) => x.name === job.name);
      const rec = f?.cloud?.makeRuns?.find((m) => m.runUrl && m.runUrl.endsWith(`/runs/${run.id}`));
      const state = job.status !== "completed" ? "running" : job.conclusion === "success" ? "done" : job.conclusion === "cancelled" ? "cancelled" : "failed";
      out.push({ key: `make-${job.id}`, id: String(run.id), kind: "make", folder: job.name, title: rec?.reelId || "Next reel", state,
        step: state === "running" ? (STEP[jobStep(job)]?.[0] || "Setting up the machine") : state === "failed" ? (rec?.error || "Failed. Open the run on GitHub for details.") : state === "done" ? `Made ${rec?.reelId || "a reel"}` : "Cancelled",
        startedAt: Date.parse(job.started_at || run.run_started_at), endedAt: job.completed_at ? Date.parse(job.completed_at) : null, lastActivity: Date.now() });
    }
    for (const run of runs.filter((r) => r.name === "Post reels" && r.status !== "completed")) out.push({ key: `post-${run.id}`, id: String(run.id), kind: "post", folder: "all pages", title: "Posting what's due", state: "running", step: "Uploading", startedAt: Date.parse(run.run_started_at), live: true });
    for (const f of s.folders) for (const p of f.cloud?.posts || []) for (const r of p.results || []) {
      out.push({ key: `post-${p.id}-${r.account}`, id: `${p.id}-${r.account}`, kind: "post", folder: f.name, title: p.title, account: r.handle, platform: r.platform, live: true,
        state: r.permalink ? "done" : "failed", step: r.permalink ? `Published: ${r.permalink}` : r.error, permalink: r.permalink, startedAt: Date.parse(p.postedAt), endedAt: Date.parse(r.at || p.postedAt) });
    }
    return out.sort((a, b) => (b.endedAt || b.startedAt || 0) - (a.endedAt || a.startedAt || 0));
  };

  // ---------- the /api answers ----------
  const body = (init) => { try { return JSON.parse(init?.body || "{}"); } catch { return {}; } };
  const handlers = {
    "GET /api/state": async () => reply(await withLive()),
    "GET /api/tasks": async () => reply(await tasks()),
    "GET /api/jobs": async () => reply([]),
    "GET /api/events": async () => reply([]),
    "GET /api/usage": async () => reply({ reels: [], folders: [], at: Date.now() }),
    "GET /api/wizard/draft": async () => reply({}),
    "GET /api/check": async (u) => {
      const s = await loadState();
      const r = s.folders.find((f) => f.name === u.searchParams.get("folder"))?.reels.find((x) => x.id === u.searchParams.get("id"));
      return reply({ problems: r?.videoUrl ? [] : ["This reel's video isn't stored on GitHub (it was made on the Mac), so it can't be posted from here."] });
    },
    "GET /api/post-next": async (u) => {
      const s = await loadState();
      const f = s.folders.find((x) => x.name === u.searchParams.get("folder"));
      const q = f?.cloud?.queue?.[0];
      if (!q) throw new Error("Nothing ready to post in this folder.");
      return reply({ reelId: q.id, title: q.title, accounts: (f.defaultAccounts || []).map((k) => ({ key: k, handle: s.accounts.find((a) => a.key === k)?.handle || k })) });
    },
    "POST /api/post-next": async (u, b) => {
      if (needToken()) throw new Error("Add a token first.");
      await dispatch("post.yml", { page: b.folder });
      const s = await loadState();
      const f = s.folders.find((x) => x.name === b.folder);
      return reply({ handles: (f?.defaultAccounts || []).map((k) => s.accounts.find((a) => a.key === k)?.handle || k) });
    },
    "POST /api/post": async (u, b) => {
      if (needToken()) throw new Error("Add a token first.");
      await dispatch("post.yml", { page: b.folder, reel: b.id, accounts: (b.accounts || []).join(",") });
      return reply({ ok: true });
    },
    "POST /api/make-next": async (u, b) => { if (needToken()) throw new Error("Add a token first."); await dispatch("make.yml", { page: b.folder }); return reply({ ok: true }); },
    "POST /api/reels/retry": async (u, b) => { if (needToken()) throw new Error("Add a token first."); await dispatch("make.yml", { page: b.folder }); return reply({ how: "claude" }); },
    "POST /api/ideas": async (u, b) => {
      if (needToken()) throw new Error("Add a token first.");
      const idea = [b.idea, b.format ? `Format: ${b.format}` : "", b.notes ? `Notes: ${b.notes}` : "",
        b.notes && b.saveToStrategy ? "Also add these notes to STRATEGY.md (in your own words, under a dated heading) so every future reel follows them" : ""].filter(Boolean).join(". ");
      if (!b.idea?.trim()) throw new Error("Write what the reel is about.");
      await dispatch("make.yml", { page: b.folder, idea });
      return reply({ prompt: "" });
    },
    "POST /api/open-claude": async () => reply({ ok: true }),
    "POST /api/analytics/refresh": async () => { if (needToken()) throw new Error("Add a token first."); await dispatch("dashboard.yml", { analytics: true }); return reply({ ok: true, at: Date.now(), errors: {}, started: true }); },
    "POST /api/accounts/check": async () => reply({ ok: true }),
    "POST /api/make-next/cancel": async (u, b) => {
      if (needToken()) throw new Error("Add a token first.");
      const id = String(b.id || b.taskId || "");
      if (!/^\d+$/.test(id)) return reply({ ok: true }); // a finished run's message: just dismiss
      await gh(`/actions/runs/${id}/cancel`, { method: "POST" });
      cache.runs = null;
      return reply({ ok: true });
    },
    "POST /api/settings": async (u, b) => {
      if (needToken()) throw new Error("Add a token first.");
      const path = "reels-hub/data/settings.json";
      const cur = await gh(`/contents/${path}?ref=${BRANCH}`);
      const json = JSON.parse(decodeURIComponent(escape(atob(cur.content.replace(/\n/g, "")))));
      json.defaults = json.defaults || {};
      json.defaults[b.folder] = Array.isArray(b.defaultAccounts) ? b.defaultAccounts : [];
      const text = JSON.stringify(json, null, 2);
      await gh(`/contents/${path}`, { method: "PUT", body: JSON.stringify({ message: `Default accounts for ${b.folder}`, sha: cur.sha, branch: BRANCH, content: btoa(unescape(encodeURIComponent(text))) }) });
      for (const f of cache.state?.folders || []) if (f.name === b.folder) f.defaultAccounts = json.defaults[b.folder];
      return reply({ ok: true });
    },
  };

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    if (!url.startsWith("/api/")) return realFetch(input, init);
    const u = new URL(url, location.origin);
    const method = (init.method || "GET").toUpperCase();
    const h = handlers[`${method} ${u.pathname}`];
    if (!h) return fail("This is done on the Mac version only. The GitHub version makes, posts and shows reels.");
    if (!repo() && !LOCAL) { openSettings("Enter your GitHub repo (owner/name)."); return fail("Set the repo in ⚙ Settings."); }
    try { return await h(u, body(init)); } catch (e) { return fail(e.message); }
  };

  // ---------- extras drawn into Reels Hub's page ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (n) => (n == null ? "–" : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(Math.round(n)));
  window.cloudPic = (f, accounts) => {
    const a = (accounts || cache.state?.accounts || []).find((x) => x.homeFolder === f.name || (f.defaultAccounts || []).includes(x.key) && x.platform === "instagram");
    return a?.profile?.picture || "";
  };
  // Reels made on the Mac have no video file on GitHub: play the posted copy instead (YouTube first, then Instagram).
  window.cloudEmbed = (r) => {
    const yt = r.posts.map((p) => p.permalink?.match(/shorts\/([\w-]{6,})/)?.[1]).find(Boolean);
    if (yt) return `<iframe class="embed" src="https://www.youtube.com/embed/${yt}?rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
    const ig = r.posts.map((p) => p.permalink?.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/)?.[1]).find(Boolean);
    if (ig) return `<iframe class="embed ig" src="https://www.instagram.com/reel/${ig}/embed" allowfullscreen loading="lazy" scrolling="no"></iframe>`;
    return "";
  };
  window.cloudHead = (one, folders) => {
    const list = (one ? [one] : folders).filter((f) => f.cloud);
    if (!list.length) return "";
    return `<div class="cloud-time">${list.map((f) => {
      const c = f.cloud, t = c.timing || {};
      const posted = f.reels.some((r) => r.posts.some((p) => p.at && p.at.slice(0, 10) === cache.state?.cloud?.today));
      const next = posted ? "Posted today" : c.queue.length ? `Next post today at <b>${esc(t.today || "the chosen time")}</b> (${c.queue.length} ready)` : `<span class="bad-t">Nothing ready to post today</span>`;
      const rows = c.slots.map((s) => { const v = t.summary?.[s] || {}; return `<span class="slot${t.best === s ? " best" : ""}${t.today === s ? " today" : ""}" title="${v.n || 0} posts measured">${s}<b>${fmt(v.median)}</b><i>${v.n || 0}/${c.samplesPerSlot}</i></span>`; }).join("");
      return `<div class="ct-row">${folders.length > 1 && !one ? `<b class="ct-name">${esc(f.name)}</b>` : ""}<span>⏰ ${next}</span>
        <span class="muted small">${t.mode === "best" ? `Best time: <b>${esc(t.best)}</b> (re-tests every ${c.exploreEvery}th day)` : "Testing post times · median Instagram views at 24 h"}</span>
        <span class="slots">${rows}</span></div>`;
    }).join("")}</div>`;
  };

  // Header: Settings instead of the Mac-only Accounts button; refresh data every 30 s without reloading.
  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("cloudSettingsBtn");
    if (btn) btn.onclick = () => openSettings();
    if (!repo() && !LOCAL) setTimeout(() => openSettings("Enter your GitHub repo (owner/name) to load the dashboard."), 300);
  });
})();
