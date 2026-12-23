# c35-average-speed: 5-Second Challenge #35

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** number maths trap (c34 was this-or-that) · **Answer:** revealed in this reel

New topic: no average-speed puzzle in `projects/`. Chosen from the analytics review (a trap answer most people pick: 45) and the 2026-12-19 update (answer and why in the same reel, 20-30 s).

## Puzzle
- **Question:** "Jaao 30 par, lauto 60 par. Average kitni?" (km/h, same road both ways)
- **Answer:** 40 km/h.
- **Trap:** 45, the plain average of 30 and 60.

### Solved two ways
1. **Take 60 km each way:** going 60 / 30 = 2 h, coming 60 / 60 = 1 h. Total 120 km in 3 h = 40 km/h.
2. **Harmonic mean:** 2 × 30 × 60 / (30 + 60) = 3600 / 90 = 40 km/h. The distance drops out.

## Hook (frame 0)
A red car on a long road between two places, headline "Jaao 30, lauto 60".

## Beats
Question · trap 45 and dare line · 5 s countdown · 40 · 60 km road · 2 hours and 1 hour as blocks · slow part takes more time · 120 km in 3 hours · yesterday's answer · brick on a balance

## Facts and sources
- Average speed over equal distances is the harmonic mean: https://en.wikipedia.org/wiki/Harmonic_mean#Average_speed
- "Sirf 2%" is the house dare line, not a statistic.

## Opening question
"Jaao 30 par, lauto 60 par. Average kitni?" (0-3 s). Answered right after the countdown.

## Yesterday's answer
c34: "100 kilo tarbooz, 99% paani; 98% reh gaya. Ab kitne kilo?" → **50 kg**. Source: https://en.wikipedia.org/wiki/Potato_paradox

## Closing question
"Ek eent = 1 kilo + aadhi eent. Poori eent kitne kilo?" (a number)
- **Answer (secret):** 2 kg.
- **Way 1:** w = 1 + w/2, so w/2 = 1, w = 2.
- **Way 2:** a whole brick is two halves. On the balance, one half cancels a half, so the other half must weigh the 1 kg. Two halves = 2 kg.
- Trap: 1.5 kg.

## Spoken script
`voice.txt` (5 s pause for the countdown), 61 words, reel 24.8 s. After generation the voice was sped up 1.07x outside the countdown and long gaps were trimmed, then synced again.

## Pinned comment
"Eent ka wazan kitna? Apna number likho 👇"

## Pictures
3D (`src/reels/c35-average-speed/Reel.tsx`). Car, road, hour blocks and balance are artist's drawings and not to scale. Each hour block stands for one hour of driving.

## Status
Script self-checked (approval given in advance for this scheduled run).
