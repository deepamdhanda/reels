# d8-repeat-rto

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 8 (self-approved, pre-approved run)

## The leak
COD orders shipped again to phone numbers that have already returned parcels. Fake COD / repeat RTO; not used in DIARY.md before. Different from Day 5 (confirmation message): here the check is the number's past RTO history.

## Hook (frame 0)
"Wahi number, phir RTO? ₹4,900 loss" (Example), qualified for brands with 1,000 COD orders/month.

## The calculation (worked EXAMPLE, labelled on screen; assumptions, not real data)
Assumptions: 1,000 COD orders/month; 50 of them come from numbers that already have 2 or more RTOs; 35 of those 50 (70%) return again. Each RTO ₹140 = ₹65 forward + ₹65 return + ₹10 packing.
- Pass 1: 35 x 140 = ₹4,900.
- Pass 2: forward 35 x 65 = ₹2,275; return 35 x 65 = ₹2,275; packing 35 x 10 = ₹350; total ₹4,900 ✔

## The one fix
Keep a sheet of RTO phone numbers from courier return reports. Check every new COD order against it. 2 or more RTOs: no COD, send a prepaid link.
Before (example): number with 2 RTOs orders COD, parcel ships. After: same number gets a prepaid link, nothing ships until paid.

## Caveat
₹4,900 is the leak, not guaranteed savings: of the 50 orders, 15 would have been delivered, and some of those buyers may not pay prepaid. Said in the caption.

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 9 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All counts and costs are the example's assumptions. No real numbers claimed, no courier named, no OrderZup.

## Status
Self-checked; approved in advance for this run.

## Voice notes
48 words, under the 55-70 guide, to keep the reel in 22-28 s. Pauses in vo.wav were shortened to about 0.24 s after sync (word times remapped); final voice 25.4 s. The total lands at about 11-12 s when spoken; ₹4,900 is on screen from frame 0.
