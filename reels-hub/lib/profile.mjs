// Each folder's page profile (picture, name field, bio, YouTube text), kept in the folder so it can be reused:
// brand/profile.json (the data), brand/profile.png (the picture) and PROFILE.md (the same, readable).
import fs from "node:fs";
import path from "node:path";
import { CLAUDE_DIR } from "./scan.mjs";

const IMG = /\.(png|jpe?g|webp)$/i;
const squash = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** The picture: brand/profile.*, else an image in the folder or in Desktop/Claude/Reels whose name matches the handle. */
export const pictureFile = (folder) => {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) { const f = path.join(folder.dir, "brand", `profile.${ext}`); if (fs.existsSync(f)) return f; }
  const handle = squash(folder.env.INSTAGRAM_USERNAME);
  const look = (dir, needMatch) => {
    try {
      const files = fs.readdirSync(dir).filter((f) => IMG.test(f));
      return files.find((f) => handle && squash(f).startsWith(handle)) || (needMatch ? null : files[0]);
    } catch { return null; }
  };
  const own = look(folder.dir, true) || look(path.join(folder.dir, "brand"), false);
  if (own) return fs.existsSync(path.join(folder.dir, own)) ? path.join(folder.dir, own) : path.join(folder.dir, "brand", own);
  const shared = look(path.join(CLAUDE_DIR, "Reels"), true);
  return shared ? path.join(CLAUDE_DIR, "Reels", shared) : null;
};

const fromMarkdown = (md) => {
  const get = (re) => md.match(re)?.[1]?.trim() || "";
  return {
    displayName: get(/\*\*Name field:\*\*\s*(.+)/),
    igBio: (md.match(/\*\*Bio:\*\*\s*\n((?:>.*\n?)+)/)?.[1] || "").split("\n").map((l) => l.replace(/^>\s?/, "")).filter((l, i, a) => l || i < a.length - 1).join("\n").trim(),
    ytName: get(/\*\*Channel name:\*\*\s*(.+)/),
    ytDescription: get(/\*\*Description:\*\*\s*(.+)/),
    pinnedIdea: get(/## First reel to post and pin\s*\n+([^\n#][^\n]*)/),
  };
};

export const readProfile = (folder) => {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(path.join(folder.dir, "brand", "profile.json"), "utf8")); } catch {
    try { data = fromMarkdown(fs.readFileSync(path.join(folder.dir, "PROFILE.md"), "utf8")); } catch {}
  }
  const pic = pictureFile(folder);
  return {
    handle: folder.env.INSTAGRAM_USERNAME || data.handle || "",
    displayName: data.displayName || "", igBio: data.igBio || "", ytName: data.ytName || "", ytDescription: data.ytDescription || "", pinnedIdea: data.pinnedIdea || "",
    picture: pic ? { name: path.basename(pic), shared: !pic.startsWith(folder.dir), v: Math.round(fs.statSync(pic).mtimeMs) } : null,
    saved: !!(data.displayName || data.igBio || data.ytDescription),
  };
};

export const profileMarkdown = (name, handle, p) => `# ${name}: profile

Paste these when you set up or update the accounts. The picture is \`brand/profile.png\`. Edit this in Reels Hub (Profile button), which keeps this file and \`brand/profile.json\` in step.

## Instagram (@${handle})

**Name field:** ${p.displayName || ""}

**Bio:**
${String(p.igBio || "").split("\n").map((l) => `> ${l}`).join("\n")}

## YouTube (@${handle})

**Channel name:** ${p.ytName || name}

**Description:** ${p.ytDescription || ""}

## First reel to post and pin

${p.pinnedIdea || ""}
`;

export const saveProfile = (folder, p) => {
  const clean = (v, n) => String(v || "").slice(0, n);
  const data = { handle: folder.env.INSTAGRAM_USERNAME || p.handle || "", displayName: clean(p.displayName, 30), igBio: clean(p.igBio, 150), ytName: clean(p.ytName, 100), ytDescription: clean(p.ytDescription, 1000), pinnedIdea: clean(p.pinnedIdea, 300), updatedAt: new Date().toISOString() };
  fs.mkdirSync(path.join(folder.dir, "brand"), { recursive: true });
  fs.writeFileSync(path.join(folder.dir, "brand", "profile.json"), JSON.stringify(data, null, 2));
  fs.writeFileSync(path.join(folder.dir, "PROFILE.md"), profileMarkdown(folder.name, data.handle.replace(/^@/, ""), data));
  return data;
};

/** Puts a new picture in brand/profile.png, keeping the old one as brand/profile-old-<time>.png. */
export const setPicture = (folder, srcFile) => {
  const dir = path.join(folder.dir, "brand");
  fs.mkdirSync(dir, { recursive: true });
  const cur = path.join(dir, "profile.png");
  if (fs.existsSync(cur)) fs.renameSync(cur, path.join(dir, `profile-old-${Date.now()}.png`));
  fs.copyFileSync(srcFile, cur);
};

/** A short description of the folder's niche for the AI, from its CLAUDE.md. */
export const nicheOf = (folder) => {
  try {
    const t = fs.readFileSync(path.join(folder.dir, "CLAUDE.md"), "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 2).join(" ");
    return t.replace(/[`*]/g, "").slice(0, 400);
  } catch { return folder.name; }
};
