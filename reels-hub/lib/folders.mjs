// Creates a new reel studio folder from reel-studio-kit, themed and briefed from the New folder form.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CLAUDE_DIR } from "./scan.mjs";
import { WIZ_DIR, workingGeminiKey } from "./wizard.mjs";
import { scanFolders } from "./scan.mjs";

const KIT = path.join(CLAUDE_DIR, "reel-studio-kit");

export const THEMES = {
  "clean-light": { name: "Clean Light", colors: { bg: "#F5F5F2", surface: "#FFFFFF", text: "#14161A", accent: "#2B6CF6", accent2: "#12B886" }, font: "Inter", radius: 32, shadow: true },
  "bold-dark": { name: "Bold Dark", colors: { bg: "#0D0F14", surface: "#1B1F29", text: "#F4F5F7", accent: "#F5C518", accent2: "#38D6E8" }, font: "SpaceGrotesk", radius: 12, shadow: false },
  "soft-pastel": { name: "Soft Pastel", colors: { bg: "#FBF3EC", surface: "#FFFFFF", text: "#2A2433", accent: "#E8590C", accent2: "#7C5CFC" }, font: "Nunito", radius: 44, shadow: true },
  "diya-night": { name: "Diya Night", colors: { bg: "#140B05", surface: "#2A1A0E", text: "#FFF3E0", accent: "#FF9F1C", accent2: "#FFD166" }, font: "Nunito", radius: 28, shadow: true },
  "neon-tech": { name: "Neon Tech", colors: { bg: "#070A12", surface: "#121A2B", text: "#E8F1FF", accent: "#00E5FF", accent2: "#B026FF" }, font: "SpaceGrotesk", radius: 16, shadow: false },
  "horror-noir": { name: "Horror Noir", colors: { bg: "#0A0A0A", surface: "#1A1414", text: "#EDE6E3", accent: "#C1121F", accent2: "#8D99AE" }, font: "SpaceGrotesk", radius: 8, shadow: false },
  "nature-calm": { name: "Nature Calm", colors: { bg: "#F1F5EE", surface: "#FFFFFF", text: "#1F2D1F", accent: "#2F8F46", accent2: "#E9A23B" }, font: "Nunito", radius: 36, shadow: true },
};

const run = (cmd, args) => new Promise((resolve, reject) => {
  const p = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", (d) => (err += d));
  p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(err.trim() || `${cmd} failed`))));
});

export const slugify = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

const list = (items) => (items?.length ? items.map((i) => `- ${i}`).join("\n") : "- (not set yet)");

