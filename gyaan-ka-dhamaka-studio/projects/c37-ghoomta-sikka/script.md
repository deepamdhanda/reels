# c37-ghoomta-sikka: 5-Second Challenge #37

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** spatial / motion trap (c36 was counting shapes) · **Answer:** revealed in this reel

New topic: no rolling-coin puzzle in `projects/` (c31 was a coin toss, a different idea). Chosen from the analytics review (a trap answer most people pick: 1) and the 2026-12-19 update (proof and payoff in the same reel, 20-30 s).

## Puzzle
- **Question:** "Do barabar sikke. Ek ko doosre ke chaaron taraf ludhkao. Wo kitni baar ghoomega?"
- **Answer:** 2.
- **Trap:** 1, because the two edges are the same length.
- **Assumption:** the coin rolls without slipping, once all the way round a fixed coin of the same size. Turns are counted as seen from the table.

### Solved two ways
1. **Path of the centre:** it goes round a circle of radius 2r, length 4πr. A rolling coin turns once for every 2πr its centre travels, so 4πr / 2πr = 2.
2. **Add the two motions:** rolling along an edge of length 2πr gives 1 turn, and going once round the other coin adds 1 more. Total 2. Halfway round, the arrow already points up again.

## Hook (frame 0)
Two large coins, the top one with a red arrow and rocking, headline "2 barabar sikke, kitni baar?".

## Beats (about 29 s)
Question · trap 1, dare line · 5 s countdown · 2 · arrow: one full turn by halfway · second turn · centre's path is double · yesterday's answer · number-9 question

## Facts and sources
- A coin rolled round an identical coin makes two full rotations: https://en.wikipedia.org/wiki/Coin_rotation_paradox
- Digit 9 from 1 to 100: 9, 19, ..., 99 (10 in the ones place) plus 90-99 (10 in the tens place) = 20.
- "Sirf 2%" is the house dare line, not a statistic.

## Opening question
"Do barabar sikke... wo kitni baar ghoomega?" (0-4.5 s, on screen from frame 0). Answered right after the countdown.

## Yesterday's answer
c36: "10 kaale, 10 safed moze: ek rang ki jodi ke liye kam se kam kitne?" → **3** (pigeonhole principle, c36 script.md).

## Closing question
"1 se 100 tak likho, to 9 kitni baar likhoge?" (a number)
- **Answer (secret):** 20.
- **Way 1:** ones place 9, 19, 29, 39, 49, 59, 69, 79, 89, 99 (10), tens place 90 to 99 (10).
- **Way 2:** write 00-99 as two digits: 200 digits, each of the ten appears 20 times. 100 has no 9.
- Trap: 10 or 11.

## Comment question
Countdown: "Kitni baar?" End: the number-9 question.

## Spoken script
`voice.txt` (5 s pause for the countdown). After sync, 0.8 s of silence (18.6-19.4 s) was cut from `vo.wav`, later word times were moved back by 0.8 s, and the end of the word "hain!" was set to 7.86 s. Running voice or sync again would undo these edits.

## Pinned comment
"9 kitni baar? Apna number likho 👇"

## Pictures
3D (`src/reels/c37-ghoomta-sikka/Reel.tsx`). Coins, table, socks and number tiles are an artist's drawing. The coin's motion is exact (turn = 2 × the angle gone round), and in the straight strip the yellow and orange path is exactly twice the white edge length.

## Status
Script self-checked (approval given in advance for this scheduled run).
