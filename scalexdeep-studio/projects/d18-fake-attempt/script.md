# d18-fake-attempt

**Page:** @scalexdeep · Teardown (proof teardown) · RTO Loss Diary Day 18 (self-approved, pre-approved run)

## The leak
The tracking says "Customer unavailable", the customer says they were home, and the parcel goes RTO without anyone asking the customer. This is Day 17's promised topic. Day 6 covered rescheduling a failed delivery; this one is about checking whether the attempt happened and reporting it.

## Hook (frame 0)
"Customer ghar pe tha. Phir bhi RTO?" with an Example tracking status and an Example WhatsApp reply, and ₹7,000.

## Source
Shiprocket blog, "Know how you can prevent fake delivery attempts" (8 July 2024): describes a fake attempt as a buyer waiting while the status says delivery was attempted; suggests asking the buyer for feedback (IVR/SMS) to judge whether the attempt was genuine, then deciding on re-attempt or RTO.
https://www.shiprocket.in/blog/know-how-you-can-prevent-fake-delivery-attempts (checked 2026-12-28)
The article does not give an escalation procedure or promise an outcome. The screen says the process differs by partner.

## The calculation (worked EXAMPLE, marked on screen)
Assumptions: 50 orders a month go RTO after "Customer unavailable"; each RTO costs ₹140 = ₹65 forward + ₹65 return + ₹10 packing. Not all 50 are fake, and not all can be saved; ₹7,000 is the cost on these orders.
- Pass 1: 50 x ₹140 = ₹7,000.
- Pass 2: forward 50 x ₹65 = ₹3,250; return ₹3,250; packing ₹500; total ₹7,000 ✔

## The one fix
Same day as the status, ask on WhatsApp: "Kya aap ghar pe the?" If yes, request a re-attempt with the screenshot and report the attempt as fake to the courier partner.
Before: status accepted, parcel returns. After: ask, proof, re-attempt.

## Closing question (on screen from about second 12)
"Delivery miss pe customer se poochte ho: har baar, kabhi kabhi, ya kabhi nahi?"

## Follow promise
"Roz ek D2C leak. Kal: mehenge COD order pe advance lein? Follow karo."

## Spoken script
See captions.txt.

## Sources and assumptions
Only the Shiprocket blog is external; it is cited as a source, not criticised. All counts and amounts are the example's assumptions. No real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.

## Voice
The raw voice was 30.4 s; silences trimmed and tempo raised 1.17x (pitch kept, ffmpeg) to 21.2 s before sync. Sync matched 86%.
