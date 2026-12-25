# Antariksh 3D Studio

This folder makes vertical (9:16) reels for **@antariksh3d**: space sizes, distances and "what if" questions, in Hindi voice with Hinglish captions, shown in 3D.

**Read `STRATEGY.md` before writing any reel.** `SCRIPTS.md` holds 10 ready, fact-checked scripts: use the lowest-numbered one not yet in `projects/`. After those, find new ideas that fit the strategy.

For every reel's scenes, follow `3D-STYLE.md`. The parts of the 3D kit are explained in `../gyaan-ka-dhamaka-studio/.claude/skills/world3d-reels/SKILL.md`, and `../gyaan-ka-dhamaka-studio/src/reels/3d2-gol-dhakkan/Reel.tsx` is a full example (read only; never edit that folder).

Add a line to `projects/TOPICS.md` for every reel.

## Ending (2026-12-25, also applies to SCRIPTS.md)
The answer is in the same reel. The last 3 s are spoken and on screen: "Roz ek antariksh sawaal. Kal: <topic>. Follow karo." Name the topic of the next unused script, and make that one next. A ready script's own question stays just before it.

## Commands (all from this folder)

| What | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| New reel (3D) | `npm run new -- <id> --3d` (ids: `a1-...`, `a2-...`) |
| Voice | `npm run voice -- <id> --provider elevenlabs` |
| Caption sync | `npm run sync -- <id> --lang hi --roman` |
| Look at the 3D | `node tools/look.mjs <id>` -> `out/<id>.look.jpg` |
| Self-check | `npm run check -- <id>` |
| Render | `npm run render -- <id>` -> `out/<id>.mp4` |

Each reel has `projects/<id>/`: `script.md` (first line `# <id>: <title>`, with facts and sources), `voice.txt` (Devanagari), `captions.txt` (the same words in Hinglish, one for one) and `post.md` (headings `## Caption` and `## Hashtags`).

## Ground rules

- Every number has a source in `script.md`. Check each calculation twice. Prefer NASA / ESA.
- Say when a picture is not to scale, in the caption.
- "What if" answers that are impossible in real life are labelled as imagination.
- No ripped or unverified audio, no downloaded models, no agency logos, no real living people.
- Use `src/brand.ts` colours. Keep text inside `SAFE_BOX`.
- API keys only in `.env`, never printed.
- Never post or queue a reel by hand without a clear yes from the owner.
