---
name: teardown-reels
description: Make a fully automatic @scalexdeep "RTO Loss Diary" money-leak teardown reel (no face): pick one D2C leak, do the calculation, write the Hinglish script, voice, sync captions, build the scenes with the teardown kit, then self-check. Use for any "teardown", "calculation reel", "diary reel" or nightly reel in this folder.
---

# Teardown reels (@scalexdeep)

One reel = **one money leak, the calculation, 3 fixes**, 20–35 seconds. Read `STRATEGY.md` and `CLAUDE.md` (ground rules) first, and `projects/DIARY.md` (create it if missing) for the next Day number and recent topics.

## 1. Pick the leak

From the pillars in `STRATEGY.md`: RTO, fake COD, COD remittance delay, courier choice, NDR/failed delivery, checkout/address mistakes, prepaid vs COD, ad spend wasted on RTO orders, single-courier dependence, packaging/weight disputes. Don't repeat a leak used in the last 14 days (see DIARY.md). Prefer the hooks list in STRATEGY.md that are not used yet.

## 2. Numbers (the most important step)

- Use a **worked example** with round, believable numbers for a small Indian D2C brand (e.g. 1,000 COD orders a month, AOV ₹800, shipping ₹55–70 each way). Label it on screen: `Ledger title="Example: …"`.
- Industry ranges (e.g. "COD RTO in India is often 20–40%") only with a source named in `script.md`. If you can't source it, frame it as the example's assumption.
- Deep's own numbers only from STRATEGY.md "Real numbers".
- Solve every calculation twice in `script.md` (write both). Indian format: ₹42,000, ₹1.2 lakh.

## 3. Script (projects/<id>/script.md, voice.txt, captions.txt, post.md)

`npm run new -- <id>` (id like `d3-cod-late`). Spoken Hinglish, short lines, 70–95 words total:
- 0–3 s hook: the loss or the number ("30% RTO 'normal' hai? Chalo calculate karte hain.")
- 3–13 s the calculation, one line per ledger row
- 13–20 s "3 fixes", each one concrete and doable this week
- last 4 s: a real question + "Comment RTO, free RTO checklist DM karunga. Day N+1 kal."
`captions.txt` = exactly the spoken words. `post.md` has exactly two sections, `## Caption` and `## Hashtags` (the queue reads only these). Caption: first line = the hook in English keywords + Hinglish; 2–4 short lines of value; "Comment RTO for the free RTO checklist 👇"; "Follow @scalexdeep for Day N+1"; then under `## Hashtags` 3–5 specific hashtags (#d2cindia #rto #shopifyindia #codorders #ecommerceindia). No other accounts, no OrderZup pitch.

## 4. Voice and timings

- **`voice.txt` is written in Devanagari Hindi, never Roman Hinglish** (ElevenLabs reads Roman Hinglish with an English accent). Numbers and units are spelled as Hindi words ("तीस परसेंट", "बयालीस हज़ार रुपये", "एक लाख चालीस हज़ार"). Keep only true English terms in Latin: RTO, COD, Ads, Example, Fix, WhatsApp, DM, Comment, Day. `captions.txt` stays Roman with digits (the aligner matches Devanagari to Roman). Never skip a bad-sounding voice: after the voice step, if sync matches under 70%, rewrite voice.txt and redo the voice.
- `npm run voice -- <id> --provider elevenlabs` (the voice in `.env`). On GitHub this is approved in advance.
- `npm run sync -- <id> --lang hi`, then `node tools/snap-times.mjs <id>`. Under ~70% matched → `captions.txt` doesn't match the speech: fix and re-sync.

## 5. Scenes (src/reels/<id>/Reel.tsx)

Copy the structure of `src/reels/preview/Reel.tsx` (the house example) and use the kit in `src/teardown/`:
`DiaryTag day={N}` + `HookLine` (frame 0, red highlight on the scary number) → `Ledger` rows timed to the spoken words (`t.at(i)` from the timings, like other reels) with the last row `total: "loss"` (or `"saving"`) → `FixList` → `HookLine` question + `AskBanner next="Day N+1 kal · Follow @scalexdeep"`.
Pass the real `words`, `audio`, `keywords` (the numbers and "RTO"/"COD") to `PuzzleReelShell` so captions show. `boom` on the hook and on the total; `whoosh` on cuts. Register the reel (`npm run new` does it).

## 6. Self-check (never skip)

`npm run check -- <id>` (on GitHub: `--mp4 /nonexistent` before render, the runner renders), then LOOK at `out/<id>/check/contact-sheet.jpg`. Read every number on screen against script.md, check the ledger total equals the sum, nothing in the red zones, text readable. Fix every FIX line.

## 7. Diary

Append to `projects/DIARY.md`: `Day N · <date> · <id> · <leak> · <hook>`.
