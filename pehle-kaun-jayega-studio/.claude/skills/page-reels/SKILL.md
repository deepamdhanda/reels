---
name: page-reels
description: The main skill for every reel on @pehlekaunjayega (Pehle Kaun Jayega?), 3D road puzzles about who goes first, what a sign means and which driver is wrong, with a 5-second timer and vehicles that move to show the answer. Use for any "reel banao" request, road puzzle, traffic sign quiz, or Make next in this folder.
---

# Page reels

Read `CLAUDE.md` (rules, commands) and `STRATEGY.md` (topics, hooks) first. Scenes follow `.claude/skills/world3d-reels/SKILL.md`. Work in order.

## 1. Pick the topic
- Read `projects/TOPICS.md`. Never repeat a topic. Unless the user gave one, take the first unused idea in STRATEGY.md "First 14 reels". Then rotate pillars.
- **Verify the rule first** by opening its text. Note regulation number, wording, URL and date in `script.md`. If it does not say what the idea assumes, change the answer or the topic.
- Solve the puzzle twice: vehicle by vehicle, then check no other order or option also fits.
- Pick an id like `r1-teen-gaadi`. Run `npm run new -- <id> --3d`.

## 2. Script (about 30 s, always 25-35)

| Seconds | Beat | Picture |
|---|---|---|
| 0-2 | Hook question | Junction from above, vehicles waiting, `Big` on frame 0 |
| 2-9 | Conditions and choices ("Na signal, na sign. Laal, neeli, ya peeli?") | Closer shots, tags A/B/C on vehicles |
| 9-11 | "Paanch second. Comment karo." | Back to the full view |
| 11-16 | Silence, timer 5 to 1 | `Countdown`, `CommentBanner`, slow camera |
| 16-24 | Answer | Vehicles move one by one, numbers 1-2-3 |
| 24-27 | Why, one line, with the source | The deciding thing highlighted (empty right arm, sign, line) |
| 27-31 | Debate question, then follow line | Near the first picture, so it loops |

- About 45-60 spoken words besides the 5 s pause. Short spoken Hindi or Hinglish, unless the owner asked for another language.
- **Hook:** 8 words or fewer, about this puzzle, no greeting. See STRATEGY.md.
- **Answer in this reel.** Never hold it back.
- **Ending:** one debate question ("Aap pehle kisko bhejte?") then a follow line ("Agla chauraha miss mat karna. Follow karo."). Change the wording from reel to reel. Promise no specific next topic.
- **Safety:** say the conditions; where a vehicle has right of way, add "phir bhi dheere, dekh ke".

`script.md` headings: Puzzle (conditions, choices, answer, why people get it wrong), Road layout (which arm each vehicle is on), Beats, Facts and sources, Comment question, Spoken script, What is only an artist's drawing, Status.

## 3. Voice and captions
- `voice.txt`: Devanagari, with `[[PAUSE 5]]` exactly where the timer goes.
- `captions.txt`: the same words in Hinglish, **one for one**, no pause marker, no lone dashes or symbols.
- `npm run voice -- <id> --provider elevenlabs`
- `npm run sync -- <id> --lang hi --roman` (first time ever: `npm run setup:captions`)
- Print word times: `node -e 'require("./public/reels/<id>/captions.words.json").forEach((w,i)=>console.log(i,w.word,w.start))'`
- `REVEAL = a(<first word after the pause>)`, `COUNT_AT = REVEAL - 150`. Check the silent gap is about 5 s. If not, fix the audio first.
- You cannot hear audio. Ask the user to check pronunciation.

## 4. Scenes (3D)
Read the world3d skill, then `templates/reel3d/Reel.tsx` and `../gyaan-ka-dhamaka-studio/src/reels/c33-dharti-rassi/Reel.tsx` (countdown inside a 3D reel; copy its `Slot` helper) and `3d3-train-mod` (vehicles).

