---
name: geeta-reels
description: Make a finished vertical Bhagavad Gita reel from one line. Use when the user says "geeta reel banao: <topic>", "shloka reel", "reel on Gita 2.47", "make a Gita reel about <topic>", or asks for any reel in this folder. Runs shloka selection, script (approval gate), voice, word-synced captions, scenes, render, a frame-by-frame self-check, then caption and hashtags.
---

# Geeta reels skill

Turn one line (`geeta reel banao: krodh par kaabu` or `reel on Gita 2.47`) into a finished 9:16 reel. Work through the steps **in order** and tell the user which step you are on. Reply in the user's language. Pick a short kebab-case `<id>` from the topic (`krodh-2-62`).

## The page

- **Handle:** @VasudevKiGita (Instagram). It is set in `src/brand.ts`, and it goes on the opening title and the closing card. Say it in the CTA when it fits, and use it in every caption.
- **Page promise:** one reel per day: "Roz ek shlok. Roz ek reel."
- **Style:** punchy and high-energy, with real sound effects and hits on the key words. The shloka itself stays calm and clear.
- **Series:** reels run as "Day 1 · Verse 1", shown with `<SeriesTag label="Day 1 · Verse 1" reference="Gita 2.47" />` from about 2 s, after the hook. Verses are chosen for a daily theme, so always show the real reference. The approved list is `projects/week-1-plan.md`, `src/reels/q1-pehla-sawaal/Reel.tsx` has the opening that works best (see STRATEGY.md section 0), and `src/reels/d1v1-karm-2-47/Reel.tsx` shows the verse scenes.
- **Audience:** Gen Z. Use Hinglish that sounds like how people text, everyday situations (results, overthinking, comparison, burnout, relationships), and a send-to-a-friend CTA. Jokes are about us and our habits, never about Krishna or the Gita.
- **Captions:** use `<Karaoke hideDevanagari ... />`, so captions clear while the shloka card shows the verse. Do not put a shake or flash on frame 0, so the first frame works as a cover. Heavy scenes such as grief or asking for help stay calm, with no hits.
- **Motion graphics:** every reel uses `src/motion/`. `VerseReelShell`, `IntroScene`, `ShlokaScene`, `MeriSamajh` and `EndScene` give the moving backdrop, scene wipes and the paper plane on "bhejo". Add at least one graphic that fits the verse's topic, in `Topics.tsx` if none suits. Cues come from word indices. The recited shloka gets only a soft glow, and its range goes in `calm`. Grief, help and other gentle reels use `soft` changes in place of `cuts`, with no hits. Decoration has no `data-el`, so the probe cannot see it: look at the frames for overlaps.

## Reverence and accuracy (these come first)

- **Shloka text comes only from `src/shlokas/library.ts`.** Show verses with `<ShlokaCard id="2.47" />` and `<ShlokaMeaning id="2.47" />`. Never type Sanskrit into a reel, and never write it from memory.
- **Always give the reference:** chapter and verse on screen, in the spoken script, and in the caption.
- **Three voices, kept apart:** the shloka itself, its plain meaning, and our own reflection. Mark the reflection as ours ("Aaj ke jeevan mein iska matlab...", "Meri samajh mein..."). Never say "Krishna said" or "the Gita says" about anything that is not in the verse.
- **Never invent or misattribute.** Many viral "Gita quotes" are not in the Gita. If a popular line has no chapter and verse you can verify, do not use it, and tell the user.
- **Keep the meaning faithful.** Read the verse's `note`. Do not cut it down to a slogan that changes the sense, and say so when traditions read a verse differently.
- **Check the speaker and context.** Not every verse is Krishna speaking. Keep the Kurukshetra setting in mind. Do not lift lines about war out of context.
- **No medical, legal or financial promises.** Do not present a verse as a cure, or suggest it replaces professional help. On depression, grief or suicide, be gentle, do not blame the person, and point to real support.
- **No attacks.** Do not aim verses at any religion, caste, party, group or person. Do not use "dushkrit" or "adharma" to mean a real group.
- **Respectful images.** The default symbols are the diya, mandala and lotus. No cartoon Krishna with a moving mouth, no jokes about deities, no AI or copied images of deities unless the user supplies them and has the rights.
- **Respectful CTA.** No fear or guilt ("share or bad luck will come"). Only promise something the user can really send.

## The rules every reel follows

