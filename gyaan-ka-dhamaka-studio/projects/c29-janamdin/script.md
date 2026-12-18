# c29-janamdin: 5-Second Challenge #29

**Page:** @gyaankadhamaka · **Format:** B (puzzle), Gyaanu + a room of 23 dots · **Type:** Sach ya jhooth (probability trap; c28 was trick maths A/B/C, so the type changes) · **Answer:** HELD BACK (answered in c30)

Chosen from the analytics review: winners had a trap where the gut answer is wrong. Here most people say "jhooth" (23 people, 365 days, surely not 50%). New topic in `projects/` (no probability reel yet).

## Puzzle
- **Question:** "Sirf 23 log ek kamre mein. Do logon ka birthday same hone ka chance 50 percent. Sach ya jhooth?"
- **Options:** A) Sach · B) Jhooth
- **Answer (SECRET until c30):** **A) Sach.** With 23 people the chance that at least two share a birthday is about 50.7%.
- **Why people get it wrong:** they compare 23 to 365 and think "far too few". But 23 people make 253 pairs, and every pair is a chance for a match (the trap is B, jhooth).

### Solved two ways
1. **Exact:** P(no match) = 365/365 x 364/365 x ... x 343/365 = 0.4927, so P(match) = 1 - 0.4927 = 0.5073 (computed in Python: 22 people 47.6%, 23 people 50.7%).
2. **Pairs approximation:** 23 x 22 / 2 = 253 pairs; P(no match) is about e^(-253/365) = e^(-0.693) = 0.50, so about 50%.
(Assumes 365 equally likely birthdays, ignoring 29 Feb, as the standard problem does.)

## Hook
Frame 0: Gyaanu, a grid of 23 dots (people) and the mark "23 log = 50%?", SIRF 2% stamp. Seconds 0-2 are the question only.

## Beats (~32 s)
Question · dare · options A/B pop on their words · "Comment mein likho" + 5 s countdown · yesterday's answer "B, baaees!" (c28) with AnswerCard · held back "Jawab kal!" + share tag · HeldBackCard end.

## Facts and sources
- Birthday problem: 23 people give a probability of about 50.7% that two share a birthday: Wikipedia "Birthday problem"; Britannica "birthday problem"; worked twice above.
- **Yesterday's answer (c28):** B) 22: the minute hand gains 11 turns on the hour hand per 12 h, so 22 meetings a day (Wikipedia "Clock angle problem"; c28 script.md).
- The 2% line is the house dare, not a statistic. Respect: Gyaanu and dots only.

## Comment question
A or B (one letter).

## Spoken script
Roman in `captions.txt`; Devanagari in `voice.txt` with `[[PAUSE 5]]` after "Time shuru!".

## Pinned comment
Jawab kal ki reel mein! 🎂 Tumne kya guess kiya: A ya B? 👇

## Opening question
"Sirf 23 log ek kamre mein. Do logon ka birthday same hone ka chance 50 percent. Sach ya jhooth?" from frame 0; answer held back.

## Yesterday's answer
c28-ghadi-suiyan: "Ghadi ki dono suiyan 24 ghante mein kitni baar milti hain?" Answer **B) 22**, said near the end: "Kal ka jawab: B, baaees!"

## Closing question
The puzzle itself. Answer **A) Sach** (about 50.7%, working above). c30 must open with its own question and say "Kal ka jawab: A, sach!" near the end.

## Self-review against the skill
One-letter answer ✔ · type differs from c28 ✔ · trap answer (jhooth) ✔ · solved twice ✔ · first 2 s question only ✔ · yesterday's answer near end, under 2 s, matches log ✔ · answer not in caption/pinned/reel ✔ · respectful ✔ · 25-35 s target.

## Status
Script written and self-checked 2026-12-18 (approval given in advance for this scheduled run). Voice (ElevenLabs, 32.8 s with the 5 s pause), sync 60/64 matched (94%), scenes built, typecheck and pre-render self-check passed (33.6 s), contact sheet looked at. Pronunciation not heard by a human. Not rendered yet.