Parts: `carGeo(colour)` and `autoGeo()` from `city.ts` (both face +z). `signGeo()` is only a plain ring, so build each real sign from `P(...)` pieces with its correct shape and colour. Roads, markings, bikes: build from `box` / `cyl`.

**Road layout (get this right, the picture is the answer).** North = -z, east = +x, camera mostly from the south. India keeps left:

| Vehicle arrives from | Lane | `rotation.y` | Its right-hand road |
|---|---|---|---|
| South (going north) | x < 0 | `Math.PI` | East |
| North (going south) | x > 0 | `0` | West |
| West (going east) | z < 0 | `Math.PI / 2` | South |
| East (going west) | z > 0 | `-Math.PI / 2` | North |

- Roundabout: clockwise from above. With `x = R*cos(q)`, `z = R*sin(q)`, q increases.
- Reel 1 worked example (re-verify the rule): cars on South, East and North, West empty, all going straight. North has nobody on its right, so North, then East, then South.
- "Right" means the driver's right. Show it with an arrow on the road from that car, because it is not the viewer's right for every car.
- Vehicles never pass through each other. Waiting vehicles stay behind the stop line.
- The tall frame is narrow: keep waiting vehicles within about 8 units of the centre, and start with a high camera about 30-40 away. Push the fog far enough that the roads stay clear.
- No vehicle moves toward the answer before `REVEAL`. Small idle motion is fine (bobbing, indicators, people walking).
- Tags follow vehicles: return `{ text: "A", at: [...], size: 60 }` from `draw`.
- `Big` colours its `*gold word*` with a fixed yellow. Pass `color={brand.colors.gold}` (import `brand` from `../../brand`).
- `CommentBanner`: pass your own `text` and `sub`, for example `text="Comment karo: A, B ya C?"`.
- Timer: `<CountdownTicks at={COUNT_AT} />` in `sounds`, `<Countdown at={COUNT_AT} />` over the world. Never a card and a `Big` together.
- Sounds: `boom`, `whoosh`, `tick`, `riser`, `clang`. Never `shankh`.

## 5. Look, check, render
1. `npm run typecheck`
2. `node tools/look.mjs <id>`, open `out/<id>.look.jpg`. At least two rounds. Look closely at the answer: `--from 16 --to 24 --n 8 --scale 0.5`. Check every vehicle's lane, direction and order against `script.md`.
3. `npm run check -- <id> --mp4 /nonexistent`, fix every FIX, look at the contact sheet.
4. `npm run render -- <id>`, then `npm run check -- <id>`. Confirm the length is 25-35 s (the check does not enforce it).

## 6. Finish
`projects/<id>/post.md`:

```
## Caption
<the question, not the answer>
<the rule in one line, with source>
<safety line> <debate question> <follow line>

## Hashtags
<3-5, e.g. #trafficrules #roadsafety #drivingtest #pehlekaunjayega>
```

Add one line to `projects/TOPICS.md`: `<id>, <topic>, <date>`. Stop there. The dashboard posts; never post or queue without the owner's yes.

## The older skills in .claude/skills (written for another page: do not edit)

**world3d-reels:** use its steps, parts, look checklist and technical rules. Ignore its example topics, its pointers to a question loop, its `c33-...` id style and held-back ending, and `HeldBackCard`. Its example reels are in `../gyaan-ka-dhamaka-studio/src/reels/`.

**puzzle-reels:** use only the ideas of one question with one short answer, believable wrong options, verify before writing, and the countdown checks. Ignore everything else: its page description, series names, characters and cast, history and maths topics, comment keyword, approval gate for unattended runs (if a user is in the chat, do show the script and wait for a yes), question-loop and `QUESTIONS.md` references, flat story layout, Instagram steps, and `STUDIO-STEPS.md` where it mentions Instagram, queues or temple sounds. There is no `INSTAGRAM.md` here.

**Never use** `HookStage` or `EndStage` from `src/puzzle/Kit.tsx`, the character `gyaanu`, or the word DHAMAKA. They are the old page's.
