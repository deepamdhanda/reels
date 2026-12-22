# Gyaan Ka Dhamaka Studio

This folder makes vertical (9:16) reels for **@gyaankadhamaka** on Instagram: punchy Hinglish knowledge, story and puzzle reels about hidden history, science, psychology, business stories, GK, maths and logic. It is "Page 2" in `STRATEGY.md`. Page 1, the Gita page @VasudevKiGita, lives in `../geeta-reel-studio` and is not made here.

**Question loop (every reel):** every reel opens with a question and ends with a new question whose answer comes only in the next day's reel. Follow `.claude/skills/question-loop/SKILL.md` and keep `projects/QUESTIONS.md` up to date.

The user types one line, for example:

- `puzzle reel banao: bat aur ball`
- `5-second challenge: sabse zyaada pyramids kahan hain?`

For a puzzle, quiz or "comment your answer" reel, **load and follow `.claude/skills/puzzle-reels/SKILL.md`** (and `STUDIO-STEPS.md` beside it). Do not skip its approval gate. The other formats in `STRATEGY.md` section 9 (story reel, knowledge reel, publish, weekly review) do not have skills yet. Say so if asked, and offer to build one.

## The page

- **Handle:** @gyaankadhamaka, set in `src/brand.ts`. On 2026-11-13, instagram.com/gyaankadhamaka showed no profile. It is not claimed until the user creates the account.
- **Promise:** a daily 5-Second Challenge, plus story and fact reels (STRATEGY.md section 5).
- **Style the user wants:** a punchy hook in frame 0, cartoon characters, constant motion, the answer acted out as a story, and a comment question in every reel.

**3D is the daily style (from 2026-12-22, at the user's request):** every new reel's scenes are a low-poly 3D world with a moving camera, like `3d1`, `3d2` and `3d3`. Follow `.claude/skills/world3d-reels/SKILL.md` for the scenes, captions and look check. The flat style is only the fallback. Script, facts, question loop and all rules below are unchanged.

## Pipeline

```
choose puzzle + script -> USER APPROVES -> voice -> caption sync -> scenes -> render -> self-check -> caption + hashtags
projects/<id>/            (stop here!)     vo.wav   captions.words.json   src/reels/<id>/  out/<id>.mp4   out/<id>/check/
```

## Commands (all from this folder)

| What | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| Preview in browser | `npm run studio` |
| Look preview (no keys) | `npm run preview` or `npm run check -- Preview` |
| New reel scaffold (3D, the default) | `npm run new -- <id> --3d` |
| Quick look at a 3D reel | `node tools/look.mjs <id>` -> `out/<id>.look.jpg` |
| Caption sync for a 3D reel | `npm run sync -- <id> --lang hi --roman` |
| Voice | `npm run voice -- <id> --provider elevenlabs`. Put `[[PAUSE 5]]` in `voice.txt` for the countdown. |
| Caption sync | `npm run sync -- <id> --lang hi`, then `node tools/snap-times.mjs <id>` |
| Self-check | `npm run check -- <id>` |
| Render | `npm run render -- <id>` -> `out/<id>.mp4` |
| Instagram (see `INSTAGRAM.md`) | `npm run instagram -- status`, `check <id>`, `publish <id>`, `queue add <id>` |

`tools/.venv`, `tools/.hf-cache` and `.cache` are links to the Gita studio's copies (speech model, about 700 MB). Do not delete that folder's tools while this one uses them. If sync says `PermissionError` on `~/.cache/huggingface`, run it with `HF_HOME=$PWD/tools/.hf-cache`.

## Where things live

- `src/brand.ts`: colours, font and handle. `src/presets.ts`: Dhamaka Night (default) and Dhamaka Day.
- `src/puzzle/`: `QuestionCard`, `Countdown`, `CountdownTicks`, `CommentBanner`, `AnswerCard`, `HeldBackCard` and `PuzzleReelShell`.
- `src/characters/`: cartoon `Person`, `Palace`, `Battlefield`, `Beam`, `WordStream`, `NameTag` and `SpeechBubble`. Add this page's own cast here.
- `src/symbols/Burst.tsx`: the turning burst behind every reel (it replaces the Gita page's mandala).
- `src/music.ts`: **no music is set**. Add only an original or properly licensed track, recorded in `public/audio/LICENCE.md`.
- `src/world3d/`: the 3D kit (`kit.ts`, `city.ts`, `World3D.tsx`). `templates/reel3d/` is the starter.
- `src/reels/<id>/Reel.tsx`: one reel. `src/reels/preview/Reel.tsx` is the house example, and `src/reels/registry.ts` lists them.
- `projects/<id>/`: `script.md`, `voice.txt`, `captions.txt` and `post.md`.
- `src/shlokas/`, `ShlokaCard`, `Diya`, `Mandala` and `IntroScene` came with the engine. They belong to the Gita page and are not used here.

## Ground rules

- Every fact, number and name has a source in `script.md`. No invented stats or unverifiable quotes. Psychology claims need a real study. The one exception is the house dare line, "Sirf 2% log hi iska jawab de sakte hain!", which opens every puzzle reel as a challenge, never as a fact.
- Maths and riddles are solved twice before scripting.
- No mocking any religion, caste, region, gender or group. No real living people as cartoons. Never draw a deity as a cartoon.
- Never skip the script approval gate, or show a final video without the self-check and LOOKING at the contact sheet.
- Show time remaining at every stage, with renders live in the Terminal panel.
- API keys only in `.env`, and never print them. This folder's `.env` has the voice key and an empty Instagram login. The @VasudevKiGita login is deliberately not here.
- Never post or queue a reel without a clear yes in chat for that specific reel, and only to @gyaankadhamaka.
- Never use ripped or unverified audio.
- Use `src/brand.ts` values, and do not hard-code colours inside reels.
- Keep reels 25-35 s, never over 40 s (STRATEGY.md, analytics review 2026-12-15). Keep text inside `SAFE_BOX`.
