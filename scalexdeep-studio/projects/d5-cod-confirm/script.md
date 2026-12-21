# d5-cod-confirm
**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 5 (self-approved, pre-approved run)

## Leak
COD orders shipped without confirmation. Next topic named in STRATEGY.md (Muse learnings): WhatsApp COD-confirmation message.

## Hook
"1,000 COD orders/month wale Shopify brands: ek WhatsApp message se ₹9,600 bachte hain." Message template on screen from frame 0.

## Calculation (worked EXAMPLE, labelled on screen; assumptions, not real data)
Assumptions: 1,000 COD orders/month, RTO 30% before, 22% after confirmation, each RTO ₹120 (forward + return).
- Pass 1: 1,000 x 8% = 80 fewer RTOs; 80 x 120 = ₹9,600.
- Pass 2: before 300 x 120 = ₹36,000; after 220 x 120 = ₹26,400; difference ₹9,600 ✔

## The one fix
Message on order: "Hi Riya, aapka COD order ₹799 ka hai. Confirm karne ke liye 1 reply karo. Cancel ke liye 2." If no reply in 12 hours, do not ship.
Before: ship everything. After: ship confirmed only (example assumption 22% RTO).

## Question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 6 kal."

## Sources
None external; 22% is the example's assumption. No real numbers claimed, no courier named, no OrderZup.
