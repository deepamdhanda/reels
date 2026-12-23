# c38-shatranj-square: 5-Second Challenge #38

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** counting trap · **Answer:** revealed in this reel

New topic: no chessboard or square-counting puzzle in `projects/`. Chosen from the analytics review (a trap answer most people pick: 64) and the 2026-12-19 update (proof and payoff in the same reel).

## Puzzle
- **Question:** "Shatranj ke board par kitne square hain?"
- **Answer:** 204.
- **Trap:** 64, which counts only the smallest squares.
- **Assumption:** an 8×8 board; squares of every size whose sides follow the grid lines.

### Solved two ways
1. **Count positions:** a k×k square can start in (9−k) places across and (9−k) down. Sizes 1 to 8 give 64+49+36+25+16+9+4+1 = 204.
2. **Formula:** n(n+1)(2n+1)/6 with n = 8 is 8×9×17/6 = 204.

## Hook (frame 0)
A full chessboard seen at an angle with a gold frame jumping between sizes, headline "Kitne square? 64?".

## Beats (about 28 s)
Question · trap 64, dare line · 5 s countdown · 204 · 64 small ones · 2×2 gives 49 · 3×3 gives 36 · 25, 16, 9, 4, 1 · total · yesterday's answer · 4×4 question

## Facts and sources
- Number of squares on a chessboard is the 8th square pyramidal number, 204: https://en.wikipedia.org/wiki/Square_pyramidal_number
- Digit 9 from 1 to 100 appears 20 times (c37 script.md).
- "Sirf 2%" is the house dare line, not a statistic.

## Opening question
"Shatranj ke board par kitne square hain?" Answered right after the countdown.

## Yesterday's answer
c37: "1 se 100 tak likho, to 9 kitni baar likhoge?" → **20**.

## Closing question
"4 by 4 board mein kitne?" (a number)
- **Answer (secret):** 30.
- **Way 1:** 16 + 9 + 4 + 1 = 30.
- **Way 2:** 4×5×9/6 = 30.
- Trap: 16.

## Comment question
Countdown: "Kitne square?" End: the 4×4 question.

## Spoken script
`voice.txt` (5 s pause for the countdown). After sync, the other pauses in `vo.wav` were shortened (30.4 s to about 25 s, countdown pause kept) and the word times moved to match; the times of "25, 16, 9, 4" were set by hand. Running voice or sync again would undo these edits.

## Pinned comment
"4 by 4 board mein kitne? Apna number likho 👇"

## Pictures
3D (`src/reels/c38-shatranj-square/Reel.tsx`). Board, pieces and frames are an artist's drawing. The frames are exact grid squares, and the number of places shown for each size is the true count.

## Status
Script self-checked (approval given in advance for this scheduled run).
