# d7v3-sharan-18-66: Day 7 · Verse 3

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit. Page: @VasudevKiGita.
Status: written by Make next on 2026-11-25. The script gate was approved in advance for this run only; the script was checked against the skill's rules by Claude, not yet by the user.

## Shloka (id from src/shlokas/library.ts)
Gita 18.66, spoken by Shri Krishna to Arjun. On screen: "Day 7 · Verse 3" with "Gita 18.66".
Context: Krishna's final counsel after the full teaching (18.63 gave Arjun the choice; 18.64-65 lead into this). The library note says traditions read "sarva-dharman" very differently, so the reel says so out loud and on screen, stays with the literal meaning, and never presents the verse as rejecting other religions.

## Hook (max 3 s)
Frame 0: a tired person big in the centre with "Sab akele sambhal rahe ho?" (5 words). The guess promise comes by second 3: "Kal pucha tha... A, B ya C? Guess karo!"

## Beats
1. Hook: "Sab akele sambhal rahe ho?"
2. Yesterday's question as the guess: "Kal pucha tha: aaj ke shlok ke aakhir mein Krishna kya kehte hain? A, B ya C? Guess karo!" Then a 3 s countdown (`[[PAUSE 3]]`).
3. Reveal (yesterday's answer, under 4 s): "A! Shok mat karo! Sahi bataya? Shukriya!"
4. "Gita, adhyay atharah, shlok chhiyasath. Shri Krishna kehte hain:" Recite 18.66. Soft flute only, no effects.
5. Meaning (the library's meaningHi, word for word): "Sab dharmon ko chhodkar, keval meri sharan mein aao. Main tumhe sab paapon se mukt kar doonga. Shok mat karo."
6. Honest note (from the library note): "'Sab dharm' ka arth har parampara alag samjhaati hai." On screen as a small note card.
7. Reflection (ours), with the new `LoadDrop` graphic (a figure under a stack of loads that lift off).
8. Closing question for tomorrow (2.7), with A/B/C on screen.
9. CTA: comment the guess, send to a friend, follow.

Note on the order: the open question from the last reel is about this very verse's ending, so it doubles as the guess beat. It comes straight after the hook, and the reveal is yesterday's answer.
Heavy-ish topic (tiredness, carrying everything): the reflection and shloka stay calm, with soft changes and no hits there. The only hit is on the reveal.

## Reflection (clearly our own words, not the Gita)
"Meri samajh mein: har bojh akele uthana zaroori nahi. Sharan lena haar nahi hai." Marked with the "Meri samajh mein" sticker. No promise that problems vanish; nothing presented as a cure.

## CTA (comment keyword)
"Guess karo, jawab kal! Akele bojh uthane wale dost ko bhejo. Vasudev Ki Gita follow karo!" The comment is the A/B/C guess; end card keyword: "A, B YA C?".

## Opening question
"Sab akele sambhal rahe ho?" (frame 0). Answered in this reel by the verse: Krishna says take refuge in me, I will free you, do not grieve (18.66).

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d7v2-vichar-18-63): "Kal ke shlok ke aakhir mein Krishna kya kehte hain? A) Shok mat karo B) Yuddh karo C) Ghar jao". Answer: A. Source: `src/shlokas/library.ts` 18.66 meaning ("... Shok mat karo."). Last reel made 2026-11-24, one day ago, so the voice says "Kal pucha tha".

## Closing question
- Question: "Kal Arjun Krishna se kehte hain: main aapka kya hoon? A) Raja B) Shishya C) Sakha"
- Answer (secret until the next reel): B, Shishya. Tomorrow's verse: Gita 2.7 (Day 6 · Verse 1, speaker Arjun): "Main aapka shishya hoon, aapki sharan mein hoon."
- Source: `src/shlokas/library.ts` 2.7 meaning. ("Sakha" is a fair distractor: Krishna calls Arjun his friend in 4.3, but 2.7 says shishya.)
- It links to today: 2.7 is where Arjun first takes refuge ("prapannam"), today's verse is where Krishna answers "sharanam vraja".

## Sources
Verse text and meaning: `src/shlokas/library.ts` and `SOURCES.md`. The "traditions differ" line comes from the 18.66 library note. No other factual claims.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). About 104 Hinglish words (~42 s at 2.5 words/s) + the shloka (~8-10 s) + the 3 s pause: about 54-56 s before tightening.

## Make next, 2026-11-25
- Voice: ElevenLabs (the voice in `.env`), 55.8 s, used as is (no tightening). Reel 56.2 s.
- Sync matched 97%. `tools/snap-times.mjs` moved 14 sentence starts; words 18-24, 92 and 108-110 were placed by hand from the silences in vo.wav.
- New topic graphic: `LoadDrop` in `src/motion/Topics.tsx` (a figure bends under Kaam/Ghar/Result/Log, which lift away on "Sharan lena").
- Pre-render self-check (`--mp4 /nonexistent`) passed with no FIX or WARN. Frames looked at: the reflection title was moved off the "Meri samajh mein" sticker, and the graphic was moved clear of the diya. The Sanskrit was read in frame 810 and matches the library; the header reads अध्याय १८, श्लोक ६६.
- Not checked: pronunciation, voice/flute balance, sound-effect mix. The shloka is quick in this take (about 7 s, 20.9-27.9 s): please listen to it.

## Self-check of the script against the skill (Claude, 2026-11-25)
- Shloka only from the library; Sanskrit in voice.txt and captions.txt matched to the library by search. Reference spoken and on screen.
- Three voices kept apart: verse, meaningHi word for word, then "Meri samajh mein" for ours.
- 18.66 note followed: the reel says traditions read "sab dharm" differently; no claim about other religions; no group targeted.
- Hook 5 words, a question, human character; no shake/flash on frame 0; series tag from 2 s.
- Guess comes from the verse itself (its last words, mā śucaḥ).
- No medical/financial promise, no fear/guilt CTA.
- Closing answer (B) appears only here and in QUESTIONS.md.
