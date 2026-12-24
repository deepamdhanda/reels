// Reels Hub app (GitHub Pages). Reads db/state.json and GitHub Actions runs; every button is a workflow run or a
// small file change in the repo. Opening it needs your password, which unlocks your GitHub token on this device.
(() => {
  "use strict";
  const BRANCH = "main";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const repo = () => localStorage.getItem("cloud.repo") || (() => {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/); const name = location.pathname.split("/").filter(Boolean)[0];
    return m && name ? `${m[1]}/${name}` : "deepamdhanda/reels";
  })();
  const TZ = "Asia/Kolkata";

  // ---------- helpers ----------
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (n) => (n == null ? "–" : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 1e4 ? 0 : 1)}K` : String(Math.round(n)));
  const ago = (t) => { if (!t) return ""; const m = Math.round((Date.now() - (typeof t === "number" ? t : Date.parse(t))) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const until = (iso) => { if (!iso) return ""; const ms = Date.parse(iso) - Date.now(); const h = Math.round(Math.abs(ms) / 36e5); return ms > 0 ? (h < 1 ? "in under an hour" : h < 48 ? `in ${h} h` : `in ${Math.round(h / 24)} days`) : (h < 1 ? "just now" : h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`); };
  const istNow = () => { const p = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"); return +p[0] * 60 + +p[1]; };
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const istHour = (iso) => +new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(new Date(iso));
  const dayName = (n) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(Date.now() + n * 864e5).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const med = (a) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const utf8b64 = (text) => btoa(unescape(encodeURIComponent(text)));
  const fromB64 = (s) => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));
  const toast = (text, ms = 5000) => { const el = document.createElement("div"); el.className = "toast"; el.textContent = text; $(".toasts").append(el); setTimeout(() => el.remove(), ms); };
  const pageName = (f) => f.cloud?.title || f.name.replace(/-studio$/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  // ---------- GitHub token, unlocked with your password ----------
  let sessionToken = "";
  const token = () => sessionToken || localStorage.getItem("cloud.token") || "";
  const remember = (t, keep) => { sessionToken = t; keep ? localStorage.setItem("cloud.token", t) : localStorage.removeItem("cloud.token"); };
  const gh = async (path, opts = {}) => {
    const res = await fetch(`https://api.github.com/repos/${repo()}${path}`, { cache: "no-store", ...opts, headers: { Accept: "application/vnd.github+json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(opts.headers || {}) } });
    if (res.status === 204) return {};
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(res.status === 401 ? "GitHub refused the saved token (expired or deleted). Lock the app and use “Forgot the password?”." : j.message || `GitHub said ${res.status}`), { status: res.status });
    return j;
  };
  const readFile = async (path) => { const j = await gh(`/contents/${path}?ref=${BRANCH}`); return { sha: j.sha, text: fromB64(j.content) }; };
  // Every save reads the newest copy, applies the change and saves. If something else saved in between (409), it does that again.
  const changeFile = async (path, change, message) => {
    for (let i = 0; ; i++) {
      let cur = null; try { cur = await readFile(path); } catch (e) { if (e.status !== 404) throw e; }
      try { return await gh(`/contents/${path}`, { method: "PUT", body: JSON.stringify({ message, sha: cur?.sha, branch: BRANCH, content: utf8b64(change(cur?.text)) }) }); }
      catch (e) {
        if (e.status !== 409) throw e;
        if (i >= 4) throw new Error("Something else is saving right now. Try again in a minute.");
        await new Promise((r) => setTimeout(r, 700 * (i + 1)));
      }
    }
  };
  const putFile = (path, text, message) => changeFile(path, () => text, message);
  const putJson = (path, obj, message) => putFile(path, JSON.stringify(obj, null, 2) + "\n", message);
  const dispatch = async (workflow, inputs) => {
    await gh(`/actions/workflows/${workflow}/dispatches`, { method: "POST", body: JSON.stringify({ ref: BRANCH, inputs }) });
    cache.runsAt = 0; setTimeout(() => refresh(), 6000);
  };

  // password lock: docs/lock.json holds the token encrypted (PBKDF2 600k + AES-GCM, done here in the browser)
  const ITER = 600000;
  const keyFrom = async (pw, salt) => crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const seal = async (secret, pw) => { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(pw, salt), new TextEncoder().encode(secret)); return { v: 1, kdf: "PBKDF2-SHA256", iterations: ITER, salt: b64(salt), iv: b64(iv), data: b64(data), at: new Date().toISOString() }; };
  const unseal = async (lock, pw) => new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(lock.iv) }, await keyFrom(pw, unb64(lock.salt)), unb64(lock.data)));
  const readLock = async () => { for (const u of [`https://raw.githubusercontent.com/${repo()}/${BRANCH}/docs/lock.json?t=${Date.now()}`, `lock.json?t=${Date.now()}`]) { try { const r = await fetch(u, { cache: "no-store" }); if (r.ok) return await r.json(); } catch {} } return null; };
  const saveLock = async (lock, t, message) => {
    const headers = { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" };
    const cur = await fetch(`https://api.github.com/repos/${repo()}/contents/docs/lock.json?ref=${BRANCH}`, { headers });
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const r = await fetch(`https://api.github.com/repos/${repo()}/contents/docs/lock.json`, { method: "PUT", headers, body: JSON.stringify({ message, branch: BRANCH, sha, content: btoa(JSON.stringify(lock, null, 2) + "\n") }) });
    if (!r.ok) throw new Error(`Couldn't save the password (${r.status}). The token needs Contents: Read and write.`);
  };
  const checkToken = async (t) => {
    const r = await fetch(`https://api.github.com/repos/${repo()}`, { headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.github+json" } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error("GitHub refused that token (wrong, expired or deleted).");
    if (!r.ok) throw new Error(`GitHub said ${r.status}: ${j.message || ""}`);
    if (!j.permissions?.push) throw new Error("That token can't change this repo. Give it the reels repo with Contents and Actions set to Read and write.");
  };
  const CREATE_LINK = "https://github.com/settings/personal-access-tokens/new?name=Reels%20Hub%20app&description=Buttons%20in%20the%20Reels%20Hub%20app&target_name=deepamdhanda&expires_in=365&actions=write&contents=write";
  const showGate = async (setup = false, why = "") => {
    const lock = setup ? null : await readLock();
    const root = $("#app");
    $(".tabbar")?.classList.add("hide");
    if (lock) {
      root.innerHTML = `<div class="gate"><form><div class="logo">▶</div><h1>Reels Hub</h1><p class="muted">${esc(why || "Enter your password to open.")}</p>
        <label class="field"><span>Password</span><input id="gp" type="password" autocomplete="current-password" required></label>
        <label class="check"><input type="checkbox" id="gr" checked> Remember on this device</label>
        <div class="err" id="ge"></div><button class="btn primary full" type="submit">Open</button>
        <p><button class="btn sm" type="button" id="greset" style="background:none;color:var(--accent)">Forgot the password? Set a new one</button></p></form></div>`;
      $("#greset").onclick = () => showGate(true, "Make a new GitHub token, then choose a new password.");
      $("form", root).onsubmit = async (e) => {
        e.preventDefault(); const b = $("button[type=submit]", root); b.disabled = true; b.textContent = "Opening…";
        try { remember(await unseal(lock, $("#gp").value), $("#gr").checked); start(); }
        catch { $("#ge").textContent = "Wrong password."; b.disabled = false; b.textContent = "Open"; }
      };
      setTimeout(() => $("#gp")?.focus(), 60);
      return;
    }
    root.innerHTML = `<div class="gate"><form><div class="logo">▶</div><h1>Set your password</h1><p class="muted small">${esc(why || "One time only. After this every phone and laptop opens Reels Hub with just your password.")}</p>
      <ol><li><a href="${CREATE_LINK}" target="_blank" rel="noopener"><b>Create a GitHub token ↗</b></a>: Repository access → Only select repositories → <b>reels</b>; Actions and Contents <b>Read and write</b>; longest expiry; Generate and copy.</li><li>Paste it below and choose a password.</li></ol>
      <label class="field"><span>GitHub token</span><input id="gt" type="password" autocomplete="off" placeholder="github_pat_…" required></label>
      <label class="field"><span>Password (10+ characters)</span><input id="g1" type="password" autocomplete="new-password" required></label>
      <label class="field"><span>Password again</span><input id="g2" type="password" autocomplete="new-password" required></label>
      <div class="err" id="ge"></div><button class="btn primary full" type="submit">Save password</button></form></div>`;
    $("form", root).onsubmit = async (e) => {
      e.preventDefault(); const t = $("#gt").value.trim(), p1 = $("#g1").value, p2 = $("#g2").value, er = $("#ge");
      if (p1.length < 10) return (er.textContent = "Use at least 10 characters.");
      if (p1 !== p2) return (er.textContent = "The two passwords don't match.");
      try { er.textContent = "Checking the token…"; await checkToken(t); er.textContent = "Locking it with your password…"; await saveLock(await seal(t, p1), t, "App password set"); remember(t, true); start(); setTimeout(() => toast("Password saved. Other devices can use it in about a minute."), 400); }
      catch (err) { er.textContent = err.message; }
    };
  };

  // ---------- data ----------
  const cache = { ideas: null, hidden: [], ideasAt: 0, state: null, stateAt: 0, runs: [], runsAt: 0, jobs: new Map() };
  const loadState = async (force) => {
    if (!force && cache.state && Date.now() - cache.stateAt < 20000) return cache.state;
    let s;
    if (LOCAL) s = await (await fetch(`../db/state.json?t=${Date.now()}`)).json();
    else s = await gh(`/contents/db/state.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
    for (const f of s.folders) f.reels = f.reels.filter((r) => !/^preview$/i.test(r.id));
    if (!cache.ideasAt || Date.now() - cache.ideasAt > 60000) {
      cache.ideasAt = Date.now();
      const get = (f) => (LOCAL ? fetch(`../${f}?t=${Date.now()}`).then((r) => (r.ok ? r.json() : null)) : gh(`/contents/${f}?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } })).catch(() => null);
      const [a, b] = await Promise.all([get("db/page-ideas.json"), get("db/page-ideas-hidden.json")]);
      if (a) cache.ideas = a;
      if (b) cache.hidden = b.hidden || [];
    }
    cache.state = s; cache.stateAt = Date.now();
    return s;
  };
  const loadRuns = async (force) => {
    if (LOCAL) return [];
    if (!force && Date.now() - cache.runsAt < 10000) return cache.runs;
    const r = await gh(`/actions/runs?per_page=30`);
    const runs = r.workflow_runs || [];
    const makes = runs.filter((x) => x.name.startsWith("Make reels")).slice(0, 8);
    await Promise.all(makes.map(async (run) => {
      const hit = cache.jobs.get(run.id);
      if (hit?.done) return;
      const j = await gh(`/actions/runs/${run.id}/jobs`).catch(() => null);
      if (j) cache.jobs.set(run.id, { done: run.status === "completed", jobs: j.jobs || [] });
    }));
    cache.runs = runs; cache.runsAt = Date.now();
    return runs;
  };
  const STAGES = ["Setting up", "Writing the reel", "Rendering", "Checking + queueing"];
  const STEP = { "Write the reel (Claude)": [1, "Claude is writing the script, voice and scenes"], "Render and check the video": [2, "Rendering the video"], "Store the video and queue it": [3, "Checking the video and adding it to the queue"] };
  const makeJobs = () => cache.runs.filter((x) => x.name.startsWith("Make reels")).flatMap((run) => (cache.jobs.get(run.id)?.jobs || []).filter((j) => j.name && !["pages", "next"].includes(j.name)).map((j) => ({ run, job: j })));
  const making = (f) => {
    const live = makeJobs().find(({ job }) => job.name === f.name && job.status !== "completed");
    if (live) {
      const st = (live.job.steps || []).find((s) => s.status === "in_progress")?.name;
      const [n, text] = STEP[st] || [0, live.job.status === "queued" ? "Waiting for a machine" : "Setting up the machine"];
      return { state: "running", n, text, runId: live.run.id, since: Date.parse(live.job.started_at || live.run.run_started_at) };
    }
    const last = f.cloud?.lastMake, age = last ? Date.now() - Date.parse(last.at) : Infinity;
    if (last && !last.ok && last.error !== "Cancelled" && age < 24 * 36e5) return { state: "failed", text: String(last.error || "Didn't finish").replace(/ Open the run.*$/, ""), url: last.runUrl, at: last.at };
    if (last?.ok && age < 3 * 36e5) return { state: "done", text: `Made ${last.reelId}`, at: last.at, reelId: last.reelId };
    return null;
  };

  // posting plan for a page: which times are left today and when each queued reel goes out
  const plan = (f) => {
    const c = f.cloud || {}, t = c.timing || {}, P = c.posting || { perDay: 1, times: c.slots || [], mode: "test", samples: 3 };
    const today = [].concat(t.today || []), done = t.postedToday || [], now = istNow();
    const left = today.filter((s) => !done.includes(s) && mins(s) + 30 > now);
    const later = t.mode === "fixed" ? P.times : t.mode === "best" ? [].concat(t.best || []) : null;
    const when = (i) => {
      if (i < left.length) return `Today ${left[i]}`;
      const k = i - left.length, day = 1 + Math.floor(k / P.perDay), slot = later?.[k % P.perDay];
      return `${dayName(day)}${slot ? ` ${slot}` : " · time picked that day"}`;
    };
    const postedToday = done.filter((x) => x !== "manual").length;
    return { P, t, today, done, left, when, postedToday, connected: c.postsTo !== 0 };
  };
  // Platforms: name, icon and how an account is written (a Facebook Page has a name, not an @handle).
  const PF = { instagram: ["Instagram", "📸"], youtube: ["YouTube", "▶️"], facebook: ["Facebook Page", "📘"] };
  const pfOf = (a) => a.platform || String(a.account || a.key || "").split(":")[0];
  const pfName = (a) => PF[pfOf(a)]?.[0] || "Instagram", pfIcon = (a) => PF[pfOf(a)]?.[1] || "📸";
  const at = (a, name = a.handle) => (pfOf(a) === "facebook" ? name : `@${name}`);
  const pagePic = (f) => {
    const all = cache.state?.accounts || [];
    const mine = all.filter((x) => x.homeFolder === f.name || (f.defaultAccounts || []).includes(x.key));
    const a = mine.find((x) => x.platform === "youtube" && x.profile?.picture) || mine.find((x) => x.profile?.picture);
    return a?.profile?.picture || "";
  };
  const avatar = (f, cls = "") => { const p = pagePic(f); return p ? `<img class="av ${cls}" src="${esc(p)}" alt="" onerror="this.outerHTML='<span class=&quot;av ${cls}&quot;>${esc(pageName(f)[0])}</span>'">` : `<span class="av ${cls}">${esc(pageName(f)[0])}</span>`; };
  const statusPill = (f) => {
    const m = making(f), p = plan(f), q = f.cloud?.queue?.length || 0;
    if (m?.state === "running") return `<div class="pill busy"><span class="dot"></span>🎬 ${esc(m.text)} · ${ago(m.since).replace(" ago", "")}</div>`;
    if (m?.state === "failed") return `<div class="pill bad"><span class="dot"></span>Last reel didn't finish: ${esc(m.text)}</div>`;
    if (!p.connected) return `<div class="pill warn"><span class="dot"></span>Not connected to Instagram yet. Reels wait in the queue.</div>`;
    if (!q) return `<div class="pill warn"><span class="dot"></span>Queue is empty. A reel is made at 01:00, or tap Make.</div>`;
    if (f.cloud?.auto) return `<div class="pill busy"><span class="dot"></span>🔁 Auto make: ${f.cloud.auto.done} of ${f.cloud.auto.total} made</div>`;
    return `<div class="pill ok"><span class="dot"></span>All good</div>`;
  };
  const nextText = (f) => {
    const p = plan(f), q = f.cloud?.queue?.length || 0;
    if (!p.connected) return "Not posting yet";
    if (p.left.length) return q ? `Next post <b>today ${p.left[0]}</b>` : `<span class="bad-t">Nothing to post at ${p.left[0]}</span>`;
    return p.today.length ? `Done for today (${p.postedToday}/${p.today.length}) · next tomorrow` : "No post today";
  };
  const metricsOf = (r) => {
    const out = { views: 0, likes: 0, comments: 0, shares: 0, saved: 0, any: false };
    for (const p of r.posts || []) if (p.metrics) { out.any = true; for (const k of ["views", "likes", "comments", "shares", "saved"]) out[k] += p.metrics[k] || 0; }
    return out;
  };
  const lastPostAt = (r) => Math.max(0, ...(r.posts || []).map((p) => Date.parse(p.at) || 0));

  // ---------- sheets ----------
  const sheet = (title, body, foot = "") => {
    const bg = document.createElement("div"); bg.className = "sheet-bg";
    bg.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="grab"></div><div class="sh-head"><b>${title}</b><button class="icon-btn" data-close aria-label="Close">✕</button></div><div class="sh-body">${body}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ""}</div>`;
    const close = () => { bg.remove(); document.body.style.overflow = ""; $$("video,audio", bg).forEach((v) => v.pause()); };
    bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-close]")) close(); });
    document.body.append(bg); document.body.style.overflow = "hidden";
    let y0 = null; const sh = $(".sheet", bg);
    $(".grab", bg).addEventListener("touchstart", (e) => (y0 = e.touches[0].clientY), { passive: true });
    $(".grab", bg).addEventListener("touchend", (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 60) close(); y0 = null; });
    return { el: sh, close };
  };
  const ask = (title, text, okLabel = "Yes") => new Promise((res) => {
    const s = sheet(title, `<p>${text}</p>`, `<button class="btn" data-no>Cancel</button><button class="btn primary" data-yes>${esc(okLabel)}</button>`);
    $("[data-yes]", s.el).onclick = () => { s.close(); res(true); }; $("[data-no]", s.el).onclick = () => { s.close(); res(false); };
  });
  const run = async (btn, fn) => { if (btn) { btn.disabled = true; } try { await fn(); } catch (e) { toast(e.message, 7000); } finally { if (btn) btn.disabled = false; } };

  // ---------- actions ----------
  const makeNext = (name, btn) => run(btn, async () => { await dispatch("make.yml", { page: name }); toast(`Making a reel for ${pageName(folder(name))}. About 15–30 min; it joins the queue when ready.`); });
  const postNext = async (name, btn) => {
    const f = folder(name), q = f.cloud?.queue?.[0];
    if (!q) return toast("Nothing ready to post for this page.");
    const handles = (f.defaultAccounts || []).map((k) => "@" + (cache.state.accounts.find((a) => a.key === k)?.handle || k)).join(", ") || "no accounts";
    if (!(await ask("Post now?", `Post <b>${esc(q.title)}</b> now to ${esc(handles)}? It still counts as today's post.`, "Post now"))) return;
    run(btn, async () => { await dispatch("post.yml", { page: name }); toast("Posting started. It shows in Activity, then on the page in a few minutes."); });
  };
  const openIdea = (name) => {
    const FORMATS = ["Explainer", "Story", "Quiz / puzzle", "List / tips", "Myth vs fact", "Series episode"];
    const s = sheet("✍️ Make a reel from an idea", `<div class="muted small">${esc(pageName(folder(name)))}</div>
      <label class="field"><span>What's it about?</span><input id="ii" placeholder="e.g. COD remittance delay, krodh par kaabu…"></label>
      <div class="field"><span>Format (optional)</span><div class="chips" style="flex-wrap:wrap">${FORMATS.map((x) => `<button type="button" class="chip" data-f="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>
      <label class="field"><span>Notes or changes to the strategy (optional)</span><textarea id="in" placeholder="e.g. keep it under 30 s, start a new series, stronger hook"></textarea></label>
      <label class="check"><input type="checkbox" id="is" checked> Also save the notes to this page's strategy, so every future reel follows them</label><div class="err" id="ie"></div>`,
      `<button class="btn" data-close>Cancel</button><button class="btn primary" id="igo">Make it</button>`);
    let fmtSel = "";
    $$("[data-f]", s.el).forEach((b) => (b.onclick = () => { fmtSel = fmtSel === b.dataset.f ? "" : b.dataset.f; $$("[data-f]", s.el).forEach((x) => x.classList.toggle("on", x.dataset.f === fmtSel)); }));
    $("#igo", s.el).onclick = (e) => {
      const idea = $("#ii", s.el).value.trim(), notes = $("#in", s.el).value.trim();
      if (!idea) return ($("#ie", s.el).textContent = "Write what the reel is about.");
      const text = [idea, fmtSel && `Format: ${fmtSel}`, notes && `Notes: ${notes}`, notes && $("#is", s.el).checked && "Also add these notes to STRATEGY.md (in your own words, under a dated heading) so every future reel follows them"].filter(Boolean).join(". ");
      run(e.target, async () => { await dispatch("make.yml", { page: name, idea: text }); s.close(); toast("Started. Claude writes, voices and renders it on GitHub (15–30 min)."); });
    };
  };
  const openAuto = (name) => {
    const f = folder(name);
    if (f.cloud?.auto) return stopAuto(name);
    const s = sheet("🔁 Auto make", `<div class="muted small">${esc(pageName(f))}</div><label class="field"><span>How many reels?</span><input id="an" type="number" inputmode="numeric" min="2" max="30" value="10"></label>
      <div class="note">Claude makes them one after another on GitHub (about 20–40 min each). Each joins the queue when it's ready. Stop any time.</div><div class="err" id="ae"></div>`,
      `<button class="btn" data-close>Cancel</button><button class="btn primary" id="ago">Start</button>`);
    $("#ago", s.el).onclick = (e) => { const n = Math.max(2, Math.min(30, +$("#an", s.el).value || 0)); run(e.target, async () => { await dispatch("make.yml", { page: name, count: String(n), total: String(n) }); s.close(); toast(`Auto make started: ${n} reels.`); }); };
  };
  const stopAuto = async (name) => {
    if (!(await ask("Stop auto make?", "The reel being made now is cancelled. Reels already made stay in the queue.", "Stop"))) return;
    run(null, async () => {
      const runs = (await gh(`/actions/workflows/make.yml/runs?per_page=15`)).workflow_runs || [];
      for (const r of runs.filter((x) => x.status !== "completed")) { const j = await gh(`/actions/runs/${r.id}/jobs`).catch(() => ({ jobs: [] })); if ((j.jobs || []).some((x) => x.name === name || x.name === "next")) await gh(`/actions/runs/${r.id}/cancel`, { method: "POST" }).catch(() => {}); }
      folder(name).cloud.auto = null; toast("Auto make stopped."); render();
    });
  };
  const cancelRun = async (id) => { if (!(await ask("Cancel this run?", "It stops on GitHub straight away.", "Cancel run"))) return; run(null, async () => { await gh(`/actions/runs/${id}/cancel`, { method: "POST" }); toast("Cancelled."); cache.runsAt = 0; setTimeout(refresh, 3000); }); };
  const openPosting = (name) => {
    const f = folder(name), P = f.cloud.posting;
    const s = sheet("⏰ Posting times", `<div class="muted small">${esc(pageName(f))} · India time</div>
      <div class="seg" id="pm"><button data-m="test" class="${P.mode !== "fixed" ? "on" : ""}">Test, then pick the best</button><button data-m="fixed" class="${P.mode === "fixed" ? "on" : ""}">Always these times</button></div>
      <div class="field"><span>Times</span><div id="pt">${P.times.map((t) => `<div class="check" style="justify-content:space-between"><input type="time" value="${t}" style="border:0;background:none;font-size:17px;width:auto"><button type="button" class="btn sm danger" data-x>Remove</button></div>`).join("")}</div><button class="btn sm" id="padd" type="button">+ Add a time</button></div>
      <label class="field" id="pw1"><span>Posts per day</span><input id="pp" type="number" inputmode="numeric" min="1" max="8" value="${P.perDay}"></label>
      <label class="field" id="pw2"><span>Posts to measure at each time before choosing</span><input id="ps" type="number" inputmode="numeric" min="1" max="10" value="${P.samples}"></label>
      <div class="note" id="ph"></div><div class="err" id="pe"></div>`, `<button class="btn" data-close>Cancel</button><button class="btn primary" id="psave">Save</button>`);
    let mode = P.mode === "fixed" ? "fixed" : "test";
    const times = () => $$("#pt input", s.el).map((i) => i.value).filter(Boolean);
    const sync = () => {
      const fixed = mode === "fixed", n = times().length;
      $("#pw1", s.el).hidden = fixed; $("#pw2", s.el).hidden = fixed;
      const per = Math.min(+$("#pp", s.el).value || 1, n || 1), samp = +$("#ps", s.el).value || 3;
      $("#ph", s.el).innerHTML = fixed ? `Posts <b>${n}</b> reels a day, at each time.` : `Posts <b>${per}</b> a day, rotating through the ${n} times. After each time has ${samp} measured posts (about <b>${Math.ceil((n * samp) / per)} days</b>) it posts at the best ${per > 1 ? `${per} times` : "time"} and re-tests now and then.`;
    };
    $$("#pm button", s.el).forEach((b) => (b.onclick = () => { mode = b.dataset.m; $$("#pm button", s.el).forEach((x) => x.classList.toggle("on", x === b)); sync(); }));
    $("#padd", s.el).onclick = () => { $("#pt", s.el).insertAdjacentHTML("beforeend", `<div class="check" style="justify-content:space-between"><input type="time" value="20:00" style="border:0;background:none;font-size:17px;width:auto"><button type="button" class="btn sm danger" data-x>Remove</button></div>`); sync(); };
    s.el.addEventListener("click", (e) => { if (e.target.matches("[data-x]")) { e.target.parentElement.remove(); sync(); } });
    s.el.addEventListener("input", sync); sync();
    $("#psave", s.el).onclick = (e) => {
      const ts = [...new Set(times())].sort();
      if (!ts.length) return ($("#pe", s.el).textContent = "Add at least one time.");
      const next = { mode, times: ts, perDay: mode === "fixed" ? ts.length : Math.max(1, Math.min(ts.length, +$("#pp", s.el).value || 1)), samples: Math.max(1, Math.min(10, +$("#ps", s.el).value || 3)) };
      run(e.target, async () => { await putJson(`db/${name}/posting.json`, next, `Posting settings for ${name}`); f.cloud.posting = { ...P, ...next }; f.cloud.slots = ts; s.close(); toast("Saved. The next posting run uses the new times."); render(); });
    };
  };
  const openAccountsFor = (name) => {
    const f = folder(name), all = cache.state.accounts || [], on = new Set(f.defaultAccounts || []);
    const s = sheet("📣 Posts to", `<div class="muted small">${esc(pageName(f))}: tick the accounts its reels post to.</div>
      ${all.map((a) => `<label class="check"><input type="checkbox" value="${esc(a.key)}"${on.has(a.key) ? " checked" : ""}> <span><b>${esc(at(a))}</b> <span class="muted small">${pfName(a)}${a.profile?.followers != null ? ` · ${fmt(a.profile.followers)} followers` : ""}</span></span></label>`).join("")}
      <label class="check"><input type="checkbox" id="ast"${f.cloud?.stories !== false ? " checked" : ""}> <span><b>⭕ Also share every new reel on Stories</b><br><span class="muted small">On the ticked Instagram and Facebook accounts, right after the reel is posted. Stories disappear after 24 hours. YouTube has no Stories.</span></span></label>
      <button class="btn sm" id="aadd" type="button">➕ Add more via login</button><div class="err" id="ae"></div>`, `<button class="btn" data-close>Cancel</button><button class="btn primary" id="asave">Save</button>`);
    $("#aadd", s.el).onclick = () => startConnect();
    $("#asave", s.el).onclick = (e) => run(e.target, async () => {
      const keys = $$("input[type=checkbox]:not(#ast)", s.el).filter((i) => i.checked).map((i) => i.value), stories = $("#ast", s.el).checked;
      await changeFile("reels-hub/data/settings.json", (text) => {
        const json = JSON.parse(text);
        json.defaults = { ...json.defaults, [name]: keys }; json.stories = { ...json.stories, [name]: stories };
        return JSON.stringify(json, null, 2) + "\n";
      }, `Accounts for ${name}`);
      f.defaultAccounts = keys; f.cloud.stories = stories; s.close(); toast("Saved."); render();
    });
  };
  const openVoice = (name) => {
    const f = folder(name), lib = cache.state.voiceLibrary || [], cur = cache.state.pageVoices?.[name];
    if (!lib.length) return toast("The voice list appears after the next dashboard update (a few minutes).");
    const first = (a, b) => (b.id === cur) - (a.id === cur);
    const hi = lib.filter((v) => v.language === "hi").sort(first), other = lib.filter((v) => v.language !== "hi").sort(first);
    const row = (v) => `<label class="check voice"><input type="radio" name="vv" value="${esc(v.id)}" data-name="${esc(v.name)}"${v.id === cur ? " checked" : ""}><span class="grow" style="flex:1;min-width:0"><b>${esc(v.name)}</b><span class="muted small" style="display:block">${esc([v.gender, v.useCase?.replace(/_/g, " "), v.language].filter(Boolean).join(" · "))}${v.id === cur ? " · in use" : ""}</span></span>${v.preview ? `<button type="button" class="play" data-p="${esc(v.preview)}" aria-label="Play sample">▶</button>` : ""}</label>`;
    const s = sheet("🎙 Voice", `<div class="muted small">${esc(pageName(f))}: the voice for its next reels. Tap ▶ to hear a sample (English sample text, the reels speak Hinglish).</div>
      <h2 class="sec">Hindi</h2>${hi.map(row).join("")}${other.length ? `<h2 class="sec">Other</h2>${other.map(row).join("")}` : ""}<div class="err" id="ve"></div>`,
      `<button class="btn" data-close>Cancel</button><button class="btn primary" id="vsave">Use this voice</button>`);
    let audio = null;
    s.el.addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (!b) return; e.preventDefault(); audio?.pause(); $$(".play", s.el).forEach((x) => (x.textContent = "▶")); if (audio?.src === b.dataset.p && !audio.ended && b.dataset.on) { delete b.dataset.on; return; } audio = new Audio(b.dataset.p); audio.play(); b.textContent = "❚❚"; b.dataset.on = 1; audio.onended = () => (b.textContent = "▶"); });
    $("#vsave", s.el).onclick = (e) => { const sel = $("input[name=vv]:checked", s.el); if (!sel) return ($("#ve", s.el).textContent = "Pick a voice."); run(e.target, async () => { await putJson(`db/${name}/voice.json`, { voiceId: sel.value, name: sel.dataset.name }, `Voice for ${name}: ${sel.dataset.name}`); cache.state.pageVoices = { ...(cache.state.pageVoices || {}), [name]: sel.value }; audio?.pause(); s.close(); toast(`Voice set to ${sel.dataset.name}. The next reel uses it.`); }); };
  };

  // ---------- 🎬 a reel ----------
  const embedOf = (r) => {
    if (r.videoUrl) return `<video src="${esc(r.videoUrl)}" controls playsinline preload="metadata"${r.thumbUrl ? ` poster="${esc(r.thumbUrl)}"` : ""}></video>`;
    const yt = (r.posts || []).map((p) => p.permalink?.match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/)?.[1]).find(Boolean);
    if (yt) return `<iframe src="https://www.youtube.com/embed/${yt}?playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    const ig = (r.posts || []).map((p) => p.permalink?.match(/instagram\.com\/(?:reel|p)\/([^/?#]+)/)?.[1]).find(Boolean);
    if (ig) return `<iframe src="https://www.instagram.com/reel/${ig}/embed" allowfullscreen scrolling="no"></iframe>`;
    return `<div class="ph">${r.thumbUrl ? `<img src="${esc(r.thumbUrl)}" alt="" style="max-height:52dvh;border-radius:12px;margin:0 auto 8px">` : ""}The video isn't stored on GitHub (made on the Mac before the move).</div>`;
  };
  const openReel = (fname, id) => {
    const f = folder(fname), r = f?.reels.find((x) => x.id === id) || (() => { const q = f?.cloud?.queue?.find((x) => x.id === id); return q ? { ...q, status: "ready", queued: true, posts: [], videoUrl: `https://github.com/${repo()}/releases/download/videos/${fname}--${id}.mp4` } : null; })();
    if (!r) return toast("That reel isn't in the data yet. Refresh in a minute.");
    const m = metricsOf(r), qi = (f.cloud?.queue || []).findIndex((x) => x.id === id);
    const posts = (r.posts || []).map((p) => `<a class="row" href="${esc(p.permalink || "#")}" target="_blank" rel="noopener"><span class="ico">${pfIcon(p)}</span><span class="grow"><span class="title">${esc(at(p, p.handle || p.account?.split(":")[1] || "account"))}</span><span class="meta">${p.at ? new Date(p.at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}${p.metrics ? ` · ${fmt(p.metrics.views)} views · ${fmt(p.metrics.likes)} likes · ${fmt(p.metrics.comments)} comments` : ""}</span></span><span class="chev"></span></a>`).join("");
    const s = sheet(esc(r.title || r.id), `<div class="player">${embedOf(r)}</div>
      <div class="muted small">${esc(pageName(f))} · ${esc(r.id)}${r.seconds ? ` · ${r.seconds}s` : ""}${r.madeAt ? ` · made ${ago(r.madeAt)}` : ""}</div>
      <div class="pill ${r.status === "posted" ? "ok" : r.queued ? "busy" : "warn"}"><span class="dot"></span>${r.status === "posted" ? `Posted on ${(r.posts || []).length} account${(r.posts || []).length === 1 ? "" : "s"}` : r.queued ? `In the queue: #${qi + 1} · posts ${esc(plan(f).when(qi))}` : r.status === "no-video" ? "No video rendered" : esc(r.status)}</div>
      ${m.any ? `<div class="metrics"><div><b>${fmt(m.views)}</b><span>views</span></div><div><b>${fmt(m.likes)}</b><span>likes</span></div><div><b>${fmt(m.comments)}</b><span>comments</span></div><div><b>${fmt(m.shares + m.saved)}</b><span>shares+saves</span></div></div>` : ""}
      ${posts ? `<h2 class="sec">Where it's posted</h2><div class="list">${posts}</div>` : ""}
      ${r.caption ? `<h2 class="sec">Caption <button class="link" id="rcopy">Copy</button></h2><div class="caption">${esc(r.caption)}</div>` : ""}`,
      `${r.videoUrl ? `<button class="btn primary" id="rpost">📤 Post now</button><button class="btn" id="rstory">⭕ Story</button>` : ""}${r.videoUrl ? `<a class="btn" href="${esc(r.videoUrl)}" target="_blank" rel="noopener" download>⬇️ Video</a>` : ""}`);
    $("#rcopy", s.el)?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(r.caption); toast("Caption copied."); } catch { toast("Couldn't copy."); } });
    $("#rstory", s.el)?.addEventListener("click", () => {
      const all = (cache.state.accounts || []).filter((a) => a.platform !== "youtube"), on = new Set(f.defaultAccounts || []);
      const p = sheet("⭕ Share on Stories", `<div class="muted small">${esc(r.title)}: pick the accounts.</div>${all.map((a) => `<label class="check"><input type="checkbox" value="${esc(a.key)}"${on.has(a.key) ? " checked" : ""}> <b>${esc(at(a))}</b> <span class="muted small">${pfName(a)}</span></label>`).join("")}<div class="note">The video goes on Stories right away and disappears after 24 hours. No new reel is posted. Up to 60 seconds.</div>`, `<button class="btn" data-close>Cancel</button><button class="btn primary" id="sgo">Share</button>`);
      $("#sgo", p.el).onclick = (e) => { const keys = $$("input:checked", p.el).map((i) => i.value); if (!keys.length) return toast("Tick at least one account."); run(e.target, async () => { await dispatch("post.yml", { page: fname, reel: id, accounts: keys.join(","), story: "true" }); p.close(); s.close(); toast("Sharing on Stories. Follow it in Activity."); }); };
    });
    $("#rpost", s.el)?.addEventListener("click", () => {
      const all = cache.state.accounts || [], on = new Set(f.defaultAccounts || []);
      const p = sheet("📤 Post this reel now", `<div class="muted small">${esc(r.title)}: pick the accounts.</div>${all.map((a) => `<label class="check"><input type="checkbox" value="${esc(a.key)}"${on.has(a.key) ? " checked" : ""}> <b>${esc(at(a))}</b> <span class="muted small">${pfName(a)}</span></label>`).join("")}<div class="note">This posts right away, outside the schedule.${r.status === "posted" ? " It was posted before, so the account gets it again." : ""}</div>`, `<button class="btn" data-close>Cancel</button><button class="btn primary" id="pgo">Post</button>`);
      $("#pgo", p.el).onclick = (e) => { const keys = $$("input:checked", p.el).map((i) => i.value); if (!keys.length) return toast("Tick at least one account."); run(e.target, async () => { await dispatch("post.yml", { page: fname, reel: id, accounts: keys.join(",") }); p.close(); s.close(); toast("Posting started. Follow it in Activity."); }); };
    });
  };

  // ---------- screens ----------
  const ui = { tab: "home", page: null, reelsFolder: "all", reelsFilter: "all", reelsSort: "made", reelsQ: "", chat: "__project", pageTab: "queue" };
  const folder = (name) => cache.state?.folders.find((f) => f.name === name);
  const top = (title, back) => `<header class="top">${back ? `<button class="back" data-go="${esc(back)}">Back</button>` : ""}<div class="t ${back ? "" : "left"}">${back ? esc(title) : ""}</div>${refreshBtn()}</header>`;
  const refreshBtn = () => `<button class="icon-btn" id="refresh" aria-label="Refresh (hold for a hard refresh)" title="Tap: refresh · Hold: hard refresh"><span>↻</span></button>`;

  // ---------- ➕ new page (cloud/new-page.mjs makes the folder on GitHub) ----------
  const openNewPage = (pre = {}) => {
    const LOOKS = [["3d", "3D world"], ["quiz", "Quiz / puzzle"], ["flat", "Text and graphics"]], voices = (cache.state.voiceLibrary || []).filter((v) => v.language === "hi");
    const s = sheet("➕ New page", `<div class="muted small">Claude sets up the folder, the plan, the look and the voice. Nothing is posted until you connect an account to it.</div>
      <label class="field"><span>Page name</span><input id="nn" maxlength="40" placeholder="e.g. Kile Ka Raaz" value="${esc(pre.name || "")}"></label>
      <label class="field"><span>Instagram @handle (optional, you can create the account later)</span><input id="nh" maxlength="31" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="e.g. kilekaraaz"></label>
      <label class="field"><span>What is it about?</span><textarea id="na" maxlength="1500" placeholder="The topic, who it's for, and anything you want or don't want">${esc(pre.about || "")}</textarea></label>
      <div class="field"><span>Look</span><div class="seg" id="nl">${LOOKS.map(([k, t]) => `<button type="button" data-l="${k}" class="${k === (pre.look || "3d") ? "on" : ""}">${t}</button>`).join("")}</div></div>
      <label class="field"><span>Voice (change it any time)</span><select id="nv"><option value="">Same as Gyaan Ka Dhamaka</option>${voices.map((v) => `<option value="${esc(v.id)}">${esc(v.name)}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" id="nf" checked> Make the first reel straight after</label><div class="err" id="ne"></div>`, `<button class="btn" data-close>Cancel</button><button class="btn primary" id="ngo">Create page</button>`);
    let look = pre.look || "3d";
    $$("#nl button", s.el).forEach((b) => (b.onclick = () => { look = b.dataset.l; $$("#nl button", s.el).forEach((x) => x.classList.toggle("on", x === b)); }));
    $("#ngo", s.el).onclick = (e) => {
      const name = $("#nn", s.el).value.trim(), handle = $("#nh", s.el).value.trim().replace(/^@/, "").toLowerCase(), about = $("#na", s.el).value.trim(), er = $("#ne", s.el), v = $("#nv", s.el);
      const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), base = [slug(name), slug(handle)].find((x) => x.length >= 3);
      if (name.length < 3) return (er.textContent = "Give the page a name.");
      if (handle && !/^[a-z0-9._]{3,30}$/.test(handle)) return (er.textContent = "A handle has only English letters, numbers, dots and underscores.");
      if (!base) return (er.textContent = "The name is in Hindi letters, so add an @handle in English letters too.");
      if (cache.state.folders.some((f) => f.name === `${base}-studio`)) return (er.textContent = "You already have a page with that name.");
      if (about.length < 10) return (er.textContent = "Say in a line or two what the page is about.");
      run(e.target, async () => { await dispatch("new-page.yml", { name, handle, about, style: look, voice: v.value, voiceName: v.value ? v.selectedOptions[0].textContent : "", first: String($("#nf", s.el).checked) }); s.close(); toast("Creating the page. It shows up on Home in about 5 minutes.", 8000); go("home"); });
    };
  };
  // Pages being created, or that didn't finish today (until one with the same name does).
  const newPageCards = () => {
    const seen = new Set();
    return cache.runs.filter((r) => r.name === "New page" && r.head_branch === BRANCH).map((r) => {
      const name = (r.display_title || "").replace(/^New page · /, ""), t = Date.parse(r.updated_at || r.run_started_at), done = r.status === "completed", ok = r.conclusion === "success";
      if (seen.has(name)) return "";
      seen.add(name);
      if (r.conclusion === "cancelled" || Date.now() - t > 864e5 || (ok && (Date.now() - t > 15 * 60000 || cache.state.folders.some((f) => pageName(f) === name)))) return "";
      const bad = done && !ok;
      return `<div class="card"><b>${esc(name)}</b><div class="pill ${bad ? "bad" : "busy"}"><span class="dot"></span>${bad ? "Couldn't create this page" : done ? "Created. It shows up here in a minute or two" : `Creating the page · ${ago(r.run_started_at).replace(" ago", "")}`}</div>${bad ? `<div class="qa"><a class="btn sm" href="${esc(r.html_url)}" target="_blank" rel="noopener">See why</a><button class="btn sm primary" data-newpage="1">Try again</button></div>` : ""}</div>`;
    }).join("");
  };

  // ---------- 💡 pages you could start (cloud/ideas.mjs; view counts come from the reels themselves) ----------
  const ideasLeft = () => (cache.ideas?.ideas || []).filter((i) => !cache.hidden.some((h) => h.id === i.id));
  const ideaProof = (i) => i.because.map((b) => { const r = folder(b.folder)?.reels.find((x) => x.id === b.reelId); return r && { title: r.title, page: pageName(folder(b.folder)), views: (r.posts || []).reduce((n, p) => n + (p.metrics?.views || 0), 0) }; }).filter(Boolean);
  const LIKELY = { high: ["Strong signs", "ok"], medium: ["Some signs", "warn"], low: ["A gamble", "bad"] };
  const homeIdeas = () => {
    const list = ideasLeft(), busy = cache.runs.some((r) => r.name === "Page ideas" && r.status !== "completed");
    return `<div class="ideas-head"><h2 class="sec">💡 Pages you could start</h2><button class="btn sm" id="newideas"${busy ? " disabled" : ""}>${busy ? "Finding…" : "New ideas"}</button></div>
      <p class="sub">${busy ? "Claude is studying your reels and the web. Takes a few minutes." : cache.ideas ? `From ${cache.ideas.reelsRead} of your reels · ${ago(cache.ideas.at)} · new ones every Sunday` : "Based on how your reels do. Tap New ideas to get the first ones."}</p>
      ${list.slice(0, 3).map((i) => { const p = ideaProof(i)[0]; return `<div class="card tap" data-pageidea="${esc(i.id)}"><div class="pc-head"><div class="grow"><b>${esc(i.name)}</b><span class="muted small">${esc(i.topic)}</span></div><span class="chev muted" style="font-size:24px">›</span></div>
        ${p ? `<div class="pc-next">📈 Based on “${esc(p.title)}” · <b>${fmt(p.views)}</b> views</div>` : ""}
        <div class="qa"><button class="btn sm" data-pageidea="${esc(i.id)}">See why</button><button class="btn sm" data-hideidea="${esc(i.id)}">Not for me</button></div></div>`; }).join("")}
      ${cache.ideas && !list.length && !busy ? `<div class="card muted">No ideas left. Tap New ideas for more.</div>` : ""}`;
  };
  const hideIdea = (id) => {
    const i = cache.ideas?.ideas.find((x) => x.id === id);
    if (!i || cache.hidden.some((h) => h.id === id)) return;
    cache.hidden = [...cache.hidden, { id, name: i.name, at: new Date().toISOString() }].slice(-200); cache.ideasAt = Date.now(); render();
    putJson("db/page-ideas-hidden.json", { hidden: cache.hidden }, "Turned down a page idea").then(() => toast("Okay, that one won't come back."), (e) => toast(`Couldn't save that: ${e.message}`));
  };
  const openPageIdea = (id) => {
    const i = cache.ideas?.ideas.find((x) => x.id === id); if (!i) return;
    const [likely, cls] = LIKELY[i.confidence] || LIKELY.low, src = i.source.match(/^https:\/\/(?:www\.)?([^/]+)/)?.[1];
    const s = sheet(`💡 ${esc(i.name)}`, `<p>${esc(i.topic)}</p><span class="pill ${cls}"><span class="dot"></span>${likely}</span>
      <h3>Why it could grow</h3><p>${esc(i.why)}</p>
      <h3>Your reels behind this</h3><div class="list">${ideaProof(i).map((p) => `<div class="row"><span class="grow"><span class="title">${esc(p.title)}</span><span class="meta">${esc(p.page)}</span></span><b>${fmt(p.views)} views</b></div>`).join("")}</div>
      <h3>Demand right now</h3><p>${esc(i.demand)}${src ? ` <a href="${esc(i.source)}" target="_blank" rel="noopener">${esc(src)}</a>` : ""}</p>
      <h3>How the reels look</h3><p>${esc(i.format)}</p>
      <h3>First 3 reels</h3><ol>${i.firstReels.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      <h3>What could go wrong</h3><p>${esc(i.risk)}</p>`, `<button class="btn" id="inot">Not for me</button><button class="btn" id="iplan">💬 Plan it</button><button class="btn primary" id="istart">➕ Create</button>`);
    $("#istart", s.el).onclick = () => { s.close(); openNewPage({ name: i.name, about: `${i.topic}. How the reels look: ${i.format}. First reels: ${i.firstReels.join("; ")}.`, look: /3d/i.test(`${i.name} ${i.topic} ${i.format}`) ? "3d" : /quiz|puzzle|timer|guess/i.test(i.format) ? "quiz" : "flat" }); };
    $("#inot", s.el).onclick = () => { s.close(); hideIdea(id); };
    $("#iplan", s.el).onclick = () => { s.close(); ui.chat = "__project"; chatState.view = null; go("chat/__project"); setTimeout(() => { if ($("#cmsg")) $("#cmsg").value = `I want to start a new page: "${i.name}" (${i.topic}). Make me a simple plan: 3 name and @handle options, how the reels should look, the first 10 reel ideas, and exactly what I need to do to set it up. Don't create anything yet.`; }, 600); };
  };

  const screenHome = () => {
    const s = cache.state, fs = s.folders;
    const running = fs.filter((f) => making(f)?.state === "running").length + cache.runs.filter((r) => r.name.startsWith("Post reels") && r.status !== "completed").length;
    const queued = fs.reduce((n, f) => n + (f.cloud?.queue?.length || 0), 0);
    const pt = fs.reduce((a, f) => { const p = plan(f); a[0] += p.postedToday; a[1] += p.connected ? p.today.length : 0; return a; }, [0, 0]);
    const hour = istHour(new Date().toISOString()), hi = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const alerts = fs.filter((f) => making(f)?.state === "failed" || (plan(f).connected && !(f.cloud?.queue?.length)));
    return `${top("")}<main><h1 class="big">${hi}</h1><p class="sub">${fs.length} pages · updated ${ago(s.cloud?.builtAt)}${s.cloudError ? ` · <span class="bad-t">${esc(s.cloudError)}</span>` : ""}</p>
      <div class="tiles"><button class="tile" data-go="activity"><b>${running}</b><span>running now</span></button><button class="tile" data-go="reels" data-filter="queue"><b>${queued}</b><span>ready to post</span></button><div class="tile"><b>${pt[0]}/${pt[1]}</b><span>posted today</span></div></div>
      ${alerts.length ? `<h2 class="sec">Needs you</h2>${alerts.map((f) => { const m = making(f); return `<div class="card"><div class="pc-head">${avatar(f)}<div class="grow"><b>${esc(pageName(f))}</b><span class="muted small">${m?.state === "failed" ? esc(m.text) : "Queue is empty"}</span></div><button class="btn sm primary" data-make="${esc(f.name)}">${m?.state === "failed" ? "Try again" : "Make one"}</button></div></div>`; }).join("")}` : ""}
      <h2 class="sec">Pages <button class="link" data-newpage="1">＋ New page</button></h2>
      ${fs.map((f) => { const q = f.cloud?.queue?.length || 0, p = plan(f), acc = (s.accounts || []).find((a) => (f.defaultAccounts || []).includes(a.key) && a.platform === "instagram"); return `<div class="card tap" data-page="${esc(f.name)}">
        <div class="pc-head">${avatar(f)}<div class="grow"><b>${esc(pageName(f))}</b><span class="muted small">${acc ? `@${esc(acc.handle)} · ${fmt(acc.profile?.followers)} followers` : esc(f.handle ? "@" + f.handle : "")}</span></div><span class="chev muted" style="font-size:24px">›</span></div>
        <div class="pc-next">⏰ ${nextText(f)}</div>
        <div class="pc-stats"><span>📦 ${q} in queue${q && p.connected ? ` · lasts ~${Math.max(1, Math.ceil(q / (p.P.perDay || 1)))} day${Math.ceil(q / (p.P.perDay || 1)) > 1 ? "s" : ""}` : ""}</span><span>✅ ${p.postedToday}/${p.today.length || p.P.perDay} today</span></div>
        ${statusPill(f)}
        <div class="qa"><button class="btn sm" data-make="${esc(f.name)}">⚡ Make</button><button class="btn sm" data-postnext="${esc(f.name)}"${q ? "" : " disabled"}>📤 Post</button><button class="btn sm" data-chatto="${esc(f.name)}">💬 Chat</button></div></div>`; }).join("")}
      ${newPageCards()}
      <button class="btn full" data-newpage="1">➕ New page</button>
      ${homeIdeas()}
    </main>`;
  };

  const screenPage = (name) => {
    const f = folder(name);
    if (!f) return `${top("Page", "home")}<main><div class="empty">That page isn't in the data.</div></main>`;
    const c = f.cloud || {}, p = plan(f), m = making(f), acc = (cache.state.accounts || []).filter((a) => (f.defaultAccounts || []).includes(a.key));
    const ig = acc.find((a) => a.platform === "instagram");
    const voice = (cache.state.voiceLibrary || []).find((v) => v.id === cache.state.pageVoices?.[name]);
    const posted = f.reels.filter((r) => r.status === "posted").sort((a, b) => lastPostAt(b) - lastPostAt(a));
    const views = posted.map((r) => metricsOf(r)).filter((x) => x.any).map((x) => x.views);
    const t = p.t, P = p.P;
    const modeText = t.mode === "fixed" ? `Posting ${P.perDay}× a day at fixed times` : t.mode === "best" ? `Best time${P.perDay > 1 ? "s" : ""}: <b>${[].concat(t.best || []).join(", ")}</b> · re-tests every ${c.exploreEvery}th day` : `Testing ${P.times.length} times · ${P.perDay}× a day · ${P.samples} posts per time`;
    const slots = (c.slots || []).map((s) => { const v = t.summary?.[s] || {}; return `<div class="slot${[].concat(t.best || []).includes(s) ? " best" : ""}${p.today.includes(s) ? " today" : ""}${p.done.includes(s) ? " done" : ""}"><b>${s}</b><span>${t.mode === "fixed" ? (p.done.includes(s) ? "✓ posted" : p.today.includes(s) ? "today" : "") : `${v.median != null ? fmt(v.median) + " views" : "no data"}`}</span>${t.mode === "fixed" ? "" : `<span style="display:block">${v.n || 0}/${P.samples} tested</span>`}</div>`; }).join("");
    const queue = (c.queue || []).map((q, i) => `<button class="row" data-reel="${esc(name)}|${esc(q.id)}">${q.thumbUrl ? `<img class="thumb" src="${esc(q.thumbUrl)}" alt="" loading="lazy">` : `<span class="thumb ph">🎬</span>`}<span class="grow"><span class="title">${i + 1}. ${esc(q.title)}</span><span class="meta">📅 ${esc(p.when(i))}${q.seconds ? ` · ${q.seconds}s` : ""}</span><span class="meta">made ${ago(q.madeAt)}</span></span><span class="chev"></span></button>`).join("");
    const film = (c.film || []).map((x) => `<details class="film"><summary>${esc(x.title)}<div class="muted small">${esc(x.file.replace(/\.md$/, ""))}</div></summary><div class="txt">${esc(x.text.replace(/^#.*\n/, "").trim())}</div></details>`).join("");
    const postedRows = posted.slice(0, 30).map((r) => { const mm = metricsOf(r); return `<button class="row" data-reel="${esc(name)}|${esc(r.id)}">${r.thumbUrl ? `<img class="thumb" src="${esc(r.thumbUrl)}" alt="" loading="lazy">` : `<span class="thumb ph">🎬</span>`}<span class="grow"><span class="title">${esc(r.title || r.id)}</span><span class="meta">${lastPostAt(r) ? ago(lastPostAt(r)) : ""}${mm.any ? ` · ${fmt(mm.views)} views · ${fmt(mm.likes)} ♥ · ${fmt(mm.comments)} 💬` : ""}</span></span><span class="chev"></span></button>`; }).join("");
    const stagesBar = m?.state === "running" ? `<div class="steps-bar">${STAGES.map((_, i) => `<i class="${i <= m.n ? "d" : ""}"></i>`).join("")}</div>` : "";
    return `${top(pageName(f), "home")}<main>
      <div class="pc-head" style="margin:6px 0 4px">${avatar(f, "lg")}<div class="grow"><h1 class="big" style="font-size:26px">${esc(pageName(f))}</h1><div class="muted small">${ig ? `@${esc(ig.handle)} · ${fmt(ig.profile?.followers)} followers` : "No Instagram account yet"}${acc.length > 1 ? ` · +${acc.length - 1} more` : ""}</div></div></div>
      ${statusPill(f)}${stagesBar}
      ${m?.state === "running" ? `<div class="qa"><button class="btn sm danger" data-cancel="${m.runId}">Cancel this reel</button></div>` : m?.state === "failed" ? `<div class="qa"><button class="btn sm primary" data-make="${esc(name)}">Try again</button>${m.url ? `<a class="btn sm" href="${esc(m.url)}" target="_blank" rel="noopener">See what happened</a>` : ""}</div>` : ""}
      <div class="tiles four" style="margin-top:14px"><div class="tile"><b>${c.queue?.length || 0}</b><span>in queue</span></div><div class="tile"><b>${posted.length}</b><span>posted</span></div><div class="tile"><b>${fmt(views.reduce((a, b) => a + b, 0))}</b><span>views</span></div><div class="tile"><b>${fmt(med(views))}</b><span>median</span></div></div>
      <h2 class="sec">Do</h2>
      <div class="actions">
        <button class="act" data-make="${esc(name)}"><span class="i">⚡</span>Make next</button>
        <button class="act" data-idea="${esc(name)}"><span class="i">✍️</span>From an idea</button>
        <button class="act${c.auto ? " on" : ""}" data-auto="${esc(name)}"><span class="i">🔁</span>${c.auto ? `Auto ${c.auto.done}/${c.auto.total} · Stop` : "Auto make"}</button>
        <button class="act" data-postnext="${esc(name)}"${c.queue?.length ? "" : " disabled"}><span class="i">📤</span>Post next now</button>
        <button class="act" data-posting="${esc(name)}"><span class="i">⏰</span>Posting times</button>
        <button class="act" data-voice="${esc(name)}"><span class="i">🎙</span>${voice ? esc(voice.name.split(/\s[-–]\s/)[0]) : "Voice"}</button>
        <button class="act" data-accounts="${esc(name)}"><span class="i">📣</span>Posts to</button>
        <button class="act" data-chatto="${esc(name)}"><span class="i">💬</span>Chat</button>
        <button class="act" data-analytics="${esc(name)}"><span class="i">📈</span>Analytics</button>
      </div>
      <h2 class="sec">⏰ ${nextText(f)}</h2><div class="muted small" style="margin:-4px 2px 8px">${modeText} · median Instagram views at 24 h</div><div class="slots">${slots}</div>
      ${(f.suggestions || []).length ? `<div class="note">💡 ${f.suggestions.map(esc).join("<br>💡 ")}</div>` : ""}
      <div class="seg" style="margin-top:16px">${[["queue", `Queue ${c.queue?.length || 0}`], ...(c.film?.length ? [["film", `🎥 Film ${c.film.length}`]] : []), ["posted", `Posted ${posted.length}`]].map(([k, l]) => `<button data-ptab="${k}" class="${ui.pageTab === k ? "on" : ""}">${l}</button>`).join("")}</div>
      ${ui.pageTab === "film" && film ? `<div class="muted small" style="margin:0 2px 8px">Scripts for your face reels. New ones every Saturday night. Film them Sunday.</div>${film}`
        : ui.pageTab === "posted" ? (postedRows ? `<div class="list">${postedRows}</div>${posted.length > 30 ? `<button class="btn full" data-go="reels" data-folder="${esc(name)}">See all ${posted.length}</button>` : ""}` : `<div class="empty">Nothing posted yet.</div>`)
        : (queue ? `<div class="list">${queue}</div>` : `<div class="empty">The queue is empty.<br>A reel is made every night at 01:00, or tap ⚡ Make next.</div>`)}
    </main>`;
  };

  const screenReels = () => {
    const s = cache.state;
    let items = [];
    for (const f of s.folders) if (ui.reelsFolder === "all" || ui.reelsFolder === f.name) {
      for (const r of f.reels) items.push({ f, r, m: metricsOf(r), made: Date.parse(r.madeAt) || 0, posted: lastPostAt(r) });
      for (const q of f.cloud?.queue || []) if (!f.reels.some((r) => r.id === q.id)) items.push({ f, r: { ...q, status: "ready", queued: true, posts: [] }, m: metricsOf({}), made: Date.parse(q.madeAt) || 0, posted: 0 });
    }
    const counts = { all: items.length, queue: items.filter((x) => x.r.queued).length, posted: items.filter((x) => x.r.status === "posted").length, other: items.filter((x) => !x.r.queued && x.r.status !== "posted").length };
    if (ui.reelsFilter === "queue") items = items.filter((x) => x.r.queued);
    if (ui.reelsFilter === "posted") items = items.filter((x) => x.r.status === "posted");
    if (ui.reelsFilter === "other") items = items.filter((x) => !x.r.queued && x.r.status !== "posted");
    const q = ui.reelsQ.trim().toLowerCase();
    if (q) items = items.filter((x) => `${x.r.title} ${x.r.id} ${x.r.caption || ""}`.toLowerCase().includes(q));
    const by = { made: (a, b) => b.made - a.made, posted: (a, b) => b.posted - a.posted, oldest: (a, b) => (a.posted || 9e15) - (b.posted || 9e15), views: (a, b) => b.m.views - a.m.views, likes: (a, b) => b.m.likes - a.m.likes, comments: (a, b) => b.m.comments - a.m.comments, eng: (a, b) => (b.m.views ? (b.m.likes + b.m.comments + b.m.shares + b.m.saved) / b.m.views : 0) - (a.m.views ? (a.m.likes + a.m.comments + a.m.shares + a.m.saved) / a.m.views : 0), title: (a, b) => String(a.r.title).localeCompare(String(b.r.title)) };
    items.sort(by[ui.reelsSort] || by.made);
    const tot = items.reduce((a, x) => ({ v: a.v + x.m.views, l: a.l + x.m.likes, c: a.c + x.m.comments }), { v: 0, l: 0, c: 0 });
    return `${top("")}<main><h1 class="big">Reels</h1><p class="sub">${items.length} shown · ${fmt(tot.v)} views · ${fmt(tot.l)} likes · ${fmt(tot.c)} comments</p>
      <div class="chips"><button class="chip${ui.reelsFolder === "all" ? " on" : ""}" data-rf="all">All pages</button>${s.folders.map((f) => `<button class="chip${ui.reelsFolder === f.name ? " on" : ""}" data-rf="${esc(f.name)}">${esc(pageName(f))}</button>`).join("")}</div>
      <div class="seg">${[["all", "All"], ["queue", "Queue"], ["posted", "Posted"], ["other", "Not ready"]].map(([k, l]) => `<button data-rs="${k}" class="${ui.reelsFilter === k ? "on" : ""}">${l} ${counts[k]}</button>`).join("")}</div>
      <div style="display:flex;gap:8px"><input class="search" id="rq" type="search" placeholder="Search titles and captions" value="${esc(ui.reelsQ)}" style="flex:1">
      <select class="sel" id="rsort" style="margin-bottom:10px">${[["made", "Newest made"], ["posted", "Recently posted"], ["oldest", "Oldest posted"], ["views", "Most views"], ["likes", "Most likes"], ["comments", "Most comments"], ["eng", "Best engagement"], ["title", "Title A–Z"]].map(([k, l]) => `<option value="${k}"${ui.reelsSort === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
      ${items.length ? `<div class="grid">${items.slice(0, 240).map(({ f, r, m }) => `<button class="gi" data-reel="${esc(f.name)}|${esc(r.id)}">${r.thumbUrl ? `<img src="${esc(r.thumbUrl)}" alt="" loading="lazy">` : `<span class="ph">🎬<small>${esc(r.title || r.id)}</small></span>`}${r.queued ? `<span class="badge q">Queue</span>` : r.status !== "posted" ? `<span class="badge n">Not ready</span>` : ""}<span class="views">${m.any ? `▶ ${fmt(m.views)}` : esc(String(r.title || "").slice(0, 22))}</span></button>`).join("")}</div>` : `<div class="empty">No reels match.</div>`}
    </main>`;
  };

  // ---------- 💬 chat ----------
  const chatPending = (f) => { try { return JSON.parse(localStorage.getItem(`cloud.chat.${f}`) || "[]"); } catch { return []; } };
  const setChatPending = (f, list) => localStorage.setItem(`cloud.chat.${f}`, JSON.stringify(list));
  const chatState = { file: new Map(), runs: { at: 0, list: [] }, view: null };
  const CHAT_STEP = { "Install Claude Code": "Starting Claude on GitHub", "Claude replies": "Claude is reading the files and replying", "Save the reply and any changes": "Saving the reply and changes" };
  const chatRuns = async () => { if (Date.now() - chatState.runs.at < 4000) return chatState.runs.list; const j = await gh(`/actions/workflows/chat.yml/runs?per_page=20`).catch(() => ({ workflow_runs: [] })); chatState.runs = { at: Date.now(), list: j.workflow_runs || [] }; return chatState.runs.list; };
  const chatHistory = async (scope) => {
    let file = { turns: [] };
    const c = chatState.file.get(scope);
    if (c && Date.now() - c.at < 4000) file = c.file;
    else { try { file = await gh(`/contents/db/chat/${scope}.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } }); } catch {} chatState.file.set(scope, { at: Date.now(), file }); }
    const turns = (file.turns || []).filter((t) => t.at > (file.resetAt || 0)).map((t) => ({ user: t.user, at: t.at, done: true, steps: t.steps || [], error: t.error, text: (t.text || "") + (t.changed?.length ? `\n\nChanged and saved: ${t.changed.join(", ")}` : "") }));
    const have = new Set((file.turns || []).map((t) => t.id));
    const keep = [];
    for (const p of chatPending(scope).filter((p) => !have.has(p.id))) {
      const runs = await chatRuns(); const r = runs.find((x) => x.display_title?.endsWith(` ${p.id}`));
      let step = "Waiting for GitHub to start", error = null;
      if (r?.status === "completed") { if (r.conclusion === "success") { step = "Saving the reply"; chatState.file.delete(scope); if (Date.now() - Date.parse(r.updated_at) > 180000) error = "The reply was saved but couldn't be read. Refresh."; } else error = r.conclusion === "cancelled" ? "Stopped." : `GitHub couldn't finish this reply (${r.conclusion}).`; }
      else if (r?.status === "in_progress") { const j = await gh(`/actions/runs/${r.id}/jobs`).catch(() => ({ jobs: [] })); step = CHAT_STEP[j.jobs?.[0]?.steps?.find((x) => x.status === "in_progress")?.name] || "Starting Claude on GitHub"; }
      else if (!r && Date.now() - p.at > 10 * 60000) error = "GitHub never started this reply. Send it again.";
      if (error) { turns.push({ user: p.user, at: p.at, done: true, steps: [], text: "", error }); continue; }
      keep.push(p); turns.push({ user: p.user, at: p.at, done: false, steps: [`${step}… (${Math.max(0, Math.round((Date.now() - p.at) / 60000))} min)`], text: "" });
    }
    setChatPending(scope, keep);
    turns.sort((a, b) => a.at - b.at);
    return { turns, running: turns.some((t) => !t.done) };
  };
  const md = (t) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const screenChat = () => {
    const s = cache.state, scope = ui.chat, h = chatState.view;
    const f = folder(scope);
    const sugg = scope === "__project" ? ["How are all the pages doing this week?", "Which page should get more reels, and why?", "Change the nightly make time to 02:00"] : ["Write 3 hook ideas for the next reels", "What worked best last week? Update the strategy", "Make the captions shorter from now on"];
    return `${top("")}<main class="chat-main"><h1 class="big">Chat</h1><p class="sub">Ask Claude to change skills, strategy or anything in ${scope === "__project" ? "the whole project" : esc(pageName(f))}. Each reply takes 1–3 min.</p>
      <div class="chips"><button class="chip${scope === "__project" ? " on" : ""}" data-cs="__project">🧠 Whole project</button>${s.folders.map((x) => `<button class="chip${scope === x.name ? " on" : ""}" data-cs="${esc(x.name)}">${esc(pageName(x))}</button>`).join("")}</div>
      <div class="chat-wrap" id="chatlog">${!h ? `<div class="empty">Loading…</div>` : h.turns.length ? h.turns.map((t) => `<div class="msg me">${esc(t.user)}</div>${t.done ? (t.error ? `<div class="msg ai err">${esc(t.error)}</div>` : `<div class="msg ai">${md(t.text || "(no reply)")}${t.steps?.length ? `<div class="steps">${t.steps.slice(-4).map(esc).join(" · ")}</div>` : ""}</div>`) : `<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span><div class="steps">${esc(t.steps[0] || "")}</div></div>`}`).join("")
        : `<div class="suggest">${sugg.map((x) => `<button data-sugg="${esc(x)}">${esc(x)}</button>`).join("")}</div>`}</div>
      ${h?.turns.length ? `<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">${h.running ? `<button class="btn sm danger" id="cstop">Stop</button>` : ""}<button class="btn sm" id="cnew">New chat</button></div>` : ""}
    </main><div class="composer"><textarea id="cmsg" rows="1" placeholder="Message Claude…"></textarea><button class="btn primary" id="csend"${h?.running ? " disabled" : ""}>Send</button></div>`;
  };
  const loadChat = async () => { try { chatState.view = await chatHistory(ui.chat); } catch (e) { chatState.view = { turns: [], running: false }; toast(e.message); } if (ui.tab === "chat") { const draft = $("#cmsg")?.value || ""; render(); if ($("#cmsg")) $("#cmsg").value = draft; window.scrollTo(0, document.body.scrollHeight); } };
  const sendChat = async (text) => {
    text = String(text || "").trim(); if (!text) return;
    if (chatState.view?.running) return toast("Claude is still replying. Wait, or press Stop.");
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    await dispatch("chat.yml", { scope: ui.chat, message: text, turn: id });
    setChatPending(ui.chat, [...chatPending(ui.chat), { id, user: text, at: Date.now() }]);
    await loadChat();
  };

  // ---------- 📋 activity ----------
  const screenActivity = () => {
    const s = cache.state, out = [];
    for (const { run, job } of makeJobs()) {
      const f = folder(job.name), rec = f?.cloud?.makeRuns?.find((m) => m.runUrl?.endsWith(`/runs/${run.id}`));
      const state = job.status !== "completed" ? "running" : job.conclusion === "success" ? "done" : job.conclusion === "cancelled" ? "cancelled" : "failed";
      const st = (job.steps || []).find((x) => x.status === "in_progress")?.name;
      out.push({ at: Date.parse(job.completed_at || job.started_at || run.run_started_at), state, ico: "🎬", title: `${f ? pageName(f) : job.name}: ${rec?.reelId || (state === "running" ? "making a reel" : "reel")}`, meta: state === "running" ? (STEP[st]?.[1] || "Setting up the machine") : state === "failed" ? rec?.error || "Didn't finish" : state === "done" ? `Made ${rec?.reelId || "a reel"}` : "Cancelled", runId: run.id, url: run.html_url });
    }
    for (const r of cache.runs.filter((x) => !x.name.startsWith("Make reels") && x.status !== "completed")) out.push({ at: Date.parse(r.run_started_at), state: "running", ico: r.name.startsWith("Post") ? "📤" : r.name.startsWith("Chat") ? "💬" : r.name === "Clock" ? "⏱" : "🔄", title: r.display_title || r.name, meta: r.name === "Clock" ? "Keeps the schedule running (always on)" : "Running", runId: r.name === "Clock" ? null : r.id, url: r.html_url, hide: r.name === "Clock" || r.name.startsWith("pages") });
    for (const f of s.folders) for (const p of f.cloud?.posts || []) for (const r of p.results || []) out.push({ at: Date.parse(r.at || p.postedAt), state: r.permalink ? "done" : "failed", ico: pfIcon(r), title: `${pageName(f)}: ${p.title}`, meta: r.permalink ? `Posted to ${at(r)}${p.slot === "manual" ? " (by hand)" : p.slot ? ` at ${p.slot}` : ""}` : `${at(r)}: ${r.error}`, link: r.permalink, reel: `${f.name}|${p.id}` });
    for (const f of s.folders) {
      for (const p of f.cloud?.posts || []) for (const r of p.results || []) if (r.story) out.push({ at: Date.parse(r.story.at), state: r.story.permalink ? "done" : "failed", ico: "⭕", title: `${pageName(f)}: ${p.title}`, meta: r.story.permalink ? `On ${at(r)}'s Stories` : `Story on ${at(r)}: ${r.story.error}`, link: r.story.permalink, reel: `${f.name}|${p.id}` });
      for (const x of f.cloud?.postRuns || []) if (x.kind === "story") out.push({ at: Date.parse(x.at), state: x.ok ? "done" : "failed", ico: "⭕", title: `${pageName(f)}: ${x.reelId}`, meta: x.ok ? `Shared on Stories: ${(x.handles || []).join(", ")}` : `Story: ${x.error}`, url: x.runUrl, reel: `${f.name}|${x.reelId}` });
    }
    const list = out.filter((x) => !x.hide).sort((a, b) => (b.state === "running") - (a.state === "running") || b.at - a.at).slice(0, 80);
    const color = { running: "busy-t", done: "ok-t", failed: "bad-t", cancelled: "muted" };
    const label = { running: "Running", done: "Done", failed: "Failed", cancelled: "Cancelled" };
    return `${top("")}<main><h1 class="big">Activity</h1><p class="sub">Reels being made, posts going out, and what happened.</p>
      ${list.length ? `<div class="list">${list.map((x) => `<div class="row" ${x.reel ? `data-reel="${esc(x.reel)}"` : ""}><span class="ico">${x.ico}</span><span class="grow"><span class="title">${esc(x.title)}</span><span class="meta"><b class="${color[x.state]}">${label[x.state]}</b> · ${ago(x.at)} · ${esc(x.meta)}</span></span>${x.state === "running" && x.runId ? `<button class="btn sm danger" data-cancel="${x.runId}">Stop</button>` : x.link ? `<a class="btn sm" href="${esc(x.link)}" target="_blank" rel="noopener">Open</a>` : x.state === "failed" && x.url ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">Why</a>` : ""}</div>`).join("")}</div>` : `<div class="empty">Nothing yet.</div>`}
    </main>`;
  };

  // ---------- ☰ more: analytics, limits, accounts, settings ----------
  const limBar = (used, limit, label, note = "") => { const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0; return `<div class="lim"><div class="lt"><span>${label}</span><b>${limit ? `${fmt(limit - used)}${/\(%\)/.test(label) ? "%" : ""} left` : "Unlimited"}</b></div>${limit ? `<div class="bar ${pct >= 90 ? "hot" : pct >= 70 ? "warm" : ""}"><i style="width:${pct}%"></i></div>` : ""}<div class="muted small">${limit ? `${fmt(used)} of ${fmt(limit)} used` : `${fmt(used)} used`}${note ? ` · ${note}` : ""}</div></div>`; };
  const screenLimits = () => {
    const L = cache.state.limits;
    if (!L) return `${top("Limits", "more")}<main><div class="empty">Limits are read with each dashboard update. Check back in a few minutes.</div></main>`;
    const g = L.github || {}, c = L.claude || {}, rl = c.rateLimit, err = (x) => x?.error ? `<div class="bad-t small">Couldn't read: ${esc(x.error)}</div>` : "";
    const win = (w, l) => `<div class="lim"><div class="lt"><span>${l}</span><b>${fmt(w?.runs || 0)} runs</b></div><div class="muted small">${fmt(w?.minutes || 0)} min · ${fmt(w?.tokens || 0)} tokens${w?.apiValueUsd ? ` · worth $${w.apiValueUsd} at API prices (in your plan)` : ""}</div></div>`;
    const rlPct = (k) => rl?.unifiedWindows?.[k]?.utilization;
    return `${top("Limits", "more")}<main><h1 class="big">Limits</h1><p class="sub">Updated ${until(L.at)}. Nothing is stopped automatically when a limit runs out.</p>
      <div class="card"><h3>🤖 Claude (your plan)</h3>${err(c)}${rl ? `<div class="lim"><div class="lt"><span>${rl.status === "allowed" ? "✅ Within the limit" : rl.status === "allowed_warning" ? "⚠️ Close to the limit" : "⛔ Limit reached"}</span></div>${rlPct("five_hour") != null ? limBar(Math.round(rlPct("five_hour") * 100), 100, "5-hour window (%)", rl.unifiedWindows.five_hour.resetsAt ? `resets ${until(new Date(rl.unifiedWindows.five_hour.resetsAt * 1000).toISOString())}` : "") : ""}${rlPct("seven_day") != null ? limBar(Math.round(rlPct("seven_day") * 100), 100, "7-day window (%)", rl.unifiedWindows.seven_day.resetsAt ? `resets ${until(new Date(rl.unifiedWindows.seven_day.resetsAt * 1000).toISOString())}` : "") : ""}</div>` : `<div class="muted small">No limit warnings so far.</div>`}${win(c.last5h, "Last 5 hours")}${win(c.today, "Last 24 hours")}${win(c.week, "Last 7 days")}</div>
      <div class="card"><h3>🐙 GitHub</h3>${err(g)}${limBar(g.minutesUsed || 0, g.minutesLimit, "Actions minutes this month", g.public ? "free and unlimited (public repo)" : "")}${limBar(g.cacheMB || 0, g.cacheLimitMB, "Build cache (MB)", "old caches clear themselves")}${limBar(g.repoMB || 0, g.repoSoftLimitMB, "Repo size (MB)")}<div class="lim"><div class="lt"><span>Videos stored</span><b>${fmt(g.videos)} · ${fmt(g.videosMB)} MB</b></div><div class="muted small">No total limit (2 GB per file)</div></div><div class="lim"><div class="lt"><span>Runs this month</span><b>${fmt(g.runs)}</b></div><div class="muted small">${Object.entries(g.byWorkflow || {}).filter(([k]) => !/^Connect account /.test(k)).map(([k, v]) => `${esc(k)}: ${v.runs}${v.failed ? ` (${v.failed} failed)` : ""}`).join(" · ")}</div></div></div>
      <div class="card"><h3>📸 Instagram</h3>${(L.instagram || []).map((a) => a.error ? `<div class="lim"><b>@${esc(a.handle)}</b>${err(a)}</div>` : limBar(a.used || 0, a.limit || 50, `@${esc(a.handle)} posts`, `per ${a.windowHours || 24} h`)).join("") || `<div class="muted small">No accounts.</div>`}</div>
      <div class="card"><h3>▶️ YouTube</h3>${(L.youtube || []).map((p) => limBar(p.unitsUsed, p.unitsLimit, `Upload quota · ${p.accounts.map(esc).join(", ")}`, `about ${p.uploadsLeft} uploads left today · resets ${esc(p.resets)}`)).join("") || `<div class="muted small">No accounts.</div>`}</div>
      <div class="card"><h3>🎙 ElevenLabs</h3>${(L.elevenlabs || []).map((e) => e.error ? `<div class="lim"><div class="muted small">Usage isn't readable with this key (it can make voices, but not read the plan). Check it at elevenlabs.io.</div></div>` : limBar(e.used || 0, e.limit || 0, `Characters${e.tier ? ` · ${esc(e.tier)}` : ""}`, e.resetsAt ? `resets ${until(e.resetsAt)}` : "")).join("") || `<div class="muted small">No keys found.</div>`}</div>
    </main>`;
  };
  const screenAnalytics = (only) => {
    const s = cache.state; let html = "";
    for (const f of s.folders.filter((x) => !only || x.name === only)) {
      const rows = [];
      for (const r of f.reels) for (const p of r.posts || []) if (p.metrics?.views != null) rows.push({ t: r.title || r.id, pf: { youtube: "YT", facebook: "FB" }[p.platform] || "IG", at: p.at, v: p.metrics.views || 0, l: p.metrics.likes || 0, c: p.metrics.comments || 0, sh: p.metrics.shares || 0, sv: p.metrics.saved || 0, id: r.id });
      if (!rows.length) { html += `<div class="card"><h3>${esc(pageName(f))}</h3><div class="muted small">No view numbers yet.</div></div>`; continue; }
      rows.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
      const tot = (k) => rows.reduce((t, x) => t + x[k], 0), max = Math.max(...rows.map((x) => x.v), 1);
      const best = [...rows].sort((a, b) => b.v - a.v).slice(0, 3), worst = [...rows].sort((a, b) => a.v - b.v).slice(0, 3);
      const li = (x) => `<div class="li" data-reel="${esc(f.name)}|${esc(x.id)}" style="cursor:pointer"><span>${esc(String(x.t).slice(0, 30))} <i class="muted">${x.pf}</i></span><b>${fmt(x.v)}</b></div>`;
      const hrs = {}; for (const x of rows) if (x.pf === "IG") (hrs[istHour(x.at)] ||= []).push(x.v);
      const hk = Object.keys(hrs).sort((a, b) => a - b), hmax = Math.max(...hk.map((h) => med(hrs[h])), 1);
      html += `<div class="card"><h3>${esc(pageName(f))}</h3>
        <div class="tiles four"><div class="tile"><b>${fmt(tot("v"))}</b><span>views</span></div><div class="tile"><b>${fmt(med(rows.map((x) => x.v)))}</b><span>median</span></div><div class="tile"><b>${fmt(tot("l"))}</b><span>likes</span></div><div class="tile"><b>${fmt(tot("c"))}</b><span>comments</span></div></div>
        <div class="muted small" style="margin-top:8px">Views per post, oldest → newest (${rows.length}). <span style="color:var(--accent)">■</span> Instagram <span style="color:var(--bad);opacity:.6">■</span> YouTube</div>
        <div class="vbars">${rows.map((x) => `<i class="${x.pf === "YT" ? "yt" : ""}" style="height:${Math.max(3, Math.round((x.v / max) * 100))}%" title="${esc(x.t)} · ${x.v}"></i>`).join("")}</div>
        <div class="two"><div><b class="small">🏆 Best</b>${best.map(li).join("")}</div><div><b class="small">📉 Weakest</b>${worst.map(li).join("")}</div></div>
        ${hk.length ? `<b class="small" style="display:block;margin-top:10px">Instagram: median views by posting hour (India)</b>${hk.map((h) => `<div class="hr"><span>${String(h).padStart(2, "0")}:00</span><div class="bar"><i style="width:${Math.round((med(hrs[h]) / hmax) * 100)}%;background:var(--accent)"></i></div><b>${fmt(med(hrs[h]))}</b><span class="muted">${hrs[h].length}</span></div>`).join("")}<div class="muted tiny">Last number = posts at that hour. Under 3 isn't reliable yet.</div>` : ""}
      </div>`;
    }
    return `${top("Analytics", only ? `page/${only}` : "more")}<main><h1 class="big">Analytics</h1><p class="sub">Numbers updated ${ago(Date.parse(s.analyticsAt) || s.analyticsAt)}. <button class="btn sm" id="anrefresh">Refresh numbers</button></p>${html}
      <button class="btn primary full" id="anask">💬 Ask Claude for a written report</button></main>`;
  };
  const screenMore = () => {
    const s = cache.state;
    return `${top("")}<main><h1 class="big">More</h1><p class="sub">Analytics, limits, accounts and settings.</p>
      <div class="list">
        <button class="row" data-go="analytics"><span class="ico">📈</span><span class="grow"><span class="title">Analytics</span><span class="meta">Views, best reels, best posting hours</span></span><span class="chev"></span></button>
        <button class="row" data-go="limits"><span class="ico">📊</span><span class="grow"><span class="title">Limits</span><span class="meta">Claude, GitHub, Instagram, YouTube, ElevenLabs</span></span><span class="chev"></span></button>
        <button class="row" data-go="accounts"><span class="ico">👤</span><span class="grow"><span class="title">Accounts</span><span class="meta">${(s.accounts || []).length} connected · add more via login</span></span><span class="chev"></span></button>
        <button class="row" data-go="settings"><span class="ico">⚙️</span><span class="grow"><span class="title">Settings</span><span class="meta">Password, lock this device</span></span><span class="chev"></span></button>
      </div>
      <div class="list">
        <button class="row" id="refreshAll"><span class="ico">🔄</span><span class="grow"><span class="title">Refresh views and likes now</span><span class="meta">Normally every 3 hours</span></span></button>
        <a class="row" href="classic/"><span class="ico">🗂</span><span class="grow"><span class="title">Classic portal</span><span class="meta">The old layout, same data</span></span><span class="chev"></span></a>
        <a class="row" href="https://github.com/${esc(repo())}/actions" target="_blank" rel="noopener"><span class="ico">🐙</span><span class="grow"><span class="title">GitHub runs</span><span class="meta">Every run, with full logs</span></span><span class="chev"></span></a>
      </div>
      <div class="muted small" style="text-align:center;margin-top:12px">Reels Hub · tap ↻ to refresh, hold it for a hard refresh</div></main>`;
  };
  const screenAccounts = () => {
    const s = cache.state, pagesOf = (k) => s.folders.filter((f) => (f.defaultAccounts || []).includes(k)).map(pageName);
    return `${top("Accounts", "more")}<main><h1 class="big">Accounts</h1><p class="sub">Where reels get posted.</p>
      <div class="list">${(s.accounts || []).map((a) => `<div class="row">${a.profile?.picture ? `<img class="av" src="${esc(a.profile.picture)}" alt="" style="width:40px;height:40px">` : `<span class="ico">${pfIcon(a)}</span>`}<span class="grow"><span class="title">${esc(at(a))}</span><span class="meta">${a.login?.state && a.login.state !== "ok" ? `<b class="bad-t">${esc(a.login.state)}</b> · ` : ""}${pfName(a)}${a.profile?.followers != null ? ` · ${fmt(a.profile.followers)} ${a.platform === "youtube" ? "subscribers" : "followers"}` : ""} · ${pagesOf(a.key).map(esc).join(", ") || "not used by a page"}</span></span>${a.login?.state === "ok" ? `<span class="small ok-t">● OK</span>` : ""}${a.login?.state && a.login.state !== "ok" ? `<button class="btn sm primary" data-reconnect="${esc(a.platform)}">Reconnect</button>` : ""}</div>`).join("")}</div>
      ${(s.accounts || []).some((a) => a.platform === "facebook") ? "" : `<button class="btn primary full" id="connectFb">📘 Turn on Facebook posting</button>
      <div class="muted small" style="margin:8px 0 14px">Reels then also go to the Facebook Page linked to each Instagram account. In the login, allow everything it asks for.</div>`}
      <button class="btn full" id="connectYt">▶️ Connect or reconnect a YouTube channel</button>
      <div class="muted small" style="margin:8px 0 14px">One channel per login, so repeat it for each channel. Pick the channel, then tick every permission Google asks for.</div>
      <button class="btn full" id="connect">➕ Add more via login</button>
      <div class="muted small" style="margin-top:8px">Log in with the Facebook profile whose Pages have the Instagram accounts. Every Instagram account behind it is added. Choose which page posts to which account in that page's 📣 Posts to.</div></main>`;
  };
  const screenSettings = () => `${top("Settings", "more")}<main><h1 class="big">Settings</h1><p class="sub">Repo ${esc(repo())} · unlocked on this device</p>
      <div class="card"><h3>Change password</h3><label class="field"><span>New password (10+ characters)</span><input id="np1" type="password" autocomplete="new-password"></label><label class="field"><span>Again</span><input id="np2" type="password" autocomplete="new-password"></label><div class="err" id="npe"></div><button class="btn primary full" id="npsave">Save new password</button></div>
      <button class="btn full danger" id="lock">🔒 Lock this device</button></main>`;

  // ---------- ➕ add accounts with Facebook or Google login (finished by the "Connect account" workflow) ----------
  const REDIRECT = location.origin + location.pathname.replace(/index\.html$/, "");
  const startConnect = async (facebook = (cache.state?.accounts || []).some((a) => a.platform === "facebook")) => {
    try {
      const cfg = await (await fetch(`connect.json?t=${Date.now()}`, { cache: "no-store" })).json();
      const state = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("cloud.connect.state", state); localStorage.setItem("cloud.connect.fb", facebook === true ? "1" : "");
      location.href = `https://www.facebook.com/${cfg.version}/dialog/oauth?${new URLSearchParams({ client_id: cfg.appId, redirect_uri: REDIRECT, state, scope: (facebook === true ? cfg.facebookScopes : cfg.scopes).join(","), auth_type: "rerequest", response_type: "code" })}`;
    } catch (e) { toast(`Couldn't start the login: ${e.message}`); }
  };
  const YT_SCOPES = ["youtube.upload", "youtube.readonly", "yt-analytics.readonly"].map((x) => `https://www.googleapis.com/auth/${x}`).join(" ");
  const startYouTube = async () => {
    try {
      const cfg = await (await fetch(`connect.json?t=${Date.now()}`, { cache: "no-store" })).json();
      const state = "yt" + Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("cloud.connect.state", state); localStorage.setItem("cloud.connect.fb", "");
      location.href = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: cfg.googleClientId, redirect_uri: REDIRECT, response_type: "code", scope: YT_SCOPES, access_type: "offline", prompt: "select_account consent", state })}`;
    } catch (e) { toast(`Couldn't start the login: ${e.message}`); }
  };
  (() => {
    const q = new URLSearchParams(location.search);
    if (!q.has("state") || !(q.has("code") || q.has("error"))) return;
    history.replaceState(null, "", REDIRECT);
    if (q.get("state") !== localStorage.getItem("cloud.connect.state")) return setTimeout(() => toast("That login didn't start from this device, so it was ignored."), 500);
    localStorage.removeItem("cloud.connect.state");
    if (!q.has("code")) return setTimeout(() => toast(`The login was cancelled${q.get("error_description") ? `: ${q.get("error_description")}` : "."}`), 500);
    sessionStorage.setItem("cloud.connect.pending", JSON.stringify({ code: q.get("code"), state: q.get("state") }));
  })();
  const finishConnect = async () => {
    const raw = sessionStorage.getItem("cloud.connect.pending");
    if (!raw || !token()) return;
    sessionStorage.removeItem("cloud.connect.pending");
    const { code, state } = JSON.parse(raw);
    try {
      const youtube = state.startsWith("yt");
      await dispatch("connect.yml", { code, state, redirect: REDIRECT, platform: youtube ? "youtube" : "facebook" });
      toast("Logged in. Adding the accounts on GitHub (about a minute)…", 8000);
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 6000));
        const r = await fetch(`https://raw.githubusercontent.com/${repo()}/${BRANCH}/db/connect/${state}.json?t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) continue;
        const j = await r.json();
        if (!j.ok) return toast(`Couldn't add the account: ${j.error}`, 9000);
        if (youtube) {
          const h = j.handles[0], left = (cache.state?.accounts || []).filter((a) => a.platform === "youtube" && a.login?.state && a.login.state !== "ok" && !j.handles.some((x) => x.key === a.key)).map((a) => at(a));
          for (const a of cache.state?.accounts || []) if (j.handles.some((x) => x.key === a.key)) a.login = { state: "ok" };
          render();
          return toast(`${at(h)} is connected.${h.isNew ? " It's a new channel: tick it in a page's 📣 Posts to." : ""}${left.length ? ` Still to reconnect: ${left.join(", ")}.` : ""}`, 12000);
        }
        if (localStorage.getItem("cloud.connect.fb") && !j.facebook) return toast("Logged in, but Facebook didn't allow posting on your Pages. Try again and allow every permission.", 12000);
        return toast(`Connected ${j.handles.map((h) => at(h)).join(", ")}${j.assigned?.length ? ` · ${j.assigned.map((a) => `${at(a)} posts for ${a.folder}`).join(", ")}` : ""}.`, 9000);
      }
      toast("Still adding the account. Check Activity in a minute.");
    } catch (e) { toast(`Couldn't add the account: ${e.message}`); }
  };

  // ---------- render + events ----------
  const TABS = [["home", "🏠", "Home"], ["reels", "🎞", "Reels"], ["chat", "💬", "Chat"], ["activity", "📋", "Activity"], ["more", "☰", "More"]];
  const route = () => {
    $$(".sheet-bg").forEach((x) => { $$("video,audio", x).forEach((v) => v.pause()); x.remove(); }); document.body.style.overflow = "";
    const h = location.hash.replace(/^#\/?/, "") || "home";
    const [a, b] = h.split("/");
    ui.tab = a; ui.page = a === "page" || a === "analytics" ? decodeURIComponent(b || "") || null : null;
    if (a === "chat" && b) ui.chat = decodeURIComponent(b);
    render(); window.scrollTo(0, 0);
    if (ui.tab === "chat") loadChat();
  };
  const go = (where) => { location.hash = `#/${where}`; };
  const render = () => {
    if (!cache.state) return;
    const scr = { home: screenHome, page: () => screenPage(ui.page), reels: screenReels, chat: screenChat, activity: screenActivity, more: screenMore, limits: screenLimits, analytics: () => screenAnalytics(ui.page), accounts: screenAccounts, settings: screenSettings }[ui.tab] || screenHome;
    const focus = document.activeElement?.id, pos = document.activeElement?.selectionStart;
    $("#app").innerHTML = scr();
    if (focus === "rq" && $("#rq")) { $("#rq").focus(); try { $("#rq").setSelectionRange(pos, pos); } catch {} }
    const tabOf = { page: "home", limits: "more", analytics: "more", accounts: "more", settings: "more" }[ui.tab] || ui.tab;
    let bar = $(".tabbar");
    if (!bar) { bar = document.createElement("nav"); bar.className = "tabbar"; document.body.append(bar); }
    bar.classList.remove("hide");
    const running = cache.state.folders.filter((f) => making(f)?.state === "running").length + cache.runs.filter((r) => (r.name.startsWith("Post reels") || r.name.startsWith("Chat")) && r.status !== "completed").length;
    bar.innerHTML = TABS.map(([k, i, l]) => `<button data-tab="${k}" class="${tabOf === k ? "on" : ""}"><span class="i">${i}</span>${l}${k === "activity" && running ? `<span class="badge">${running}</span>` : ""}</button>`).join("");
    wireRefresh();
  };
  const refresh = async (hard) => {
    if (hard) { toast("Hard refresh…"); try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch {} const u = new URL(location.href); u.searchParams.set("r", Date.now()); location.replace(u.toString()); return; }
    const b = $("#refresh"); b?.classList.add("spin");
    try { await Promise.all([loadState(true), loadRuns(true).catch(() => {})]); if (ui.tab === "chat") { chatState.file.clear(); await loadChat(); } else render(); }
    catch (e) { toast(e.message); } finally { $("#refresh")?.classList.remove("spin"); }
  };
  const wireRefresh = () => {
    const b = $("#refresh"); if (!b) return;
    let t = null, held = false;
    b.onpointerdown = () => { held = false; b.classList.add("press"); t = setTimeout(() => { held = true; refresh(true); }, 700); };
    b.onpointerup = () => { b.classList.remove("press"); clearTimeout(t); if (!held) refresh().then(() => toast("Up to date.", 1500)); };
    b.onpointerleave = () => { b.classList.remove("press"); clearTimeout(t); };
    b.oncontextmenu = (e) => e.preventDefault();
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-tab],[data-go],[data-page],[data-reel],[data-make],[data-postnext],[data-idea],[data-auto],[data-posting],[data-voice],[data-accounts],[data-chatto],[data-analytics],[data-cancel],[data-rf],[data-rs],[data-ptab],[data-cs],[data-sugg],[data-newpage],[data-hideidea],[data-pageidea],[data-reconnect],#newideas,#connectFb,#connectYt,#csend,#cstop,#cnew,#connect,#npsave,#lock,#refreshAll,#anrefresh,#anask");
    if (!el || el.closest(".sheet") && !el.closest("[data-reel]")) return;
    const d = el.dataset;
    if (d.tab) return go(d.tab);
    if (d.go) { if (d.filter) ui.reelsFilter = d.filter; if (d.folder) { ui.reelsFolder = d.folder; ui.reelsFilter = "posted"; } return go(d.go); }
    if (d.page) { ui.pageTab = "queue"; return go(`page/${encodeURIComponent(d.page)}`); }
    if (d.reel) { const [f, id] = d.reel.split("|"); return openReel(f, id); }
    if (d.make) return makeNext(d.make, el);
    if (d.postnext) return postNext(d.postnext, el);
    if (d.idea) return openIdea(d.idea);
    if (d.auto) return openAuto(d.auto);
    if (d.posting) return openPosting(d.posting);
    if (d.voice) return openVoice(d.voice);
    if (d.accounts) return openAccountsFor(d.accounts);
    if (d.chatto) { ui.chat = d.chatto; chatState.view = null; return go(`chat/${encodeURIComponent(d.chatto)}`); }
    if (d.analytics) return go(`analytics/${encodeURIComponent(d.analytics)}`);
    if (d.cancel) return cancelRun(d.cancel);
    if (d.rf) { ui.reelsFolder = d.rf; return render(); }
    if (d.rs) { ui.reelsFilter = d.rs; return render(); }
    if (d.ptab) { ui.pageTab = d.ptab; return render(); }
    if (d.cs) { ui.chat = d.cs; chatState.view = null; history.replaceState(null, "", `#/chat/${encodeURIComponent(d.cs)}`); render(); return loadChat(); }
    if (d.sugg) { $("#cmsg").value = d.sugg; return $("#cmsg").focus(); }
    if (d.newpage) return openNewPage();
    if (d.hideidea) return hideIdea(d.hideidea);
    if (d.pageidea) return openPageIdea(d.pageidea);
    if (d.reconnect) return d.reconnect === "youtube" ? startYouTube() : startConnect();
    switch (el.id) {
      case "connectFb": return startConnect(true);
      case "newideas": return run(el, async () => { await dispatch("ideas.yml", {}); toast("Looking for new page ideas. They show up here in a few minutes."); });
      case "connectYt": return startYouTube();
      case "csend": return run(el, () => sendChat($("#cmsg").value));
      case "cstop": return run(el, async () => { const runs = await chatRuns(); for (const p of chatPending(ui.chat)) { const r = runs.find((x) => x.display_title?.endsWith(` ${p.id}`)); if (r && r.status !== "completed") await gh(`/actions/runs/${r.id}/cancel`, { method: "POST" }).catch(() => {}); } setChatPending(ui.chat, []); await loadChat(); });
      case "cnew": return run(el, async () => { const path = `db/chat/${ui.chat}.json`; let json = { turns: [] }; try { json = JSON.parse((await readFile(path)).text); } catch {} json.resetAt = Date.now(); await putFile(path, JSON.stringify(json, null, 1) + "\n", `New chat (${ui.chat})`); setChatPending(ui.chat, []); chatState.file.delete(ui.chat); await loadChat(); toast("New chat started. Claude still keeps the files it changed."); });
      case "connect": return startConnect();
      case "lock": remember("", false); sessionToken = ""; return showGate(false, "Locked. Enter your password to open.");
      case "npsave": { const p1 = $("#np1").value, p2 = $("#np2").value, er = $("#npe"); if (p1.length < 10) return (er.textContent = "Use at least 10 characters."); if (p1 !== p2) return (er.textContent = "The two passwords don't match."); return run(el, async () => { await saveLock(await seal(token(), p1), token(), "App password changed"); $("#np1").value = $("#np2").value = ""; er.textContent = ""; toast("Password changed. Other devices use the new one in about a minute."); }); }
      case "refreshAll": case "anrefresh": return run(el, async () => { await dispatch("dashboard.yml", { analytics: "true" }); toast("Refreshing views and likes for every account. About 2 minutes."); });
      case "anask": ui.chat = "__project"; chatState.view = null; go("chat/__project"); return setTimeout(() => { if ($("#cmsg")) $("#cmsg").value = "Write me a short analytics report for every page: what's working, what isn't, best posting hours, and 3 concrete changes for next week."; }, 300);
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "rq") { ui.reelsQ = e.target.value; render(); }
    if (e.target.id === "cmsg") { e.target.style.height = "auto"; e.target.style.height = Math.min(140, e.target.scrollHeight) + "px"; }
  });
  document.addEventListener("change", (e) => { if (e.target.id === "rsort") { ui.reelsSort = e.target.value; render(); } });
  document.addEventListener("keydown", (e) => { if (e.target.id === "cmsg" && e.key === "Enter" && (e.metaKey || e.ctrlKey)) $("#csend")?.click(); });
  window.addEventListener("hashchange", route);

  // Redraw only when something on screen would change (keeps open details, scroll and typing as they are).
  let lastSig = "";
  const sig = () => JSON.stringify([cache.state?.cloud?.builtAt, cache.runs.map((r) => [r.id, r.status, r.conclusion]), [...cache.jobs.values()].map((j) => j.jobs.map((x) => [x.name, x.status, (x.steps || []).find((st) => st.status === "in_progress")?.name]))]);
  const renderIfChanged = () => { const s = sig(); if (s === lastSig) return; lastSig = s; if (ui.tab !== "chat" && !$(".sheet-bg") && !document.activeElement?.matches("input,textarea,select")) render(); };

  // ---------- start ----------
  let timers = [];
  const start = async () => {
    timers.forEach(clearInterval); timers = [];
    $("#app").innerHTML = `<div class="gate"><div class="muted">Loading…</div></div>`;
    try { await Promise.all([loadState(true), loadRuns(true).catch(() => {})]); }
    catch (e) { if (/token|401|refused/i.test(e.message)) { remember("", false); return showGate(false, e.message); } $("#app").innerHTML = `<div class="gate"><div><p class="bad-t">${esc(e.message)}</p><button class="btn primary" onclick="location.reload()">Try again</button></div></div>`; return; }
    route();
    finishConnect();
    // fresh data: runs every 15 s (8 s while something runs), the dashboard file every 60 s, chat every 5 s while open
    lastSig = sig();
    timers.push(setInterval(async () => { if (document.hidden || LOCAL) return; const busy = cache.state.folders.some((f) => making(f)?.state === "running"); if (!busy && Date.now() - cache.runsAt < 15000) return; await loadRuns(true).catch(() => {}); renderIfChanged(); }, 8000));
    timers.push(setInterval(async () => { if (document.hidden) return; await loadState(true).catch(() => {}); renderIfChanged(); }, 60000));
    timers.push(setInterval(() => { if (ui.tab === "chat" && !document.hidden && chatState.view?.running) loadChat(); }, 5000));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && cache.state && Date.now() - cache.stateAt > 30000) refresh(); });
  };
  document.addEventListener("DOMContentLoaded", () => {
    const tl = document.createElement("div"); tl.className = "toasts"; document.body.append(tl);
    if (LOCAL || token()) start(); else showGate();
  });
})();
