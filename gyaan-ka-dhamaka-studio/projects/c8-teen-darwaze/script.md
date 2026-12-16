# c8-teen-darwaze: 5-Second Challenge #8

**Page:** @gyaankadhamaka · **Format:** B (puzzle) told as a cartoon story · **Type:** maths/logic (probability, A/B/C options. The last seven were A/B/C, maths, A/B/C, sach/jhooth, spot the false fact, predict, riddle; the last reel was a riddle, so this is not a repeat) · **Answer:** HELD BACK (question loop, first reel of the loop)

## Puzzle
- **Story:** Teen darwaze. Ek ke peeche car, do ke peeche bakri. Aapne darwaza 1 chuna. Host ko pata hai car kahan hai, aur woh hamesha bakri wala darwaza kholta hai. Woh darwaza 3 kholta hai: bakri. Ab woh poochta hai: darwaza 2 lena hai?
- **Question:** Darwaza badloge?
- **Options:** A) Badlo B) Wahi raho C) Koi fark nahi
- **Answer (SECRET, only in tomorrow's reel):** A) Badlo. Badalne se car milne ka chance 2/3, wahi rehne se sirf 1/3.
- **Why people get it wrong:** two doors are left, so the brain says "50-50, koi fark nahi" (C). But the host's choice is not random: he knows where the car is and always shows a goat. Your first pick was right only 1 time in 3, and that does not change when he opens a door, so the other closed door carries the remaining 2/3.
- **Assumptions said aloud in the reel (so only one answer fits):** the host knows where the car is, always opens a goat door that you did not pick, and always offers the switch. Without "hamesha" the answer could change; with it, A is the only right answer.

## Maths, solved twice (different ways)
- **Way 1 (enumerate):** you pick door 1. Car behind 1: host opens 2 or 3, switching loses. Car behind 2: host must open 3, switching to 2 wins. Car behind 3: host must open 2, switching to 3 wins. Switching wins in 2 of 3 equally likely cases = 2/3; staying wins 1/3.
- **Way 2 (simulation, scratchpad `doors.py`):** 200,000 random games with a host who knows and always opens a goat door: stay won 0.333, switch won 0.667. Same answer.
- Also matches the standard result: Britannica, "Monty Hall problem" (switching wins with probability 2/3).

## Hook (built so people have to stop)
- **Frame 0:** three big closed doors with "?" over each, a gold "CAR YA BAKRI?" lands, the SIRF 2% stamp slams in on top. Gyaanu scratches his head beside the doors. Movement in frame 1, at most 6 big words.
- **First spoken words:** "Car chahiye ya bakri?" (direct question to the viewer, STRATEGY 4.6 "direct you"), then the house dare line "Sirf do percent log hi iska sahi jawab de paate hain! Paanch second mein batao!"

## Beats
1. Hook: three doors, "CAR YA BAKRI?", 2% stamp, Gyaanu with "?"
2. Rules: "1 car, 2 bakri" with a car and two goats popping in on their words
3. Pick: Gyaanu points, door 1 glows, tag "Aapka darwaza"
4. Host: a cartoon game-show host (invented, not a real person) walks in, tag "Host ko pata hai!"
5. Open: door 3 swings open, a goat bleats out, "BAKRI!"
6. Question card plus three option cards: A) Badlo (arrow from door 1 to door 2), B) Wahi raho (door 1 with a pin), C) Koi fark nahi ("50-50")
7. Countdown, 5 s, "Comment mein A, B ya C"
8. Held back: "Jawab? Kal ki reel mein!" with doors 1 and 2 still shut and shaking
9. Hint (teaser, gives nothing away): "1990", a magazine, letters flying in, "Hazaaron chitthiyaan: jawab galat hai!" then "PhD waalon ki bhi!"
10. End: `HeldBackCard` ("Jawab kal ki reel mein / Follow karo, miss mat karna"), comment banner "A, B ya C?", Gyaanu waving

