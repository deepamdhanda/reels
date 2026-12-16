# d9v2-mahabaho-3-43: Day 9 · Verse 2

Format: 9:16. Hinglish voice, Roman captions, shloka in Sanskrit (one line). Page: @VasudevKiGita.
Status: written by Make next on 2026-12-16. The script gate was approved in advance for this run only. Claude checked the script against the skill's rules; the user has not reviewed it yet. Not rendered (Reels Hub renders).

First shloka reel made under the analytics review of 2026-12-15: a concrete name question in second 0-2 (no recap, no life-problem hook), one recited line, yesterday's answer near the end in about 2 s, target 30-35 s.

## Shloka (id from src/shlokas/library.ts)
Gita 3.43, spoken by **Shri Krishna** to Arjun. The last verse of chapter 3 (chapter 3 has 43 verses). On screen: "Day 9 · Verse 2" with "Gita 3.43".
Recited: line 2 only, "जहि शत्रुं महाबाहो कामरूपं दुरासदम्॥" (jahi śatruṁ mahā-bāho kāma-rūpaṁ durāsadam). The card shows only that line, with the reference.
**Library note followed:** "the enemy" (śatrum) is kaam, selfish desire, said as "ichha roopi is shatru", never a person or group. "Jahi" (maaro) is said only about kaam. Line 1 ("ātmānam ātmanā", read differently by traditions) is not recited or explained, so no single reading of it is pushed. No self-punishment framing.

## Hook (max 3 s)
Frame 0: Arjun big in the centre with a "?", and "Arjun ko kya bulaya?" (4 words). Voice: "Krishna ne Arjun ko kya bulaya?" Then "Gita, adhyay teen, aakhri shlok!" and A/B/C on a question card.

## Beats
1. Hook question (0-2 s): "Krishna ne Arjun ko kya bulaya?"
2. Context + options: "Gita, adhyay teen, aakhri shlok! A, Partha. B, Mahabaho. C, Kaunteya. Guess karo!" A/B/C card (reference Gita 3.43), 3 s countdown (`[[PAUSE 3]]`), comment banner.
3. Reveal: "B! Mahabaho, yaani taqatvar baahon wala!" Boom + ray burst, Arjun raises his arm, name tag "Mahabaho = taqatvar baahon wala".
4. Verse intro: "Shlok tentalees mein Krishna kehte hain:" (with the earlier "adhyay teen", the full reference is spoken).
5. Shloka: line 2 only, soft flute, no effects.
6. Meaning (library meaningHi, line 2 part): "Matlab: ichha roopi is shatru ko maaro, jise jeetna kathin hai." New topic graphic `BossBar`: a game-style health bar labelled "Kaam (ichha)" takes hits on "maaro" but barely drops, and a "KATHIN" stamp lands on "kathin".
7. Yesterday's answer (about 2 s): "Kal ka jawab: B, kathin! Shukriya!" Answer card.
8. Closing question for tomorrow (4.1), A/B/C on screen.
9. CTA: "Comment karo, jawab kal!" End card "A, B YA C?" with the handle.

## Reflection (clearly our own words, not the Gita)
None spoken, to stay under 35 s (the 2026-12-15 structure has no reflection beat). The only framing beyond the verse is the boss-bar picture, which is a drawing of "jise jeetna kathin hai", not a new claim.

## CTA (comment keyword)
"Comment karo, jawab kal!" End card keyword "A, B YA C?", lead "Jawab kal!", sub "Vasudev Ki Gita follow karo". No fear or guilt.

## Opening question
"Krishna ne Arjun ko kya bulaya?" (frame 0). Answered in this reel at about 8-9 s: B, Mahabaho ("mahā-bāho" in the recited line; library meaningHi "he mahabaho"). Partha and Kaunteya are real names Krishna uses for Arjun elsewhere, so the question names the verse ("adhyay teen, aakhri shlok", card "Gita 3.43").

## Yesterday's answer
Open question from `projects/QUESTIONS.md` (d9v1-seedhi-3-42): "Krishna ke anusaar, kaam (ichha) ko jeetna kaisa hai? A) Aasaan B) Kathin C) Naamumkin". Answer: **B, Kathin** (durāsadam). Source: `src/shlokas/library.ts` 3.43 meaning ("jise jeetna kathin hai"). Gap since d9v1: 5 days of making, but it is the next reel in posting order, so "Kal ka jawab" holds as long as they go out in order (see question-loop skill).

