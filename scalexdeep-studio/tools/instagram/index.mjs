// Posts finished reels from this laptop through the official Instagram API (Facebook Login). See INSTAGRAM.md.
//   connect                            turns the temporary login token in .env into a long-lasting one
//   status                             shows the connected account and the queue
//   check <id>                         checks out/<id>.mp4 and its caption, needs no network
//   test-upload <id>                   uploads to Meta and waits for processing, but never publishes
//   publish <id> [--confirm <handle>]  posts one reel now. Without --confirm it is only a preview
//   queue add <id> --confirm <handle>  approves a reel for automatic posting, one reel per day
//   queue list | queue remove <id>     shows or removes queued reels
//   post-next [--dry-run]              posts the next approved reel. The daily schedule runs this
//   schedule install --time HH:MM      posts the next reel every day at that time
//   schedule status | schedule remove  shows or stops the daily schedule
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { root } from "../env.mjs";

const VERSION = process.env.INSTAGRAM_API_VERSION || "v27.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;
const UPLOAD = `https://rupload.facebook.com/ig-api-upload/${VERSION}`;
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const handle = (process.env.INSTAGRAM_USERNAME || "").replace(/^@/, "");
const clean = (name) => (name || "").replace(/^@/, "").toLowerCase();

const envPath = path.join(root, ".env");
const stateDir = process.env.INSTAGRAM_STATE_DIR || path.join(root, ".instagram");
const statePath = path.join(stateDir, "state.json");
const LABEL = "com.gyaankadhamaka.postnext";
const plistPath = path.join(os.homedir(), "Library/LaunchAgents", `${LABEL}.plist`);

class Stop extends Error {}
const stop = (message) => { throw new Stop(message); };

/** Removes every secret from anything that might be printed. */
const scrub = (text) =>
  ["INSTAGRAM_ACCESS_TOKEN", "INSTAGRAM_USER_TOKEN", "INSTAGRAM_APP_SECRET"].reduce(
    (out, name) => (process.env[name] ? out.split(process.env[name]).join("<secret>") : out),
    String(text),
  );

const need = (name) => process.env[name] || stop(`${name} is blank in .env. See INSTAGRAM.md.`);
const token = () => need("INSTAGRAM_ACCESS_TOKEN");
const account = () => need("INSTAGRAM_ACCOUNT_ID");