- **Challenge hook (STRATEGY.md section 0):** frame 0 has a big character (`src/characters/`, human only) and a challenge to the viewer in 5 words or fewer ("Busy rehte ho?"). By second 3, promise an answer the viewer can guess: "Krishna ka jawab ek shabd ka hai. 5 second mein guess karo!" Never "Hi guys" or "In this video".
- **Guess beat:** after the hook and the problem, a 3-5 s countdown (`Countdown`, `CountdownTicks`, `CommentBanner` from `src/puzzle/`) while the viewer guesses the verse's key word. Use `[[PAUSE 3]]` in `voice.txt`. Then the reveal leads into the shloka. The guess must come from the verse itself (from the library meaning), never a slogan the verse doesn't say.
- **Series tag after the hook:** show `SeriesTag` from about 2 s, not in frame 0.
- **One verse, one idea.** Two only when they run together, such as 2.62 with 2.63.
- **Structure:** concrete question hook (a fact from the verse or the Mahabharata, not a life problem), guess countdown, reveal, the shloka in one line, meaning in one line, yesterday's answer (at most 2 s), closing question for tomorrow, CTA. (Analytics review 2026-12-15: quiz-style reels got 10-100x the views of life-problem shloka reels.)
- **Pacing:** a new scene every 4-8 s, except the shloka scene, which may run up to 15 s so it can be recited with respect. Something moves about every 2 s, and the diya and mandala do not count alone.
- **25-35 seconds, never over 40.** Spoken text runs about 2.5 words per second, and Sanskrit is slower, so quote one line of the shloka, not the whole verse.
- **Question loop (every reel):** open with a question, answer yesterday's closing question in 2 s near the end, and end with a new question whose answer comes only in tomorrow's reel. **Load and follow `.claude/skills/question-loop/SKILL.md`** and its log `projects/QUESTIONS.md`. The closing question is about tomorrow's verse.
- **Comment-keyword CTA** in the last 3-4 s, with or after the closing question.
- **Stay in the safe zone** (`src/layout.ts`). Captions sit at the bottom of the safe box, with the diya above them.

## Show time remaining while making every reel

The user wants to see how long is left at every stage, without having to ask. This is about the making process, not an element inside the video.

- **Task list:** put a rough time on every slow step (for example "Render in Terminal tab (~2-3 min, live)"), keep it current, and say plainly that these are estimates.
- **Render live in the Terminal panel:** when the terminal tools are available, run `npm run render -- <id>` in the Terminal tab beside the chat, unfiltered, so Remotion's live frame count and "time remaining" stay visible. Link the tab when you start it. Otherwise, log to a file and report the frame count and time remaining.
- **Spot stalls early:** if the frame count stops moving for about a minute, or the render uses no CPU and no browser is running, tell the user at once and restart it. Do not keep quoting an estimate for a stuck job.
- **Never hide progress:** do not pipe a render through filters that remove its progress lines.

## One command for the repeatable steps

`npm run batch -- <id> <id> ... [--audio] [--check] [--render]` runs voice (ElevenLabs, skipped when `vo.wav` exists), caption sync, the sentence-start timing fix (`tools/snap-times.mjs`), the self-check and the render, in the Terminal tab. It never approves, queues or posts. Keep it visible in the Terminal, and still look at every contact sheet.

## Step 1: Shloka + script  (projects/<id>/script.md)

1. Find a verse in the library by its `themes`. If the right one is missing, follow "Adding a shloka".
2. Run `npm run new -- <id>`, then fill in `script.md`: `## Shloka` (id and speaker), `## Hook`, `## Beats`, `## Reflection`, `## CTA`, `## Opening question`, `## Yesterday's answer`, `## Closing question` (read `projects/QUESTIONS.md` first), `## Sources`, `## Spoken script` (word count and estimated seconds).
3. Write `projects/<id>/voice.txt` and `projects/<id>/captions.txt`. Captions keep the same words in the same order. Sanskrit in both must match the library.

### GATE: show the script and STOP.

Print the verse with its reference, the hook, beats, reflection, CTA, yesterday's answer, the closing question with its secret answer (and tomorrow's verse), sources, word count and estimated length. Ask: "Approve, or what should I change?" Do **not** go on until the user says yes.

## Adding a shloka

1. Read the **raw page text** of at least two independent sources, by program, and compare the letters. Do not rely on a fetch tool that summarises a page, as it can alter Devanagari. Sources are listed in `SOURCES.md`.
2. Do not trust any one source. Even good sites have typos, and `SOURCES.md` lists some. Compare the Devanagari with the transliteration too.
3. Add it to `src/shlokas/library.ts`, using visarga (ः) and not a colon. Write `meaningHi` and `meaningEn` in your own words, staying close to the verse. Do not copy a published translation, which may be copyrighted.
4. Record any spelling choice or source error in `SOURCES.md`.
5. Run `npm run check -- ShlokaProof` and read the verse in the frames to confirm it displays correctly.

## Step 2: Voice  (public/reels/<id>/vo.wav)

Ask which voice unless the user already said: (a) ElevenLabs, (b) OpenAI, (c) their own recording, which is usually best for Sanskrit.

