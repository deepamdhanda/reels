# c39-domino: 5-Second Challenge #39

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** growth trap (c38 was counting squares) · **Answer:** revealed in this reel

New topic: no domino puzzle in `projects/`. Chosen from the 2026-12-19 update ("find fresh impossible examples") and the analytics review (a trap answer: a huge number such as 100).

## Puzzle
- **Question:** "5 mm ka domino, har agla dedh guna. Kaun sa number Empire State se ooncha hoga?"
- **Answer:** the 29th.
- **Trap:** the 100th (people expect a huge number).
- **Assumptions:** the first domino is 5 mm tall, each next one is 1.5 times taller, and "Empire State" means its roof, 381 m. The antenna tip is 443 m, which is taller than the 29th domino.

### Solved two ways
1. **Multiply:** height of domino n = 5 mm x 1.5^(n-1). 1.5^14 = 291.93, so 1.5^28 = 291.93^2 = 85,222. Domino 29 = 426 m. Domino 28 = 284 m, below 381 m. So the 29th is the first.
2. **Logs:** need 1.5^(n-1) > 381,000/5 = 76,200. log(76,200)/log(1.5) = 4.882/0.1761 = 27.72, so n-1 = 28 and n = 29.

Heights shown: 10th = 19 cm (about a hand), 16th = 2.19 m (taller than a person), 23rd = 37 m (about 12 floors), 29th = 426 m.

## Hook (frame 0)
A giant domino beside the Empire State Building over a tiny city, headline "Kaunsa domino Empire State se ooncha?".

## Beats (about 29 s)
Question · trap 100, dare line · 5 s countdown · 29 · 10th · 16th · 23rd · 29th · yesterday's answer · price question

## Facts and sources
- A falling domino can topple one about 1.5 times its size; starting at 5 mm, the 29th is Empire State scale (L. Whitehead, "Domino chain reaction", American Journal of Physics 51, 182, 1983): https://www.smithsonianmag.com/legacy_blog/just-twenty-nine-dominoes-could-knock-down-the-empire-state-building/
- Empire State Building: 381 m to the roof, 443 m with antenna: https://www.skyscrapercenter.com/building/empire-state-building/261 and https://esbnyc.com/about/facts-figures
- The full 29-domino chain is a calculation, not something that was built.
- "Sirf 2%" is the house dare line, not a statistic.

## Opening question
"Kaun sa number Empire State se ooncha hoga?" Answered right after the countdown.

## Yesterday's answer
c38: "4 by 4 board mein kitne square?" → **30** (16 + 9 + 4 + 1).

## Closing question
"Sau rupaye 50 percent badhe, phir 50 percent ghate, ab kitne?" (a number)
- **Answer (secret):** 75 rupees.
- **Way 1:** 100 x 1.5 = 150, then 150 x 0.5 = 75.
- **Way 2:** 1.5 x 0.5 = 0.75 of 100 = 75.
- Trap: 100.

## Comment question
Countdown: "Kaunsa number?" End: the price question.

## Spoken script
`voice.txt` (5 s pause for the countdown). After sync, the other gaps in `vo.wav` were shortened (33.2 s to 27.9 s, countdown pause kept) and the word times moved to match. Running voice or sync again would undo these edits.

## Pinned comment
"100 rupaye wala sawaal: tumhara number? 👇"

## Pictures
3D (`src/reels/c39-domino/Reel.tsx`). Dominoes, hand, person, buildings and city are an artist's drawing. Each domino is exactly 1.5 times the one before, and the hand, person, 12-floor building and Empire State are drawn to the same scale as the domino beside them. The view zooms out as the dominoes grow.

## Status
Script self-checked (approval given in advance for this scheduled run).
