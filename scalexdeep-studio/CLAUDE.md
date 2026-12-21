# Scale with Deep Studio (@scalexdeep)

This folder makes vertical (9:16) reels for **@scalexdeep**, Deep's personal founder page about **D2C money leaks: RTO, fake COD, COD remittance, couriers and Shopify profit**, in Hinglish. Deep is building OrderZup (@officialorderzup). The plan is in `STRATEGY.md`; read it first.

Two kinds of reel come out of this folder:

1. **Teardown reels: fully automatic.** Animated calculation reels (no face) made end to end here: script, voice, captions, scenes, render. **Load and follow `.claude/skills/teardown-reels/SKILL.md`.**
2. **Face reels: Deep films them.** Founder story, myth-busting and proof reels. Here you only write the shooting scripts. **Load and follow `.claude/skills/film-scripts/SKILL.md`.**

## The page

- **Handle:** @scalexdeep (set in `src/brand.ts`). Name field: "Deep | D2C RTO & Shopify".
- **Promise:** "RTO Loss Diary": one real D2C money leak a day, with the calculation and 3 fixes.
- **Audience:** Indian D2C and Shopify founders, 25–34, Hindi and English. Hinglish speech, English keywords on screen.
- **Proof in the bio (real):** "47K RTO loss → Saving 1 Lakh+ monthly".

## Ground rules (read twice)

- **No invented numbers presented as real.** A number is either (a) Deep's own, written in `STRATEGY.md` "Real numbers" (only those), (b) from a public source cited in `script.md`, or (c) a worked example labelled **"Example:"** on screen. Never say "ek brand ka…" or "mere client ka…" unless it is in "Real numbers".
- Every calculation is solved twice in `script.md` before scripting. Rupees in Indian format (₹42,000; ₹1.2 lakh).
- **Lessons, not ads.** At most 1 in 10 reels may show OrderZup, and only as a result or demo. Never "DM for OrderZup". Never tell people to follow any account except **@scalexdeep**.
- No #viral, #shiprocketscam or hashtag spam: 3–5 specific hashtags. No "comment YES if you agree" bait. The one allowed ask is a real question about the viewer's own number: **"Tumhara RTO kitna hai: 15%, 25% ya 35%+?"** ("Comment RTO" retired: 0 comments).
- No naming and shaming couriers or aggregators. Compare by numbers, not by insults.
- Never print or write API keys or tokens.

## Pipeline (teardown reels)

```
leak + numbers -> script.md (approved in advance on GitHub) -> voice -> caption sync -> scenes -> render -> self-check -> post.md
projects/<id>/                                                vo.wav   captions.words.json  src/reels/<id>/  out/<id>.mp4
```

## Commands (all from this folder)

| What | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| Look preview (no keys) | `npm run preview` or `npm run check -- Preview` |
| New reel scaffold | `npm run new -- <id>` |
| Voice | `npm run voice -- <id> --provider elevenlabs` |
| Caption sync | `npm run sync -- <id> --lang hi`, then `node tools/snap-times.mjs <id>` |
| Self-check | `npm run check -- <id>` |
| Render | `npm run render -- <id>` -> `out/<id>.mp4` |

## Where things live

- `src/brand.ts`: ledger slate, loss red, profit green. `src/presets.ts`: Ledger Night (default) and Ledger Day.
- `src/teardown/`: `DiaryTag`, `HookLine`, `Ledger` (calculation card), `FixList`, `AskBanner`. Use them inside `PuzzleReelShell` (frame, backdrop, captions, sound).
- `src/reels/preview/Reel.tsx`: **the house example of a teardown reel**. `src/reels/registry.ts` lists the reels.
- `projects/<id>/`: `script.md`, `voice.txt`, `captions.txt`, `post.md`. `projects/DIARY.md`: the running list of Diary days and topics (keep it current, never repeat a leak within 14 days).
- `projects/film/<date>-<n>.md`: shooting scripts for Deep (face reels).
- `src/puzzle/`, `src/characters/`, `src/shlokas/`: came with the engine from other pages. Not used here except `PuzzleReelShell`.
