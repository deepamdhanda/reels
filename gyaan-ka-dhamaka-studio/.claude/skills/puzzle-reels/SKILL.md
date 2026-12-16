---
name: puzzle-reels
description: Make an interactive puzzle reel for @gyaankadhamaka (Format B in STRATEGY.md) with a punchy hook, cartoon characters, a 5-second countdown, a "comment your answer" banner and a reveal or held-back answer. Use when the user says "puzzle reel banao: <topic>", "quiz reel", "5-Second Challenge", "Sunday Mega Quiz", "riddle reel", "math puzzle reel", "dhamaka reel", or asks for any reel where viewers answer in the comments.
---

# Puzzle reels skill

Turn one line (`puzzle reel banao: sabse zyaada pyramids kahan`, `5-second challenge: bat and ball`) into a finished 9:16 puzzle reel. Read `STRATEGY.md` sections 2B and 3 first. Work through the steps **in order**, tell the user which step you are on, and reply in the user's language. Pick an id like `c<n>-<topic>` (`c1-bat-ball`).

**Everything this skill does not say is in `STUDIO-STEPS.md` next to this file:** time remaining, voice, sync, render, sound effects, self-check and the Instagram queue. Follow it for those steps.

## The page

- **@gyaankadhamaka (Gyaan Ka Dhamaka).** Hidden history, science, psychology, business stories, GK, maths and logic, in Hinglish.
- **Series:** "5-Second Challenge #n" (daily) and "Sunday Mega Quiz" (five questions). See STRATEGY.md section 5.
- **Look:** `src/brand.ts` (deep navy, blast orange, spark yellow, burst backdrop). Comment keyword on the end card: `DHAMAKA` or a one-word answer.
- **Gita and mythology puzzles belong to @VasudevKiGita** in `../geeta-reel-studio`. Do not make them here. Point the user there.

Number episodes in order. Check `projects/` for the last number in the series.

## The puzzle rules

