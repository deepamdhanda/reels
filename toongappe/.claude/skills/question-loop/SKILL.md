---
name: question-loop
description: The question loop every reel on this page follows - open with a question, end with a new question, and answer it in the NEXT day's reel, so viewers comment, follow and come back. Use whenever writing a reel script, hook, ending, caption or pinned comment for this folder, and whenever a reel is made with Make next.
---

# Question loop (every reel, added 2026-11-19 at the user's request)

Every reel asks the viewer a question at the start and another at the end. The end question is answered only in
**tomorrow's reel**, never in this one, so the viewer comments a guess today and follows to find out. Tomorrow's reel
gives the answer early, then asks its own end question. One reel feeds the next, every day.

## The three question beats

| Beat | When | What | Example shape |
|---|---|---|---|
| **Opening question** | Frame 0 to about 2 s, spoken and on screen | The hook, written as a direct question to the viewer about this reel's topic. This reel answers it. | "Kya aap jaante ho…?" / "Aap kya karte?" |
| **Yesterday's answer** | Near the end, just before the closing question, **at most 2 s** (skip if there is no open question). Changed 2026-12-15: a recap at the start lost new viewers. | "Kal ka jawab: <answer>!" One short line, with a big on-screen answer card or sticker. Thank the people who got it right ("Jinhone sahi bataya, dil se shukriya!"). | "Kal ka sawaal: … Jawab: B!" |
| **Closing question** | The last 4-6 s, replacing or joining the CTA | A NEW question with a short, easy answer (one word, a number, or A/B/C). Then the promise and the follow ask: "Jawab kal ki reel mein. Follow karo, miss mat karna!" | "Comment mein guess karo. Jawab kal!" |

Rules:

- **The first 2 seconds are today's question only.** Never open with yesterday's answer or a recap: most viewers never saw yesterday's reel (analytics review 2026-12-15).
- **The closing question must be answerable in one word.** An easy answer gets more comments. Give A/B/C options on screen when it helps.
- **Never put the closing question's answer anywhere public today:** not in the reel, the caption, the pinned comment or the hashtags. It lives only in `script.md` and `projects/QUESTIONS.md`.
- **The answer must be true and checkable**, with a source like any other fact (the folder's accuracy rules apply in full). Tomorrow's reel must be able to say it in one line.
- **Link it to tomorrow** when you can: make the closing question about the topic of the next reel or the next part of the story, so the answer is also the next reel's start.
- **Keep the reel 25-35 s (never over 40 s).** The answer beat (2 s) and the closing question (3-4 s) must fit inside that.
- On-screen: show the question as text while it is spoken (a `CommentBanner` or a sticker, whatever this folder's kit has), and the word "KAL" or "Jawab kal!" on the end card.

## The question log: `projects/QUESTIONS.md`

This file carries each question from one reel to the next. Create it if it is missing:

```markdown
# Question loop log

| Made | Reel | Closing question | Answer (secret until the next reel) | Source | Answered in |
|---|---|---|---|---|---|
```

- **Before writing a script:** read the log. The **open question** is the newest row whose "Answered in" is empty. The new reel answers it in the "Yesterday's answer" beat, even when more than one day has passed. If the gap is longer than 3 days, say "Pichhli reel mein pucha tha" instead of "Kal".
- **After the script is approved** (or written by Make next): fill "Answered in" on the open question's row with this reel's id, and add a new row with this reel's closing question and its answer.
- If a reel is remade or dropped, fix its row so the next reel answers the right question.
- Make next runs make reels in order, so "yesterday's reel" is the newest reel made before this one. If reels are made several days ahead, the chain still holds as long as they are posted in the same order.

## In script.md

Add these headings to every `projects/<id>/script.md`:

- `## Opening question`: the hook question, and where this reel answers it.
- `## Yesterday's answer`: the open question from the log, its answer and source (or "none").
- `## Closing question`: the new question, its options if any, the answer, and its source.

Show all three at the script approval gate.

## Caption and pinned comment

- **Caption line 1:** the closing question, then "Comment mein guess karo 👇 Jawab kal!" (or this page's language).
- **Pinned comment:** "Jawab kal ki reel mein! Aapka guess? 👇". Remind the user to pin it by hand (the posting tool can't pin).
- **If the next reel won't go out within about 36 hours**, tell the user, so they can reply with the answer under this reel and nobody is left waiting.

## On this page (@toongappe, kids stories)

- **The story is a series, so the closing question is "what happens next?"** End every episode on a choice or a cliffhanger: "Sonu ab kya karega? A) Jungle mein jayega B) Maa ko bulayega? Comment karo, kal pata chalega!" Tomorrow's episode opens with that answer.
- **Opening question:** "Kya Sonu sher ko darr lagta hai?" or "Socho, agar jungle mein haathi gaayab ho jaye?". This episode answers it.
- **Every episode works alone:** open with one line of setup anyone understands ("Ek chhota sher, Sonu, jungle mein akela…") and today's question, never "Kal pucha tha". Yesterday's answer comes near the end in at most 2 s ("Kal ka jawab: Maa ko bulaya!").
- The answer is the next episode's plot, so plan it before writing the closing question, and write it in the log (Source: "story plan").
- **Kids are watching:** ask only about the story (what happens next, which animal, which colour). Never ask kids for names, age, school or where they live. "Comment karo" is aimed at parents too: "Apne bachche se poochho aur comment karo!"
