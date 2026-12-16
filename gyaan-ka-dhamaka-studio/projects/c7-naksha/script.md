# c7-naksha: 5-Second Challenge #7

**Page:** @gyaankadhamaka · **Format:** B (puzzle) told as a cartoon story · **Type:** riddle (A/B/C options; new in the series. The last six were A/B/C, maths, A/B/C, sach/jhooth, spot the false fact, predict) · **Answer:** revealed

## Puzzle
- **Riddle:** Mere paas shahar hain, par ghar nahi. Jungle hain, par ped nahi. Samundar hain, par paani nahi. Main kya hoon?
- **Options:** A) Sapna B) Naksha C) Tasveer
- **Answer:** B) Naksha (a map)
- **Why people get it wrong:** "sapna" feels right because a dream has places that are not real. But a dream city has dream houses, and a picture of a city or forest shows the houses and trees. Only a map has a city that is just a dot, a forest that is just green, and a sea that is just blue.
- **One answer only?** A globe also fits the riddle, but it is not an option, so the A/B/C answer is unique. The pinned comment and the first-hour replies accept "globe" as right too.

## Hook (built so people have to stop)
- **Frame 0:** a big map fills the screen. Little houses sit on a city dot and pop away one by one, leaving only the dot, while "SHAHAR HAI, GHAR NAHI?" lands and the SIRF 2% stamp slams in on top. Gyaanu scratches his head beside it.
- **First spoken words:** "Shahar hai, par ghar nahi? Kaise?!" (a contradiction hook, STRATEGY section 4.1). Then the house dare line, "Sirf do percent log hi iska sahi jawab de paate hain! Paanch second mein batao!"
- No logo or intro. Movement in frame 1, no more than 6 big words.

## Beats
1. Hook: houses vanish off a city dot, "SHAHAR HAI, GHAR NAHI?", 2% stamp
2. Riddle: three lines pop in as Gyaanu says them, each with its own icon (city, tree, wave), each with a red "nahi" cross
3. Options: three picture cards on A / B / C: a dream cloud, a folded map, a framed painting
4. Countdown, 5 s, "Comment mein A, B ya C"
5. Reveal: B glows, "B = NAKSHA!", A gets crossed out
6. Act it out: the map unfolds big. A city dot pulses (no houses), a forest patch turns green (no trees), the sea is blue (no water). Then the "why": a dream cloud and a painting both show a house
7. Twist: "Survey of India: 1767", then a snowy Everest with the flag and "Naam: George Everest (Survey ke boss)"
8. End: "Comment DHAMAKA", tag "Sapna bolne wala dost"

## Facts and sources
- **Survey of India was set up in 1767**, and it is the national survey and mapping organisation of India (under the Department of Science & Technology). Source: Survey of India, "Who we are", https://surveyofindia.gov.in/pages/who-we-are (its own page also calls itself the oldest scientific department of the Government of India; we do NOT say "sabse purana" in the reel, because only the agency itself makes that claim).
- **Mount Everest (Peak XV) was renamed in 1865 after Sir George Everest**, who had been Surveyor General of India (head of the Survey). His successor Andrew Waugh proposed the name. Source: Britannica, "Sir George Everest", https://www.britannica.com/biography/George-Everest; History.com, "Who is Mount Everest named after?". George Everest died in 1866 (historical, not living). He is not drawn; only his name is shown.
- We deliberately do NOT claim that Radhanath Sikdar "discovered" Everest: sources disagree (The Wire, science.thewire.in).
- The 2% line is the house dare, not a statistic.

## Comment question
A, B or C. At the end: DHAMAKA.

## Spoken script
125 words: about 48 s plus a 5 s pause, about 54 s in total (estimate from c6's pace, under 60). Words are in `captions.txt` (Roman) and `voice.txt` (Devanagari, with `[[PAUSE 5]]` after "Time shuru!").

## Pinned comment
Jawab: B, naksha! 🗺️ Shahar = bindu, jungle = hara rang, samundar = neela rang. (Globe bola? Woh bhi sahi! 🌍) Tumne kya guess kiya? 👇

## Self-review against the skill (2026-11-18, gate approved in advance for this Reels Hub run)
- One question, one-letter answer: yes (B).
- Type differs from the last reel (predict): yes, riddle. First riddle of the series.
- Only one answer fits among the options: yes. Globe also fits the riddle and is accepted in the pinned comment.
- Wrong options believable: A (sapna) is the trap; C (tasveer) sounds plausible.
- Every fact sourced: 1767 (Survey of India), 1865 naming (Britannica). No invented stats besides the house dare.
- Respect: no group, deity or living person drawn. Gyaanu only. George Everest is named, not drawn.
- Under 60 s: about 54 s estimated.

## Status
Script written and self-checked 2026-11-18 (approval given in advance for this Reels Hub "Make next" run). Voice: ElevenLabs (the .env voice), 53.8 s with a 5.55 s countdown pause (22.68 s to 28.23 s). Synced 120/125 words (96%; single filled words 76, 94, 110, 113, 115), 21 sentence starts snapped. Scenes built (new props in `src/characters/Maps.tsx`: MapSheet, House, Painting, DreamCloud, Wave). Pre-render self-check passed with no FIX lines. One WARN was left on purpose: "map-forest" (1.5 s) is one short beat of a continuous map walk-through (city, forest, sea). Contact sheet and key frames looked at: options are not lit during the countdown, the ring reaches 0 at the reveal, B is the lit card, and every on-screen number (1767, 1865) matches the sources above. Not rendered yet (Reels Hub renders). Not posted or queued. Pronunciation is unchecked: listen for "naksha/nakshe", "sadsath" (1767) and "George Everest".