const readJson = async (res) => {
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) stop(`Instagram said (${res.status}): ${scrub(json.error?.message || json.debug_info?.message || JSON.stringify(json))}`);
  return json;
};
const get = async (url, fields) => readJson(await fetch(`${url}?${new URLSearchParams(fields ? { fields } : {})}`, { headers: { Authorization: `OAuth ${token()}` } }));
const postJson = async (url, body, scheme = "OAuth") =>
  readJson(await fetch(url, { method: "POST", headers: { Authorization: `${scheme} ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify(body) }));

const whoAmI = async () => {
  const who = await get(`${GRAPH}/${account()}`, "id,username");
  if (clean(who.username) !== clean(handle)) stop(`The token belongs to @${who.username}, but .env says @${handle}.`);
  return who.username;
};

const setEnv = (values) => {
  let text = fs.readFileSync(envPath, "utf8");
  for (const [name, value] of Object.entries(values)) {
    const line = `${name}=${value}`;
    const re = new RegExp(`^${name}=.*$`, "m");
    text = re.test(text) ? text.replace(re, () => line) : `${text.trimEnd()}\n${line}\n`;
  }
  fs.writeFileSync(envPath, text, { mode: 0o600 });
};

const loadState = () => (fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8")) : { queue: [], posted: [] });
const saveState = (state) => { fs.mkdirSync(stateDir, { recursive: true }); fs.writeFileSync(statePath, JSON.stringify(state, null, 2)); };
const log = (message) => {
  fs.mkdirSync(stateDir, { recursive: true });
  fs.appendFileSync(path.join(stateDir, "post.log"), `${new Date().toISOString()} ${scrub(message)}\n`);
};
const notify = (message) => {
  const safe = scrub(message).replace(/["\\]/g, "'").slice(0, 200);
  if (!process.env.INSTAGRAM_STATE_DIR) spawnSync("osascript", ["-e", `display notification "${safe}" with title "GyaanKaDhamaka"`]);
};
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const today = () => new Date().toLocaleDateString("en-CA");
const videoFile = (reel) => path.join(root, "out", `${reel}.mp4`);

const readCaption = (reel) => {
  const file = path.join(root, "projects", reel, "post.md");
  if (!fs.existsSync(file)) stop(`${file} is missing.`);
  const text = fs.readFileSync(file, "utf8");
  const section = (name) => text.match(new RegExp(`## ${name}\\n([\\s\\S]*?)(?=\\n## |$)`))?.[1].trim() || "";
  const caption = [section("Caption"), section("Hashtags")].filter(Boolean).join("\n\n");
  return caption || stop(`${file} has no Caption section.`);
};

/** Lists the top-level parts of an MP4, to confirm the moov atom comes before the media data. */
const topBoxes = (file) => {
  const fd = fs.openSync(file, "r");
  const size = fs.fstatSync(fd).size;
  const head = Buffer.alloc(16);
  const boxes = [];
  for (let pos = 0; pos + 8 <= size && boxes.length < 32;) {
    fs.readSync(fd, head, 0, 16, pos);
    let len = head.readUInt32BE(0);
    if (len === 1) len = Number(head.readBigUInt64BE(8));
    if (len === 0) len = size - pos;
    if (len < 8) break;
    boxes.push(head.toString("latin1", 4, 8));
    pos += len;
  }
  fs.closeSync(fd);
  return boxes;
};

/** Checks against Meta's published Reel specifications. */
const checkFiles = (reel) => {
  const file = videoFile(reel);
  if (!fs.existsSync(file)) stop(`${file} is missing. Render the reel first.`);
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", file], { encoding: "utf8" });
  if (probe.status !== 0) stop("ffprobe could not read the video.");
  const info = JSON.parse(probe.stdout);
  const video = info.streams.find((s) => s.codec_type === "video");
  const audio = info.streams.find((s) => s.codec_type === "audio");
  const seconds = +info.format.duration;
  const bytes = +info.format.size;
  const [n, d] = video.r_frame_rate.split("/").map(Number);
  const fps = n / d;
  const mbps = (+info.format.bit_rate || 0) / 1e6;
  const problems = [];
  if (!["h264", "hevc"].includes(video.codec_name)) problems.push(`video codec is ${video.codec_name}, needs H.264 or HEVC`);
  if (!["yuv420p", "yuvj420p"].includes(video.pix_fmt)) problems.push(`pixel format is ${video.pix_fmt}, needs 4:2:0`);
  if (fps < 23 || fps > 60) problems.push(`frame rate is ${fps}, needs 23-60`);
  if (video.width > 1920) problems.push(`width is ${video.width}, maximum 1920`);
  if (seconds < 3 || seconds > 900) problems.push(`length is ${seconds} s, needs 3 s to 15 min`);
  if (bytes > 300 * 1024 * 1024) problems.push("file is over 300 MB");
  if (mbps > 25) problems.push(`bitrate is ${mbps.toFixed(1)} Mbps, maximum 25`);
  if (!audio) problems.push("there is no audio track");
  else {
    if (audio.codec_name !== "aac") problems.push(`audio codec is ${audio.codec_name}, needs AAC`);
    if (+audio.sample_rate > 48000) problems.push(`audio is ${audio.sample_rate} Hz, maximum 48000`);
    if (audio.channels > 2) problems.push(`audio has ${audio.channels} channels, maximum 2`);
  }
  const boxes = topBoxes(file);
  if (boxes.indexOf("moov") > boxes.indexOf("mdat")) problems.push(`moov atom is after the media data. Fix: ffmpeg -i out/${reel}.mp4 -c copy -movflags +faststart out/${reel}-ig.mp4`);
  const caption = readCaption(reel);
  if (caption.length > 2200) problems.push(`caption is ${caption.length} characters, maximum 2200`);
  if ((caption.match(/#\S+/g) || []).length > 30) problems.push("caption has over 30 hashtags");
  if (/yourhandle/i.test(caption)) problems.push("caption still has the placeholder handle");
  console.log(`Video: ${video.width}x${video.height}, ${seconds.toFixed(1)} s, ${fps} fps, ${video.codec_name}, ${mbps.toFixed(1)} Mbps, ${(bytes / 1048576).toFixed(1)} MB, audio ${audio?.codec_name} ${audio?.sample_rate} Hz`);
  return { problems, caption };
};
const requireClean = (reel) => {
  const result = checkFiles(reel);
  if (result.problems.length) { result.problems.forEach((p) => console.log(`FIX  ${p}`)); stop("Fix these first."); }
  return result;
};

/** Uploads the local file and waits for Instagram to process it. Returns the final status and container id. Never publishes. */
const uploadAndProcess = async (reel, caption) => {
  const data = fs.readFileSync(videoFile(reel));
  // Meta's upload server sometimes refuses a good file, and may then lock that container.
  // So retry within a container, and start a fresh one if it locks.
  const CONTAINERS = 3;
  const TRIES = 3;
  let containerId;
  let uploaded = false;
  let lastError = "";
  for (let slot = 1; slot <= CONTAINERS && !uploaded; slot++) {
    const container = await postJson(`${GRAPH}/${account()}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: true }, "Bearer");
    containerId = container.id;
    console.log(`Created container ${containerId}. Uploading ${(data.length / 1048576).toFixed(1)} MB from this laptop.`);
    for (let attempt = 1; attempt <= TRIES; attempt++) {
      const res = await fetch(`${UPLOAD}/${containerId}`, {
        method: "POST",
        headers: { Authorization: `OAuth ${token()}`, offset: "0", file_size: String(data.length) },
        body: data,
      });
      const sent = await res.json().catch(() => ({}));
      if (res.ok && sent.success === true) { uploaded = true; break; }
      lastError = `(${res.status}) ${scrub(JSON.stringify(sent))}`;
      if (lastError.includes("not in the status")) {
        // The refused try may really have reached Meta, so look before abandoning the container.
        const now = (await get(`${GRAPH}/${containerId}`, "status_code,status")).status_code;
        console.log(`  container locked, its status is ${now}.`);
        if (now === "IN_PROGRESS" || now === "FINISHED") uploaded = true;
        break;
      }
      console.log(`  upload try ${attempt} refused ${lastError}.${attempt < TRIES ? ` Trying again in ${attempt * 20} s.` : ""}`);
      if (attempt < TRIES) await new Promise((r) => setTimeout(r, attempt * 20000));
    }
  }
  if (!uploaded) stop(`Upload refused in ${CONTAINERS} containers. Last error ${lastError}`);
  console.log("Uploaded. Instagram is processing it, checking once a minute for up to 5 minutes.");
  let status = "IN_PROGRESS";
  for (let i = 0; i < 5 && status === "IN_PROGRESS"; i++) {
    await new Promise((r) => setTimeout(r, 60000));
    status = (await get(`${GRAPH}/${containerId}`, "status_code")).status_code;
    console.log(`  minute ${i + 1}: ${status}`);
  }
  return { status, containerId };
};

/** Uploads the local file, waits for Instagram to process it, and publishes it. Returns the permalink. */
const uploadAndPublish = async (reel, caption) => {
  const { status, containerId } = await uploadAndProcess(reel, caption);
  if (status !== "FINISHED") stop(`Not published: processing ended at ${status}. Nothing is live.`);
  const post = await postJson(`${GRAPH}/${account()}/media_publish`, { creation_id: containerId });
  const media = await get(`${GRAPH}/${post.id}`, "permalink,media_product_type");
  return media.permalink;
};

const connect = async () => {
  const appId = need("INSTAGRAM_APP_ID");
  const secret = need("INSTAGRAM_APP_SECRET");
  const shortToken = need("INSTAGRAM_USER_TOKEN");
  const q = (o) => new URLSearchParams(o);
  const long = await readJson(await fetch(`${GRAPH}/oauth/access_token?${q({ grant_type: "fb_exchange_token", client_id: appId, client_secret: secret, fb_exchange_token: shortToken })}`));
  process.env.INSTAGRAM_USER_TOKEN = long.access_token;
  // Meta splits long lists into pages, so follow every "next" link.
  const allPages = [];
  let nextUrl = `${GRAPH}/me/accounts?${q({ fields: "id,name,access_token,instagram_business_account{id,username}", limit: "100", access_token: long.access_token })}`;
  while (nextUrl) {
    const pages = await readJson(await fetch(nextUrl));
    allPages.push(...(pages.data || []));
    nextUrl = pages.paging?.next;
  }
  const match = allPages.find((p) => clean(p.instagram_business_account?.username) === clean(handle));
  if (!match) {
    const seen = allPages.map((p) => `${p.name} -> ${p.instagram_business_account?.username ? `@${p.instagram_business_account.username}` : "no Instagram linked"}`);
    stop(`No Facebook Page you manage is linked to @${handle}. Pages found: ${seen.join("; ") || "none"}.`);
  }
  // The app secret and temporary token are no longer needed, so they are removed from the file.
  setEnv({ INSTAGRAM_ACCESS_TOKEN: match.access_token, INSTAGRAM_ACCOUNT_ID: match.instagram_business_account.id, INSTAGRAM_USER_TOKEN: "", INSTAGRAM_APP_SECRET: "" });
  console.log(`Connected @${match.instagram_business_account.username} through the Page "${match.name}". Temporary login details removed from .env.`);
};

const postNext = async () => {
  const state = loadState();
  const dry = args.includes("--dry-run");
  const last = state.posted[state.posted.length - 1];
  if (last?.date === today()) return console.log(`Already posted today (${last.id}). Nothing to do.`);
  const entry = state.queue[0];
  if (!entry) { log("Queue empty, nothing posted."); notify("The reel queue is empty."); return console.log("The queue is empty. Nothing to post."); }
  // Only what was approved may post: any later change to the video or caption blocks it.
  if (!fs.existsSync(videoFile(entry.id))) stop(`${entry.id}: the video is missing. It was not posted.`);
  const caption = readCaption(entry.id);
  if (sha256(fs.readFileSync(videoFile(entry.id))) !== entry.videoHash || sha256(caption) !== entry.captionHash) {
    stop(`${entry.id}: the video or caption changed after approval, so it was not posted. Approve it again with queue add.`);
  }
  requireClean(entry.id);
  const who = await whoAmI();
  if (dry) return console.log(`DRY RUN. Would post ${entry.id} to @${who}. Nothing was posted.`);
  const permalink = await uploadAndPublish(entry.id, caption);
  state.queue.shift();
  state.posted.push({ id: entry.id, date: today(), permalink, at: new Date().toISOString() });
  saveState(state);
  log(`PUBLISHED ${entry.id} ${permalink}`);
  notify(`Posted ${entry.id}. ${state.queue.length} left in the queue.`);
  console.log(`PUBLISHED: ${permalink}`);
};

const schedule = () => {
  const action = args[1];
  const domain = `gui/${process.getuid()}`;
  if (action === "status") {
    const on = spawnSync("launchctl", ["print", `${domain}/${LABEL}`], { encoding: "utf8" }).status === 0;
    const time = fs.existsSync(plistPath) ? fs.readFileSync(plistPath, "utf8").match(/<key>Hour<\/key><integer>(\d+)<\/integer><key>Minute<\/key><integer>(\d+)/) : null;
    console.log(on && time ? `Daily schedule is ON at ${time[1].padStart(2, "0")}:${time[2].padStart(2, "0")}.` : "Daily schedule is OFF.");
  } else if (action === "remove") {
    spawnSync("launchctl", ["bootout", `${domain}/${LABEL}`]);
    fs.rmSync(plistPath, { force: true });
    console.log("Daily schedule removed. Nothing will post automatically.");
  } else if (action === "install") {
    const m = (opt("time") || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m || +m[1] > 23 || +m[2] > 59) stop("Usage: schedule install --time HH:MM, for example 19:00");
    const tool = fileURLToPath(import.meta.url);
    fs.mkdirSync(stateDir, { recursive: true });
    const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${LABEL}</string>
<key>ProgramArguments</key><array><string>${process.execPath}</string><string>${tool}</string><string>post-next</string></array>
<key>WorkingDirectory</key><string>${root}</string>
<key>EnvironmentVariables</key><dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string></dict>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>${+m[1]}</integer><key>Minute</key><integer>${+m[2]}</integer></dict>
<key>StandardOutPath</key><string>${path.join(stateDir, "schedule.log")}</string>
<key>StandardErrorPath</key><string>${path.join(stateDir, "schedule.log")}</string>
</dict></plist>
`;
    if (args.includes("--print")) return console.log(plist);
    fs.mkdirSync(path.dirname(plistPath), { recursive: true });
    fs.writeFileSync(plistPath, plist);
    spawnSync("launchctl", ["bootout", `${domain}/${LABEL}`]);
    const r = spawnSync("launchctl", ["bootstrap", domain, plistPath], { encoding: "utf8" });
    if (r.status !== 0) stop(`Could not start the schedule: ${r.stderr}`);
    console.log(`Daily schedule ON at ${m[1].padStart(2, "0")}:${m[2]}. It posts one approved reel per day.`);
  } else stop("Usage: schedule install --time HH:MM | schedule status | schedule remove");
};

const main = async () => {
  const command = args[0];
  const id = args[1] && !args[1].startsWith("--") ? args[1] : undefined;
  if (command === "connect") return connect();
  if (command === "schedule") return schedule();
  if (command === "post-next") return postNext();
  if (command === "check") {
    if (!id) stop("Usage: check <reel-id>");
    const { problems, caption } = checkFiles(id);
    console.log(`Caption: ${caption.length} characters`);
    problems.forEach((p) => console.log(`FIX  ${p}`));
    console.log(problems.length ? `${problems.length} problem(s).` : "Ready: meets Meta's published Reel specifications.");
    process.exitCode = problems.length ? 1 : 0;
    return;
  }
  if (command === "status") {
    const who = await whoAmI();
    const limit = await get(`${GRAPH}/${account()}/content_publishing_limit`, "quota_usage,config");
    const state = loadState();
    console.log(`Account: @${who}\nPosts used in the last 24 hours: ${JSON.stringify(limit.data?.[0] ?? limit)}\nQueue: ${state.queue.map((q) => q.id).join(", ") || "empty"}\nPosted: ${state.posted.length}`);
    return;
  }
  if (command === "test-upload") {
    if (!id) stop("Usage: test-upload <reel-id>");
    const { caption } = requireClean(id);
    const who = await whoAmI();
    const { status } = await uploadAndProcess(id, caption);
    if (status !== "FINISHED") stop(`Test failed: processing ended at ${status}. Nothing is live.`);
    console.log(`TEST PASSED for @${who}: Instagram processed the upload. It was not published. Meta discards unused uploads after 24 hours.`);
    return;
  }
  if (command === "publish") {
    if (!id) stop("Usage: publish <reel-id> [--confirm <handle>]");
    const { caption } = requireClean(id);
    const who = await whoAmI();
    console.log(`\nAccount: @${who}\nVideo:   ${videoFile(id)}\nCaption:\n${caption}\n`);
    if (clean(opt("confirm")) !== clean(who)) return console.log(`PREVIEW ONLY. Nothing was posted. To post, add: --confirm ${who}`);
    const permalink = await uploadAndPublish(id, caption);
    const state = loadState();
    state.posted.push({ id, date: today(), permalink, at: new Date().toISOString() });
    saveState(state);
    log(`PUBLISHED ${id} ${permalink}`);
    console.log(`PUBLISHED: ${permalink}`);
    return;
  }
  if (command === "queue") {
    const action = args[1];
    const state = loadState();
    if (action === "list") {
      if (!state.queue.length) return console.log("The queue is empty.");
      state.queue.forEach((q, i) => console.log(`${i + 1}. ${q.id} (approved ${q.approvedAt.slice(0, 10)})`));
      return;
    }
    const reel = args[2] && !args[2].startsWith("--") ? args[2] : stop("Usage: queue add <id> --confirm <handle> | queue remove <id> | queue list");
    if (action === "remove") {
      state.queue = state.queue.filter((q) => q.id !== reel);
      saveState(state);
      return console.log(`Removed ${reel}. ${state.queue.length} left in the queue.`);
    }
    if (action !== "add") stop("Usage: queue add <id> --confirm <handle> | queue remove <id> | queue list");
    const { caption } = requireClean(reel);
    if (!handle) stop("INSTAGRAM_USERNAME is blank in .env.");
    console.log(`\nAccount: @${handle}\nVideo:   ${videoFile(reel)}\nCaption:\n${caption}\n`);
    if (clean(opt("confirm")) !== clean(handle)) return console.log(`PREVIEW ONLY. Not queued. To approve this reel, add: --confirm ${handle}`);
    state.queue = state.queue.filter((q) => q.id !== reel);
    state.queue.push({ id: reel, videoHash: sha256(fs.readFileSync(videoFile(reel))), captionHash: sha256(caption), approvedAt: new Date().toISOString() });
    saveState(state);
    return console.log(`Approved ${reel}. Position ${state.queue.length} in the queue.`);
  }
  stop("Commands: connect, status, check, test-upload, publish, queue, post-next, schedule. See INSTAGRAM.md.");
};

main().catch((error) => {
  const message = error instanceof Stop ? error.message : `Unexpected error: ${error.message}`;
  console.error(`STOPPED: ${scrub(message)}`);
  if (args[0] === "post-next") { log(`FAILED ${message}`); notify(`Reel not posted: ${message}`); }
  process.exitCode = 1;
});
