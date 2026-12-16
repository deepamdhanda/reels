# c6-kagaz-chaand: 5-Second Challenge #6

**Page:** @gyaankadhamaka · **Format:** B (puzzle) told as a cartoon story · **Type:** predict (A/B/C options; new in the series. The last five were A/B/C, maths, A/B/C, sach/jhooth, spot the false fact) · **Answer:** revealed

## Puzzle
- **Question:** Ek patle kagaz (0.1 mm) ko 42 baar aadha fold karo. Kitna mota hoga?
- **Options:** A) Ek building jitna B) Everest jitna C) Chaand tak
- **Answer:** C) Chaand tak (about 4.4 lakh km, past the Moon's average distance of 3.84 lakh km)
- **Why people get it wrong:** our brain thinks in straight lines (42 folds = 42 thin layers, so a few cm, at most a building). Doubling is exponential, so the last few folds add lakhs of km each.

## Maths, solved twice
- **Way 1 (power of 2):** thickness = 0.1 mm × 2^42 = 0.1 × 4,398,046,511,104 mm = 439,804,651,110 mm = **439,805 km**.
- **Way 2 (milestones, doubling step by step):** 10 folds = 1,024 layers = 10.2 cm. 20 folds = ×1,024 = 104.9 m (a building of about 30 floors). 26 folds = 6.7 km, 27 folds = 13.4 km (above Everest, 8.849 km). 30 folds = 107 km (above the 100 km Karman line, "space"). 40 folds = 109,951 km, 41 = 219,902 km (still short of the Moon), **42 = 439,805 km** (past 384,400 km). Both ways agree. A Python loop gives the same 439,804.65 km.
- **Assumption, shown on screen:** paper 0.1 mm thick (ordinary copy paper), an ideal sheet that can be folded. It is a thought experiment. The reel says so with the real record.

## Hook (built so people have to stop)
- **Frame 0:** Gyaanu holds up one sheet of paper. It folds itself (flap animation) while a big "42 FOLD?" lands, and the SIRF 2% stamp slams in on top.
- **First spoken words:** "Ek kagaz. Bayalis fold. Dimaag ghoom jaayega!" This is an open loop with a number shock. Then the house dare line, "Sirf do percent log hi iska sahi jawab de paate hain! Paanch second mein batao!"
- No logo or intro. Something moves in frame 1, and there are no more than 6 big words on screen.

## Beats
1. Hook: the paper folds in Gyaanu's hands, "42 FOLD?", and the 2% stamp
2. Question card plus three picture cards popping on A / B / C: a skyscraper, a snowy Everest, the Moon
3. Countdown, 5 s, "Comment mein A, B ya C"
4. Reveal: C glows, "CHAAND TAK!", and A gets crossed out
5. The climb: a paper stack rockets up with a fold counter. Labels on the words: 20 fold = building, 27 = Everest, 30 = space, 42 = Moon (4 lakh km+)
6. Twist: "Asli record: sirf 12 fold" (a single sheet, 2002)
7. End: "Comment DHAMAKA", with the tag "Building bolne wala dost"

## Facts and sources
- **0.1 mm × 2^42 ≈ 439,805 km, past the Moon; 41 folds is about 220,000 km, short of it.** Sources: Scientific American, "How many paper folds would get you to the Moon?"; Big Think, "How many times would you have to fold a piece of paper in half for it to reach the Moon?"; scipython worked example (log2 ≈ 41.8, so 42).
- **Moon's average distance: about 384,400 km.** Source: NASA Space Place ("Moon distance": about 238,855 miles / 384,400 km); Royal Museums Greenwich, "How far away is the Moon?". It varies from about 363,000 to 405,000 km, and 42 folds passes even the farthest point.
- **Everest: 8,849 m** (the 2020 China–Nepal joint survey). 27 folds = 13.4 km is above it.
- **Space: the Karman line at 100 km** is the common boundary. 30 folds = 107 km.
- **Real record: 12 folds of one single piece of paper**, by a high-school student in Pomona, California, on 27 January 2002, using a very long roll of thin paper. Source: Guinness World Records, "Most times to fold a piece of paper"; Science News, "Folding Paper in Half, Twelve Times". (A later 13 folds used rolls taped together, so it is not one sheet. We say "ek kagaz, sirf 12 fold" to stay exact.) The student is a real living person: she is not drawn or named in the reel.
- The 2% line is the house dare, not a statistic.

## Comment question
A, B or C. At the end: DHAMAKA.

## Spoken script
113 words: about 45 s plus a 5 s pause, about 50 s in total (estimate, under 60). Words are in `captions.txt` (Roman) and `voice.txt` (Devanagari, with `[[PAUSE 5]]` after "Time shuru!").

## Pinned comment
Jawab: C, chaand tak! 🌕 0.1 mm × 2^42 = 4.4 lakh km, chaand 3.84 lakh km door hai. Par asli record sirf 12 fold ka hai 😄 Tumne kya guess kiya? 👇

## Self-review against the skill (2026-11-18, gate approved in advance for this Reels Hub run)
- One question, one-letter answer: yes (C).
- Type differs from the last reel (spot the false fact): yes, predict.
- Wrong options believable: A (building) is the common linear guess, and 20 folds is in fact about a building. B is the "big but sane" guess.
- Maths solved two ways: yes, above.
- Every number sourced: yes. No invented stats besides the house dare.
- Respect: no group, deity or living person drawn. Gyaanu only.
- Under 60 s: about 50 s estimated.

## Status
Script written and self-checked 2026-11-18 (approval given in advance for this Reels Hub "Make next" run). Voice: ElevenLabs (the .env voice), 49.6 s with a 5.6 s countdown pause. Synced 103/113 words (91%; filled stretches in words 78-100), sentence starts snapped. Scenes built (new props in `src/characters/Sky.tsx`: FoldingPaper, PaperTower, Everest, Moon, EarthCurve, Stars). Pre-render self-check passed with no FIX lines. Two WARNs were left on purpose: the "climb-double" (1.5 s) and "climb-space" (1 s) scenes are short beats of one continuous climb. Contact sheet looked at. Not rendered yet (Reels Hub renders). Not posted or queued. Pronunciation is unchecked: listen for "bayalis", "sattaais" and "Everest".
