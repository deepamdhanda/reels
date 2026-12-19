// Copies Reels Hub's own page (reels-hub/public) into docs/ for GitHub Pages, with the few changes it needs there:
// videos, covers and profile pictures come from GitHub, the post-time test shows in each folder's header, and
// Mac-only buttons are hidden by docs/cloud.css. Run it again after changing the hub's page:  node cloud/build-dashboard.mjs
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib.mjs";

const SRC = path.join(ROOT, "reels-hub", "public");
const OUT = path.join(ROOT, "docs", "classic"); // the old portal; the new app is docs/index.html
const patch = (text, from, to, label) => {
  const n = typeof from === "string" ? text.split(from).length - 1 : (text.match(new RegExp(from.source, from.flags.includes("g") ? from.flags : from.flags + "g")) || []).length;
  if (!n) throw new Error(`Patch didn't match: ${label}`);
  return text.replace(typeof from === "string" ? new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g") : from, to);
};

let app = fs.readFileSync(path.join(SRC, "app.js"), "utf8");
app = patch(app, 'src="/media/video/${encodeURIComponent(f.name)}/${encodeURIComponent(r.id)}"', 'src="${esc(r.videoUrl || "")}"', "video");
app = patch(app, "${r.hasVideo ? `background-image:url('/media/thumb/${encodeURIComponent(f.name)}/${encodeURIComponent(r.id)}')` : \"\"}", "${r.thumbUrl ? `background-image:url('${esc(r.thumbUrl)}')` : \"\"}", "thumb");
app = patch(app, '${r.hasVideo ? "" : `<div class="none">Not rendered yet</div>`}', '${r.hasVideo || r.thumbUrl ? "" : `<div class="none">Not rendered yet</div>`}', "thumb placeholder");
app = patch(app, "/media/profile/${encodeURIComponent(one.name)}?v=${one.picture}", "${esc(cloudPic(one, data.accounts))}", "profile pic (folder)");
app = patch(app, /\/media\/profile\/\$\{encodeURIComponent\(f\.name\)\}\?v=\$\{f\.picture\}/, "${esc(cloudPic(f, data.accounts))}", "profile pic (other)");
app = patch(app, "${makingBars(one ? [one] : folders)}`;", "${makingBars(one ? [one] : folders)}${cloudHead(one, folders)}`;", "post-time test in header");
app = patch(app, /async function copyAndOpenClaude\(prompt, folderName\) \{[\s\S]*?\n\}/, "async function copyAndOpenClaude(prompt, folderName) {\n  toast(`Started: Claude is making this reel for ${folderName} on GitHub. Follow it in Tasks.`);\n}", "new reel → make on GitHub");
app = patch(app, ">Copy prompt and open Claude<", ">Make this reel now<", "new reel button");
app = patch(app, /Making the reel \(script, voice, render\) is done by Claude\.[^<]*<b>[^<]*<\/b>[^<]*/, "Claude makes this reel on GitHub right away (script, voice, render), and it joins the queue for the next posting time.", "new reel note");
app = patch(app, ': `<div class="thumb"><div class="none">Not rendered yet${retryHtml(f, r) ?', ': cloudEmbed(r) || `<div class="thumb"><div class="none">Not rendered yet${retryHtml(f, r) ?', "play posted reels from YouTube/Instagram");
app = patch(app, 'history.replaceState(null, "", "/")', 'history.replaceState(null, "", location.pathname)', "history path");
app = patch(app, "Takes about 10–20 min; you'll get a notification.", "Takes about 20–40 min on GitHub; follow it in Tasks.", "make toast");

app = patch(app, '["folder", "Default order"], ', '["folder", "Default order"], ["made", "Generated first"], ', "sort: generated first");
app = patch(app, '    case "recent": return lastPosted(r);', '    case "made": return r.madeAt ? Date.parse(r.madeAt) : 0;\n    case "recent": return lastPosted(r);', "sort value: generated first");

// 💬 Chat: one per folder plus a main chat for the whole project (scope "__project"), answered on GitHub.
app = patch(app, 'if (!f || f === "__usage" || !data.folders.some((x) => x.name === f)) return drawChat();', 'if (!f || f === "__usage" || (f !== "__project" && !data.folders.some((x) => x.name === f))) return drawChat();', "chat: main chat loads");
app = patch(app, 'const f = data.folders.find((x) => x.name === chatUi.folder);\n  if (!f) {', 'const f = data.folders.find((x) => x.name === chatUi.folder) || (chatUi.folder === "__project" ? { name: "Whole project", main: true } : null);\n  if (!f) {', "chat: main chat draws");
app = patch(app, '${data.folders.map((x) => `<button class="btn cp-pick" data-chat="${esc(x.name)}">${esc(x.name)}</button>`).join("")}`;', '<button class="btn cp-pick" data-chat="__project">🌐 Whole project</button>${data.folders.map((x) => `<button class="btn cp-pick" data-chat="${esc(x.name)}">${esc(x.name)}</button>`).join("")}`;', "chat: picker has main chat");
app = patch(app, '${f.picture ? `<img class="cp-av" src="${esc(cloudPic(f, data.accounts))}" alt="">` : ""}', '${!f.main && cloudPic(f) ? `<img class="cp-av" src="${esc(cloudPic(f))}" alt="">` : ""}', "chat: avatar");
app = patch(app, '(the old one is kept on this Mac)', '(the old one stays saved in the repo)', "chat: new chat title");
app = patch(app, "Claude won't remember this conversation (it stays saved on this Mac).", "Claude won't remember this conversation (it stays saved in the repo).", "chat: new chat confirm");
app = patch(app, /Ask anything about <b>\$\{esc\(f\.name\)\}<\/b>:[^`]*It won't post anything\./, '${f.main ? `Ask or change anything in the <b>whole project</b>: "sab pages ke liye reels 35 sec se chhoti karo", "posting time test kaise chal raha hai?", "dashboard mein ... add karo".` : `Ask or change anything in <b>${esc(f.name)}</b>: "skill mein hook rule update karo", "agli reel ka idea do", "STRATEGY mein yeh add karo".`} Claude runs on GitHub, so each reply takes 1–3 minutes. Changes are saved automatically and used for every future reel. It won\'t post anything.', "chat: intro text");
app = patch(app, "chatUi.timer = setTimeout(loadChat, 1500);", "chatUi.timer = setTimeout(loadChat, 5000);", "chat: poll every 5 s");
app = patch(app, "chatUi.timer = setTimeout(loadChat, 1200);", "chatUi.timer = setTimeout(loadChat, 4000);", "chat: poll after send");

let html = fs.readFileSync(path.join(SRC, "index.html"), "utf8");
html = patch(html, 'href="/styles.css"', 'href="styles.css"><link rel="stylesheet" href="cloud.css"><link rel="manifest" href="manifest.json"><meta name="theme-color" content="#0d0f14"', "css");
html = patch(html, '<script src="/app.js"></script>', '<script src="cloud-shim.js"></script>\n  <script src="app.js"></script>', "scripts");
html = patch(html, '<button class="btn" id="connectBtn">', '<button class="btn" data-chat="__project" title="Chat with Claude about the whole project">💬 Chat</button>\n    <button class="btn" id="cloudLimitsBtn" title="What is used and left on GitHub, Claude, Instagram, YouTube and ElevenLabs">📊 Limits</button>\n    <button class="btn" id="cloudSettingsBtn" title="Password and lock">⚙ Settings</button>\n    <button class="btn" id="connectBtn">', "settings + main chat buttons");
html = patch(html, "<title>Reels Hub</title>", "<title>Reels Hub</title>", "title");
html = patch(html, '<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n  <meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">\n  <meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="Reels Hub">\n  <link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">\n  <meta name="color-scheme" content="light dark">', "iPhone app meta");
html = patch(html, '<meta name="theme-color" content="#0d0f14"', '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#1b1b1a" media="(prefers-color-scheme: dark)"', "theme colour");

// Version stamps, so phones load the new files right after an update instead of a cached copy.
const crypto = await import("node:crypto");
const stamp = (text) => crypto.createHash("sha1").update(text).digest("hex").slice(0, 8);
const files = { "app.js": app, "styles.css": fs.readFileSync(path.join(SRC, "styles.css"), "utf8"), "cloud-shim.js": fs.readFileSync(path.join(OUT, "cloud-shim.js"), "utf8"), "cloud.css": fs.readFileSync(path.join(OUT, "cloud.css"), "utf8") };
for (const [name, text] of Object.entries(files)) html = patch(html, `"${name}"`, `"${name}?v=${stamp(text)}"`, `stamp ${name}`);

fs.mkdirSync(OUT, { recursive: true });
for (const f of ["style.css"]) fs.rmSync(path.join(OUT, f), { force: true }); // the first, simpler dashboard
fs.writeFileSync(path.join(OUT, "app.js"), app);
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.copyFileSync(path.join(SRC, "styles.css"), path.join(OUT, "styles.css"));
console.log("docs/ rebuilt from reels-hub/public.");
