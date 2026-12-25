# d11-rto-missing

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 11 (self-approved, pre-approved run)

## The leak
An RTO parcel is shown as returned/delivered back by the courier but never reaches the warehouse, and nobody checks. The product cost is lost. Not used in DIARY.md before (d2 was remittance timing, d9 was billed weight).

## Hook (frame 0)
"RTO parcel wapas aaya hi nahi? ₹4,800 gayab" qualified for Shopify brands with 1,000 COD orders/month. Labelled Example.

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: 1,000 COD orders/month; 300 of them RTO (30%, the example's assumption); 12 of those 300 parcels never reach the warehouse; product cost ₹400 each. Shipping and ad cost not counted. Claim recovery not assumed.
- Pass 1: 12 x ₹400 = ₹4,800 per month.
- Pass 2: 10 x ₹400 = ₹4,000; 2 x ₹400 = ₹800; total ₹4,000 + ₹800 = ₹4,800 ✔

## The one fix
Every Monday: download the courier's "RTO delivered" list, match each AWB with the warehouse's inward scan, raise a claim the same day for every AWB with no scan. Claim windows differ by courier, so check yours.
Before: status says "RTO delivered", accepted. After: no scan = claim.

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 12 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All counts and costs are the example's assumptions; AWB numbers on screen are placeholders. No courier named, no real numbers claimed, no OrderZup. A claim is not guaranteed to be paid.

## Status
Approved in advance for this run.

## Voice notes
68 words. The raw voice was 38.0 s; pauses were shortened and tempo raised 1.23x (pitch kept, ffmpeg) before sync, giving about 27 s. Sync matched 100%.
