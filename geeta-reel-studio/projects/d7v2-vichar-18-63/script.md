# d7v2-vichar-18-63: Day 7 · Verse 2

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-11-24. The script gate was approved in advance for this run only; the script was checked against the skill's rules by Claude, not yet by the user.

## Shloka (id from src/shlokas/library.ts)
Gita 18.63, spoken by Shri Krishna to Arjun. On screen: "Day 7 · Verse 2" with "Gita 18.63".
Context: this comes after Krishna has given the whole teaching. He goes on in 18.64-66 with his final counsel, and Arjun gives his own decision in 18.73. The reel stays with what 18.63 says.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a bobbing "?", and "Sab bolte hain: mera maano?" (5 words). The promised answer comes by second 3: "Pichhli reel mein pucha tha... A, B ya C? Guess karo!"

## Beats
1. Hook: "Sab bolte hain, mera maano?"
2. Yesterday's question as the guess: "Pichhli reel mein pucha tha: poora gyaan dene ke baad Krishna ne Arjun se kya kaha? A, B ya C? Guess karo!" Then a 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "B! Vichar karo, phir jaisi ichha! Sahi bataya? Shukriya!"
4. "Gita, adhyay atharah, shlok tirsath. Shri Krishna kehte hain:" Recite 18.63. Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word): "Is prakar maine tumhe yeh gupt se bhi gupt gyan bata diya. Is par poori tarah vichar karo, phir jaisi tumhari ichha ho, waisa karo."
6. Reflection (ours).
7. Closing question for tomorrow (18.66), with A/B/C on screen.
8. CTA: comment the guess, send to a friend, follow.

Note on the order: the open question from the last reel is about this very verse, so it doubles as the guess beat. It still comes straight after the hook, and the reveal is yesterday's answer.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: sahi guide order nahi deta. Samjhaata hai, phir faisla tum par chhodta hai." Marked with the "Meri samajh mein" sticker.

## CTA (comment keyword)
"Comment mein guess karo, jawab kal! Bina soche faisla lene wale dost ko bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess; end card keyword: VICHAR.

## Opening question
"Sab bolte hain, mera maano?" (frame 0). Answered in this reel by the reveal and the verse: Krishna gives the knowledge and says to reflect fully, then do as you wish (18.63).

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d5v3-samdrishti-5-18, asked in the caption): "Poora gyaan dene ke baad Krishna Arjun se kya kehte hain? A) Jo maine kaha wahi karo B) Achhi tarah vichar karo, phir jaisi ichha ho waisa karo C) Yuddh chhod do". Answer: B. Source: `src/shlokas/library.ts` 18.63 meaning. The last reel was made more than 3 days ago, so the voice says "Pichhli reel mein".

## Closing question
- Question: "Kal ke shlok ke aakhir mein Krishna kya kehte hain? A) Shok mat karo B) Yuddh karo C) Ghar jao"
- Answer (secret until the next reel): A. Tomorrow's verse: Gita 18.66, which ends "mā śucaḥ".
- Source: `src/shlokas/library.ts` 18.66 meaning ("... Shok mat karo.").
- Tomorrow's reel must follow the 18.66 note: traditions read "sarva-dharman" differently.

## Sources
Verse text and meaning: `src/shlokas/library.ts` and `SOURCES.md` (18.63 compared letter for letter on Holy Bhagavad Gita and Vedabase). Context (18.64-66, 18.73) is from the Gita's own sequence. No other factual claims.

## Make next, 2026-11-24
- Voice: ElevenLabs (the voice in `.env`). Raw take 66.3 s, kept in `public/reels/d7v2-vichar-18-63/_raw/vo.wav`. Pauses outside the shloka were capped at 0.4 s and the Hinglish sped up 6% (pitch kept). The shloka and the 3 s countdown pause were left at normal speed. Final voice 55.0 s, reel 55.5 s.
- Sync matched 97%. Words 2-10, 27, 45-53 and 104-114 were placed by hand from the silences in vo.wav.
- `.env` got `HF_HOME` (this folder's `tools/.hf-cache`) and `HF_HUB_OFFLINE=1` so caption sync can find its model.
- New topic graphic: `ForkRoad` in `src/motion/Topics.tsx` (the walker stops at a fork, thinks, then picks a way).
- Pre-render self-check passed with no FIX or WARN. The Sanskrit was read in frame 885 and matches the library.
- Pronunciation of the Sanskrit is not checked: please listen to the shloka (about 24-30 s). The shloka is quick in this take (about 6 s).

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). About 95 Hinglish words (~38 s at 2.5 words/s) + the shloka (~9-10 s) + the 3 s pause: about 52 s.
