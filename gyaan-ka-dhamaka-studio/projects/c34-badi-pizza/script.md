# c34-badi-pizza: 5-Second Challenge #34

**Page:** @gyaankadhamaka · **Format:** B (trap puzzle) told as a 3D explainer · **Type:** this-or-that maths trap (c33 was Haan/Nahi) · **Answer:** revealed in this reel

New topic: nothing about pizza or circle area in `projects/`. Chosen from the analytics review (a trap answer most people pick: "2 is more than 1") and the 2026-12-19 update (proof and payoff in the same reel).

## Puzzle
- **Question:** "Zyaada pizza kismein? 18 inch ki ek, ya 12 inch ki do?"
- **Answer:** the one 18 inch pizza. Area 81π (254 sq in) against 2 × 36π = 72π (226 sq in).
- **Trap:** "do chhoti": two sounds like more.
- **Assumption:** round pizzas, same thickness. Inches are the diameter.

### Solved two ways
1. **Radius squared:** radii 9 and 6. 9×9 = 81; 6×6 + 6×6 = 72. Both are multiplied by the same π.
2. **Full areas:** π×81 = 254.47 sq in; 2×π×36 = 226.19 sq in. The big one has 12.5% more (81/72 = 1.125).
- The blocks on screen are radius × radius squares, a way to compare the two, not slices of a real pizza. "9 tukde kam" means 9 of these blocks.

## Opening question
"Zyaada pizza kismein?" (0-4 s). Answered at about 11 s.

## Yesterday's answer
c33: "Football pe rassi kaso, 1 meter jodo: gap?" → **C) Utna hi** (about 16 cm, the radius drops out). Source: https://en.wikipedia.org/wiki/String_girdling_Earth

## Closing question
"Sau kilo tarbooz, 99% paani. Dhoop mein 98% paani reh gaya. Ab kitne kilo?" (a number)
- **Answer (secret):** 50 kg. The 1 kg of non-water stays and is now 2% of the total, so total = 50 kg. Second way: w / (w + 1) = 0.98 gives w = 49, total 50.
- This is a thought experiment ("maan lo"); a real watermelon is not 99% water.
- **Source:** https://en.wikipedia.org/wiki/Potato_paradox

## Hook (frame 0)
One big and two small pizzas on a checked tablecloth, sizes tagged, headline "Zyaada pizza kismein?".

## Beats (about 29 s)
Question · 18 inch × 1 · 12 inch × 2 · dare line · 5 s countdown · one big · radius × radius · 81 blocks · 36 + 36 blocks · blocks moved onto the 81 square, 9 gaps · yesterday's answer · watermelon question

## Facts and sources
- Area of a circle = π × radius²: https://en.wikipedia.org/wiki/Area_of_a_circle
- One 18 inch pizza beats two 12 inch pizzas in area: https://www.npr.org/sections/money/2014/02/26/282132576/74-476-reasons-you-should-always-get-the-bigger-pizza
- "Sirf 2% log" is the house dare line, not a statistic.

## Voice
`voice.txt`. After generation the voice was sped up 1.14x outside the countdown and long gaps were trimmed (word times remapped), to stay under 30 s.

## Pictures
3D (`src/reels/c34-badi-pizza/Reel.tsx`). Pizza sizes are to scale with each other (3 : 2). The diner, the giant watermelon and the scale are artist's drawings.
