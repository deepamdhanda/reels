# Geeta Reel Studio

This folder makes vertical (9:16) Bhagavad Gita reels end to end. The user types one line, for example:

- `geeta reel banao: krodh par kaabu`
- `reel on Gita 2.47`

For a request like that, **load and follow `.claude/skills/geeta-reels/SKILL.md`**. It holds the full workflow and the reverence rules. Do not skip its steps or its approval gate.

For a quiz, riddle or "comment your answer" reel (`puzzle reel banao: ...`, `Gita Quiz`, `5-Second Challenge`), **load `.claude/skills/puzzle-reels/SKILL.md`**. Its pieces live in `src/puzzle/`, and `src/reels/q1-pehla-sawaal/` is the example. The content strategy for both pages is in `STRATEGY.md`.

The page is **@VasudevKiGita** on Instagram. Its promise is one reel per day.

**Question loop (every reel):** every reel opens with a question and ends with a new question whose answer comes only in the next day's reel. Follow `.claude/skills/question-loop/SKILL.md` and keep `projects/QUESTIONS.md` up to date.

**3D is the daily style (from 2026-12-22, at the user's request):** every new reel's scenes are a low-poly 3D world with a moving camera, like `3d1`, `3d2` and `3d3`. Follow `.claude/skills/world3d-reels/SKILL.md` for the scenes, captions and look check. The flat style is only the fallback. Script, facts, question loop and all rules below are unchanged.

## Pipeline

```
choose verse + script -> USER APPROVES -> voice -> caption sync -> scenes -> render -> self-check -> caption + hashtags
projects/<id>/           (stop here!)     vo.wav   captions.words.json   src/reels/<id>/  out/<id>.mp4   out/<id>/check/
```

## Commands (all from this folder)

| What | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| Preview in browser | `npm run studio` |
| New reel scaffold (3D, the default) | `npm run new -- <id> --3d` |
| Quick look at a 3D reel | `node tools/look.mjs <id>` -> `out/<id>.look.jpg` |
| Caption sync for a 3D reel | `npm run sync -- <id> --lang hi --roman` |
| Voice | `npm run voice -- <id> --provider elevenlabs` (or `openai`, or `own --file <path>`) |
| Caption sync | `npm run sync -- <id> --lang hi` |
| Self-check | `npm run check -- <id>` |
| Render | `npm run render -- <id>` -> `out/<id>.mp4` |
| Proof every verse | `npm run check -- ShlokaProof` |
| Theme preview (no keys) | `npm run preview` |
| Remake fallback flute | `npm run flute` |
| Remake sound effects | `npm run sfx` |
| Instagram (see `INSTAGRAM.md`) | `npm run instagram -- status`, `check <id>`, `queue add <id>`, `post-next --dry-run`, `schedule status` |

One-time for caption sync: `npm run setup:captions` (Python 3.11+ and ffmpeg needed).

## Where things live

- `src/shlokas/library.ts`: the only place shloka text lives. `SOURCES.md` records how it was checked.
- `src/components/ShlokaCard.tsx`: `ShlokaCard` and `ShlokaMeaning`.
- `src/symbols/`: `Mandala`, `Diya` (flame follows the voice), `Lotus`.
- `src/fonts.ts` loads Mukta, Hind and Noto Serif Devanagari from `public/fonts/` (local copies of the Google files, so a slow network can't stall renders). Refresh them with `node tools/fetch-fonts.mjs`.
- `src/brand.ts`: colours, font and handle. `src/presets.ts`: Diya Night, Parchment Dawn, Yamuna Blue.
- `src/music.ts`: background flute. `public/audio/LICENCE.md`: record of its licence.
- `src/world3d/`: the 3D kit (`kit.ts`, `city.ts`, `World3D.tsx`). `templates/reel3d/` is the starter.
- `src/reels/<id>/Reel.tsx`: one reel. `src/reels/preview/Reel.tsx` is the example, and `src/reels/registry.ts` lists them.
- `projects/<id>/`: `script.md`, `voice.txt`, `captions.txt`.
- `public/reels/<id>/`: `vo.wav`, `captions.words.json`, `mouth.json` (generated; the diya reads voice levels from `mouth.json`).

## Ground rules

- Never type or write Sanskrit from memory. Verses come from the library, and new verses follow "Adding a shloka" in the skill.
- Never present our reflection as the Gita's words. No invented or unverifiable quotes.
- Never skip the script approval gate, or render a final video without the self-check and LOOKING at the contact sheet.
- Show time remaining at every stage, with renders live in the Terminal panel. See the skill.
- Never put API keys anywhere but `.env`, and never print them.
- Never approve a reel for the Instagram queue, or post one, without a clear yes in chat for that specific reel.
- Never use ripped or unverified audio. A "CC0" label alone is not proof.
- Use `src/brand.ts` values, and do not hard-code colours inside reels.
- Keep reels 25-35 s, never over 40 s (STRATEGY.md, analytics review 2026-12-15). Keep text inside `SAFE_BOX`.
