# d16-rto-cod-fee

**Page:** @scalexdeep · Teardown (proof teardown) · RTO Loss Diary Day 16 (self-approved, pre-approved run)

## The leak
COD charge cut on an order that went RTO, and never reversed. No cash was collected. Different from d14 (delivered COD money missing). This is Day 15's promised topic.

## Hook (frame 0)
"RTO pe bhi COD charge kata? ₹3,000 gayab", with an Example passbook line (COD collected ₹0, COD charge −₹40, reversal not found).

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: 200 RTO orders in the period, COD charge ₹40 per order (assumed, rate cards differ), reversal found for only 125.

- Pass 1: cut 200 x ₹40 = ₹8,000; reversed 125 x ₹40 = ₹5,000; missing ₹8,000 - ₹5,000 = ₹3,000.
- Pass 2: (200 - 125) = 75 orders x ₹40 = ₹3,000 ✔

## The one fix
In the passbook, match each RTO AWB: the COD charge debit needs a reversal credit. Missing: raise a ticket with the AWB list.
Before: "COD charge" lines scroll past. After: every RTO AWB shows −₹40 and +₹40, or a ticket.

## Closing question (on screen from about second 12)
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?"

## Follow promise
"Roz ek D2C leak. Kal: RTO parcel toota hua aaya? Follow karo."

## Spoken script
See captions.txt. The voice is tightened after generation (short pauses, 1.14x tempo) to fit 18-24 s.

## Sources and assumptions
- Shiprocket support, "Explaining Shiprocket Passbook Charges": "We reverse the COD amount in case your shipment goes in RTO." (listed under COD Charge Reversed)
  https://support.shiprocket.in/support/solutions/articles/43000614621-explaining-shiprocket-passbook-charges (checked 2026-12-27)
- This is one aggregator's policy; the screen tells the viewer to check their own partner's rate card. It is cited as a source, not criticised. No missing reversal is claimed about any real company.
- All counts and amounts are the example's assumptions. No real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.
