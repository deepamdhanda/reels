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
  // The GitHub token is unlocked with your password (see "password lock" below). Kept in memory, or on this
  // device if you tick "Remember".
  let sessionToken = "";
  const token = () => sessionToken || localStorage.getItem("cloud.token") || "";
  const realFetch = window.fetch.bind(window);
  const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
  const fail = (msg, status = 400) => reply({ error: msg }, status);

  const gh = async (path, opts = {}) => {
    const res = await realFetch(`https://api.github.com/repos/${repo()}${path}`, {
      ...opts, headers: { Accept: "application/vnd.github+json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(opts.headers || {}) },
    });
    if (res.status === 204) return {};
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(res.status === 401 ? "GitHub refused the saved token (expired or deleted). Use “Forgot the password? Set a new one” on the lock screen." : res.status === 403 && !token() ? "GitHub's limit for locked visitors was reached. Unlock with your password." : j.message || `GitHub said ${res.status}`);
    return j;
  };

  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const say = (text) => { const el = document.createElement("div"); el.className = "toast"; el.textContent = text; document.getElementById("toasts")?.append(el); setTimeout(() => el.remove(), 6000); };
  // ---------- password lock ----------
  // docs/lock.json holds the GitHub token encrypted with your password (PBKDF2 600k + AES-GCM, done in the
  // browser). Only the encrypted form is ever saved; the password itself is never stored or sent anywhere.
  const ITER = 600000;
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  const keyFrom = async (password, salt) => {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  };
  const seal = async (secret, password) => {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(password, salt), new TextEncoder().encode(secret));
    return { v: 1, kdf: "PBKDF2-SHA256", iterations: ITER, salt: b64(salt), iv: b64(iv), data: b64(data), at: new Date().toISOString() };
  };
  const open = async (lock, password) => {
    const key = await keyFrom(password, unb64(lock.salt));
    const out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(lock.iv) }, key, unb64(lock.data));
    return new TextDecoder().decode(out);
  };
  const readLock = async () => {
    // Straight from the repo (fresh), falling back to the published page.
    for (const url of [`https://raw.githubusercontent.com/${repo()}/${BRANCH}/docs/lock.json?t=${Date.now()}`, `../lock.json?t=${Date.now()}`]) {
      try { const r = await realFetch(url, { cache: "no-store" }); if (r.ok) return await r.json(); } catch {}
    }
    return null;
  };
  const checkToken = async (t) => {
    const r = await realFetch(`https://api.github.com/repos/${repo()}`, { headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error("GitHub refused that token (wrong, expired or deleted).");
    if (!r.ok) throw new Error(`GitHub said ${r.status}: ${j.message || ""}`);
    if (!j.permissions?.push) throw new Error("That token can't change this repo. Give it access to the reels repo with Contents and Actions set to Read and write.");
  };
  const saveLock = async (lock, t, message) => {
    const path = "docs/lock.json";
    const headers = { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" };
    const cur = await realFetch(`https://api.github.com/repos/${repo()}/contents/${path}?ref=${BRANCH}`, { headers });
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const r = await realFetch(`https://api.github.com/repos/${repo()}/contents/${path}`, { method: "PUT", headers,
      body: JSON.stringify({ message, branch: BRANCH, sha, content: btoa(JSON.stringify(lock, null, 2) + "\n") }) });
    if (!r.ok) throw new Error(`Couldn't save the lock (${r.status}). Check the token has Contents: Read and write.`);
  };
  const remember = (t, yes) => { sessionToken = t; yes ? localStorage.setItem("cloud.token", t) : localStorage.removeItem("cloud.token"); };
  const unlocked = () => !!token();

  const CREATE_LINK = `https://github.com/settings/personal-access-tokens/new?name=Reels%20Hub%20dashboard&description=Buttons%20on%20the%20Reels%20Hub%20dashboard&target_name=deepamdhanda&expires_in=365&actions=write&contents=write`;
  const gateEl = () => {
    let el = document.getElementById("cloudGate");
    if (!el) { el = document.createElement("div"); el.id = "cloudGate"; document.body.append(el); }
    return el;
  };
  const hideGate = () => { document.getElementById("cloudGate")?.remove(); document.body.classList.remove("gated"); };
  const busy = (form, on, text) => { const b = form.querySelector("button[type=submit]"); b.disabled = on; if (text) b.textContent = text; };

  const showUnlock = (lock, why) => {
    const el = gateEl(); document.body.classList.add("gated");
    el.innerHTML = `<form class="gate-card"><div class="gate-logo">▶</div><h2>Reels Hub</h2>
      ${why ? `<div class="note">${esc(why)}</div>` : ""}
      <label class="field"><span>Password</span><input id="gPass" type="password" autocomplete="current-password" autofocus required></label>
      <label class="check"><input type="checkbox" id="gRemember" checked> Remember on this device</label>
      <div class="gate-err" id="gErr"></div>
      <button class="btn primary" type="submit">Open</button>
      <button class="link small" type="button" id="gReset">Forgot the password? Set a new one</button></form>`;
    const form = el.querySelector("form");
    form.onsubmit = async (e) => {
      e.preventDefault(); busy(form, true, "Opening…"); el.querySelector("#gErr").textContent = "";
      try {
        let t;
        try { t = await open(lock, el.querySelector("#gPass").value); } catch { throw new Error("Wrong password."); }
        remember(t, el.querySelector("#gRemember").checked);
        hideGate(); cache.state = null; cache.runs = null; window.load?.().catch(() => {});
      } catch (err) { el.querySelector("#gErr").textContent = err.message; busy(form, false, "Open"); }
    };
    el.querySelector("#gReset").onclick = () => showSetup("Make a new GitHub token (the old one can be deleted at github.com → Settings → Developer settings), then choose a new password.");
    setTimeout(() => el.querySelector("#gPass")?.focus(), 50);
  };

  const showSetup = (why) => {
    const el = gateEl(); document.body.classList.add("gated");
    el.innerHTML = `<form class="gate-card"><div class="gate-logo">▶</div><h2>Set your password</h2>
      <div class="muted small">${why ? esc(why) : "One time only. After this, every phone and laptop opens Reels Hub with just your password."}</div>
      <ol class="gate-steps small">
        <li><a href="${CREATE_LINK}" target="_blank" rel="noopener"><b>Create a GitHub token ↗</b></a>. On that page: Repository access → <b>Only select repositories → reels</b>; check <b>Actions</b> and <b>Contents</b> say Read and write; set Expiration to the longest offered; click <b>Generate token</b> and copy it.</li>
        <li>Paste it here and choose your password.</li></ol>
      <label class="field"><span>GitHub token</span><input id="gTok" type="password" autocomplete="off" placeholder="github_pat_…" required></label>
      <label class="field"><span>Your password (10+ characters)</span><input id="gP1" type="password" autocomplete="new-password" minlength="10" required></label>
      <label class="field"><span>Password again</span><input id="gP2" type="password" autocomplete="new-password" minlength="10" required></label>
      <div class="gate-err" id="gErr"></div>
      <button class="btn primary" type="submit">Save password</button></form>`;
    const form = el.querySelector("form");
    form.onsubmit = async (e) => {
      e.preventDefault(); el.querySelector("#gErr").textContent = "";
      const t = el.querySelector("#gTok").value.trim(), p1 = el.querySelector("#gP1").value, p2 = el.querySelector("#gP2").value;
      if (p1 !== p2) return (el.querySelector("#gErr").textContent = "The two passwords don't match.");
      if (p1.length < 10) return (el.querySelector("#gErr").textContent = "Use at least 10 characters.");
      busy(form, true, "Checking the token…");
      try {
        await checkToken(t);
        busy(form, true, "Locking it with your password…");
        await saveLock(await seal(t, p1), t, "Dashboard password set");
        remember(t, true);
        hideGate(); cache.state = null; cache.runs = null; window.load?.().catch(() => {});
        setTimeout(() => say("Password saved. Other devices can use it in about a minute."), 300);
      } catch (err) { el.querySelector("#gErr").textContent = err.message; busy(form, false, "Save password"); }
    };
  };

  const gate = async (why) => {
    if (LOCAL) return;
    const lock = await readLock();
    if (lock) showUnlock(lock, why); else showSetup(why);
  };

  // ---------- settings: lock, change password ----------
  const openSettings = () => {
    let dlg = document.getElementById("cloudSettings");
    if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "cloudSettings"; dlg.className = "modal"; document.body.append(dlg); }
    dlg.innerHTML = `<form method="dialog"><div class="mbody"><h2>Settings</h2>
      <div class="muted small">Repo: <b>${esc(repo())}</b> · ${unlocked() ? "Unlocked on this device" : "Locked"}</div>
      <h3 style="margin-top:16px">Accounts</h3>
      <div class="cs-accts">${(cache.state?.accounts || []).map((a) => `<div class="cs-acct"><b>${esc(a.platform === "youtube" ? "YT" : "IG")}</b> @${esc(a.handle)}${a.homeFolder ? ` <span class="muted small">· ${esc(a.homeFolder)}</span>` : ""}</div>`).join("") || `<div class="muted small">No accounts yet.</div>`}</div>
      <button class="btn primary" type="button" id="csConnect" style="margin-top:8px">➕ Add more via login</button>
      <div class="muted small" style="margin-top:6px">Log in with the Facebook profile whose Pages have the Instagram accounts. Every Instagram account behind it is added; a page set up for that handle starts posting with it.</div>
      <h3 style="margin-top:16px">Change password</h3>
      <label class="field"><span>New password (10+ characters)</span><input id="csP1" type="password" autocomplete="new-password"></label>
      <label class="field"><span>New password again</span><input id="csP2" type="password" autocomplete="new-password"></label>
      <div class="gate-err" id="csErr"></div>
      </div><div class="mfoot"><button class="btn ghost danger" type="button" id="csLock">🔒 Lock this device</button><span style="flex:1"></span><button class="btn" value="cancel">Close</button><button class="btn primary" type="button" id="csSave">Save new password</button></div></form>`;
    dlg.querySelector("#csConnect").onclick = () => startConnect();
    dlg.querySelector("#csLock").onclick = () => { remember("", false); sessionToken = ""; dlg.close(); gate(); };
    dlg.querySelector("#csSave").onclick = async () => {
      const p1 = dlg.querySelector("#csP1").value, p2 = dlg.querySelector("#csP2").value, err = dlg.querySelector("#csErr");
      if (!unlocked()) return (err.textContent = "Unlock first.");
      if (p1.length < 10) return (err.textContent = "Use at least 10 characters.");
      if (p1 !== p2) return (err.textContent = "The two passwords don't match.");
      try { await saveLock(await seal(token(), p1), token(), "Dashboard password changed"); dlg.close(); say("Password changed. Use the new one on other devices in about a minute."); }
      catch (e) { err.textContent = e.message; }
    };
    dlg.showModal();
  };
  window.cloudSettings = openSettings;

  // ---------- ➕ Add more via login (Facebook Login -> the "Connect account" workflow) ----------
  // Facebook sends the browser back here with a one-time code; a GitHub run swaps it for the accounts using the
  // app secret (a GitHub secret), so no secret or account token ever reaches this page.
  const REDIRECT = location.origin + location.pathname.replace(/index\.html$/, "");
  const startConnect = async () => {
    if (needToken()) return;
    try {
      const cfg = await (await realFetch(`../connect.json?t=${Date.now()}`, { cache: "no-store" })).json();
      const state = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("cloud.connect.state", state);
      location.href = `https://www.facebook.com/${cfg.version}/dialog/oauth?${new URLSearchParams({ client_id: cfg.appId, redirect_uri: REDIRECT, state, scope: cfg.scopes.join(","), response_type: "code" })}`;
    } catch (e) { say(`Couldn't start the login: ${e.message}`); }
  };
  (() => {
    const q = new URLSearchParams(location.search);
    if (!q.has("state") || !(q.has("code") || q.has("error"))) return;
    history.replaceState(null, "", REDIRECT);
    if (q.get("state") !== localStorage.getItem("cloud.connect.state")) return say("That login didn't start from this device, so it was ignored.");
    localStorage.removeItem("cloud.connect.state");
    if (!q.has("code")) return say(`Facebook login was cancelled${q.get("error_description") ? `: ${q.get("error_description")}` : "."}`);
    sessionStorage.setItem("cloud.connect.pending", JSON.stringify({ code: q.get("code"), state: q.get("state") }));
  })();
  const finishConnect = async () => {
    const raw = sessionStorage.getItem("cloud.connect.pending");
    if (!raw || !token()) return;
    sessionStorage.removeItem("cloud.connect.pending");
    const { code, state } = JSON.parse(raw);
    try {
      await dispatch("connect.yml", { code, state, redirect: REDIRECT });
      say("Logged in. Adding the accounts on GitHub (about a minute)…");
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 6000));
        const r = await realFetch(`https://raw.githubusercontent.com/${repo()}/${BRANCH}/db/connect/${state}.json?t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) continue;
        const j = await r.json();
        if (!j.ok) return say(`Couldn't add the account: ${j.error}`);
        say(`Connected ${j.handles.map((h) => "@" + h.handle).join(", ")}${j.assigned?.length ? ` · ${j.assigned.map((a) => `@${a.handle} now posts for ${a.folder}`).join(", ")}` : ""}. The dashboard shows it after its next update.`);
        return;
      }
      say("Still adding the account. Check Tasks in a minute.");
    } catch (e) { say(`Couldn't add the account: ${e.message}`); }
  };
  setInterval(finishConnect, 2000);
  const needToken = () => { if (token()) return false; gate("Enter your password to use this button."); return true; };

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
    const makes = runs.filter((x) => x.name.startsWith("Make reels")).slice(0, 6);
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
  const makeJobs = (runs) => runs.filter((x) => x.name.startsWith("Make reels")).flatMap((run) => (cache.jobs.get(run.id)?.jobs || []).filter((j) => j.name && j.name !== "pages").map((j) => ({ run, job: j })));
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
      if (last && !last.ok && last.error !== "Cancelled" && age < 24 * 3600e3) f.making = { id: last.runUrl || "x", state: "failed", step: last.error, startedAt: Date.parse(last.at), endedAt: Date.parse(last.at), stages: [] };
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
    for (const run of runs.filter((r) => r.name.startsWith("Post reels") && r.status !== "completed")) out.push({ key: `post-${run.id}`, id: String(run.id), kind: "post", folder: "all pages", title: "Posting what's due", state: "running", step: "Uploading", startedAt: Date.parse(run.run_started_at), live: true });
    for (const f of s.folders) for (const p of f.cloud?.posts || []) for (const r of p.results || []) {
      out.push({ key: `post-${p.id}-${r.account}`, id: `${p.id}-${r.account}`, kind: "post", folder: f.name, title: p.title, account: r.handle, platform: r.platform, live: true,
        state: r.permalink ? "done" : "failed", step: r.permalink ? `Published: ${r.permalink}` : r.error, permalink: r.permalink, startedAt: Date.parse(p.postedAt), endedAt: Date.parse(r.at || p.postedAt) });
    }
    return out.sort((a, b) => (b.endedAt || b.startedAt || 0) - (a.endedAt || a.startedAt || 0));
  };

  // ---------- the /api answers ----------
  // ---------- chat helpers ----------
  const pending = (f) => { try { return JSON.parse(localStorage.getItem(`cloud.chat.${f}`) || "[]"); } catch { return []; } };
  const setPending = (f, list) => localStorage.setItem(`cloud.chat.${f}`, JSON.stringify(list));
  const chatCache = new Map();
  let chatRunsCache = { at: 0, runs: [] };
  const chatRuns = async () => {
    if (Date.now() - chatRunsCache.at < 4000) return chatRunsCache.runs;
    const j = await gh(`/actions/workflows/chat.yml/runs?per_page=20`).catch(() => ({ workflow_runs: [] }));
    chatRunsCache = { at: Date.now(), runs: j.workflow_runs || [] };
    return chatRunsCache.runs;
  };
  const CHAT_STEP = { "Install Claude Code": "Starting Claude on GitHub…", "Claude replies": "Claude is reading the files and replying…", "Save the reply and any changes": "Saving the reply and changes…" };
  const chatHistory = async (folder) => {
    let file = { turns: [] };
    const c = chatCache.get(folder);
    if (c && Date.now() - c.at < 4000) file = c.file;
    else {
      try { file = await gh(`/contents/db/chat/${folder}.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } }); } catch {}
      chatCache.set(folder, { at: Date.now(), file });
    }
    const shown = (file.turns || []).filter((t) => t.at > (file.resetAt || 0));
    const turns = shown.map((t) => ({
      user: t.user, at: t.at, done: true, steps: t.steps || [], error: t.error,
      text: (t.text || "") + (t.changed?.length ? `\n\n**Changed and saved:** ${t.changed.map((x) => `\`${x}\``).join(", ")}` : ""),
    }));
    // Messages still on their way (sent from this device).
    const have = new Set((file.turns || []).map((t) => t.id));
    let waiting = pending(folder).filter((p) => !have.has(p.id));
    if (waiting.length) {
      const runs = await chatRuns();
      const keep = [];
      for (const p of waiting) {
        const run = runs.find((x) => x.display_title?.endsWith(` ${p.id}`));
        let step = "Waiting for GitHub to start…", error = null;
        if (run?.status === "completed") {
          if (run.conclusion === "success") { step = "Saving the reply…"; chatCache.delete(folder); if (Date.now() - Date.parse(run.updated_at) > 180000) error = "The reply was saved but couldn't be read. Refresh the page."; }
          else error = run.conclusion === "cancelled" ? "Stopped." : `GitHub couldn't finish this reply (${run.conclusion}). Open the run: ${run.html_url}`;
        } else if (run?.status === "in_progress") {
          const jobs = await gh(`/actions/runs/${run.id}/jobs`).catch(() => ({ jobs: [] }));
          const st = jobs.jobs?.[0]?.steps?.find((x) => x.status === "in_progress")?.name;
          step = CHAT_STEP[st] || "Starting Claude on GitHub…";
        } else if (!run && Date.now() - p.at > 10 * 60000) error = "GitHub never started this reply. Try sending it again.";
        if (error) { turns.push({ user: p.user, at: p.at, done: true, steps: [], text: "", error }); continue; }
        keep.push(p);
        const mins = Math.max(0, Math.round((Date.now() - p.at) / 60000));
        turns.push({ user: p.user, at: p.at, done: false, steps: [`${step} (${mins} min)`], text: "" });
      }
      setPending(folder, keep);
    } else if (pending(folder).length) setPending(folder, []);
    turns.sort((a, b) => a.at - b.at);
    return { turns, running: turns.some((t) => !t.done) };
  };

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
    // ---------- 💬 chat: each message is one "Chat" run on GitHub ----------
    "GET /api/chat": async (u) => reply(await chatHistory(u.searchParams.get("folder"))),
    "POST /api/chat": async (u, b) => {
      if (needToken()) throw new Error("Unlock with your password first.");
      const text = String(b.text || "").trim();
      if (!text) throw new Error("Type a message first.");
      if (text.length > 20000) throw new Error("That message is too long.");
      const h = await chatHistory(b.folder);
      if (h.running) throw new Error("Claude is still replying. Wait for it, or press Stop.");
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      await dispatch("chat.yml", { scope: b.folder, message: text, turn: id });
      setPending(b.folder, [...pending(b.folder), { id, user: text, at: Date.now() }]);
      return reply(await chatHistory(b.folder));
    },
    "POST /api/chat/stop": async (u, b) => {
      if (needToken()) throw new Error("Unlock with your password first.");
      const runs = await chatRuns();
      for (const p of pending(b.folder)) { const r = runs.find((x) => x.display_title?.endsWith(` ${p.id}`)); if (r && r.status !== "completed") await gh(`/actions/runs/${r.id}/cancel`, { method: "POST" }).catch(() => {}); }
      setPending(b.folder, []);
      return reply({ ok: true });
    },
    "POST /api/chat/new": async (u, b) => {
      if (needToken()) throw new Error("Unlock with your password first.");
      const path = `db/chat/${b.folder}.json`;
      let cur = null; try { cur = await gh(`/contents/${path}?ref=${BRANCH}`); } catch {}
      const json = cur ? JSON.parse(decodeURIComponent(escape(atob(cur.content.replace(/\n/g, ""))))) : { turns: [] };
      json.resetAt = Date.now();
      await gh(`/contents/${path}`, { method: "PUT", body: JSON.stringify({ message: `New chat (${b.folder})`, sha: cur?.sha, branch: BRANCH, content: btoa(unescape(encodeURIComponent(JSON.stringify(json, null, 1) + "\n"))) }) });
      setPending(b.folder, []); chatCache.delete(b.folder);
      return reply({ ok: true });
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
    if (!repo() && !LOCAL) return fail("Open this page from its github.io address.");
    try { return await h(u, body(init)); } catch (e) { return fail(e.message); }
  };

  // ---------- extras drawn into Reels Hub's page ----------
  const fmt = (n) => (n == null ? "–" : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(Math.round(n)));
  window.cloudPic = (f, accounts) => {
    // YouTube's picture links last; Instagram's expire after a few days, so they're the fallback.
    const all = accounts || cache.state?.accounts || [];
    const mine = all.filter((x) => x.homeFolder === f.name || (f.defaultAccounts || []).includes(x.key));
    const a = mine.find((x) => x.platform === "youtube" && x.profile?.picture) || mine.find((x) => x.profile?.picture);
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
  // All pages: one simple "Today" card each. Tap a card to open that page.
  const todayCards = (folders) => {
    const list = folders.filter((f) => f.cloud);
    const nowMin = (() => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"); return +p[0] * 60 + +p[1]; })();
    const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    return `<div class="today"><div class="today-title">Today</div><div class="today-grid">${list.map((f) => {
      const c = f.cloud, t = c.timing || {};
      const times = [].concat(t.today || []), done = t.postedToday || [];
      const left = times.filter((x) => !done.includes(x) && mins(x) + 30 > nowMin);
      const m = f.making;
      let status, tone = "ok";
      if (m?.state === "running") { status = `🎬 Making a reel: ${esc(m.step || "starting")}`; tone = "busy"; }
      else if (m?.state === "failed") { status = `❌ Last reel didn't finish. ${esc(String(m.step || "").replace(/ Open the run.*$/, ""))}`; tone = "bad"; }
      else if (!c.queue.length) { status = "⚠️ Nothing in the queue. A reel is made at 01:00, or tap Make one now."; tone = "warn"; }
      else status = c.auto ? `🔁 Auto make: ${c.auto.done} of ${c.auto.total} made` : "✅ All good";
      const next = c.postsTo === 0 ? "🔌 Not connected to Instagram yet · reels wait in the queue" : left.length ? (c.queue.length ? `Next post <b>today ${esc(left[0])}</b>` : `<b>Nothing to post at ${esc(left[0])}</b>`) : times.length ? "Done for today" : "No post today";
      return `<div class="tcard t-${tone}" data-folder="${esc(f.name)}" role="button">
        <div class="tc-top">${cloudPic(f) ? `<img src="${esc(cloudPic(f))}" alt="">` : `<span class="tc-av">▶</span>`}<b>${esc(f.cloud?.title || f.name.replace(/-studio$/, "").replace(/-/g, " "))}</b><span class="tc-arrow">›</span></div>
        <div class="tc-next">${next}</div>
        <div class="muted small">📦 ${c.queue.length} ready to post · ${done.filter((x) => x !== "manual").length}/${times.length} posted today</div>
        <div class="tc-status">${status}</div>
        ${tone === "bad" || tone === "warn" ? `<button class="btn sm primary" data-makenext="${esc(f.name)}">${tone === "bad" ? "Try again" : "Make one now"}</button>` : ""}
      </div>`;
    }).join("")}</div></div>`;
  };
  window.cloudHead = (one, folders) => {
    if (!one) return todayCards(folders);
    const list = [one].filter((f) => f.cloud);
    if (!list.length) return "";
    const nowMin = (() => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: cache.state?.cloud?.timezone || "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"); return +p[0] * 60 + +p[1]; })();
    const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    return `<div class="cloud-time">${list.map((f) => {
      const c = f.cloud, t = c.timing || {}, P = c.posting || { perDay: 1, times: c.slots, mode: "test", samples: c.samplesPerSlot };
      const today = [].concat(t.today || []), done = t.postedToday || [];
      const left = today.filter((s) => !done.includes(s) && mins(s) + 30 > nowMin);
      // When each queued reel goes out: today's remaining times, then perDay a day.
      const later = t.mode === "fixed" ? P.times : t.mode === "best" ? [].concat(t.best || []) : null;
      const dayName = (n) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(Date.now() + n * 864e5).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
      const when = (i) => {
        if (i < left.length) return `Today at ${esc(left[i])}`;
        const k = i - left.length, day = 1 + Math.floor(k / P.perDay), slot = later?.[k % P.perDay];
        return `${dayName(day)}${slot ? ` at ${esc(slot)}` : P.perDay > 1 ? ` · post ${(k % P.perDay) + 1} of ${P.perDay}` : " · time picked that day"}`;
      };
      const next = !today.length ? "" : left.length ? (c.queue.length ? `Next post today at <b>${esc(left[0])}</b>` : `<span class="bad-t">Nothing ready for ${esc(left[0])}</span>`) : (done.filter((x) => x !== "manual").length >= today.length ? `Done for today (${today.length}/${today.length})` : `Next post tomorrow`);
      const modeText = t.mode === "fixed" ? `Posting ${P.perDay}× a day at fixed times` : t.mode === "best" ? `Best time${P.perDay > 1 ? "s" : ""}: <b>${[].concat(t.best || []).map(esc).join(", ")}</b> · ${P.perDay}× a day · re-tests every ${c.exploreEvery}th day` : `Testing ${P.times.length} times · ${P.perDay}× a day · ${P.samples} posts per time · median Instagram views at 24 h`;
      const rows = c.slots.map((s) => { const v = t.summary?.[s] || {}; const isBest = [].concat(t.best || []).includes(s); return `<span class="slot${isBest ? " best" : ""}${today.includes(s) ? " today" : ""}${done.includes(s) ? " done" : ""}" title="${today.includes(s) ? (done.includes(s) ? "Posted today" : "Posting today") : ""} · ${v.n || 0} posts measured">${s}<b>${t.mode === "fixed" ? (done.includes(s) ? "✓" : today.includes(s) ? "today" : "") : fmt(v.median)}</b>${t.mode === "fixed" ? "" : `<i>${v.n || 0}/${P.samples}</i>`}</span>`; }).join("");
      const ago = (iso) => { const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
      const queue = c.queue.length ? `<div class="cq">${c.queue.map((q, i) => `<button class="cq-item" data-open="${esc(f.name)}|${esc(q.id)}">
          <span class="cq-n">${i + 1}</span>${q.thumbUrl ? `<img src="${esc(q.thumbUrl)}" alt="" loading="lazy">` : ""}
          <span class="cq-txt"><b>${esc(q.title)}</b><span class="muted small">${esc(q.id)}${q.seconds ? ` · ${q.seconds}s` : ""} · made ${ago(q.madeAt)}</span><span class="cq-when">📅 ${when(i)}</span></span></button>`).join("")}</div>`
        : `<div class="muted small">Queue is empty. A reel is made every night at 01:00, or use ⚡ Make next / 🔁 Auto make.</div>`;
      // 🎥 Film this: face-reel scripts Claude wrote for the owner to shoot (pages with filmScripts on).
      const film = (c.film || []).length ? `<div class="cq-wrap film"><div class="cq-head">🎥 Film this <span class="muted">${c.film.length} script${c.film.length > 1 ? "s" : ""} · new ones every Saturday night</span></div>${c.film.map((x) => `<details class="film-card"><summary><b>${esc(x.title)}</b><span class="muted small">${esc(x.file.replace(/\.md$/, ""))}</span></summary><div class="film-text">${esc(x.text.replace(/^#.*\n/, "").trim())}</div></details>`).join("")}</div>` : "";
      const days = c.queue.length ? Math.ceil(Math.max(0, c.queue.length - left.length) / P.perDay) : 0;
      const auto = c.auto ? `<span class="auto-on">🔁 Auto make: ${c.auto.done} of ${c.auto.total} made<button class="btn sm" data-cloud-autostop="${esc(f.name)}">Stop</button></span>`
        : `<button class="btn sm" data-cloud-auto="${esc(f.name)}" title="Make several reels one after another">🔁 Auto make</button>`;
      return `<div class="ct-row">${folders.length > 1 && !one ? `<b class="ct-name">${esc(f.name)}</b>` : ""}<span>⏰ ${next}</span>
        <span class="muted small">${modeText}</span>
        <span class="slots">${rows}</span>
        <span class="ct-actions"><button class="btn sm" data-cloud-posting="${esc(f.name)}">⚙ Posting settings</button>${auto}</span>
        <div class="cq-wrap"><div class="cq-head">📦 Queue <span class="muted">${c.queue.length}${c.queue.length ? ` · lasts until ${esc(dayName(days).toLowerCase() === "today" ? "tonight" : dayName(days))}` : ""}</span></div>${queue}</div>${film}</div>`;
    }).join("")}</div>`;
  };

  // ---------- ⚙ posting settings and 🔁 auto make ----------
  const folderOf = (name) => cache.state?.folders.find((x) => x.name === name);
  const putJson = async (path, obj, message) => {
    let sha; try { sha = (await gh(`/contents/${path}?ref=${BRANCH}`)).sha; } catch {}
    await gh(`/contents/${path}`, { method: "PUT", body: JSON.stringify({ message, sha, branch: BRANCH, content: btoa(unescape(encodeURIComponent(JSON.stringify(obj, null, 2) + "\n"))) }) });
  };
  const modal = (id, html) => {
    let dlg = document.getElementById(id);
    if (!dlg) { dlg = document.createElement("dialog"); dlg.id = id; dlg.className = "modal"; document.body.append(dlg); }
    dlg.innerHTML = html; dlg.showModal(); return dlg;
  };
  const openPosting = (name) => {
    if (needToken()) return;
    const f = folderOf(name), P = f.cloud.posting;
    const dlg = modal("cloudPosting", `<form method="dialog"><div class="mbody"><h2>Posting settings</h2><div class="muted small">${esc(name)}</div>
      <label class="field"><span>How to pick the times</span>
        <select id="psMode"><option value="test"${P.mode === "test" ? " selected" : ""}>Test these times, then post at the best ones</option><option value="fixed"${P.mode === "fixed" ? " selected" : ""}>Always post at exactly these times</option></select></label>
      <div class="field"><span>Times (India time)</span><div id="psTimes" class="ps-times">${P.times.map((t) => `<span class="ps-t"><input type="time" value="${t}"><button type="button" class="x" title="Remove">✕</button></span>`).join("")}<button type="button" class="btn sm" id="psAdd">+ Add time</button></div></div>
      <label class="field" id="psPerWrap"><span>Posts per day</span><input id="psPer" type="number" min="1" max="8" value="${P.perDay}"></label>
      <label class="field" id="psSampWrap"><span>Posts to measure at each time before choosing</span><input id="psSamp" type="number" min="1" max="10" value="${P.samples}"></label>
      <div class="muted small" id="psHelp"></div><div class="gate-err" id="psErr"></div>
      </div><div class="mfoot"><button class="btn" value="cancel">Cancel</button><button class="btn primary" type="button" id="psSave">Save</button></div></form>`);
    const times = () => [...dlg.querySelectorAll("#psTimes input")].map((i) => i.value).filter(Boolean);
    const sync = () => {
      const fixed = dlg.querySelector("#psMode").value === "fixed", n = times().length;
      dlg.querySelector("#psPerWrap").hidden = fixed; dlg.querySelector("#psSampWrap").hidden = fixed;
      const per = Math.min(+dlg.querySelector("#psPer").value || 1, n || 1), samp = +dlg.querySelector("#psSamp").value || 3;
      dlg.querySelector("#psHelp").innerHTML = fixed ? `Posts <b>${n}</b> reels a day, at each time above.`
        : `Posts <b>${per}</b> reel${per > 1 ? "s" : ""} a day, rotating through the ${n} times. After each time has ${samp} measured posts (about <b>${Math.ceil((n * samp) / per)} days</b>), it posts at the best ${per > 1 ? `${per} times` : "time"} and re-tests now and then.`;
    };
    dlg.querySelector("#psAdd").onclick = () => { const span = document.createElement("span"); span.className = "ps-t"; span.innerHTML = `<input type="time" value="20:00"><button type="button" class="x" title="Remove">✕</button>`; dlg.querySelector("#psAdd").before(span); sync(); };
    dlg.addEventListener("click", (e) => { if (e.target.matches(".ps-t .x")) { e.target.parentElement.remove(); sync(); } });
    dlg.addEventListener("input", sync); sync();
    dlg.querySelector("#psSave").onclick = async () => {
      const ts = [...new Set(times())].sort(), mode = dlg.querySelector("#psMode").value, err = dlg.querySelector("#psErr");
      if (!ts.length) return (err.textContent = "Add at least one time.");
      const next = { mode, times: ts, perDay: mode === "fixed" ? ts.length : Math.max(1, Math.min(ts.length, +dlg.querySelector("#psPer").value || 1)), samples: Math.max(1, Math.min(10, +dlg.querySelector("#psSamp").value || 3)) };
      try {
        err.textContent = "Saving…";
        await putJson(`db/${name}/posting.json`, next, `Posting settings for ${name}`);
        f.cloud.posting = { ...P, ...next }; f.cloud.slots = ts;
        dlg.close(); say("Saved. Posting uses the new times from the next run (the dashboard updates in a minute or two)."); window.render?.();
      } catch (e) { err.textContent = e.message; }
    };
  };
  const openAuto = (name) => {
    if (needToken()) return;
    const dlg = modal("cloudAuto", `<form method="dialog"><div class="mbody"><h2>🔁 Auto make</h2><div class="muted small">${esc(name)}</div>
      <label class="field"><span>How many reels to make?</span><input id="amN" type="number" min="2" max="30" value="10"></label>
      <div class="muted small">Claude makes them one after another on GitHub (about 20–40 min each) and each joins the queue as soon as it's ready. You can stop any time.</div>
      <div class="gate-err" id="amErr"></div></div><div class="mfoot"><button class="btn" value="cancel">Cancel</button><button class="btn primary" type="button" id="amGo">Start</button></div></form>`);
    dlg.querySelector("#amGo").onclick = async () => {
      const n = Math.max(2, Math.min(30, +dlg.querySelector("#amN").value || 0));
      try { await dispatch("make.yml", { page: name, count: String(n), total: String(n) }); dlg.close(); say(`Auto make started: ${n} reels for ${name}. Follow it in Tasks.`); }
      catch (e) { dlg.querySelector("#amErr").textContent = e.message; }
    };
  };
  const stopAuto = async (name) => {
    if (needToken()) return;
    if (!confirm(`Stop auto make for ${name}? The reel being made now is cancelled; reels already made stay in the queue.`)) return;
    const runs = (await gh(`/actions/workflows/make.yml/runs?per_page=15`)).workflow_runs || [];
    for (const r of runs.filter((x) => x.status !== "completed")) {
      const jobs = await gh(`/actions/runs/${r.id}/jobs`).catch(() => ({ jobs: [] }));
      if ((jobs.jobs || []).some((j) => j.name === name || j.name === "next")) await gh(`/actions/runs/${r.id}/cancel`, { method: "POST" }).catch(() => {});
    }
    const f = folderOf(name); if (f) f.cloud.auto = null;
    say("Auto make stopped."); window.render?.();
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-cloud-posting],[data-cloud-auto],[data-cloud-autostop]");
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.dataset.cloudPosting) openPosting(t.dataset.cloudPosting);
    else if (t.dataset.cloudAuto) openAuto(t.dataset.cloudAuto);
    else stopAuto(t.dataset.cloudAutostop);
  }, true);

  // ---------- 📊 Limits ----------
  const bar = (used, limit, label, note = "") => {
    const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    const cls = pct >= 90 ? "hot" : pct >= 70 ? "warm" : "";
    return `<div class="lim-row"><div class="lim-top"><span>${label}</span><b>${limit ? `${fmt(limit - used)} left` : "Unlimited"}</b></div>
      ${limit ? `<div class="lim-bar ${cls}"><i style="width:${pct}%"></i></div>` : ""}
      <div class="muted small">${limit ? `${fmt(used)} of ${fmt(limit)} used` : `${fmt(used)} used`}${note ? ` · ${note}` : ""}</div></div>`;
  };
  const when = (iso) => { if (!iso) return ""; const ms = Date.parse(iso) - Date.now(); const h = Math.round(Math.abs(ms) / 36e5); return ms > 0 ? (h < 1 ? "in under an hour" : h < 48 ? `in ${h} h` : `in ${Math.round(h / 24)} days`) : (h < 1 ? "just now" : h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`); };
  const openLimits = async () => {
    const s = await loadState().catch(() => cache.state);
    const L = s?.limits;
    const card = (title, body) => `<section class="lim-card"><h3>${title}</h3>${body}</section>`;
    const err = (x) => x?.error ? `<div class="bad-t small">Couldn't read: ${esc(x.error)}</div>` : "";
    let html = "";
    if (!L) html = `<div class="muted">The limits are read every time the dashboard data rebuilds (after each make, post or stats run). Check back in a few minutes.</div>`;
    else {
      const g = L.github || {};
      html += card("GitHub", err(g) + (g.error ? "" :
        bar(g.minutesUsed || 0, g.minutesLimit, "Actions minutes this month", g.public ? "free and unlimited for a public repo" : "") +
        bar(g.cacheMB || 0, g.cacheLimitMB, "Build cache (MB)", "old caches are removed automatically") +
        bar(g.repoMB || 0, g.repoSoftLimitMB, "Repo size (MB)", "GitHub asks to stay under about 1 GB") +
        `<div class="lim-row"><div class="lim-top"><span>Videos stored</span><b>${fmt(g.videos)} · ${fmt(g.videosMB)} MB</b></div><div class="muted small">On the "videos" release, no total limit (2 GB per file)</div></div>` +
        `<div class="lim-row"><div class="lim-top"><span>Runs this month</span><b>${fmt(g.runs)}</b></div><div class="muted small">${Object.entries(g.byWorkflow || {}).map(([k, v]) => `${esc(k)}: ${v.runs} (${v.minutes} min${v.failed ? `, ${v.failed} failed` : ""})`).join(" · ")}</div></div>` +
        `<div class="muted small">Each run can last up to ${g.maxJobHours} h; up to ${g.concurrentJobs} run at once.</div>`));
      const c = L.claude || {};
      const rl = c.rateLimit;
      const rlText = rl ? `${rl.status === "allowed" ? "✅ Within the plan limit" : rl.status === "allowed_warning" ? "⚠️ Close to the plan limit" : "⛔ Plan limit reached"}${rl.rateLimitType ? ` (${esc(String(rl.rateLimitType).replace(/_/g, " "))})` : ""}${rl.utilization != null ? ` · ${Math.round(rl.utilization * 100)}% used` : ""}${rl.resetsAt ? ` · resets ${when(new Date(rl.resetsAt * (rl.resetsAt < 1e12 ? 1000 : 1)).toISOString())}` : ""}` : "No limit warnings from Claude so far.";
      const win = (w, label) => `<div class="lim-row"><div class="lim-top"><span>${label}</span><b>${fmt(w?.runs || 0)} runs</b></div><div class="muted small">${fmt(w?.minutes || 0)} min of Claude time · ${fmt(w?.tokens || 0)} tokens${w?.apiValueUsd ? ` · worth $${w.apiValueUsd} at API prices (included in your plan)` : ""}</div></div>`;
      html += card("Claude (your plan)", err(c) + (c.error ? "" : `<div class="lim-row"><div class="lim-top"><span>Plan limit</span></div><div class="small">${rlText}</div>${c.rateLimitAt ? `<div class="muted small">Checked ${when(c.rateLimitAt)}</div>` : ""}</div>` +
        win(c.last5h, "Last 5 hours") + win(c.today, "Last 24 hours") + win(c.week, "Last 7 days") +
        (c.limitHits?.length ? `<div class="bad-t small">Recent limit stops: ${c.limitHits.map((h) => `${esc(h.page)} ${when(h.at)}`).join(", ")}</div>` : "") +
        `<div class="muted small">Claude's plan resets every 5 hours plus a weekly cap. Runs are never paused by the dashboard: if a limit is hit, that run fails and the next one tries again.</div>`));
      html += card("Instagram", (L.instagram || []).map((a) => a.error ? `<div class="lim-row"><b>@${esc(a.handle)}</b>${err(a)}</div>` : bar(a.used || 0, a.limit || 50, `@${esc(a.handle)} posts`, `per ${a.windowHours || 24} h`)).join("") || `<div class="muted small">No accounts.</div>`);
      html += card("YouTube", (L.youtube || []).map((p) => bar(p.unitsUsed, p.unitsLimit, `Upload quota · ${p.accounts.map((h) => esc(h)).join(", ")}`, `about ${p.uploadsLeft} more uploads today · resets ${esc(p.resets)}`)).join("") || `<div class="muted small">No accounts.</div>`);
      html += card("ElevenLabs (voices)", (L.elevenlabs || []).map((e) => e.error ? `<div class="lim-row"><b>${e.pages.map(esc).join(", ")}</b>${err(e)}</div>` : bar(e.used || 0, e.limit || 0, `${e.pages.map(esc).join(", ")}${e.tier ? ` · ${esc(e.tier)}` : ""}`, `characters${e.resetsAt ? ` · resets ${when(e.resetsAt)}` : ""}`)).join("") || `<div class="muted small">No ElevenLabs keys found.</div>`);
      html += `<div class="muted small" style="text-align:center">Updated ${when(L.at)} · nothing is stopped automatically when a limit runs out</div>`;
    }
    modal("cloudLimits", `<form method="dialog" class="sheet"><div class="cp-head"><b>📊 Limits</b><button class="btn ghost" value="close" title="Close">✕</button></div><div class="mbody lim">${html}</div></form>`).classList.add("sheet-dlg");
  };
  window.cloudLimits = openLimits;

  // Visual analytics: per page, views per reel as bars, totals, best/worst, and views by posting hour (IST).
  const openAnalytics = async () => {
    const s = await loadState().catch(() => cache.state);
    const med = (a) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
    const istHour = (iso) => +new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date(iso));
    let html = "";
    for (const f of (s?.folders || [])) {
      const rows = [];
      for (const r of f.reels) for (const p of r.posts || []) if (p.metrics && p.metrics.views != null) rows.push({ t: r.title || r.id, pf: p.platform === "youtube" ? "YT" : "IG", at: p.at, v: p.metrics.views || 0, l: p.metrics.likes || 0, c: p.metrics.comments || 0, sh: p.metrics.shares || 0, sv: p.metrics.saved || 0 });
      const name = esc(f.cloud?.title || f.name.replace(/-studio$/, "").replace(/-/g, " "));
      if (!rows.length) { html += `<section class="lim-card"><h3>${name}</h3><div class="muted small">No view numbers yet.</div></section>`; continue; }
      rows.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
      const tot = (k) => rows.reduce((t, x) => t + x[k], 0), max = Math.max(...rows.map((x) => x.v), 1);
      const best = [...rows].sort((a, b) => b.v - a.v).slice(0, 3), worst = [...rows].sort((a, b) => a.v - b.v).slice(0, 3);
      const li = (x) => `<div class="an-li"><span>${esc(String(x.t).slice(0, 34))} <i>${x.pf}</i></span><b>${fmt(x.v)}</b></div>`;
      const hrs = {};
      for (const x of rows) if (x.pf === "IG") (hrs[istHour(x.at)] ||= []).push(x.v);
      const hk = Object.keys(hrs).sort((a, b) => a - b), hmax = Math.max(...hk.map((h) => med(hrs[h])), 1);
      html += `<section class="lim-card"><h3>${name}</h3>
        <div class="an-tiles"><div><b>${fmt(tot("v"))}</b><span>views</span></div><div><b>${fmt(med(rows.map((x) => x.v)))}</b><span>median</span></div><div><b>${fmt(tot("l"))}</b><span>likes</span></div><div><b>${fmt(tot("c"))}</b><span>comments</span></div></div>
        <div class="muted small">Views per reel, oldest to newest (${rows.length} posts). Shares and saves are ${tot("sh") + tot("sv") ? fmt(tot("sh")) + " / " + fmt(tot("sv")) : "0 everywhere, so ignore them"}.</div>
        <div class="an-bars">${rows.map((x) => `<i class="${x.pf === "YT" ? "yt" : ""}" style="height:${Math.max(3, Math.round((x.v / max) * 100))}%" title="${esc(x.t)} · ${x.pf} · ${x.v} views"></i>`).join("")}</div>
        <div class="muted small"><span class="an-dot"></span> Instagram <span class="an-dot yt"></span> YouTube</div>
        <div class="an-two"><div><b class="small">🏆 Best</b>${best.map(li).join("")}</div><div><b class="small">📉 Weakest</b>${worst.map(li).join("")}</div></div>
        ${hk.length ? `<b class="small">Instagram: median views by posting hour (IST)</b>${hk.map((h) => `<div class="an-hr"><span>${String(h).padStart(2, "0")}:00</span><div><i style="width:${Math.round((med(hrs[h]) / hmax) * 100)}%"></i></div><b>${fmt(med(hrs[h]))}</b><em>${hrs[h].length}</em></div>`).join("")}<div class="muted small">Last number = posts in that hour. Under 3 posts is not a reliable result.</div>` : ""}
      </section>`;
    }
    if (!html) html = `<div class="muted">No data yet.</div>`;
    html += `<button class="btn primary" type="button" id="anAsk">💬 Ask Claude for a written report</button>`;
    const dlg = modal("cloudAnalytics", `<form method="dialog" class="sheet"><div class="cp-head"><b>🔬 Deep analytics</b><button class="btn ghost" value="close" title="Close">✕</button></div><div class="mbody lim">${html}</div></form>`);
    dlg.classList.add("sheet-dlg");
    dlg.querySelector("#anAsk")?.addEventListener("click", () => { dlg.close(); window.askDeepAnalytics?.(); });
  };
  window.cloudAnalytics = openAnalytics;

  // Header: Settings instead of the Mac-only Accounts button; refresh data every 30 s without reloading.
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("cloudLimitsBtn")?.addEventListener("click", openLimits);
    // ↻ Refresh: tap = fresh data; hold = hard refresh (reload every file, skip all caches).
    const rb = document.createElement("button");
    rb.className = "btn ghost refresh-btn"; rb.title = "Tap: refresh · Hold: hard refresh"; rb.innerHTML = "<span>↻</span>";
    document.querySelector("header.top")?.append(rb);
    let holdTimer = null, held = false;
    const hard = async () => {
      held = true; rb.classList.add("spin-on"); say("Hard refresh…");
      try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch {}
      const u = new URL(location.href); u.searchParams.set("r", Date.now()); location.replace(u.toString());
    };
    const soft = async () => {
      rb.classList.add("spin-on");
      cache.state = null; cache.runs = null; cache.jobs.clear?.(); chatCache.clear();
      try { await window.load?.(); window.loadTasks?.(); say("Up to date."); } catch { say("Couldn't refresh. Check the internet."); }
      rb.classList.remove("spin-on");
    };
    const down = (e) => { held = false; rb.classList.add("pressing"); holdTimer = setTimeout(hard, 700); };
    const up = () => { rb.classList.remove("pressing"); clearTimeout(holdTimer); if (!held) soft(); };
    rb.addEventListener("pointerdown", down); rb.addEventListener("pointerup", up);
    rb.addEventListener("pointerleave", () => { rb.classList.remove("pressing"); clearTimeout(holdTimer); });
    rb.addEventListener("contextmenu", (e) => e.preventDefault());
    // iPhone: a bottom tab bar (Home, Chat, Tasks, Limits, Settings).
    const bar = document.createElement("nav");
    bar.className = "tabbar";
    bar.innerHTML = [["home", "🏠", "Home"], ["chat", "💬", "Chat"], ["tasks", "📋", "Tasks"], ["analytics", "🔬", "Analytics"], ["limits", "📊", "Limits"], ["settings", "⚙️", "Settings"]]
      .map(([k, ic, t]) => `<button data-tab="${k}"${k === "home" ? ' class="on"' : ""}><span class="ic">${ic}</span>${t}</button>`).join("");
    document.body.append(bar);
    const mark = (k) => bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.tab === k));
    const closeAll = () => { window.closeChat?.(); if (document.body.classList.contains("tasks-on")) document.getElementById("tasksBtn")?.click(); document.querySelectorAll("dialog[open]").forEach((d) => d.close()); };
    bar.addEventListener("click", (e) => {
      const k = e.target.closest("[data-tab]")?.dataset.tab;
      if (!k) return;
      closeAll(); mark(k);
      if (k === "chat") window.openChat?.((() => { const cur = typeof ui !== "undefined" ? ui.folder : null; return cache.state?.folders.some((f) => f.name === cur) ? cur : "__project"; })());
      if (k === "tasks") document.getElementById("tasksBtn")?.click();
      if (k === "analytics") openAnalytics();
      if (k === "limits") openLimits();
      if (k === "settings") openSettings();
      if (k === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.addEventListener("close", () => { if (!document.querySelector("dialog[open]") && !document.body.classList.contains("chat-on") && !document.body.classList.contains("tasks-on")) mark("home"); }, true);
    // Badge: how many runs are going right now.
    setInterval(() => { const n = document.querySelector("#tasksBtn .tbadge.run")?.textContent.match(/\d+/)?.[0]; const t = bar.querySelector('[data-tab="tasks"]'); t.querySelector(".badge")?.remove(); if (n && +n) t.insertAdjacentHTML("beforeend", `<span class="badge">${n}</span>`); }, 3000);
    const btn = document.getElementById("cloudSettingsBtn");
    if (btn) btn.onclick = () => openSettings();
    // Opening the portal needs the password (once per device if "Remember" is ticked).
    if (!unlocked()) gate();
  });
})();
