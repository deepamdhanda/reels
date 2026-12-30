# d20-cancel-shipped

**Page:** @scalexdeep · Teardown (proof teardown) · RTO Loss Diary Day 20 (self-approved, pre-approved run)

## The leak
A COD order is cancelled after its label is made, the packed parcel still goes out at pickup, and comes back. Day 19's promised topic.

## Hook (frame 0)
"Order cancel, phir bhi ship? ₹3,750 gaye" over an Example shipping label stamped CANCELLED.

## The calculation (worked EXAMPLE, marked on screen)
Assumptions: 25 cancelled orders shipped in a month; ₹70 forward, ₹65 return, ₹15 packing each.
- Pass 1: 70 + 65 + 15 = ₹150; 25 × ₹150 = ₹3,750.
- Pass 2: 25 × 70 = 1,750; 25 × 65 = 1,625; 25 × 15 = 375; 1,750 + 1,625 + 375 = ₹3,750 ✔

Assumes the courier charges both ways and the packing is not reused.

## The one fix
Before pickup, open the cancelled orders in Shopify, match the order number on every packed label, pull those parcels out, and cancel the shipment in the courier panel too.
Before: the label made in the morning goes out as is. After: status is checked again at pickup.

## Closing question (on screen from about second 12)
"Cancel request zyada kahan se aati hai: WhatsApp, call, ya website?"

## Follow promise
"Roz ek D2C leak. Kal: galat size, do baar shipping? Follow karo."

## Spoken script (Hinglish)
See captions.txt.

## Sources and assumptions
No external figures. Every number, order ID and time on screen is an example. No Deep numbers, no OrderZup.

## Status
Approved in advance for this run.
