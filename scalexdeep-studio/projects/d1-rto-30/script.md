# d1-rto-30

**Page:** @scalexdeep · **Format:** teardown · **Series:** RTO Loss Diary Day 1

## The leak
30% RTO on COD "normal" lagta hai, par har return ka paisa jaata hai.

## Hook
"30% RTO normal hai? Chalo calculate karte hain." (30% RTO in red from frame 0)

## The calculation (worked EXAMPLE, labelled on screen; no real brand)
Assumptions: 1,000 COD orders/month, 30% RTO, forward ₹60, return ₹60, packing wasted ₹20.
- Pass 1: RTOs = 1,000 × 0.30 = 300. Per RTO = 60 + 60 + 20 = ₹140. Month = 300 × 140 = ₹42,000.
- Pass 2: forward 300 × 60 = ₹18,000; return 300 × 60 = ₹18,000; packing 300 × 20 = ₹6,000; sum = ₹42,000. ✔
(Margin lost on undelivered orders is not counted; this is the cash leak only.)

## 3 fixes
1. COD order pe WhatsApp confirmation
2. Repeat-RTO pincodes pe sirf prepaid
3. Prepaid pe chhota discount

## Closing question + comment ask
"Tumhara RTO kitna hai?" + "Comment RTO, free RTO checklist DM karunga. Day 2 kal."

## Spoken script
See voice.txt (captions.txt identical).

## Sources and assumptions
No external stats; all numbers are the labelled example's assumptions. Not Deep's real numbers.

## Status
Self-approved for this run (pre-approved).
