# Studio steps for @pehlekaunjayega

The general steps every reel in this folder follows. The puzzle skill (`SKILL.md`) says what is special about puzzles.

## Show time remaining while making every reel

The user wants to see how long is left at every stage, without having to ask. This is about the making process, not an element inside the video.

- **Task list:** put a rough time on every slow step (for example "Render in Terminal tab (~2-3 min, live)"), keep it current, and say plainly that these are estimates.
- **Render live in the Terminal panel:** when the terminal tools are available, run `npm run render -- <id>` in the Terminal tab beside the chat, unfiltered, so Remotion's live frame count and "time remaining" stay visible. Link the tab when you start it. Otherwise, log to a file and report the frame count and time remaining.
- **Spot stalls early:** if the frame count stops moving for about a minute, or the render uses no CPU and no browser is running, tell the user at once and restart it. Do not keep quoting an estimate for a stuck job.
- **Never hide progress:** do not pipe a render through filters that remove its progress lines.

## One command for the repeatable steps

`npm run batch -- <id> <id> ... [--audio] [--check] [--render]` runs voice (ElevenLabs, skipped when `vo.wav` exists), caption sync, the sentence-start timing fix (`tools/snap-times.mjs`), the self-check and the render, in the Terminal tab. It never approves, queues or posts. Keep it visible in the Terminal, and still look at every contact sheet.

## Step 2: Voice  (public/reels/<id>/vo.wav)

Ask which voice unless the user already said: (a) ElevenLabs, (b) OpenAI, (c) their own recording.

- `npm run voice -- <id> --provider elevenlabs`. The voice is this folder's `ELEVENLABS_VOICE_ID` in `.env`, chosen in Reels Hub (Voice button). Don't pass `--voice` unless the user asks for a different voice for one reel.
- `npm run voice -- <id> --provider openai`
- `npm run voice -- <id> --provider own --file <path>`

Keys go only in `.env`, and the user adds them there. Never echo a key. AI voices can mispronounce names and Hindi words, and you cannot hear audio, so always ask the user to listen. Say honestly that pronunciation is unchecked.

## Step 3: Word timings

First time only: `npm run setup:captions`. Then `npm run sync -- <id> --lang hi`. Read the report. Under about 70% matched means `captions.txt` does not match the speech. Check every "Filled stretch": words crammed under 0.1 s are off. On macOS, if `~/.cache` is not writable, set `HF_HOME` for the command.

## Step 5: Render

`npm run render -- <id>` writes `out/<id>.mp4`, with voice mixed in (no music is set yet, see `src/music.ts`). Follow "Show time remaining".

## Sound effects and hits

Every reel gets sound effects, placed on spoken words with `<Sfx name="boom" at={t.at(8)} />`. Effects are original, made by `npm run sfx`: `boom`, `clang`, `dhol`, `whoosh`, `riser`, `shankh`, `tick`.

- Hit the key words: `boom` or `clang` on the hook's main word, `whoosh` on scene cuts, `dhol` on points, `riser` into a reveal, `tick` for countdowns. `shankh` is a temple sound: keep it for sacred topics only.
- Use `useImpact` for camera shake and flash on the same frames as the big hits. It switches off during `npm run check`, so judge it in the rendered video.
- Keep the voice clear. You cannot hear the mix, so ask the user to listen.

## Step 6: Self-check  (never skip, never show before this passes)

1. `npm run check -- <id>`, then **look at the contact sheet** (`out/<id>/check/contact-sheet.jpg`) and zoom into `f_*.jpg` frames as needed.
2. Look for overlaps, text crossing an edge or entering the red zones, empty stretches, tiny text, low contrast, and a missing CTA.
3. **Read every fact, number and name in a frame** and compare it with `script.md`. Check sources are named.
4. Fix every `FIX` line and everything you saw, then re-render and re-check. Tell the user about any `WARN` you leave.
5. Say honestly what you checked. The checks cannot judge voice, pronunciation, sound balance or taste.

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