## Facts and sources
- **The puzzle and its answer** (the classic "Monty Hall problem"): Britannica, "Monty Hall problem", https://www.britannica.com/science/probability/Monty-Hall-problem (and the two solutions above).
- **1990 magazine column:** the puzzle was printed with its answer in Marilyn vos Savant's "Ask Marilyn" column in *Parade* magazine on 9 September 1990. **Thousands of letters, including from PhDs, said the answer was wrong:** John Tierney, "Behind Monty Hall's Doors: Puzzle, Debate and Answer?", *The New York Times*, 21 July 1991, page 1 (archived copy: https://www3.nd.edu/~rwilliam/stats1/appendices/Monty-NYTimes.pdf). The article reports about 10,000 letters, nearly 1,000 from PhDs, most saying she was wrong. The reel only says "hazaaron" and "PhD waalon ne bhi", which stays under those numbers. vos Savant is a living person: she is not named in the reel and not drawn. The game show host is a generic cartoon, not Monty Hall.
- The 2% line is the house dare, not a statistic.

## Comment question
A, B or C (one letter).

## Spoken script
122 words: about 46 s spoken (c7 pace, 0.38 s/word) plus a 5 s pause, about 52 s in total (under 60). Words in `captions.txt` (Roman) and `voice.txt` (Devanagari, `[[PAUSE 5]]` after "Time shuru!").

## Pinned comment
Jawab kal ki reel mein! 🚪🐐🚗 Tumne kya guess kiya: A, B ya C? 👇

## Opening question
"Car chahiye ya bakri?" spoken and on screen ("CAR YA BAKRI?") from frame 0, followed by the full puzzle. The reel sets it up; its answer is the held-back answer below.

## Yesterday's answer
None. `projects/QUESTIONS.md` had no open question (c1 to c7 were made before the question loop and revealed their own answers), so this beat is skipped.

## Closing question
"Darwaza badloge? A) Badlo B) Wahi raho C) Koi fark nahi". Answer: **A) Badlo** (switch wins 2/3, stay 1/3). Source: Britannica "Monty Hall problem" plus the two solutions above. Tomorrow's reel (c9) must open with its own hook, then say in at most 4 s: "Kal pucha tha: darwaza badloge? Jawab: A, badlo! Badalne se jeet ka chance do-tihaai." with an `AnswerCard`.

## Self-review against the skill (2026-11-23, gate approved in advance for this Reels Hub run)
- One question, one-letter answer: yes (A).
- Type differs from the last reel (riddle): yes, maths/logic probability.
- Wrong options believable: C (50-50) is the trap most people pick; B (stick with your gut) is common too.
- Maths solved two ways: yes (enumeration and a 200,000-game simulation).
- Only one answer fits: yes, because the reel says the host knows and "hamesha" opens a goat door.
- Answer held back: not in the reel, caption, pinned comment or hashtags. Logged in `projects/QUESTIONS.md`.
- Every fact sourced: 1990 column and the letters (NYT 1991). No invented stats besides the house dare.
- Respect: no group, deity or living person drawn. Gyaanu plus an invented host. vos Savant and Monty Hall are not drawn or named in the reel.
- Under 60 s: about 52 s estimated.

## Status
Script written and self-checked 2026-11-23 (approval given in advance for this Reels Hub "Make next" run). Voice: ElevenLabs (the .env voice), 49.4 s with a 5.54 s countdown pause (28.16 s to 33.70 s). Synced 115/122 words (94%; filled: "Car", "unnees sau nabbe", "chitthi", "PhD", "ya"), 16 sentence starts snapped. Scenes built (new props in `src/characters/Doors.tsx`: Door, DoorRow, Car, Goat, MiniDoors, Magazine, FlyingLetters; new invented character `host` in `People.tsx`). Pre-render self-check passed with no FIX lines. One WARN left on purpose: "host" (2 s) is one beat of the continuous door scene (pick, host, open). Contact sheet and key frames looked at: no option lights up, the ring counts 5 to 1 with the comment banner up, the answer appears nowhere on screen, and "1990" matches the source. Not rendered yet (Reels Hub renders). Not posted or queued. Pronunciation is unchecked: listen for "unnees sau nabbe", "PhD" and "badloge".