## Closing question
- Question: "Kal ka sawaal: Arjun se pehle, Krishna ne yeh yog kise sikhaya tha? A) Surya B) Bhishma C) Vidur"
- Answer (secret until the next reel): **A, Surya (Vivasvan).** Tomorrow's verse: Gita 4.1 (Shri Krishna): "imaṁ vivasvate yogaṁ proktavān aham avyayam", "Maine yeh avinashi yog Vivasvan (Surya) ko bataya tha. Vivasvan ne Manu ko bataya, aur Manu ne Ikshvaku ko."
- Why "Arjun se pehle" and not "sabse pehle": the verse says Krishna taught it to Vivasvan; it does not use the word "first". "Before Arjun" is exact (4.3 says he tells it to Arjun today).
- Source: `src/shlokas/library.ts` 4.1 (added today; Vedabase and Holy Bhagavad Gita compared by program, see `SOURCES.md`).
- 4.1 note for tomorrow: Vivasvan = the sun (both sources gloss him so); never draw the deity; no yuga/date claims the verse doesn't make.

## Sources
Verse text, speaker and meaning: `src/shlokas/library.ts`, checked as recorded in `SOURCES.md`. "Last verse of chapter 3": chapter 3 has 43 verses (library note "Closes chapter 3"). "Mahabaho = mighty-armed": library meaningEn of 3.43 ("mighty-armed one"). Tomorrow's answer: library 4.1.

## Spoken script
See `voice.txt` (Devanagari for the voice) and `captions.txt` (Roman). 76 caption words: 71 Hinglish (~30 s at ~2.3 words/s for this voice) + one Sanskrit line (5 words, ~5 s) + the 3 s pause = about 38 s raw; long silences are trimmed after voicing, target 30-35 s.

## Voice and timing (Make next, 2026-12-16)
- ElevenLabs take (voice from `.env`) ran 49.8 s; it is kept as `projects/d9v2-mahabaho-3-43/vo.raw.wav`.
- Silences longer than 0.25 s were shortened to 0.25 s, the guess pause set to 3.0 s, and the Hinglish sped to 1.12x (pitch kept). The shloka (about 17.3-20.3 s in the final) was left untouched at original speed. Result: 33.2 s of voice, 33.7 s with the tail.
- Synced again on the trimmed audio: Whisper matched 76/76 words (100%), then `tools/snap-times.mjs` moved 7 sentence starts. mouth.json regenerated.
- New pieces: `BossBar` in `src/motion/Topics.tsx` (kaam as a health bar that barely drops, "KATHIN" stamp); `ShlokaCard` got an optional `only` prop so a reel can show just the recited line (default unchanged, all lines).
- Unchecked by ear: Sanskrit pronunciation, whether the 1.12x tempo or the trims clipped a word edge, and flute/SFX balance. Please listen.
- Pre-render self-check (`--mp4 /nonexistent`): no FIX. WARNs left: "question" 11.5 s (card options pop in, Arjun, countdown and banner move inside it, same as d9v1); "intro" 1.5 s and "yesterday" 2.0 s are short by design (the 35 s cap and the 2 s answer rule).

## Self-check of the script against the skill (Claude, 2026-12-16)
- Sanskrit in voice.txt and captions.txt copied from `library.ts` by a script, not typed. Reference spoken ("adhyay teen ... shlok tentalees") and shown on screen.
- Speaker: Shri Krishna. Three voices kept apart: verse, meaning ("Matlab: ..."), and no reflection presented as the Gita.
- Hook: 4 words on screen, a concrete name question (not a life problem), human character, no shake/flash on frame 0. Series tag from 2 s. No recap in the first 2 s.
- The guess comes from the verse itself (mahā-bāho in the recited line).
- Yesterday's answer near the end, one short line.
- No medical/financial promise. CTA has no fear or guilt. Closing answer (A) appears only here and in QUESTIONS.md.
- No deity drawn; Krishna appears only as words. "Shatru" is kaam only, never a person or group. "Ichha" used so "kaam" is not read as work.
