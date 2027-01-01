# d22-wrong-zone

**Page:** @scalexdeep · Teardown (proof teardown) · RTO Loss Diary Day 22 (self-approved, pre-approved run)

## The leak
A parcel that stays inside the state is billed at the Rest of India zone, so every such order costs more freight. Day 21's promised topic.

## Hook (frame 0)
"Same state, bill poore India ka? ₹3,600 zyada" with a route card Jaipur → Kota and a "Billed: Zone D" stamp (marked Example).

## Source
Shiprocket support, "Explaining shipping zones" (last modified 13 Dec 2022, checked 2027-01-01):
https://support.shiprocket.in/support/solutions/articles/43000664184-explaining-shipping-zones-how-shipment-zones-affect-order-fulfillment-and-rates-
Zone B = pickup and delivery pincodes in the same state/region. Zone D = rest of India. Forward and RTO freight depend on the zone.
Zone rules can differ between couriers, so the reel says to check your own rate card.

## The calculation (worked EXAMPLE, marked on screen)
Jaipur → Kota (same state, so Zone B under the definition above). Assumed rates: Zone B ₹48, Zone D ₹72 per parcel. 150 parcels in a month billed Zone D instead of B.
- Pass 1: 72 − 48 = ₹24; 24 × 150 = ₹3,600.
- Pass 2: 150 × 72 = 10,800; 150 × 48 = 7,200; 10,800 − 7,200 = ₹3,600 ✔

## The one fix
Open the courier bill, check each line's zone against the pickup and delivery pincode on your rate card, and dispute mismatches with the AWB numbers.
Before: the bill total is paid as it is. After: each AWB marked Zone B ✓ or Zone D ✗.

## Closing question (on screen from about second 12)
"Courier bill ka zone aakhri baar kab check kiya?"

## Follow promise
"Roz ek D2C leak, kal: early COD ki fee, follow karo."

## Spoken script
See captions.txt.

## Sources and assumptions
Only the zone definitions are external. Rates, counts, AWB numbers and cities on the bill are the example's assumptions. No Deep numbers, no OrderZup.

## Status
Approved in advance for this run.
