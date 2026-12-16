# d6v1-shishya-2-7: Day 6 · Verse 1

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-11-27. The script gate was approved in advance for this run only; the script was checked against the skill's rules by Claude, not yet by the user.

## Shloka (id from src/shlokas/library.ts)
Gita 2.7, spoken by **Arjun** to Shri Krishna (library note: "Spoken by Arjun, not Krishna"). On screen: "Day 6 · Verse 1" with "Gita 2.7".
Context: the start of the teaching. Arjun stands between the armies, overwhelmed, and for the first time asks Krishna to guide him as his disciple. The whole Gita follows from this request.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a bobbing "?" and "Kya karun, samajh nahi aata?" (5 words). The guess promise comes by second 3: "Kal pucha tha... Guess karo!"

## Beats
1. Hook: "Kya karun, samajh nahi aata?"
2. Yesterday's question as the guess: "Kal pucha tha: Arjun Krishna se kehte hain, main aapka kya hoon? Guess karo!" A/B/C on screen, then a 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "B, shishya! Shukriya!" On screen: "Sahi bataya? Shukriya!"
4. "Gita, adhyay do, shlok saat. Arjun kehte hain:" Recite 2.7. Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word), as a marked list.
6. Reflection (ours), with a new topic graphic `CompassSettle` (a compass needle spins in confusion, then settles on "Raah" when the reflection says it).
7. Closing question for tomorrow (2.3), with A/B/C on screen.
8. CTA: comment the guess, send to a confused friend, follow.

Note on the order: as in the last reel, the open question is about this very verse, so it doubles as the in-reel guess. It comes straight after the hook, and the reveal is yesterday's answer.
Gentle topic (confusion, asking for help): the shloka, meaning and reflection stay calm with soft changes and no hits. The only hit is on the reveal.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: 'nahi pata' kehna haar nahi. Yahin se raah shuru hoti hai." Marked with the "Meri samajh mein" sticker. Grounded in the verse (Arjun admits confusion and asks for guidance; the teaching starts from there). No promise, nothing presented as a cure.

## CTA (comment keyword)
"Jawab kal! Confused dost ko bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess; end card keyword: "A, B YA C?".

## Opening question
"Kya karun, samajh nahi aata?" (frame 0). Answered in this reel by the verse: even Arjun didn't know; he said so and asked for guidance as a disciple (2.7).

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d7v3-sharan-18-66): "Kal Arjun Krishna se kehte hain: main aapka kya hoon? A) Raja B) Shishya C) Sakha". Answer: B, Shishya. Source: `src/shlokas/library.ts` 2.7 meaning ("Main aapka shishya hoon..."). Last reel made 2026-11-25, two days ago (under 3 days), so the voice says "Kal pucha tha".

## Closing question
- Question: "Kal Krishna Arjun se kya kehte hain? A) Ruko B) Utho C) Bhaago"
- Answer (secret until the next reel): B, Utho. Tomorrow's verse: Gita 2.3 (Day 6 · Verse 2, Shri Krishna): "...Hriday ki is chhoti durbalta ko chhodo aur utho, Parantap." (uttiṣṭha)
- Source: `src/shlokas/library.ts` 2.3 meaning.
- 2.3 is sensitive (library note): tomorrow's reel must say "weakness of heart", not shame anyone who is struggling. The question itself shames no one.
- It links to today: 2.7 is Arjun asking for guidance; 2.3 is the first push Krishna gives (in the Gita's order 2.3 comes first; our series orders by theme, so the reel should not claim it is Krishna's reply to 2.7).

## Sources
Verse text and meaning: `src/shlokas/library.ts` and `SOURCES.md`. Speaker and setting: library entry (speaker "Arjun"). No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 117 caption words: about 104 Hinglish words (~42 s at 2.5 words/s) + the shloka (13 Sanskrit words, ~10-12 s) + the 3 s pause: about 55-57 s.

## Make next, 2026-11-27
- Voice: ElevenLabs (the voice in `.env`), first take 60.3 s. Tightened without a new take: the Hinglish parts sped up to 1.1x (pitch kept), the 3 s countdown pause and the Sanskrit left at original speed (`tools/tighten-voice.mjs` was not used because it trims every silence, including the countdown). New vo.wav 56.0 s; reel 56.5 s.
- Sync: the first take matched 97%; those word times were mapped through the same tempo change, then `tools/snap-times.mjs` moved 19 sentence starts. Words 76-78 and 104-116 were placed by hand from the silences in vo.wav. mouth.json comes from a sync of the new vo.wav.
- New topic graphic: `CompassSettle` in `src/motion/Topics.tsx` (needle swings with a "?", settles on "Raah" on the word "raah").
- Pre-render self-check (`--mp4 /nonexistent`) passed with no FIX. One WARN left on purpose: the shloka scene is 9.5 s (the skill allows up to 15 s for the shloka). Frames looked at: Arjun now stays in the "shishya" scene (he had left an empty middle); the compass sits clear of the diya. The Sanskrit was read in frame 885 and matches the library; the header reads अध्याय २, श्लोक ७.
- Not checked: pronunciation, voice/flute balance, sound-effect mix. The shloka in this take is about 9 s (21.1-30.3 s), and the second line is quick: please listen to it.

## Self-check of the script against the skill (Claude, 2026-11-27)
- Shloka only from the library; the Sanskrit in voice.txt and captions.txt was copied from `library.ts` by program, not typed. Reference spoken ("adhyay do, shlok saat") and on screen.
- Speaker checked: Arjun, not Krishna. The voice says "Arjun kehte hain".
- Three voices kept apart: verse, meaningHi word for word, then "Meri samajh mein" for ours.
- Hook 5 words, a question, a human character; no shake/flash on frame 0; series tag from 2 s.
- Guess comes from the verse itself (shishya, in the verse: śiṣyas te 'haṁ).
- Gentle topic: no hits on the shloka, meaning or reflection; no medical promise; no fear/guilt CTA.
- Closing answer (B) appears only here and in QUESTIONS.md.
