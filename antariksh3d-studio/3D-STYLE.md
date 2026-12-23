# 3D space reels: how to make the scenes

Every Antariksh 3D reel uses low-poly 3D with a moving camera (`src/world3d`). The script follows `STRATEGY.md`, the rules are in `CLAUDE.md`.

## Steps
1. Take the next script from `SCRIPTS.md` (or a new idea that can be SEEN: something grows, fills, travels or is compared).
2. `npm run new -- <id> --3d`. It gives a small working space reel (stars, Sun, Earth).
3. Write `script.md`, `voice.txt` (Devanagari), `captions.txt` (same words in Hinglish, same count, no lone dash or symbol) and `post.md`.
4. `npm run voice -- <id> --provider elevenlabs`, then `npm run sync -- <id> --lang hi --roman`.
5. List word numbers (`node -e 'require("./public/reels/<id>/captions.words.json").forEach((w,i)=>console.log(i,w.word,w.start))'`) and time every cut with `a(n)`.
6. Build worlds and shots. `npm run typecheck`.
7. LOOK: `node tools/look.mjs <id>`, read `out/<id>.look.jpg`, fix, look again. At least two rounds.
8. `npm run check -- <id> --mp4 /nonexistent` and fix every FIX.

## Space look
- Dark background, bright bodies: hard sunlight from one side plus blue ambient fill so night sides show on a phone.
- Planets: `ball(r, 3)` pieces in real colours (Jupiter bands, Saturn rings with `torus` scaled flat). Stars: the seeded field in the template.
- Planet sizes are true to each other in comparison shots. Distances are usually compressed: say so in the caption.
- One clear subject between the headline (top) and captions (bottom). This is a tall picture: stack things, do not spread them sideways.
- Numbers become things: counters, a ruler, a path (`path3`), planets dropping into a gap.
- Familiar objects (football, car, person, bathtub) are built from `P(...)` pieces or `kit.ts` / `city.ts`.

## Rules
- First frame = the most striking picture, headline already on it. A new shot every 2.5-5 s. The camera always moves. End near the first frame.
- `WorldReel`, `Big` (2-4 words a line, never two at once) and up to 8 tags per shot.
- No `Math.random()` or `Date`; use `rng(seed)`. Set every position, `visible` and scale in every shot of a shared world.
- GitHub has no graphics chip: at most 4 worlds, turn shadows off for far things; above 4000 ms/frame, make it lighter.
- No downloaded models or textures, no image AI, no logos.
