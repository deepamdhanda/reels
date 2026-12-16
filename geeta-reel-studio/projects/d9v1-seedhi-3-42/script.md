# d9v1-seedhi-3-42: Day 9 · Verse 1

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-11. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet. Not rendered (Reels Hub renders).

## Shloka (id from src/shlokas/library.ts)
Gita 3.42, spoken by **Shri Krishna** to Arjun. On screen: "Day 9 · Verse 1" with "Gita 3.42".
Context: follows 3.41 (first control the senses) and leads into 3.43 (steady yourself and slay kaam). It is the "ladder": senses, mind, intellect, and beyond the intellect "saḥ".
**Library note followed:** the verse says only "saḥ" (woh) for what is beyond the intellect. The reel says "woh" and then marks the reading: "Ise aksar aatma samjha jaata hai." "Than the body" is implied, not in the text, so the reel leaves it out and says only "indriyaan shreshth hain".

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Mann ki sunte ho?" (4 words). Voice: "Mann ki sunte ho?" Then yesterday's A/B/C question as the guess.

## Beats
1. Hook: "Mann ki sunte ho?"
2. Yesterday's question as the guess: "Kal pucha tha! Indriyon se upar kya hai? A, mann. B, paisa. C, shareer. Guess karo!" A/B/C card, 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "A! Mann. Shukriya!" Boom + ray burst.
4. Problem (acted out, about us): "Raat do baje. Mann bole: bas ek aur episode. Buddhi bole: kal exam hai!" Two speech bubbles (MANN vs BUDDHI) tug at Arjun.
5. "Gita, adhyay teen, shlok bayalees. Shri Krishna kehte hain:" Recite 3.42 (2 lines). Soft flute only, no effects.
6. Meaning (library meaningHi in spoken form), with the new topic graphic `PowerLadder`: rungs light up from the bottom, Indriyaan, Mann, Buddhi, Woh (aatma?), on each spoken word. Tag "woh = aksar aatma samjha jaata hai".
7. Reflection (ours, under "Meri samajh mein"): "mann boss nahi hai. Mann bole ek aur? Ek seedhi upar chadho. Buddhi se poochho." The ladder returns and a marker climbs from Mann to Buddhi.
8. Closing question for tomorrow (3.43), A/B/C on screen.
9. CTA: "Jawab kal! Raat do baje wale dost ko bhejo. Follow karo!" End card with the handle.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: mann boss nahi hai. Mann bole ek aur? Ek seedhi upar chadho. Buddhi se poochho."
Builds on the verse's own order (mind below intellect). "Boss" and "seedhi" are our images, not the verse's words. No sleep or health claim; the late-night episode is a joke about us.

## CTA (comment keyword)
"Jawab kal! Raat do baje wale dost ko bhejo. Follow karo!" End card keyword "A, B YA C?", sub "Vasudev Ki Gita follow karo". No fear or guilt.

## Opening question
"Mann ki sunte ho?" (frame 0). Answered in this reel by 3.42: mann is above the senses, but buddhi is above mann, and "woh" above buddhi, so mann is not the top.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d8v3-indriyan-3-41): "Krishna ke anusaar, indriyon se upar kya hai? A) Mann B) Paisa C) Shareer". Answer: A, Mann. Source: `src/shlokas/library.ts` 3.42 meaning ("indriyon se upar mann hai"). It doubles as the in-reel guess (same pattern as d8v1-d8v3). Made 2 days after d8v3, so "Kal pucha tha" is kept (gap under 3 days).

## Closing question
- Question: "Kal ka sawaal: Krishna ke anusaar, kaam (ichha) ko jeetna kaisa hai? A) Aasaan B) Kathin C) Naamumkin"
- Answer (secret until the next reel): **B, Kathin.** Tomorrow's verse: Gita 3.43 (Shri Krishna): "jahi śatruṁ mahā-bāho kāma-rūpaṁ durāsadam", "kaam roopi is shatru ko maaro, jise jeetna kathin hai". Not "naamumkin": the verse tells Arjun to overcome it.
- Source: `src/shlokas/library.ts` 3.43 (added today; Vedabase and Holy Bhagavad Gita compared by program, see `SOURCES.md`).
- 3.43 note for tomorrow: "the enemy" is kaam, never a person; "ātmānam ātmanā" is read differently; self-mastery, not self-punishment.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Tomorrow's answer: library 3.43. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 130 caption words: 120 Hinglish (~48 s at 2.5 words/s) + the shloka (9 Sanskrit words, ~8 s) + the 3 s pause = about 59 s before silence trimming (the voice tool trims long silences; target under 58 s).

## Voice and timing (Make next, 2026-12-11)
- ElevenLabs take (voice from `.env`) ran 66.2 s. Silences longer than 0.35 s were shortened to 0.35 s; the guess pause (3.4 s kept) and the shloka (untouched, original speed) were left alone. No tempo change. Result: 58.1 s (58.6 s with the end card).
- The full Whisper sync matched only 73/130 (56%): it lost its place after the Sanskrit. The part after the shloka (from 37.6 s) was run through Whisper again on its own and matched all 72 words; those times were merged in. Then `tools/snap-times.mjs` ran, and the reveal ("A!" alone at 15.06 s, then "Mann. Shukriya!") and the closing A/B/C options were placed by hand inside their measured speech spans (silencedetect -30 dB). The split between shloka line 2 and "Kehte hain," (about 32.9 s) is an estimate. mouth.json regenerated from the trimmed vo.wav.
- The Whisper model was downloaded into `tools/.venv/hf-cache` (the home cache wasn't writable in this run).
- New topic graphic `PowerLadder` in `src/motion/Topics.tsx` (rungs Indriyaan, Mann, Buddhi, Woh light up on each spoken word; a marker climbs from Mann to Buddhi in the reflection).
- Unchecked by ear: Sanskrit pronunciation, whether any word edge got clipped by the trim, and flute/SFX balance. Please listen.
- Pre-render self-check passed (no FIX). WARNs left: "question" 13.5 s (card, options, Arjun and countdown move inside it, same as d8v1-d8v3); "reveal" 2 s (one short line, "A! Mann. Shukriya!").

## Self-check of the script against the skill (Claude, 2026-12-11)
- Sanskrit in voice.txt and captions.txt copied from `library.ts` by a script, not typed. Reference spoken ("adhyay teen, shlok bayalees") and shown on screen.
- Speaker: Shri Krishna. Three voices kept apart: verse, meaning ("Kehte hain..."), then "Meri samajh mein".
- Library note followed: "woh" said as in the verse, "aatma" marked as the common reading; "than the body" left out.
- Hook: 4 words on screen, a question, human character, no shake/flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (library meaning of 3.42).
- No medical/financial promise. CTA has no fear or guilt. Closing answer (B) appears only here and in QUESTIONS.md.
- No deity drawn; Krishna appears only as words. Nothing aimed at any group. "Kaam" shown as "kaam (ichha)" so it is not read as work.
