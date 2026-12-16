---
name: puzzle-reels
description: Make an interactive puzzle reel (Format B in STRATEGY.md) with a question, a 5-second countdown, a "comment your answer" banner and a reveal or held-back answer. Use when the user says "puzzle reel banao: <topic>", "quiz reel", "Gita Quiz", "5-Second Challenge", "riddle reel", "math puzzle reel", or asks for any reel where viewers answer in the comments. Works for @VasudevKiGita and the knowledge page.
---

# Puzzle reels skill

Turn one line (`puzzle reel banao: Gita mein kitne adhyay`, `5-second challenge: bat and ball`) into a finished 9:16 puzzle reel. Read `STRATEGY.md` sections 2B and 3 first. Work through the steps **in order**, tell the user which step you are on, and reply in the user's language. Pick an id like `q<n>-<topic>` (`q2-adhyay-ginti`).

**Everything this skill does not say is the same as in `.claude/skills/geeta-reels/SKILL.md`:** time remaining, voice, sync, render, self-check, caption and the Instagram queue. Follow that file for those steps. On @VasudevKiGita all of its reverence rules apply in full.

## Which page

- **@VasudevKiGita:** series "Gita Quiz #n". Questions come from the Gita, Mahabharata, Ramayana or temples. Uses `src/brand.ts`.
- **Knowledge page:** series "5-Second Challenge #n" or "Sunday Mega Quiz". History, science, psychology, GK, maths and logic. Its name, handle and brand do not exist yet. If the user asks for one, say so and ask for the name before rendering. Do not put @VasudevKiGita on a knowledge-page reel.

Number episodes in order. Check `projects/` for the last number in the series.

## The puzzle rules

- **One question, one answer that is a single word, number or letter.** The easier it is to reply, the more people comment.
- **Rotate the type** (STRATEGY.md section 3): maths or logic, A/B/C, riddle, pick a number, this or that, spot the false fact, finish the line, predict. Never use the same type twice in a row in a series. Check the last reel's `script.md`.
- **A/B/C:** the wrong options must be believable. The best puzzles have one answer most people get wrong (Arjun vs Dhritarashtra).
- **Every answer is verifiable.** Write the source in `script.md`. If you cannot verify a fact, do not use it, and tell the user. The one exception is the house challenge line, "Sirf 2% log hi iska jawab de sakte hain!" (see "The challenge hook"). It is a dare, used in every puzzle reel at the user's request (2026-11-14). Never put any other made-up number into a fact.
- **Maths puzzles:** solve them twice, two different ways, before writing the script. Write the working in `script.md`.
- **Riddles:** check that only one answer fits. If another answer also works, accept it in the pinned comment or rewrite the riddle.
- **Reverence on @VasudevKiGita:** no trick questions that mock a deity or the text, and no "Was Krishna wrong?". Sanskrit only from `src/shlokas/library.ts`. A puzzle about a verse that is not in the library may name its reference and paraphrase it, but must not show or speak its Sanskrit.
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
- **Reverence:** human characters only. Never draw Shri Krishna or any deity as a cartoon or make one talk. Show a symbol instead (feather, conch, chariot flag). No jokes about any character. Jokes are about us and our friends.
- **New character:** add it to `Person` in the same flat style, and say so to the user.

`src/reels/q1-pehla-sawaal/Reel.tsx` (v2) is the example.

Keep question, countdown and reveal as **separate `SceneBlock`s that each draw the same `QuestionCard`** in the same place. The card never jumps, and the self-check sees short scenes. `src/reels/q1-pehla-sawaal/Reel.tsx` is the example to copy.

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

## Why Quiz #1 worked (2026-11-14)

Quiz #1 has the page's lowest skip rate, 54%. Keep what made it work in every puzzle (STRATEGY.md section 0):

- Frame 0 has **big characters** and a **challenge in 5 words or fewer**, aimed at the viewer's pride ("Gita padhi hai?").
- **Time pressure** comes by second 2 ("5 second mein batao!").
- **Nothing else** is on screen at frame 0: no series tag and no handle.
- After the reveal, **act the answer out** with the characters.

Record each new puzzle's skip rate in STRATEGY.md section 0 once the user shares it.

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
