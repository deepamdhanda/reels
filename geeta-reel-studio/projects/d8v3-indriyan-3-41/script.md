# d8v3-indriyan-3-41: Day 8 · Verse 3

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-09. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet. Not rendered (Reels Hub renders).

## Shloka (id from src/shlokas/library.ts)
Gita 3.41, spoken by **Shri Krishna** to Arjun ("Bharatarshabha"). On screen: "Day 8 · Verse 3" with "Gita 3.41".
Context: closes the 3.37-3.41 run on kaam (selfish desire). "This sinful one" (pāpmānam enam) is kaam, never a person or group.
**Library note followed:** "prajahi" is said only about kaam; self-control, not self-punishment (the reflection says "Khud ko saza nahi, bas lagaam"). Jnana/vijnana readings differ, so the reel keeps the plain words "gyaan aur vigyaan" without explaining them as one reading.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Phone chhootta nahi?" (3 words). Voice: "Phone haath se chhootta hi nahi?" Then yesterday's A/B/C question as the guess.

## Beats
1. Hook: "Phone haath se chhootta hi nahi?"
2. Yesterday's question as the guess: "Kal pucha tha! Sabse pehle kise vash mein karo? A, indriyaan. B, dost. C, paisa. Guess karo!" A/B/C card, 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "A! Indriyaan. Aankh, kaan, zubaan. Shukriya!" Boom + ray burst; the three senses pop as chips.
4. Problem (relatable, about us): "Ek notification. Ek reel. Phir teen ghante gayab!" `FlipWord` 1 REEL -> 3 GHANTE.
5. "Gita, adhyay teen, shlok iktalees. Shri Krishna kehte hain:" Recite 3.41 (2 lines). Soft flute only, no effects.
6. Meaning (library meaningHi), one card, lines pop on each phrase; tag "kaam = swaarthi ichha, koi insaan nahi".
7. Reflection (ours, under "Meri samajh mein"): new topic graphic `SenseGates` (eye and ear "gates" that close on "sambhalo").
8. Closing question for tomorrow (3.42), A/B/C on screen.
9. CTA: "Jawab kal! Phone wale dost ko bhejo. Follow karo!" End card with the handle.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: seedha ichha se ladna mushkil hai. Pehle darwaze sambhalo, aankh aur kaan. Khud ko saza nahi, bas lagaam."
Builds on the verse's own order (senses first, then kaam). "Doors" and "reins" are our images, not the verse's words. No screen-time or mental-health claim; the phone joke is about us.

## CTA (comment keyword)
"Jawab kal! Phone wale dost ko bhejo. Follow karo!" End card keyword "A, B YA C?", sub "Vasudev Ki Gita follow karo". No fear or guilt.

## Opening question
"Phone haath se chhootta hi nahi?" (frame 0). Answered in this reel by 3.41: first bring the senses under control.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d8v2-dhuaan-3-38): "Krishna kehte hain, sabse pehle kise vash mein karo? A) Indriyaan B) Dost C) Paisa". Answer: A, Indriyaan. Source: `src/shlokas/library.ts` 3.41 meaning ("tum sabse pehle indriyon ko vash mein karo"). It doubles as the in-reel guess (same pattern as d8v1 and d8v2).

## Closing question
- Question: "Kal ka sawaal: Krishna ke anusaar, indriyon se upar kya hai? A) Mann B) Paisa C) Shareer"
- Answer (secret until the next reel): **A, Mann.** Tomorrow's verse: Gita 3.42 (Shri Krishna): "indriyebhyaḥ paraṁ manaḥ", "indriyon se upar mann hai, mann se upar buddhi, aur buddhi se bhi upar woh (aatma)".
- Source: `src/shlokas/library.ts` 3.42 (added today; Vedabase and Holy Bhagavad Gita compared by program, see `SOURCES.md`).
- 3.42 note for tomorrow: the verse says only "saḥ" for what is beyond the intellect; "aatma" is the common reading, so mark it as such. "Than the body" is implied, not in the text.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Tomorrow's answer: library 3.42. "Aankh, kaan, zubaan" are given only as everyday examples of indriyaan. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 125 caption words: 118 Hinglish (~47 s at 2.5 words/s) + the shloka (7 Sanskrit words, ~7 s) + the 3 s pause = about 57 s before silence trimming.

## Voice and timing (Make next, 2026-12-09)
- ElevenLabs take (voice from `.env`) ran 70.7 s. Silences longer than 0.35 s were shortened to 0.35 s; the guess pause (3.2 s kept) and the shloka (untouched, original speed) were left alone. No tempo change. Result: 55.4 s (55.8 s with the end card).
- Whisper sync matched 119/125 words (95%). After the trim, `tools/snap-times.mjs` ran, then the option words (A/B/C, both cards), the reveal ("A! Indriyaan. Aankh, kaan, zubaan. Shukriya!"), the end of shloka line 2 and "Isliye, he" were placed by hand inside their measured speech spans (silencedetect -28 dB). The split between shloka line 2 and "Isliye" (about 29.9 s) is an estimate. mouth.json regenerated from the trimmed vo.wav.
- New topic graphic `SenseGates` in `src/motion/Topics.tsx` (eye, ear and tongue gates; doors close on "aankh", "kaan", "bas lagaam").
- Unchecked by ear: Sanskrit pronunciation, whether any word edge got clipped by the trim, and flute/SFX balance. Please listen.
- Pre-render self-check passed (no FIX). WARN left: "question" 10.5 s (card, options, Arjun and countdown move inside it, same as d8v1/d8v2).

## Self-check of the script against the skill (Claude, 2026-12-09)
- Sanskrit in voice.txt and captions.txt copied from `library.ts` by a script, not typed. Reference spoken ("adhyay teen, shlok iktalees") and shown on screen.
- Speaker: Shri Krishna. Three voices kept apart: verse, meaningHi, then "Meri samajh mein".
- Library note followed: "paapi" is kaam, tagged on screen as not a person; no self-punishment.
- Hook: 3 words on screen, a question, human character, no shake/flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (library meaning of 3.41).
- No medical/financial promise. CTA has no fear or guilt. Closing answer (A) appears only here and in QUESTIONS.md.
- No deity drawn; Krishna appears only as words. Nothing aimed at any group.
