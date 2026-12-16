# d6v3-aatma-2-20: Day 6 · Verse 3

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-12-02. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet.

## Shloka (id from src/shlokas/library.ts)
Gita 2.20, spoken by **Shri Krishna** to Arjun. On screen: "Day 6 · Verse 3" with "Gita 2.20".
Context: Arjun is overcome with grief at the thought of fighting and losing his own elders and kin (2.1, 2.4-2.8). Krishna's teaching on the Self (2.11-2.30) is his answer, and 2.20 is part of it.
**Sensitive (library note):** grief and death. "Do not use this to dismiss someone's loss." The reel never says "don't be sad" or "stop grieving", never tells anyone how to feel, and has no hits, shakes or flashes anywhere. It points to real support.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Koi apna yaad aata hai?" (5 words). Then "Arjun bhi dukhi the." The guess promise comes by about second 3: "Kal pucha tha: kya aatma marti hai? Guess karo!"

## Beats
1. Hook: "Koi apna yaad aata hai? Arjun bhi dukhi the."
2. Yesterday's question as the guess: "Kal pucha tha: kya aatma marti hai? Guess karo!" A/B/C on screen, then a 3 s countdown (`[[PAUSE 3]]`, soft ticks, no riser).
3. Reveal (yesterday's answer, under 4 s): "B, kabhi nahi. Shukriya!" Soft, with no boom and no ray burst.
4. "Gita, adhyay do, shlok bees. Shri Krishna kehte hain:" Recite 2.20 (4 lines). Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word), as a marked list.
6. Graphic `InfinityPath` (new in `src/motion/Topics.tsx`): an infinity sign draws itself and a light keeps travelling round it; "Ajanma", "Nitya", "Shashwat" light up as they are spoken.
7. Reflection (ours): "dard hona insaani hai", Arjun shown again, then the infinity, then the support line. Calm.
8. Closing question for tomorrow (4.7), with A/B/C on screen.
9. CTA: comment the guess, send to someone close, follow.

The whole reel is calm: soft changes in place of cuts, and no hits (`hits={[]}`). The only sounds besides voice and flute are soft whooshes, countdown ticks, a quiet shankh on "Gita", and quiet dhol taps on tomorrow's options.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: dard hona insaani hai. Par jo apna tha, uski aatma khatam nahi hui. Bahut bhaari lage, to kisi apne se baat karo."
Grounded in the verse: "na hanyate hanyamāne śarīre" (the Self is not slain when the body is slain). "Dard hona insaani hai" is ours, and fits the setting: Arjun himself grieved (2.1). The support line is ours. All three are under the "Meri samajh mein" sticker. No promise, nothing presented as a cure, nothing that tells anyone to stop grieving.

## CTA (comment keyword)
"Jawab kal! Kisi apne ko bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess. End card keyword: "A, B YA C?". No fear or guilt.

## Opening question
"Koi apna yaad aata hai?" (frame 0). Answered in this reel, gently: Arjun grieved too, and Krishna's answer to him (2.20) is that the Self is never born and never dies, and is not slain when the body is.

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d6v2-utho-2-3, made 2026-11-30): "Krishna ke anusaar, kya aatma marti hai? A) Haan B) Kabhi nahi C) Kabhi kabhi". Answer: B, Kabhi nahi. Source: `src/shlokas/library.ts` 2.20 meaning ("Aatma na kabhi janmati hai, na marti hai"). The gap is 2 days, so the voice says "Kal pucha tha".

## Closing question
- Question: "Kal ka sawaal: Krishna kab prakat hote hain? A) Har subah B) Jab dharm ki haani ho C) Sirf ek baar"
- Answer (secret until the next reel): B, Jab dharm ki haani ho. Tomorrow's verse: Gita 4.7 (Day 7 · Verse 1, Shri Krishna, runs into 4.8): "Jab jab dharm ki haani hoti hai aur adharm badhta hai, Arjun, tab tab main apne aap ko prakat karta hoon."
- Source: `src/shlokas/library.ts` 4.7 meaning.
- 4.7-4.8 library note: do not aim it at any political side, group or person. The question itself is neutral.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. Setting (Arjun overcome by grief): Gita 2.1 and 2.4-2.8. Tomorrow's answer: library 4.7. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 130 caption words: 112 Hinglish words (~45 s at 2.5 words/s) + the shloka (18 Sanskrit words, ~10-12 s) + the 3 s pause = about 58-60 s. Tighten the Hinglish if the take runs over 58 s.

## Make next, 2026-12-02
- Voice: ElevenLabs (the voice in `.env`), first take 59.9 s (kept in `projects/d6v3-aatma-2-20/take1/`). Tightened without a new take: the Hinglish parts sped up to 1.1x (pitch kept), the countdown pause and the Sanskrit (19.9-28.3 s of take 1) left at original speed. New vo.wav 55.5 s; reel 56.1 s.
- Sync: `--lang hi` matched 88%. `tools/snap-times.mjs` misplaced "Gita," and the Sanskrit start, so those moves were dropped. Hinglish words were then placed inside each phrase's measured span (silences at -40 dB in the new vo.wav). The Sanskrit keeps Whisper's times, which fit the silences, with its edges pinned (19.62-26.45 s).
- New topic graphic: `InfinityPath` in `src/motion/Topics.tsx`. An infinity sign draws itself and a light keeps travelling round it. It sits under the meaning card, and again in the reflection with "Ajanma / Nitya / Shashwat" lighting up.
- Calm reel: `hits={[]}`, `cuts={[]}`, soft changes only, `GuessStage calm` (no ray burst on the reveal). The standard intro still has its ray burst picture on "Gita 2.20" (no shake, no flash).
- Pre-render self-check (`--mp4 /nonexistent`) passed with no FIX and no WARN. Frames looked at: hook (frame 0: Arjun, "Koi apna yaad aata hai?", no shake), the shloka (frame 780: all four lines match the library letter for letter, and the header reads अध्याय २, श्लोक २०), the meaning with the infinity (it overlapped the card at first, so it was moved down 40 px and checked again), the reflection scenes, tomorrow's question and the end card.
- Not checked: pronunciation, voice/flute balance, sound-effect mix. **The shloka is quick (about 6.8 s for four lines): please listen to it.**

## Self-check of the script against the skill (Claude, 2026-12-02)
- Shloka only from the library. The Sanskrit in voice.txt and captions.txt was copied from `library.ts` by a script, not typed (line 1's "कदाचि-" and line 2's "न्नायं" joined as "कदाचिन्नायं" so the voice reads the sandhi). Reference spoken ("adhyay do, shlok bees") and shown on screen.
- Speaker checked: Shri Krishna. The voice says "Shri Krishna kehte hain".
- Three voices kept apart: the verse, then meaningHi word for word, then "Meri samajh mein" for our own words.
- Library note followed: no line dismisses anyone's loss; "dard hona insaani hai" says the opposite. No hits anywhere.
- Hook is 5 words, a question, with a human character (Arjun). No shake or flash on frame 0. Series tag from 2 s.
- The guess comes from the verse itself (na mriyate / na hanyate).
- No medical promise, no fear or guilt in the CTA. Closing question's answer (B) appears only here and in QUESTIONS.md.
