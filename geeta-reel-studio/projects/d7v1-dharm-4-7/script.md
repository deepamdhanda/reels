# d7v1-dharm-4-7: Day 7 · Verse 1

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-03. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet.

## Shloka (id from src/shlokas/library.ts)
Gita 4.7, spoken by **Shri Krishna** to Arjun. On screen: "Day 7 · Verse 1" with "Gita 4.7".
Context: in chapter 4 Krishna tells Arjun that he taught this yoga long ago, and that he has taken birth many times (4.1-4.6). 4.7 says when he manifests; 4.8 (tomorrow's reel) says why.
**Library note:** "Runs straight into 4.8. Do not aim it at any political side, group or person." The reel names no group, party, religion or person as "adharm", and the reflection is about the viewer's own hope and conduct only. 4.7 and 4.8 are split across two days on purpose: today "kab", tomorrow "kyun", and the closing question says so openly.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Sab galat lag raha hai?" (5 words). Then "Krishna ne Arjun se ek baat kahi thi." The guess promise comes by about second 3-4: "Kal pucha tha: Krishna kab prakat hote hain? Guess karo!"

## Beats
1. Hook: "Sab galat lag raha hai? Krishna ne Arjun se ek baat kahi thi."
2. Yesterday's question as the guess: "Kal pucha tha: Krishna kab prakat hote hain? Guess karo!" A/B/C on screen, then a 3 s countdown (`[[PAUSE 3]]`, ticks + riser).
3. Reveal (yesterday's answer, under 4 s): "B, jab dharm ki haani ho. Shukriya!" Boom + ray burst.
4. "Gita, adhyay chaar, shlok saat. Shri Krishna kehte hain:" Recite 4.7 (2 lines). Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word), as a marked list.
6. Graphic `CloudsPart` (new in `src/motion/Topics.tsx`): dark clouds drift in over a small light on "adharm badhta hai", then the light grows and the clouds part on "prakat karta hoon". No deity is drawn, only light.
7. Reflection (ours): "andhera hamesha nahi rehta", clouds part again; then "umeed mat chhodo, apni taraf se sahi karte raho" with Arjun and a rising sun.
8. Closing question for tomorrow (4.8), with A/B/C on screen.
9. CTA: comment the guess, send to someone who needs hope, follow.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: andhera kitna bhi gehra ho, hamesha nahi rehta. Isliye umeed mat chhodo, aur apni taraf se sahi karte raho."
Grounded in the verse's theme (library themes: dharma, hope): whenever dharma declines, Krishna says he manifests, so decline is not the last word. "Umeed mat chhodo" and "apni taraf se sahi karte raho" are ours, under the "Meri samajh mein" sticker. No claim that Krishna will fix the viewer's problem, no promise of an outcome, nothing aimed at any group.

## CTA (comment keyword)
"Jawab kal! Jise aaj umeed chahiye, use bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess. End card keyword: "A, B YA C?". No fear or guilt.

## Opening question
"Sab galat lag raha hai?" (frame 0). Answered in this reel by 4.7: whenever dharma declines and adharma rises, Krishna says he manifests himself.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d6v3-aatma-2-20, made 2026-12-02): "Krishna kab prakat hote hain? A) Har subah B) Jab dharm ki haani ho C) Sirf ek baar". Answer: B, Jab dharm ki haani ho. Source: `src/shlokas/library.ts` 4.7 meaning. The gap is 1 day, so the voice says "Kal pucha tha".

## Closing question
- Question: "Kal ka sawaal: Krishna kitne kaaranon se prakat hote hain? A) Ek B) Teen C) Saat"
- Answer (secret until the next reel): B, Teen. Tomorrow's verse: Gita 4.8 (Day 7 · Verse 1 continued, Shri Krishna): "Sajjanon ki raksha, dushkarm karne walon ke vinaash, aur dharm ki sthapna ke liye, main har yug mein prakat hota hoon." Three purposes: paritrāṇāya sādhūnām, vināśāya ca duṣkṛtām, dharma-saṁsthāpanārthāya.
- Source: `src/shlokas/library.ts` 4.8 lines and meaning.
- 4.8 library note: do not aim "those who do evil" at any real group or person.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Context (Krishna's many births): Gita 4.5. Tomorrow's answer: library 4.8. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 120 caption words: 111 Hinglish words (~44 s at 2.5 words/s) + the shloka (9 Sanskrit words, ~6-7 s) + the 3 s pause = about 53-55 s.

## Make next, 2026-12-03
- Voice: ElevenLabs (the voice in `.env`), one take, 56.8 s; reel 57.3 s.
- Sync: `--lang hi` matched only 68% and filled words 81-115 evenly over 17 s. Every phrase was then placed inside its measured speech span (silences at -40 dB, and -32 dB around the shloka and the A/B/C options), words spread by letter count. "A" and "ek" sit in separate spans (46.7 s, 47.6 s); this split was read from the silences, not heard.
- New topic graphic: `CloudsPart` in `src/motion/Topics.tsx`. Dark clouds gather over a small light, then part and the light grows with rays. Used under the meaning card (gather on "adharm", part on "prakat") and in the reflection (part on "hamesha nahi rehta"). Only light is drawn.
- Hits: one (`boom` + ray burst on the reveal "B"). The shloka range is calm, with no effects.
- Pre-render self-check (`--mp4 /nonexistent`) passed with no FIX and no WARN. Frames looked at: hook (frame 0: Arjun, "Sab galat lag raha hai?", no series tag yet), question and countdown, reveal, the shloka (frame 810: both lines match the library letter for letter; header reads अध्याय ४, श्लोक ७), the meaning with the clouds (the light touched the diya at first, so it was moved up 80 px and the clouds kept inside the frame, then checked again), the reflection scenes, tomorrow's question and the end card.
- Not checked: pronunciation, voice/flute balance, sound-effect mix. **Please listen to the shloka (about 6.4 s for two lines).**

## Self-check of the script against the skill (Claude, 2026-12-03)
- Shloka only from the library: the Sanskrit in voice.txt and captions.txt was copied from `library.ts` by a script, not typed. Reference spoken ("adhyay chaar, shlok saat") and shown on screen.
- Speaker checked: Shri Krishna. The voice says "Shri Krishna kehte hain".
- Three voices kept apart: the verse, then meaningHi word for word, then "Meri samajh mein" for our own words.
- Library note followed: no group, party or person is named or shown as adharm.
- Hook is 5 words, a question, with a human character (Arjun). No shake or flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (yadā yadā hi dharmasya glāniḥ).
- No medical/financial promise, no fear or guilt in the CTA. Closing question's answer (B) appears only here and in QUESTIONS.md.
- No cartoon Krishna: the "prakat" moment is shown as light only.
