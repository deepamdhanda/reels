# c36-teen-cut-cake: 5-Second Challenge #36

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** counting and shapes trap (c35 was speed maths) · **Answer:** revealed in this reel

New topic: nothing about cutting a cake or piece counts in `projects/` (c34 compared pizza areas). Chosen from the analytics review (a trap answer most people pick: 6) and the 2026-12-19 update (proof and payoff in the same reel, 20-30 s).

## Puzzle
- **Question:** "Teen cut, cake ke zyaada se zyaada kitne tukde?"
- **Answer:** 8.
- **Trap:** 6, from cutting three times through the middle like a pizza.
- **Assumption:** straight, flat cuts; pieces are not moved or stacked between cuts.

### Solved two ways
1. **Build it:** two upright cuts crossing give 4. A flat cut at middle height passes through all 4, so 4 × 2 = 8.
2. **Cake number formula:** (n³ + 5n + 6) / 6 with n = 3 gives (27 + 15 + 6) / 6 = 8. So no placement of 3 cuts gives more.

## Hook (frame 0)
A whole pink cake with a knife swinging over it, headline "3 cut, kitne tukde?".

## Beats (about 27 s)
Question · trap 6 shown as a six-slice cake, dare line · 5 s countdown · 8 · cut 1 · cut 2 · third cut not from above · flat cut · 4 + 4 = 8 · yesterday's answer · sock question

## Facts and sources
- Maximum pieces from 3 plane cuts is 8: https://en.wikipedia.org/wiki/Cake_number
- Two socks of one colour are guaranteed with 3 draws from 2 colours (pigeonhole principle): https://en.wikipedia.org/wiki/Pigeonhole_principle
- "Sirf 2%" is the house dare line, not a statistic.

## Opening question
"Teen cut, cake ke zyaada se zyaada kitne tukde?" (0-2 s). Answered right after the countdown.

## Yesterday's answer
c35: "Ek eent = 1 kilo + aadhi eent. Poori eent kitne kilo?" → **2 kg** (algebra, c35 script.md).

## Closing question
"10 kaale, 10 safed moze, andhere mein. Ek rang ki jodi ke liye kam se kam kitne nikaaloge?" (a number)
- **Answer (secret):** 3.
- **Way 1:** two socks can be one black and one white; a third must match one of them.
- **Way 2:** 2 colours = 2 boxes; 3 socks in 2 boxes force two into one box.
- Trap: 11 (that is what it takes to be sure of one of EACH colour).

## Comment question
Countdown: "Kitne tukde?" End: the sock question.

## Spoken script
`voice.txt` (5 s pause for the countdown). The start and end of the word "Chhe?" and the start of "Sirf" were set by hand in `captions.words.json` from the silences in the audio, as were the words from "8!" to "tukde." A 0.6 s pause was added to `vo.wav` after "8!" (and later word times moved by 0.6 s), so the answer has time to land. Running voice or sync again would undo these edits.

## Pinned comment
"Kitne moze? Apna number likho 👇"

## Pictures
3D (`src/reels/c36-teen-cut-cake/Reel.tsx`). Cake, knife, the glowing cut sheet, balance and drawer are artist's drawings. The counts (8 pieces, 10 black and 10 white socks) are exact.

## Status
Script self-checked (approval given in advance for this scheduled run).