- `npm run voice -- <id> --provider elevenlabs`. The voice is this folder's `ELEVENLABS_VOICE_ID` in `.env`, chosen in Reels Hub (Voice button). Don't pass `--voice` unless the user asks for a different voice for one reel.
- `npm run voice -- <id> --provider openai`
- `npm run voice -- <id> --provider own --file <path>`

Keys go only in `.env`, and the user adds them there. Never echo a key. AI voices often mispronounce Sanskrit, and you cannot hear audio, so always ask the user to listen to the shloka before sync. Say honestly that pronunciation is unchecked.

## Step 3: Word timings

First time only: `npm run setup:captions`. Then `npm run sync -- <id> --lang hi`. Read the report. Under about 70% matched means `captions.txt` does not match the speech. Check every "Filled stretch": words crammed under 0.1 s are off. Sanskrit may match poorly, so check it closely. On macOS, if `~/.cache` is not writable, set `HF_HOME` for the command.

## Step 4: Scenes timed to words  (src/reels/<id>/Reel.tsx)

Read `captions.words.json` and list each word with its index and time. Plan scene cuts and pops against those times. Use `ShlokaCard` with a `lineAt` entry per further line, so lines appear as they are recited, then `ShlokaMeaning`, and `EndCard` for the CTA. Colours come from `src/brand.ts` and presets from `src/presets.ts`. Then run `npm run typecheck`.

## Step 5: Render

`npm run render -- <id>` writes `out/<id>.mp4`, with voice and flute mixed in. Follow "Show time remaining".

## Background flute

Every reel gets the flute from `src/music.ts`. The default is an original melody made by `npm run flute`. It is a synthesised stand-in and not a real player.

- Never use ripped audio. Never trust a "free" or "CC0" label alone: read the description. Real example: Freesound's PhonosUPF bansuri sounds are labelled CC0 but say they come from a 1976 Hariprasad Chaurasia concert.
- Before using a real recording, follow `public/audio/LICENCE.md`.
- You cannot hear the mix, so ask the user to confirm the voice stays clear over the flute.

## Sound effects and hits

Every reel gets sound effects, placed on spoken words with `<Sfx name="boom" at={t.at(8)} />`. Effects are original, made by `npm run sfx`: `boom`, `clang`, `dhol`, `whoosh`, `riser`, `shankh`, `tick`.

- Hit the key words: `boom` or `clang` on the hook's main word, `whoosh` on scene cuts, `dhol` on points, `riser` into a reveal, `shankh` on the Gita's name or the closing line.
- Use `useImpact` for camera shake and flash on the same frames as the big hits. It switches off during `npm run check`, so judge it in the rendered video.
- **Keep effects off the recited shloka.** Only the soft flute plays under it.
- Keep the voice clear. You cannot hear the mix, so ask the user to listen.

## Step 6: Self-check  (never skip, never show before this passes)

1. `npm run check -- <id>`, then **look at the contact sheet** (`out/<id>/check/contact-sheet.jpg`) and zoom into `f_*.jpg` frames as needed.
2. Look for overlaps, text crossing an edge or entering the red zones, empty stretches, tiny text, low contrast, broken Devanagari, and a missing CTA.
3. **Read the Sanskrit in a frame and compare it with the library.** Check the reference is correct.
4. Fix every `FIX` line and everything you saw, then re-render and re-check. Tell the user about any `WARN` you leave.
5. Say honestly what you checked. The checks cannot judge voice, pronunciation, flute balance or taste.

## Step 7: Caption + hashtags

After approval, update `projects/QUESTIONS.md`. Write `projects/<id>/post.md`: the closing question + "Jawab kal!" first (never its answer), the hook line, the verse reference, the meaning, the CTA, then 5-8 hashtags. Add sources for the user's reference. Finish with the path to `out/<id>.mp4`, the contact sheet, the caption, what you checked, and anything uncertain.

## Step 8: Queue for Instagram (only when the user asks)

Reels post automatically from this laptop, one per day, from an approved queue. Follow `INSTAGRAM.md`. Run `npm run instagram -- check <id>`, then `queue add <id>` without `--confirm` to preview.

- **Never add `--confirm` without a clear yes in chat for that specific reel**, after showing the video path, the caption and the account. That yes is the approval to auto-post that exact file and caption. An earlier yes never covers another reel.
- Re-rendering a reel or editing its caption cancels its approval. Get a new yes before queueing it again.
- Install, change or remove the daily schedule only when the user asks.
- Never ask for tokens or the app secret in chat. If the user pastes one, tell them to replace it. They go only in `.env`.
- If asked to post immediately, the same yes rule applies to `publish`. After a post, report the permalink.

## If something fails

- Render stalls or Chrome will not start: `.env` already sets `BROWSER_EXECUTABLE`. If it is missing, see `.env.example`.
- Fonts missing: needs internet the first time.
- A pop-in never appears: its `at` frame is after its scene's end.
