---
name: world3d-reels
description: How the pictures of every automatic daily reel on this page are made - a low-poly 3D world with a moving camera (src/world3d), like 3d1, 3d2 and 3d3. Use for every new reel's scenes unless the topic truly cannot work in 3D, and whenever the user says "3D reel".
---

# 3D reels (the daily style from 2026-12-22, at the user's request)

The user saw six 3D reels, said "yeah these are the best", and asked for the daily automatic reels in the same style. This skill replaces only the **scenes** step. Topic, facts, script, question loop, length, caption and every ground rule stay as in CLAUDE.md, STRATEGY.md and the other skills.

**Reverence (never break):** never build, show or voice a deity in 3D: no Krishna, no Vishwaroop, no idol. Show a symbol instead (an empty chariot seat with a flag, a conch, a peacock feather, light). Human characters of the Mahabharata are fine, shown with dignity, no blood and no gore. Any Sanskrit comes from the library through `ShlokaCard`, laid over a calm 3D scene, never typed.

**Good 3D topics here:** battle formations, armies and numbers, palaces, journeys, a decision seen from both sides, the setting of a verse (two armies, a chariot in the middle). A verse reel can use 3D for the setting and `ShlokaCard` for the words.

## Steps

1. **Pick a topic that can be SEEN.** Something moves, grows, falls, turns, fills up or is compared. The proof should be the picture, not text on a card.
2. `npm run new -- <id> --3d`. This gives a small working 3D reel. Keep the page's own id style (`q14-...`), not `3d...`.
3. Write `script.md`, then `voice.txt` (Hindi, Devanagari, which the voice reads) and `captions.txt` (**the same words in Hinglish**, one for one, shown on screen). Same number of words in both. No separate dash or symbol standing alone.
4. `npm run voice -- <id> --provider elevenlabs`, then `npm run sync -- <id> --lang hi --roman`. It stops and prints the word pairs if the two files do not match.
5. Write the word numbers down (`node -e 'require("./public/reels/<id>/captions.words.json").forEach((w,i)=>console.log(i,w.word,w.start))'`) and use them for every cut, headline and sound: `a(n)`.
6. Read **one** full example before building: `src/reels/3d1-chakravyuh/Reel.tsx` (people and crowds), `3d2-lakshagriha` (building, tunnel, fire, night) or `3d3-akshauhini` (numbers and huge counts).
7. Build worlds and shots. `npm run typecheck`.
8. **LOOK:** `node tools/look.mjs <id>` makes `out/<id>.look.jpg`, 24 small pictures in a grid. Open it with Read and go through the list below. Fix, look again. Do at least two rounds. Look closer at one part with `--from 8 --to 12 --n 8 --scale 0.5`.
9. `npm run check -- <id> --mp4 /nonexistent` and fix everything marked FIX.

If the 3D picture still looks wrong after four rounds, or WebGL will not start, make the scenes in the older flat style (`templates/reel`, the puzzle kit) and finish the reel. A good flat reel beats a broken 3D one, and beats no reel.

## The parts

- `WorldReel` (`src/world3d/World3D.tsx`): the whole reel. Takes `worlds`, `shots`, `words`, `audio`, `keywords` (caption words to colour, written as in captions.txt), `sounds`, `flashes` (white flash on a hit). It already draws captions and the handle.
- `Big`: the headline. `text="Line one|*gold word*"`. Keep it to 2-4 words a line; size 84-150. Never two at once.
- A shot's `draw` may return up to 8 tags: `{ text, at: [x,y,z], show: 0..1, color, size }`. They follow the 3D point and stay inside the safe area.
- `kit.ts`: `stage` (sky, fog, sun, camera: `look`, `orbit`, `follow`), `P` + `mesh` + `box` / `cyl` / `ball` / `torus` (build any object from coloured pieces), `person`, `crowd` + `soldierGeo` / `miniSoldier` (hundreds or thousands), `horseGeo`, `elephantGeo`, `chariotGeo`, `treeGeo`, `palmGeo`, `rockGeo`, `ground`, `water`, `puffs`, `fire`, `flag`, `path3`, `ramp`, `lerp`, `mix3`, `smooth`, `rng`.
- `city.ts`: `carGeo`, `autoGeo`, `buildingGeo`, `coneGeo`, `worker`, `shipGeo`, `engineGeo`, `coachGeo`, `signGeo`, `hillGeo`.
- The quiz cards (`QuestionCard`, `Countdown`, `CommentBanner`, `AnswerCard`, `HeldBackCard` from `src/puzzle`, inside a `SceneBlock`) can go inside `WorldReel` as children, over the 3D world. Never show a card and a `Big` at the same time. Better still: show the options as 3D things with A/B/C tags.
- Need something that is not here? Build it from `P(...)` pieces inside the reel. Add it to `kit.ts` or `city.ts` only if other reels will use it, and never change how an existing piece looks.

## What makes it look good

- **First frame = the most striking picture of the reel**, with the headline already on it. Not an empty sky, not a slow start.
- **A new shot every 2.5-5 s, 8-11 shots in all,** each showing exactly what is being said at that moment. Change distance and angle between shots: close, wide, from above, low.
- **The camera always moves**, slowly and in one direction (`mix3` + `smooth`). Things in the world move too: people walk, flags wave, dust rises, water rolls.
- **One clear subject, large, in the middle.** The headline covers the top (y 250-480) and captions sit near y 1450, so aim the camera so that the subject is between them. This is a tall picture: things side by side must be close together, or go one behind the other.
- **Bright, warm, saturated.** Sky of 2-3 colours, fog the colour of the horizon, `ambientPower` about 1.5, sun about 2.6. Night scenes need fire or lamps and still must be easy to see on a phone.
- **Numbers become things:** 2,187 squads really stand on the field, a real distance is drawn next to a person.
- End near the first picture, so the reel loops.

## Check in every look sheet

- Is the subject cut off, hidden behind something, too small, or standing inside another object? Are feet on the ground?
- Is the camera inside an object, or is half the frame one plain colour?
- Does each picture match the words spoken at that time?
- Do the headline, tags and captions stay clear of each other and of faces? Look hardest at the first frame: a head or ears touching a two-line headline means the camera must tilt up or move back.
- Are A/B/C options easy to read on a phone? Give option tags `size: 60` or more, stacked one above the other if they do not fit side by side.
- Is the 3D true? The picture is a claim too: directions, order, counts and proportions must match the sources in `script.md`. Say in `script.md` what is only an artist's drawing.

## Rules

- Everything must come out the same every time a frame is drawn: no `Math.random()`, no `Date`, no state carried from the last frame. Use `rng(seed)` and the `s`, `p`, `T` values.
- Shots with the same `world` share objects. Set **every** position, `visible` and scale you use in **every** shot of that world, or the last shot's leftovers show up.
- **GitHub has no graphics chip, so heavy worlds render slowly.** Merge pieces with `mesh([...])`, use `crowd` for copies, turn shadows off for far-away things (`{ shadow: false }`), keep `water` and `ground` under about 90 segments, and use at most 4 worlds. If `look.mjs` prints more than 4000 ms/frame, make the world lighter.
- No downloaded models, no image AI, no logos, no real living people.
- Colours of real objects may be written in the reel. Text colours come from the brand or the `Big` default.
