# d22-wrong-zone

**Page:** @scalexdeep · **Format:** proof teardown · **Series:** RTO Loss Diary Day 22 (approved in advance for this run)

## The leak (one problem, in one line)
A parcel is billed at a farther (costlier) courier zone than its pickup and delivery pincodes give. Promised on Day 21.

## Hook (frame 0)
Courier bill line, marked "Example": billed Zone D, should be Zone B. "Parcel paas ka, bill door ka. ₹4,400 gaye."

## The calculation (worked EXAMPLE, marked on screen)
Assumptions: Zone B rate ₹42 and Zone D rate ₹64 per 500 g parcel (made-up rates, not any courier's card); 200 parcels a month billed D instead of B.
- Pass 1: ₹64 − ₹42 = ₹22; ₹22 × 200 = ₹4,400.
- Pass 2: billed 200 × ₹64 = ₹12,800; due 200 × ₹42 = ₹8,400; ₹12,800 − ₹8,400 = ₹4,400 ✔

## The one fix
Take the pickup and delivery pincode from each bill line, find the zone on your own courier's zone list and rate card, and where it differs raise a dispute in the courier panel inside the courier's dispute window.

## Closing question
On screen: "Courier bill kab check karte ho: har hafte, har mahine, ya kabhi nahi?"

## Spoken script (Hinglish)
See captions.txt.

## Sources and assumptions
- Zones are set from pickup and delivery location and differ by courier: Shiprocket, https://www.shiprocket.in/blog/shipping-zones/ (used only to phrase the fix; no number on screen comes from it).
- Rates and parcel count are the example's assumptions. No courier named on screen, no real numbers claimed, no OrderZup.
- Tomorrow (Day 23): gateway fee on a refunded prepaid order. Check the gateway's terms before writing it.

## Voice notes
Raw voice was 30.3 s; pauses shortened and tempo raised 1.14x (pitch kept) with ffmpeg, then re-synced: 61 of 61 words matched, speech ends 23.4 s, reel 24 s. Pre-render check: no blocking problems.
