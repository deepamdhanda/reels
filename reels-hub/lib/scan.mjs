// Finds every reel in the studio folders next to this hub, with its video, caption, title and posting history.
import fs from "node:fs";
import path from "node:path";

export const CLAUDE_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();
const pretty = (id) => id.replace(/^[a-z]\d+v\d+-|^[a-z]\d+-/, "").replace(/-\d+-\d+$/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const readEnv = (dir) => {
  const env = {};
  for (const line of read(path.join(dir, ".env")).split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
};

/** Caption + hashtags from projects/<id>/post.md, the same way the studio's Instagram tool reads it. */
const captionFromPostMd = (file) => {
  const text = read(file);
  const section = (name) => text.match(new RegExp(`## ${name}\\n([\\s\\S]*?)(?=\\n## |$)`))?.[1].trim() || "";
  return [section("Caption"), section("Hashtags")].filter(Boolean).join("\n\n");
};

// Newest playable video: out/<id>.mp4, else the latest saved version under public/reels/<id>/_vN/.
const findVideo = (dir, id) => {
  const main = path.join(dir, "out", `${id}.mp4`);
  if (fs.existsSync(main)) return { file: main, archived: false };
  const base = path.join(dir, "public", "reels", id);
  if (!isDir(base)) return null;
  const versions = fs.readdirSync(base).filter((v) => /^_v\d+$/.test(v)).sort((a, b) => +b.slice(2) - +a.slice(2));
  for (const v of versions) {
    const mp4 = fs.readdirSync(path.join(base, v)).find((f) => f.endsWith(".mp4"));
    if (mp4) return { file: path.join(base, v, mp4), archived: true, version: v.slice(1) };
  }
  return null;
};

const remotionReels = (dir) =>
  fs.readdirSync(path.join(dir, "projects"))
    // "demo" is the kit's own worked example, not a reel to post.
    .filter((id) => isDir(path.join(dir, "projects", id)) && !id.startsWith(".") && !id.startsWith("_") && id !== "demo")
    .map((id) => {
      const script = read(path.join(dir, "projects", id, "script.md"));
      const heading = script.match(/^#\s+[^:\n]+:\s*(.+)$/m)?.[1]?.trim();
      return {
        id,
        title: heading && !/instagram post/i.test(heading) ? heading : pretty(id),
        caption: captionFromPostMd(path.join(dir, "projects", id, "post.md")),
        video: findVideo(dir, id),
        cover: null,
        note: null,
      };
    });

const storyReels = (dir) =>
  fs.readdirSync(path.join(dir, "stories"))
    .filter((id) => isDir(path.join(dir, "stories", id)))
    .map((id) => {
      let story = {};
      try { story = JSON.parse(read(path.join(dir, "stories", id, "story.json"))); } catch {}
      const mp4 = path.join(dir, "output", `${id}.mp4`);
      const cover = path.join(dir, "output", `${id}_cover.jpg`);
      return {
        id,
        title: story.title || pretty(id),
        caption: [story.caption, (story.hashtags || []).join(" ")].filter(Boolean).join("\n\n"),
        video: fs.existsSync(mp4) ? { file: mp4, archived: false } : null,
        cover: fs.existsSync(cover) ? cover : null,
        note: "AI-generated: add Instagram's AI label after posting.",
      };
    });

/** Posts the studio's own Instagram tool has recorded in .instagram/state.json. */
const studioPosts = (dir) => {
  try {
    const state = JSON.parse(read(path.join(dir, ".instagram", "state.json")));
    return { posted: state.posted || [], queue: (state.queue || []).map((q) => q.id) };
  } catch { return { posted: [], queue: [] }; }
};

/** Every folder in Desktop/Claude that holds reels. */
export const scanFolders = () => {
  const folders = [];
  for (const name of fs.readdirSync(CLAUDE_DIR).sort()) {
    const dir = path.join(CLAUDE_DIR, name);
    if (!isDir(dir) || name.startsWith(".") || name === "reels-hub") continue;
    let reels = null, kind = null;
    if (isDir(path.join(dir, "projects")) && isDir(path.join(dir, "out"))) { reels = remotionReels(dir); kind = "remotion"; }
    else if (isDir(path.join(dir, "stories")) && isDir(path.join(dir, "output"))) { reels = storyReels(dir); kind = "story"; }
    if (!reels) continue;
    const env = readEnv(dir);
    folders.push({ name, dir, kind, env, reels, hasPostingTool: fs.existsSync(path.join(dir, "tools", "instagram", "index.mjs")), ...studioPosts(dir) });
  }
  return folders;
};