- **One question, one answer that is a single word, number or letter.** The easier it is to reply, the more people comment.
- **Rotate the type** (STRATEGY.md section 3): maths or logic, A/B/C, riddle, pick a number, this or that, spot the false fact, finish the line, predict. Never use the same type twice in a row in a series. Check the last reel's `script.md`.
- **A/B/C:** the wrong options must be believable. The best puzzles have one answer most people get wrong (₹10 vs ₹5 in the bat-and-ball puzzle).
- **Every answer is verifiable.** Write the source in `script.md`. If you cannot verify a fact, do not use it, and tell the user. The one exception is the house challenge line, "Sirf 2% log hi iska jawab de sakte hain!" (see "The challenge hook"). It is a dare, used in every puzzle reel at the user's request (2026-11-14). Never put any other made-up number into a fact.
- **Maths puzzles:** solve them twice, two different ways, before writing the script. Write the working in `script.md`.
- **Riddles:** check that only one answer fits. If another answer also works, accept it in the pinned comment or rewrite the riddle.
- **Respect:** no puzzles that mock a religion, caste, region, gender or group. No real living person as a cartoon or a joke. Historical figures are drawn respectfully. No medical, legal or money advice dressed as a fact. Psychology "facts" need a real study behind them, or they are left out.
- **Hold the answer back, every puzzle (question loop, 2026-11-19, at the user's request; this replaces "reveal by default"):** the puzzle is the opening and the closing question. The reel ends on `HeldBackCard` ("Jawab kal ki reel mein! Follow karo") and the answer comes in tomorrow's reel, in 2 s just before its held-back end. **Load and follow `.claude/skills/question-loop/SKILL.md`** and log every question and answer in `projects/QUESTIONS.md`. A held-back answer must actually be given the next day.

## The challenge hook (every puzzle reel)

The user wants every puzzle reel to open with a dare (2026-11-14):

- **Spoken first line:** "Sirf do percent log hi iska sahi jawab de paate hain! Paanch second mein batao!"
- **On screen from frame 0:** `<ChallengeStamp at={-12} />` (from `src/puzzle`), a slamming "CHALLENGE · SIRF 2% · log hi iska jawab de sakte hain!" stamp. A `boom` sound plays on "do percent".
- It is a **dare line, not a statistic**. Keep it out of the "facts" in the caption body (it can be the caption's first line). Do not change the number from reel to reel to make it look measured. If a real study gives a number for that puzzle (for example, most people answer 100 in the machines puzzle), mention that in the caption with its source.
- After about 2–3 s the stamp makes way for the question card. Keep the characters on screen.

## Shape (20–35 s; never over 40 s. Our best reel, q3, was 29 s)

| Beat | What | Studio piece |
|---|---|---|
| Hook, from frame 0 | **Challenge stamp** "SIRF 2% log hi iska jawab de sakte hain!" slams in at frame 0 (the cover), spoken as the first line. Then "5 second mein batao!" and the question | `ChallengeStamp` with `at={-12}`, then `QuestionCard` |
| Options | Each pops in on its spoken word | `optionsAt` = word frames |
| Ask | "Paanch second. Comment mein likho!" | `CommentBanner` |
| Countdown | 5 s of silence with a tick every second and a riser into the reveal | `Countdown` + `CountdownTicks`, starting at `t.end(<last word>)` |
| Reveal | The right option lights up with a tick mark, plus one punch line | `revealAt` on `QuestionCard`, `Title` |
| Why (optional) | The answer big, one line of why, and the source | `AnswerCard` |
| Twist (optional) | One surprising extra fact | `Title` + `Sticker` |
| End | A second comment ask plus a send-to-a-friend line | `EndCard` with a one-word keyword |
| Yesterday's answer (if a question is open) | At most 2 s, right before the held-back end: "Kal ka jawab: B!" | `AnswerCard` |
| Held back (instead of reveal and why) | "Jawab kal ki reel mein" | `HeldBackCard` |

### Story version with characters (preferred when the puzzle has people in it)

The user wants puzzles to feel like a story happening in front of the viewer, in cartoon form. `src/characters/` has the following, all moving:

- **People:** `Person` (`dhritarashtra`, `sanjay`, `arjun`). They breathe and blink, and take cues: `at` (enter), `talk` (mouth moves), `raiseAt` (hand up), `glowAt` (divya drishti eyes). Also `Throne`.
- **Places:** `Palace`, a `Battlefield` vision bubble, `Beam` and `WordStream`.
- **Labels:** `NameTag` (with an A/B/C letter) and `SpeechBubble`.

How to use them:

- When the options are people, show them as a **line-up** with A/B/C name tags, "?" marks over their heads, and the right one glowing on the reveal.
- After the reveal, **act out the answer** in one or two scenes, then deliver the twist.
- Put characters and backdrops in a plain frame range, not a `SceneBlock`, so scene names come from the text scenes. Text that belongs to a character (tags, bubbles) goes inside the `SceneBlock`s, so the self-check measures it.
- **Respect:** never draw a deity as a cartoon or make one talk. Draw historical figures (kings, scientists, founders) in the same flat style, without mockery. Never draw real living people. Jokes are about us and our friends.
- **New character:** this page will need its own cast (a curious student, a teacher, a scientist, a king or queen from history). Add them to `Person` (`src/characters/People.tsx`) in the same flat style, and say so to the user. Dhritarashtra, Sanjay and Arjun are already there. This page's own cast so far: **Gyaanu** (`gyaanu`, the host kid with glasses and a lightning-bolt kurta, used in the hook and end of every reel) and a **Kushite king** (`kushking`). History props are in `src/characters/History.tsx`: `Pyramid` (egypt, meroe, mexico), `Desert`, `PyramidField`, `ThoughtCloud` and `DoubleCrown`. `src/reels/c1-pyramids/Reel.tsx` is this page's approved story example (2026-11-13).

The example is `../geeta-reel-studio/src/reels/q1-pehla-sawaal/Reel.tsx` (v2), built for the Gita page.

Keep question, countdown and reveal as **separate `SceneBlock`s that each draw the same `QuestionCard`** in the same place. The card never jumps, and the self-check sees short scenes. `src/reels/preview/Reel.tsx` is the house example. For a story version with characters, copy `../geeta-reel-studio/src/reels/q1-pehla-sawaal/Reel.tsx`.

## Step 1: Puzzle + script  (projects/<id>/)

1. `npm run new -- <id>`, then replace the generated `Reel.tsx` with a copy of the example.
2. Write `script.md` with these sections: Puzzle (type, question, options, answer, why people get it wrong), Hook, Beats, Facts and sources, Comment question, Spoken script (word count and seconds), Pinned comment, Opening question, Yesterday's answer, Closing question, Status. Read `projects/QUESTIONS.md` first.
3. Write `voice.txt` with a line `[[PAUSE 5]]` exactly where the countdown goes. Write `captions.txt` with the same words in the same order and **no** pause marker.

### GATE: show the puzzle and script, then STOP.

Print the question, options, the secret answer, source, puzzle type, yesterday's answer being given, word count and length. Ask: "Approve, or what should I change?" Do not go on until the user says yes.

## Step 2: Voice

`npm run voice -- <id> --provider elevenlabs` (or `openai`). The tool makes each part on its own and joins them with real silence at every `[[PAUSE n]]`. With `--provider own`, the user leaves the 5 s pause in their recording.

## Step 3: Sync and timing

`npm run sync -- <id> --lang hi`. Then set `COUNT_AT = t.end(<last word before the pause>)` and `REVEAL = t.at(<first word after the pause>)`, and replace every fallback-only cue with word indices. Check in `captions.words.json` that the gap between those two words is about 5 s. If it is not, the pause did not survive: fix the audio before going on.

## Step 4: Scenes, render, self-check, caption

As in the geeta-reels skill. Also check these things in the frames:

- The countdown shows 5 → 1 and reaches 0 just as the reveal starts.
- The options are not lit before the reveal frame. Look at a frame from the countdown.
- The comment banner is visible for the whole countdown.
- The right option is the one in `script.md`.

## Step 5: Post

In `post.md`, add:

- **Caption line 1:** the question again, then "Comment karo 👇". Then "Jawab kal!". Never put today's answer in the caption. After approval, update `projects/QUESTIONS.md`.
- **Pinned comment:** "Jawab kal ki reel mein! Tumne kya guess kiya?" (never today's answer)
- **Story sticker:** a quiz sticker with the same question and options, for the same day.
- **First-hour replies:** 3 reply ideas that invite another reply, such as "Close! Ek hint chahiye?"

The Instagram queue rules are unchanged: a clear yes in chat for this exact reel.

## Step 6: Post now (only when the user asks)

1. Run `npm run instagram -- status` and `npm run instagram -- check <id>`.
2. Run `npm run instagram -- publish <id>` without `--confirm`. This is a preview that prints the account, the video and the caption.
3. Check `.instagram/state.json` for reels already posted **today**. If there are any, tell the user that posting now breaks the one-reel-a-day promise, and offer the queue instead.
4. Show the account, the video path and the caption. Wait for a clear yes for this reel.
5. Run `publish <id> --confirm <handle>`. The first upload try can fail with `ProcessingFailedError`, and the tool retries by itself. Report the permalink and write it in `script.md`.
6. Remind the user to **pin the answer comment by hand** (the tool cannot pin), add the story quiz sticker, and reply in the first hour.

## Lessons from Gita Quiz #1 (2026-11-13)

- **What the user wants:** a punchy challenge hook in frame 0 ("Gita padhi hai? 5 SECOND mein batao!"), cartoon characters, constant motion, and the answer acted out as a story. The first version, a plain question card, was sent back as not enough.
- **Layout that works** (1080×1920):
  - **Line-up:** `top: 696` with characters at size 440 and centres at x 210 / 510 / 810. Name tags go just under them.
  - **Comment banner:** at `LINE.top + LINE.size + 92`. Placed any lower, it touches the captions, which stay on screen through the silence.
  - **Countdown ring:** size 170 at y ≈ 556, between the question card and the heads. Placed higher, it overlaps the card.
  - **Palace scenes:** `Palace top={390}`, so titles sit above the curtain. A title there must fit in 2 lines at 74–96 px.
- **Sync:** if `npm run sync` fails with `PermissionError` on `~/.cache/huggingface`, run it as `HF_HOME=$PWD/tools/.hf-cache npm run sync -- <id> --lang hi`. The model is already downloaded there. After syncing, run `node tools/snap-times.mjs <id>`.
- **Re-making a reel after feedback:**
  1. Move the old `vo.wav`, `captions.words.json`, `mouth.json`, the mp4 and a copy of `Reel.tsx` into `public/reels/<id>/_v1/`.
  2. Reset the words and mouth files to `[]`, so the new scenes use estimated timings.
  3. A changed script goes back through the approval gate before any voice is made.
- **Estimated timings before voice:** about 0.45 s per word, plus the pause length after the pause word. Use them through a small `at(n)` helper (see the example reel).

## Quick build kit (use it for every new puzzle reel)

`src/puzzle/Kit.tsx` holds the parts every reel repeats, so a new reel only describes its own story:

- `HookStage`: the challenge stamp from frame 0, Gyaanu with a "?", and "5 second mein batao!".
- `OptionCards`: 2 or 3 picture cards. They pop on their spoken words, light up on the reveal and cross out the trap answer.
- `CountdownStage`: the ring plus the comment banner.
- `EndStage`: the DHAMAKA end card, Gyaanu waving, and "X bolne wala dost".

The props in `src/characters/Props.tsx` are `Machine`, `Toy`, `ClockRing`, `Shark`, `Snake`, `Mosquito`, `StormSky`, `Skyscraper`, `Bolt`, `Tree` and `Bar` (for number races). Race props (c19) are in `src/characters/Race.tsx`: `Runner` (bib, legs pumping), `Track` and `Medal`. The examples are `src/reels/c2-machines` (maths), `c3-machhar` (A/B/C plus a bar race) and `c4-bijli` (sach ya jhooth plus a myth-buster).

**Batch of several reels:** write all the scripts first and get one approval. Then make all the voices, sync them all, build, check every reel, and render them one after another in a single Terminal command.
