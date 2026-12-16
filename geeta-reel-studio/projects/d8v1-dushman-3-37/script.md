# d8v1-dushman-3-37: Day 8 · Verse 1

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-07. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet. Not rendered (Reels Hub renders).

## Shloka (id from src/shlokas/library.ts)
Gita 3.37, spoken by **Shri Krishna** to Arjun. On screen: "Day 8 · Verse 1" with "Gita 3.37".
Context: Krishna's answer to Arjun's question in 3.36 (what pushes a person to do wrong, even against his will).
**Library note:** "kaam" here means selfish craving, not work and not only sexual desire; it turns into anger when blocked. Do not shame ordinary wants or ambition. The voice says "kaam, yaani ichha" / "kaam, ichha" so nobody hears "work". The reflection says plainly that wanting things is not wrong.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Sabse bada dushman kaun?" (4 words). Voice: "Tumhara sabse bada dushman kaun?" The guess promise follows at once: yesterday's A/B/C options and "Guess karo!".

## Beats
1. Hook: "Tumhara sabse bada dushman kaun?"
2. Yesterday's question as the guess: "Kal pucha tha! A, doosre log. B, kaam, yaani ichha. C, kismat. Guess karo!" A/B/C card, 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "B! Kaam. Shukriya!" Boom + ray burst.
4. Problem (relatable, about us): "Chahiye tha, nahi mila? Gussa!" Topic graphic: `FlipWord` "Ichha" flips to "Gussa".
5. "Gita, adhyay teen, shlok saintees. Shri Krishna kehte hain:" Recite 3.37 (2 lines). Soft flute only, no effects.
6. Meaning (library meaningHi, spoken with "kaam, ichha" for "kaam (ichha)") with a `ChainRow`: Kaam -> Krodh -> Shatru.
7. Reflection (ours, under "Meri samajh mein").
8. Closing question for tomorrow (3.38), A/B/C on screen.
9. CTA: "Jawab kal! Gusse wale dost ko bhejo. Follow karo!" End card with the handle.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: ichha rakhna galat nahi. Par zid bani, toh gussa. Agli baar poocho: mujhe chahiye kya tha?"
"Zid" (insisting) as the point where desire turns to anger is our reading of "yahi krodh banta hai" and the library note ("turns into anger when blocked"). The question to ask yourself is our suggestion, not the Gita's. No medical claim about anger.

## CTA (comment keyword)
"Jawab kal! Gusse wale dost ko bhejo. Follow karo!" End card keyword: "A, B YA C?", sub "Vasudev Ki Gita follow karo". No fear or guilt; the "gusse wala dost" line is a joke about us, not about anyone's faith.

## Opening question
"Sabse bada dushman kaun?" (frame 0). Answered in this reel by 3.37: kaam (ichha), which becomes krodh, "ise is sansaar mein apna shatru jaano".

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d7v1b-teen-4-8): "Krishna ke anusaar is duniya mein hamara dushman kaun hai? A) Doosre log B) Kaam, yaani ichha C) Kismat". Answer: B, Kaam (ichha). Source: `src/shlokas/library.ts` 3.37 meaning. The opening question and the guess are the same topic, so the guess beat doubles as yesterday's answer (same pattern as d7v1b).

## Closing question
- Question: "Kal ka sawaal: kal ke shlok mein, aag ko kaun dhakta hai? A) Paani B) Dhuaan C) Hawa"
- Answer (secret until the next reel): **B, Dhuaan.** Tomorrow's verse: Gita 3.38 (Shri Krishna): "Jaise dhuaan aag ko dhak leta hai, jaise dhool darpan ko... waise hi yeh us kaam (ichha) se dhaka rehta hai."
- Source: `src/shlokas/library.ts` 3.38 (added today; Vedabase, Holy Bhagavad Gita and the open dataset compared, see `SOURCES.md`). Vedabase's translation: "As fire is covered by smoke...".
- 3.38 note for tomorrow: readings differ on what "this" (idam) is: knowledge/understanding, or the living being. Say so.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Tomorrow's answer: library 3.38. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 122 caption words: 113 Hinglish (~45 s at 2.5 words/s) + the shloka (9 Sanskrit words, ~7 s) + the 3 s pause = about 55 s.

## Voice and timing (Make next, 2026-12-07)
- ElevenLabs take (voice from `.env`) ran 60.3 s, with long pauses between the A/B/C options. Silences longer than about 0.4-0.5 s were shortened to that length; the 3 s guess pause (3.2 s kept) and the shloka (untouched, at original speed) were left alone. No tempo change. Result: 53.5 s.
- Sync matched 98% (Whisper small, hi), but its shloka times were off, so every phrase was placed inside its measured speech span (silencedetect -30 dB, d=0.15 s) and words spread by letter count. mouth.json regenerated from the new vo.wav.
- Unchecked by ear: Sanskrit pronunciation, whether any word edge got clipped by the silence trim, and flute/SFX balance. Please listen.
- Pre-render self-check passed (no FIX). WARN left: "question" scene 11.5 s (card, options, Arjun and countdown move inside it, same as d7v1b) and "problem" scene 2 s (a deliberate quick punch).

## Self-check of the script against the skill (Claude, 2026-12-07)
- Sanskrit in voice.txt and captions.txt copied from `library.ts` by a script, not typed. Reference spoken ("adhyay teen, shlok saintees") and shown on screen.
- Speaker: Shri Krishna ("Shri Krishna kehte hain").
- Three voices kept apart: verse, meaningHi (only the brackets turned into a spoken pause), then "Meri samajh mein".
- Library note followed: "kaam" always paired with "ichha"; "ichha rakhna galat nahi" so ordinary wants and ambition are not shamed.
- Hook is 4 words on screen, a question, with a human character. No shake/flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (library meaning of 3.37).
- No medical/financial promise. CTA has no fear or guilt. Closing answer (B) appears only here and in QUESTIONS.md.
- No deity drawn; Krishna appears only as words. Nothing aimed at any group.
