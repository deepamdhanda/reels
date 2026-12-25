# Toongappe

The look is the **Toongappe Night** theme (logo teal, caption yellow, monkey orange, Baloo 2), set in `src/brand.ts`. The content plan is in `STRATEGY.md`.
Make every reel fit the niche, audience, language and tone there. When something there changes, update STRATEGY.md.

## Reel format: photo animation (always, for this page)

Kids like illustrated pictures that move far more than text cards, so **every Toongappe reel is a photo-animation reel**:

- **Scenes are data, not code.** Write `projects/<id>/scenes.json` (copy `projects/sonu-sher-day2/scenes.json`). Each scene has:
  - `name`, `fromWord` (the spoken word it starts on), `image` (what to draw, one clear moment), `cast` (character keys from `brand/art.json`) and `motion` (zoom-in, zoom-out, pan-left, pan-right, pan-up or pan-down);
  - a short `title` (2–4 words) with `highlight`, and an optional `sticker`;
  - `sfx` on words, and `hits` (words that shake the frame).
  - The last scene has `end` (a short word such as FOLLOW).
- **A new picture every 3-5 s**, about 7-9 scenes for a 30-35 s reel. Every picture shows the moment the voice is describing.
- **Characters stay the same across episodes.** Reuse keys from `brand/art.json`, and add new ones there (one-line look). Their reference sheets are in `brand/characters/`.
- **Music:** `"music": "adventure"` for danger and chase stories, `"playful"` for funny ones. It's ducked under the voice automatically.
- **Sound effects** (original, `public/audio/sfx/`): roar, trumpet, steps, boom, whoosh, riser, clang, pop, boing, sparkle, ding, tick, dhol. Put one on most scene changes and on every action word, but don't stack many at once.
- `src/reels/<id>/Reel.tsx` is just the 15-line `PhotoReel` wrapper (copy `src/reels/sonu-sher-day1/Reel.tsx`, changing the id).
- **Pictures: NO Gemini (decided 2026-12-02, too costly).** `npm run images -- <id>` is free: it reuses the illustrated pictures from earlier episodes (`public/reels/*/img`), picking the best match by cast and the words of `image`, and writes the choice into scenes.json as `"reuse": "<reel-id>/<scene>"`. Never call any paid image API.
  - When you write `scenes.json`, set `reuse` on each scene yourself (look at the library pictures and their scenes.json descriptions) so every picture fits the moment. Never reuse an `options` / `kal-sawaal` picture for another reel: they have that day's answer choices painted in bubbles.
  - Write stories that fit the pictures we have (the existing characters and places). A brand-new character or place has no picture: show it through an existing picture plus the title and sticker.
  - Run `npm run images -- <id>`, then `npm run check -- <id>` and LOOK at the contact sheet; fix wrong picks with `reuse` + `npm run images -- <id> --only <scene>`. Never leave flat placeholder pictures in `img/`. Then the hub renders.
- Caption sync needs `HF_HOME` (already in `.env`).
- **Every reel MUST end with `projects/<id>/post.md`** (also on Make next runs), or the dashboard can't show it as ready to post. Copy the exact layout of `projects/sonu-sher-day13/post.md`: first line `# Post: <id>`, then `## Caption` (no extra words in that heading), `## Pinned comment (...)` and `## Notes (not for posting)`. Never put the secret answer in the caption or pinned comment.

## Voice (so it sounds human, not robotic)

- **`projects/<id>/voice.txt` is in Devanagari** (शिकारी की बंदूक…), never Roman Hinglish. ElevenLabs reads Roman Hindi like English, which sounds robotic. `captions.txt` stays in Roman Hinglish for the on-screen words, and the sync aligns them to the audio.
- The model is **eleven_v3** (in `.env`). Add a few emotion tags where the story turns, for example `[excited]`, `[whispers]`, `[dramatic]`, `[laughs]`, `[sad]` or `[scared]`, and use "..." for pauses. Tags aren't spoken. Use about one tag every 2–3 sentences, not on every line.
- The voice is whatever is set in Reels Hub (🎙 button), saved as `ELEVENLABS_VOICE_ID` in `.env`.

