# d12-pincode-cod

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 12 (self-approved, pre-approved run)

## The leak
A brand blocks COD on every pincode with "high" RTO without doing the profit calculation, and loses delivered orders that made more than the RTOs cost. Not used in DIARY.md before (d8 was repeat phone numbers, d1 only mentioned pincodes as a side fix).

## Hook (frame 0)
"40% RTO pincode pe COD band? ₹9,400 gaye" for Shopify COD brands with 25+ COD orders a day. Labelled Example.

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: a group of 100 COD orders a month from 40% RTO pincodes. Each delivered order leaves ₹250 (price minus product, forward shipping and packing; before ads). Each RTO costs ₹140 (shipping both ways plus packing). Ads are left out because the click is already paid for whether COD is offered or not. Assumes blocked COD buyers do not switch to prepaid.

- Pass 1: 60 delivered x ₹250 = ₹15,000. 40 RTO x ₹140 = ₹5,600. ₹15,000 - ₹5,600 = ₹9,400 profit, lost if COD is blocked.
- Pass 2: per order 0.6 x ₹250 - 0.4 x ₹140 = ₹150 - ₹56 = ₹94; x 100 = ₹9,400 ✔

Contrast, 70% RTO group of 100 orders:
- Pass 1: 30 x ₹250 = ₹7,500; 70 x ₹140 = ₹9,800; net = -₹2,300.
- Pass 2: 0.3 x ₹250 - 0.7 x ₹140 = ₹75 - ₹98 = -₹23; x 100 = -₹2,300 ✔

Break-even in this example: 250 / (250 + 140) = 64% RTO (check: 0.64 x 140 = 89.6 and 0.36 x 250 = 90 ✔).

## The one fix
Do this calculation per pincode from the last 90 days of orders: delivered x profit minus RTO x RTO cost. Only where the result is minus, switch that pincode to prepaid only. Judge only pincodes (or pincode groups) with 20+ orders; fewer is noise. Use your own margin and cost: the break-even changes with them.
Before: "RTO 40%? COD band." After: "Net minus? Tabhi prepaid only."

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 13 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All counts, profit and costs are the example's assumptions. No courier named, no real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.

## Voice notes
57 words. The first voice text had too many words in Latin script and synced at 61%, so voice.txt was rewritten in Devanagari and the voice redone. The raw voice was 33.4 s; pauses were shortened and tempo raised 1.22x (pitch kept, ffmpeg), giving about 27 s. Sync matched 72%; the unmatched words are mostly numbers.
