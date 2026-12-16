# d8v2-dhuaan-3-38: Day 8 · Verse 2

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-09. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet. Not rendered (Reels Hub renders).

## Shloka (id from src/shlokas/library.ts)
Gita 3.38, spoken by **Shri Krishna** to Arjun. On screen: "Day 8 · Verse 2" with "Gita 3.38".
Context: continues 3.37 (kaam, selfish desire, is the enemy). "That" (tena) is that desire.
**Library note:** readings differ on "this" (idam): many commentators take it as knowledge/understanding, Vedabase as the living being. The voice says "yeh, gyaan," as the library meaning does, and the screen marks it "'yeh' = gyaan (ek vyakhya)"; the caption says readings differ. The "three degrees of covering" reading is not used.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Pata hai, phir bhi?" (4 words). Voice: "Pata hai galat hai, phir bhi karte ho?" Then yesterday's A/B/C question and "Guess karo!" right away.

## Beats
1. Hook: "Pata hai galat hai, phir bhi karte ho?"
2. Yesterday's question as the guess: "Kal pucha tha! Aag ko kaun dhakta hai? A, paani. B, dhuaan. C, hawa. Guess karo!" A/B/C card, 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "B! Dhuaan. Shukriya!" Boom + ray burst + `SmokeFlame` (new topic graphic: a flame that smoke covers).
4. Problem (relatable, about us): "Diet pe ho. Pizza dikha. Bas ek slice!" `FlipWord` DIET -> SLICE!
5. "Gita, adhyay teen, shlok adtees. Shri Krishna kehte hain:" Recite 3.38 (2 lines). Soft flute only, no effects.
6. Meaning (library meaningHi; brackets spoken as pauses), in two cards: smoke/fire, dust/mirror, womb/membrane, then "yeh (gyaan) us kaam (ichha) se dhaka rehta hai" with the "ek vyakhya" tag.
7. Reflection (ours, under "Meri samajh mein"), `SmokeFlame` clearing on "dhuaan chhatne do".
8. Closing question for tomorrow (3.41), A/B/C on screen.
9. CTA: "Jawab kal! Pizza wale dost ko bhejo. Follow karo!" End card with the handle.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: aag bujhi nahi, bas dhuaan hai. Ichha tez hui, toh sahi galat dikhna band. Do pal ruko, dhuaan chhatne do."
Builds on the verse's own image (fire still there under the smoke). "Pause and let the smoke clear" is our suggestion, not the Gita's. Wanting things is not shamed (3.37 note); the pizza is a joke about us. No medical or diet claim.

## CTA (comment keyword)
"Jawab kal! Pizza wale dost ko bhejo. Follow karo!" End card keyword "A, B YA C?", sub "Vasudev Ki Gita follow karo". No fear or guilt.

## Opening question
"Pata hai galat hai, phir bhi karte ho?" (frame 0). Answered in this reel by 3.38: knowledge stays covered by desire, like fire by smoke.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d8v1-dushman-3-37): "Kal ke shlok mein, aag ko kaun dhakta hai? A) Paani B) Dhuaan C) Hawa". Answer: B, Dhuaan. Source: `src/shlokas/library.ts` 3.38 meaning. It doubles as the in-reel guess (same pattern as d8v1).

## Closing question
- Question: "Kal ka sawaal: Krishna kehte hain, sabse pehle kise vash mein karo? A) Indriyaan B) Dost C) Paisa"
- Answer (secret until the next reel): **A, Indriyaan (senses).** Tomorrow's verse: Gita 3.41 (Shri Krishna): "Isliye... tum sabse pehle indriyon ko vash mein karo, aur gyaan aur vigyaan ka naash karne wale is paapi (kaam) ko nasht karo."
- Source: `src/shlokas/library.ts` 3.41 (added today; Vedabase and Holy Bhagavad Gita compared by program, see `SOURCES.md`). Vedabase translation: "in the very beginning curb this great symbol of sin [lust] by regulating the senses".
- 3.41 note for tomorrow: "this sinful one" is kaam (desire), never a person or group; self-control, not self-punishment.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Tomorrow's answer: library 3.41. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 134 caption words: 127 Hinglish (~51 s at 2.5 words/s) + the shloka (7 Sanskrit words, ~6 s) + the 3 s pause = about 60 s before silence trimming; long silences are trimmed after the voice is made (as in d8v1) to land under 60 s.

## Voice and timing (Make next, 2026-12-09)
- ElevenLabs take (voice from `.env`) ran 67.3 s. Silences longer than 0.35 s were shortened to 0.35 s; the guess pause (3.2 s kept) and the shloka (untouched, original speed) were left alone. No tempo change. Result: 57.4 s (57.7 s with the end card).
- Whisper (small, hi) drifted from about 20 s on (it heard none of "Shri Krishna kehte hain" or shloka line 1), and its second pass was stopped as too slow. Every phrase was placed inside its measured speech span (silencedetect -30 dB, d=0.15 s; Whisper's own times agreed up to 42 s), words spread by letter count. "Shri Krishna kehte hain:" and shloka line 1 share one unbroken span, so their split (about 1.2 s in) is an estimate. mouth.json regenerated from the trimmed vo.wav.
- New topic graphic `SmokeFlame` in `src/motion/Topics.tsx` (smoke covers a flame, then clears).
- Unchecked by ear: Sanskrit pronunciation, whether any word edge got clipped by the trim, and flute/SFX balance. Please listen.
- Pre-render self-check passed (no FIX). WARN left: "question" 10.5 s (card, options, Arjun and countdown move inside it, same as d8v1), "reveal" 2 s (a deliberate quick punch), "meaning" 10.5 s (two cards, lines pop in on each phrase, smoke graphic in the first half).

## Self-check of the script against the skill (Claude, 2026-12-09)
- Sanskrit in voice.txt and captions.txt copied from `library.ts` by a script, not typed. Reference spoken ("adhyay teen, shlok adtees") and shown on screen.
- Speaker: Shri Krishna. Three voices kept apart: verse, meaningHi, then "Meri samajh mein".
- Library note followed: "gyaan" marked as one reading; "kaam" said with "ichha".
- Hook: 4 words on screen, a question, human character, no shake/flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (library meaning of 3.38).
- No medical/financial promise. CTA has no fear or guilt. Closing answer (A) appears only here and in QUESTIONS.md.
- No deity drawn; Krishna appears only as words. Nothing aimed at any group.
