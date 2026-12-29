# d19-cod-advance

**Page:** @scalexdeep · Teardown (myth vs data) · RTO Loss Diary Day 19 (self-approved, pre-approved run)

## The leak
COD advance is set only on expensive orders by guess, while the price band that returns most may get no check. Day 18's promised topic.

## Hook (frame 0)
"Advance sirf mehenge order pe?" with an Example checkout rule (advance only above ₹1,000), and 28% vs 24%.

## Myth vs data
Myth (framed as an assumption): the expensive orders are the ones that come back most.
Data: Amazon Shipping India blog (dated 12 June 2026), citing a Shipway analysis: COD RTO 28% for ₹500-1,000 orders, 24% above ₹1,000, 25% below ₹500.
https://shipping.amazon.in/blog/what-is-rto-how-to-reduce-return-to-origin (checked 2026-12-29)
Caveat: one analysis; other sources point the other way for high-value orders, so the screen says to check your own data. No claim that advance lowers RTO by any amount.

## The numbers
- Pass 1: 28% - 24% = 4 points.
- Pass 2: per 100 orders, 28 come back vs 24; 28 - 24 = 4 ✔

## The one fix
Split COD orders into three bands (under ₹500, ₹500-1,000, above ₹1,000), work out RTO for each (RTO orders / shipped orders), and try the advance on the worst band.
Before: rule by price guess. After: rule by your own band RTO.

## Closing question (on screen from about second 12)
"COD advance lete ho: har order pe, sirf mehenge pe, ya kabhi nahi?"

## Follow promise
"Roz ek D2C leak. Kal: order cancel, phir bhi ship? Follow karo."

## Spoken script
See captions.txt.

## Sources and assumptions
Only the Amazon Shipping article is external. The checkout rule screen is an example. No Deep numbers, no OrderZup.

## Status
Approved in advance for this run.
