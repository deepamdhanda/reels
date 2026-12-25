# d14-remittance-gap

**Page:** @scalexdeep · Teardown (proof teardown) · RTO Loss Diary Day 14 (self-approved, pre-approved run)

## The leak
Orders are marked delivered, but their COD amount never appears in the courier's remittance, and nobody notices because only the bank total is checked. Different from d2 (remittance arrives late) and d11 (RTO parcel never reaches the warehouse). Uses the STRATEGY hook "Sale dashboard mein dikh rahi hai, bank mein nahi."

## Hook (frame 0)
"Order delivered. Paisa bank mein nahi? ₹9,600 gayab", with an Example order screen (Delivered / COD amount not found in remittance).

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: 600 delivered COD orders in a month, AOV ₹800, 12 of them missing from the remittance file. COD amounts compared before courier charges.

- Pass 1: expected 600 x ₹800 = ₹4,80,000. In file: 588 x ₹800 = ₹4,70,400. Gap ₹4,80,000 - ₹4,70,400 = ₹9,600.
- Pass 2: 12 missing x ₹800 = ₹9,600 ✔

## The one fix
Every week, match the delivered-order list with the courier's COD remittance file by AWB number. Compare the COD amount per AWB; courier charges are separate, so the net bank credit is not the thing to compare. For each missing AWB whose remittance date has passed, raise a ticket with the delivery proof.
Before: "Bank mein paisa aa gaya, theek hai." After: "Har delivered AWB ke saamne COD amount."

## Closing question (on screen from about second 12)
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?"

## Follow promise
"Roz ek D2C leak. Kal: RTO ka saamaan kahan atakta hai? Follow karo." (Day 15: returned stock that is received but not put back on sale.)

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All counts and amounts are the example's assumptions. No courier named, no real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.
