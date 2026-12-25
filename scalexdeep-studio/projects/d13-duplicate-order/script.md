# d13-duplicate-order

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 13 (self-approved, pre-approved run)

## The leak
The same customer places the same COD order twice, both parcels ship, one is refused and comes back. Not used before (d8 was repeat-RTO phone numbers from past orders; this is two open orders before dispatch).

## Hook (frame 0)
"Ek customer, 2 COD order? ₹4,200 gaye" for Shopify brands doing 1,000 COD orders a month. Labelled Example.

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: 1,000 COD orders a month; 30 of them are an unwanted second order (same number, same product, within 24 hours); every extra parcel is shipped and refused. Shipping ₹70 forward and ₹70 return. Packing and ads are left out.

- Pass 1: ₹70 + ₹70 = ₹140 per extra parcel; 30 x ₹140 = ₹4,200.
- Pass 2: forward 30 x ₹70 = ₹2,100; return 30 x ₹70 = ₹2,100; total ₹4,200 ✔

## The one fix
Before dispatch, sort open COD orders by phone number. Same number and same product within 24 hours: hold the parcel and ask.
Before: both orders ship. After: message, then ship what the customer confirms.
Message: "Hi, aapke naam se ye product ke 2 COD order aaye hain. 1 bhejein ya 2?"

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 14 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All counts and costs are the example's assumptions. No courier named, no real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.

## Voice notes
65 words. Raw voice was 32.6 s; pauses shortened and tempo raised 1.18x (pitch kept, ffmpeg), giving 26.2 s. Sync matched 97%.
