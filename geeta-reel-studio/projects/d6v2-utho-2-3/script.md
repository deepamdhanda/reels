# d6v2-utho-2-3: Day 6 · Verse 2

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-11-30. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet.

## Shloka (id from src/shlokas/library.ts)
Gita 2.3, spoken by **Shri Krishna** to Arjun. On screen: "Day 6 · Verse 2" with "Gita 2.3".
Context: Arjun has dropped his bow and sat down, overwhelmed, between the two armies. Krishna first speaks to him in 2.2-2.3, so this verse is part of his first reply. The reel does not say this out loud.
**Sensitive (library note):** sources say "unmanliness" for klaibya. We say "weakness of heart" (hriday ki durbalta). This verse is said to Arjun on a battlefield. The reel must not shame anyone who is struggling, and must not suggest they "just get up". The reflection points to real support.

## Hook (max 3 s)
Frame 0: Arjun big in the centre, head down, with "Himmat jawab de gayi?" (4 words). Then "Arjun ki bhi de gayi thi". The guess promise comes by about second 3: "Kal pucha tha... Guess karo!"

## Beats
1. Hook: "Himmat jawab de gayi? Arjun ki bhi de gayi thi."
2. Yesterday's question as the guess: "Kal pucha tha: Krishna unse kya kehte hain? Guess karo!" A/B/C on screen, then a 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "B, utho! Shukriya!" with a ray burst. On screen: "Sahi bataya? Shukriya!"
4. "Gita, adhyay do, shlok teen. Shri Krishna kehte hain:" Recite 2.3. Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word), as a marked list. "Hriday ki durbalta" is highlighted.
6. Reflection (ours), with a new topic graphic `SunRise`: a sun climbs over the horizon in small steps on "ek chhota kadam". Calm, with no hits.
7. Closing question for tomorrow (2.20), with A/B/C on screen.
8. CTA: comment the guess, send to a tired friend, follow.

Gentle topic (struggling, weakness of heart): the shloka, meaning and reflection stay calm, with soft changes and no hits. The only hit is on the reveal.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: Krishna ne Arjun ko yaad dilaya ki woh kaun hain. Utho matlab bas ek chhota kadam. Aur bahut bhaari lage, to kisi apne ya counsellor se baat karo."
Grounded in the verse: "Yeh tumhe shobha nahi deti" and the address "Parantap" remind Arjun of who he is. The "chhota kadam" and the support line are ours, and are marked with the "Meri samajh mein" sticker. No promise, nothing presented as a cure, no blame.

## CTA (comment keyword)
"Jawab kal! Thake hue dost ko bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess. The end card keyword is "A, B YA C?".

## Opening question
"Himmat jawab de gayi?" (frame 0). Answered in this reel: Arjun's courage gave way too, and Krishna told him to cast off this weakness of heart and rise (2.3). Our reflection adds: one small step, and reach out if it is too heavy.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d6v1-shishya-2-7, made 2026-11-27): "Kal Krishna Arjun se kya kehte hain? A) Ruko B) Utho C) Bhaago". Answer: B, Utho. Source: `src/shlokas/library.ts` 2.3 meaning ("...chhodo aur utho", tyaktvottiṣṭha). The gap is 3 days (not longer than 3), so the voice says "Kal pucha tha".

## Closing question
- Question: "Kal ka sawaal: Krishna ke anusaar, kya aatma marti hai? A) Haan B) Kabhi nahi C) Kabhi kabhi"
- Answer (secret until the next reel): B, Kabhi nahi. Tomorrow's verse: Gita 2.20 (Day 6 · Verse 3, Shri Krishna): "Aatma na kabhi janmati hai, na marti hai..."
- Source: `src/shlokas/library.ts` 2.20 meaning.
- 2.20 is about grief (library note): tomorrow's reel stays gentle, with no hits, and must not dismiss anyone's loss. The question itself is neutral.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Setting (Arjun has put down his bow; Krishna first speaks in 2.2-2.3): Gita 1.47 and 2.1-2.3. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 124 caption words: 114 Hinglish words (~46 s at 2.5 words/s) + the shloka (10 Sanskrit words, ~8-10 s) + the 3 s pause = about 57-59 s. If the take runs over 58 s, speed up only the Hinglish parts, as was done for d6v1.

## Make next, 2026-11-30
- Voice: ElevenLabs (the voice in `.env`), first take 54.7 s, so no tightening was needed. The reel is 55.1 s.
- Sync: `--lang hi` matched only 55% (one 20 s stretch filled by estimate), so it was re-run with `--lang auto`, which matched 94%. Then `tools/snap-times.mjs` moved 20 sentence starts, and words 12 and 102-111 were placed by hand from the silences in vo.wav (-40 dB).
- New topic graphic: `SunRise` in `src/motion/Topics.tsx`. A sun climbs over a horizon in three small steps on "ek chhota kadam", and the "Ek kadam" label lights up.
- **Fonts are now local (affects all reels):** the self-check failed 5 times because the network was very slow (about 24 s for the 21 font files), and the Google font loader stops at 58 s. The same Google font files (SIL OFL) are now in `public/fonts/`, made by `node tools/fetch-fonts.mjs`, and `src/fonts.ts` loads them from there under the same family names. Remotion's own headless shell crashed here, and the installed Chrome is mid-update (158 on disk, an old 157 headless process still running).
- Pre-render self-check (`--mp4 /nonexistent`) passed with no FIX and no WARN. Frames looked at: hook (Arjun, "Himmat jawab de gayi?", series tag from 2 s), shloka (frame 735: the Sanskrit matches the library letter for letter, and the header reads अध्याय २, श्लोक ३), and the reflection with SunRise (no overlaps, inside the safe box).
- Left as is: the meaning scene (25-33 s) has an empty middle between the card and the diya, as in d6v1.
- Not checked: pronunciation, voice/flute balance, sound-effect mix. **The shloka in this take is quick (about 5.7 s, 18.98-24.65 s): please listen to it.**

## Self-check of the script against the skill (Claude, 2026-11-30)
- Shloka only from the library. The Sanskrit in voice.txt and captions.txt was copied from `library.ts` by a script, not typed. Reference spoken ("adhyay do, shlok teen") and shown on screen.
- Speaker checked: Shri Krishna. The voice says "Shri Krishna kehte hain".
- Three voices kept apart: the verse, then meaningHi word for word, then "Meri samajh mein" for our own words.
- Library note followed: "hriday ki durbalta" (weakness of heart) is the highlighted phrase. "Kaayarta" stays only because it is the library's own meaning text. No shaming, no "just get up", and the reflection points to real support (someone close, or a counsellor).
- Hook is 4 words, a question, with a human character. No shake or flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (utho = uttiṣṭha in the verse).
- No medical promise, and no fear or guilt in the CTA. Under 60 s (to be confirmed after voice).
- The closing answer (B) appears only here and in QUESTIONS.md.
