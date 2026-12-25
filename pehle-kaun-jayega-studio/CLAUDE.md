# Pehle Kaun Jayega Studio

This folder makes vertical (9:16) reels for **@pehlekaunjayega** on Instagram: 3D road puzzles in Hinglish. Who goes first, what a sign means, which driver is wrong. The viewer sees a junction from above, gets 5 seconds, then the cars move and show the answer.

**The main skill is `page-reels` (`.claude/skills/page-reels/SKILL.md`, in this folder). Load and follow it for every reel.** `STRATEGY.md` wins where any skill differs from it.

The user types one line, for example:

- `reel banao: char raaste, teen gaadi`
- `reel banao: gol chakkar mein pehla haq kiska`

## The page

- **Name:** Pehle Kaun Jayega?
- **Handle:** @pehlekaunjayega, set in `src/brand.ts`. The owner may not have created the account yet.
- **Promise:** "5 second mein batao, phir gaadiyan khud jawab dengi." One road puzzle per reel, answered in the same reel, with the rule named.
- **Audience:** Hindi-speaking people in India who drive, ride, are preparing for a learner's licence, or like to argue about road rules.
- **Language:** simple spoken Hindi or Hinglish. The voice reads Devanagari (`voice.txt`), the screen shows the same words in Hinglish (`captions.txt`).
- **Look:** low-poly 3D world with a moving camera in every scene (`.claude/skills/world3d-reels/SKILL.md`). Dark road-sign green, signal pink, sign blue, lime.

## Pipeline

```
pick topic + verify rule -> script -> voice -> caption sync -> 3D scenes -> look -> self-check -> render -> post.md
projects/<id>/                        vo.wav   captions.words.json   src/reels/<id>/          out/<id>.mp4
```

Posting is done by the dashboard. There is no question loop and no Instagram tool in this folder.

## Commands (all from this folder)

| What | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| Preview in browser | `npm run studio` |
| Look preview (no keys) | `npm run preview` |
| New reel (3D) | `npm run new -- <id> --3d` |
| Caption tool, first time only | `npm run setup:captions` |
| Voice | `npm run voice -- <id> --provider elevenlabs` |
| Caption sync | `npm run sync -- <id> --lang hi --roman` |
| Self-check | `npm run check -- <id>` |
| Render | `npm run render -- <id>` -> `out/<id>.mp4` |
| Check and render several | `npm run batch -- <id> <id> --check --render` (never `--audio`: it syncs without `--roman`) |
| Remake sound effects | `npm run sfx` |
| Mouth data only (sync already does it) | `npm run lipsync` |

`npm run flute` belongs to the Gita page. Do not use it.

## Where things live

- `.claude/skills/page-reels/SKILL.md`: how to make a reel. `STRATEGY.md`: what to make and why.
- `projects/TOPICS.md`: one line per reel (id, topic, date). **Every reel adds its line.** Never repeat a topic.
- `projects/<id>/`: `script.md`, `voice.txt`, `captions.txt`, `post.md`.
- `src/reels/<id>/Reel.tsx`: one reel. `src/reels/registry.ts` lists them.
- `src/world3d/`: the 3D kit (`kit.ts`, `city.ts`, `World3D.tsx`). `templates/reel3d/` is the starter.
- `src/puzzle/`: `Countdown`, `CountdownTicks`, `CommentBanner`, `AnswerCard`.
- `src/brand.ts`: colours, font, handle. `src/presets.ts`: matching looks (the export names are inherited; keep them).
- `src/layout.ts`: `SAFE_BOX`.
- `src/music.ts`: no music is set.
- Example reels to read (do not edit): `../gyaan-ka-dhamaka-studio/src/reels/`.
- `src/characters/`, `src/shlokas/`, `src/symbols/` came with the engine and belong to other pages.

## Ground rules

- Every fact has a source in `script.md`. No invented numbers or quotes. No "sirf 2% log" lines.
- No mocking any religion, caste, region, gender or group. Never draw a deity as a cartoon. No real living people as cartoons.
- Only original or licensed audio.
- Never print keys. Keys live only in `.env` or the environment.
- Never post or queue a reel without the owner's yes.
- Text stays inside `SAFE_BOX`.
- Reels are 25-35 s.
- Never show a final video without running the self-check and LOOKING at the contact sheet.
- Use `src/brand.ts` colours for text and cards. Real objects (roads, signs, cars) may have their real colours in the reel.

## Road safety rules (this page teaches people how to drive)

- **India only:** left-hand traffic. Vehicles keep left; a roundabout runs clockwise seen from above.
- **A rule comes from the Motor Vehicles (Driving) Regulations, 2017, the Motor Vehicles Act, or IRC 67 (signs).** Open the text and write the regulation or clause number in `script.md`. Blogs, quiz sites and memory are not sources. If you cannot confirm it, pick another topic.
- **State the conditions** that decide the answer, on screen and in voice: signal or not, signs or not, same-size roads or not. Police, signals and signs override the general right-of-way rule.
- **One correct answer.** If real life or another reading allows a second one, redesign the puzzle.
- **Right of way is not permission to go blind.** The explanation or caption says to slow down and look.
- **Never reward the wrong move.** A wrong driver stops short or is marked with a cross. No crash impact, injury, blood or wreck.
- No speeding, stunts, racing, phone use or drink driving shown as fun.
- Judge the move, never the person. Name vehicles by colour or type, never by state, community, gender or job.
- No real number plates, brand logos, real accident footage or real incidents.
- No fine amounts or penalties unless checked against the current official text on the day of writing.