/** Copies the kit (APFS clone: instant and uses no extra disk for node_modules), removes its sample reel, applies brand and brief. */
export const createFolder = async (form) => {
  const slug = slugify(form.name);
  if (!slug) throw new Error("Give the folder a name.");
  const dir = path.join(CLAUDE_DIR, slug);
  if (fs.existsSync(dir)) throw new Error(`A folder called ${slug} already exists.`);
  if (!fs.existsSync(path.join(KIT, "package.json"))) throw new Error("reel-studio-kit is missing, so there's no template to copy.");

  await run("cp", ["-Rc", KIT, dir]);
  try {
    // Remove the kit's sample reel and its rendered files. Keep the Demo composition the kit's own tools use.
    for (const p of ["projects/khali-time", "src/reels/khali-time", "public/reels/khali-time", "out", ".DS_Store"]) fs.rmSync(path.join(dir, p), { recursive: true, force: true });
    fs.mkdirSync(path.join(dir, "out"), { recursive: true });
    const reg = path.join(dir, "src/reels/registry.ts");
    fs.writeFileSync(reg, fs.readFileSync(reg, "utf8").split("\n").filter((l) => !l.includes("khali")).join("\n"));
    for (const f of fs.readdirSync(dir)) if (f.endsWith(".zip")) fs.rmSync(path.join(dir, f));

    // Brand
    const theme = THEMES[form.theme] || THEMES["clean-light"];
    const colors = { ...theme.colors, ...(form.accent ? { accent: form.accent } : {}) };
    const handle = form.handle ? `@${String(form.handle).replace(/^@/, "")}` : "@yourhandle";
    const brandFile = path.join(dir, "src/brand.ts");
    const brand = fs.readFileSync(brandFile, "utf8").replace(/export const brand: Brand = \{[\s\S]*?\n\};/, `export const brand: Brand = {
  colors: {
    bg: "${colors.bg}",
    surface: "${colors.surface}",
    text: "${colors.text}",
    accent: "${colors.accent}",
    accent2: "${colors.accent2}",
  },
  font: "${theme.font}",
  radius: ${theme.radius},
  shadow: ${theme.shadow},
  handle: "${handle}",
};`);
    fs.writeFileSync(brandFile, brand);

    // .env: voice keys from the kit (if any) plus this page's Instagram handle. Values are copied, never printed.
    let kitEnv = fs.existsSync(path.join(KIT, ".env")) ? fs.readFileSync(path.join(KIT, ".env"), "utf8") : fs.readFileSync(path.join(KIT, ".env.example"), "utf8");
    // The kit's own Gemini key may be out of credit: give the new folder the one that works now.
    const gemini = workingGeminiKey(scanFolders());
    if (gemini) kitEnv = /^GEMINI_API_KEY=.*$/m.test(kitEnv) ? kitEnv.replace(/^GEMINI_API_KEY=.*$/m, () => `GEMINI_API_KEY=${gemini}`) : `${kitEnv.trimEnd()}\nGEMINI_API_KEY=${gemini}\n`;
    fs.writeFileSync(path.join(dir, ".env"), `${kitEnv.trimEnd()}\n\n# Instagram page for this folder (Reels Hub uses it as the default account)\nINSTAGRAM_USERNAME=${handle.slice(1) === "yourhandle" ? "" : handle.slice(1)}\n`, { mode: 0o600 });

    // Brief + strategy, which Claude reads before every reel
    const date = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(path.join(dir, "STRATEGY.md"), `# ${form.name}: content strategy

Created from Reels Hub on ${date}. Claude reads this file and BRIEF.md before writing any reel.

## Page

- **Instagram:** ${handle}
- **Niche:** ${(form.niches || []).join(", ") || "(not set)"}
- **Audience:** ${form.audience || "(not set)"}
- **Language:** ${form.language || "(not set)"}
- **Tone:** ${(form.tones || []).join(", ") || "(not set)"}
- **Reel length:** ${form.length || "35-55 s"}
- **Voice:** ${form.voice || "(not set)"}
- **Posting:** ${form.frequency || "(not set)"}${form.time ? ` at ${form.time}` : ""}

## Content pillars

${list((form.pillars || "").split(/\n|,/).map((s) => s.trim()).filter(Boolean))}

## Strategies

${list(form.strategies)}

## Goals and notes

${form.notes?.trim() || "(none yet)"}

## Question loop (every reel)

Every reel opens with a question, gives yesterday's answer right after the hook, and ends with a new question that is answered only in the next day's reel ("Jawab kal! Follow karo, miss mat karna"). How to do it: \`.claude/skills/question-loop/SKILL.md\`. Questions and their secret answers are logged in \`projects/QUESTIONS.md\`.
`);
    fs.writeFileSync(path.join(dir, "BRIEF.md"), `# ${form.name}

The look is the **${theme.name}** theme${form.accent ? ` with accent ${form.accent}` : ""}, set in \`src/brand.ts\`. The content plan is in \`STRATEGY.md\`.
Make every reel fit the niche, audience, language and tone there. When something there changes, update STRATEGY.md.
`);
    // From the wizard: profile picture, bio, and the skill learned from the picked viral reels.
    const wiz = /^[a-f0-9]{16}$/.test(form.session || "") ? path.join(WIZ_DIR, form.session) : null;
    if (wiz && fs.existsSync(wiz)) {
      fs.mkdirSync(path.join(dir, "brand"), { recursive: true });
      const avatar = path.basename(form.avatar || "");
      if (avatar && fs.existsSync(path.join(wiz, avatar))) fs.copyFileSync(path.join(wiz, avatar), path.join(dir, "brand/profile.png"));
      const pr = form.profile || {};
      fs.writeFileSync(path.join(dir, "brand/profile.json"), JSON.stringify({ handle: handle.slice(1), displayName: pr.displayName || form.name, igBio: pr.igBio || "", ytName: form.name, ytDescription: pr.ytDescription || "", pinnedIdea: pr.pinnedIdea || "", updatedAt: new Date().toISOString() }, null, 2));
      fs.writeFileSync(path.join(dir, "PROFILE.md"), `# ${form.name}: profile

Paste these when you create the accounts. The picture is \`brand/profile.png\`.

## Instagram (@${handle.slice(1)})

**Name field:** ${pr.displayName || form.name}

**Bio:**
${(pr.igBio || "").split("\n").map((l) => `> ${l}`).join("\n")}

## YouTube (@${handle.slice(1)})

**Channel name:** ${form.name}

**Description:** ${pr.ytDescription || ""}

## First reel to post and pin

${pr.pinnedIdea || ""}
`);
      if (fs.existsSync(path.join(wiz, "SKILL.md"))) {
        fs.mkdirSync(path.join(dir, ".claude/skills/viral-playbook"), { recursive: true });
        fs.copyFileSync(path.join(wiz, "SKILL.md"), path.join(dir, ".claude/skills/viral-playbook/SKILL.md"));
      }
      if (fs.existsSync(path.join(wiz, "picks.json"))) {
        const picks = JSON.parse(fs.readFileSync(path.join(wiz, "picks.json"), "utf8"));
        fs.mkdirSync(path.join(dir, "research"), { recursive: true });
        fs.writeFileSync(path.join(dir, "research/viral-picks.md"), `# The ${picks.length} viral reels this page is modelled on\n\nPicked in Reels Hub on ${date}.\n\n${picks.map((r, i) => `${i + 1}. [${(r.title || r.url).replace(/[\[\]]/g, "")}](${r.url}) by ${r.platform === "youtube" ? "" : "@"}${r.creator.trim()} on ${r.platform === "youtube" ? "YouTube" : "Instagram"}: ${r.views.toLocaleString("en-IN")} views${r.outlier ? `, ${r.outlier}x that account's usual` : ""}`).join("\n")}\n`);
        fs.appendFileSync(path.join(dir, "STRATEGY.md"), `\n## Viral playbook\n\nEvery reel follows \`.claude/skills/viral-playbook/SKILL.md\`, learned from the reels in \`research/viral-picks.md\`.\n`);
      }
    }
    const claudeMd = path.join(dir, "CLAUDE.md");
    fs.writeFileSync(claudeMd, fs.readFileSync(claudeMd, "utf8").replace(/^# Reel Studio Kit\n/, `# ${form.name}\n\nThis is the studio for **${handle}** (${(form.niches || []).join(", ") || "niche not set"}). **Read \`BRIEF.md\` and \`STRATEGY.md\` before writing any reel**, and follow them. If \`.claude/skills/viral-playbook/SKILL.md\` exists, every script, hook and caption follows it.\n`));
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
  return { slug, dir };
};

/** The prompt to paste into Claude Code so it finishes the setup of a new folder. */
export const setupPrompt = (slug, form) => `I just created a new reel studio in the folder Desktop/Claude/${slug} for ${form.handle ? `@${String(form.handle).replace(/^@/, "")}` : "a new page"}.
Read its CLAUDE.md, BRIEF.md and STRATEGY.md. Then:
1. Check that src/brand.ts fits the niche and theme, and adjust the presets if needed.
2. If .claude/skills/viral-playbook/SKILL.md exists, read it: it's the style learned from the viral reels I picked. Follow it.
3. Suggest the first 5 reel ideas that fit the strategy, each with its hook.
Wait for me to pick one before writing a script.`;
