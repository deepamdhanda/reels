# d7-delivered-roas

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 7 (self-approved, pre-approved run)

## The leak
Ad budget judged on Ads Manager ROAS, which counts COD orders that later come back as RTO. Not used in DIARY.md before.

## Hook (frame 0)
"ROAS 3x? Asli 2.1x" + "₹30,000 RTO orders par gaye ads", qualified for Shopify COD brands.

## The calculation (worked EXAMPLE, labelled on screen; assumptions, not real data)
Assumptions: all orders are COD; ads ₹1,00,000; order value from those ads ₹3,00,000; 30% RTO; RTO orders have the same value and ad cost as delivered ones.
- Pass 1: ROAS = 3,00,000 / 1,00,000 = 3x. Delivered value = 3,00,000 x 70% = ₹2,10,000. Delivered ROAS = 2,10,000 / 1,00,000 = 2.1x. Ads on RTO orders = 1,00,000 x 30% = ₹30,000.
- Pass 2 (per order): 400 orders x ₹750 = ₹3,00,000; ad cost per order 1,00,000 / 400 = ₹250; RTO 120 orders x 250 = ₹30,000 ✔; delivered 280 x 750 = ₹2,10,000 ✔

## The one fix
Every campaign: delivered ROAS = delivered order value / ad spend, using orders 2–3 weeks old (already delivered or returned).
Before/after (example):
- Campaign A: 3.5x, RTO 45% → 3.5 x 0.55 = 1.925 ≈ 1.9x (check: ₹100 ads → ₹350 orders → ₹192.5 delivered ✔)
- Campaign B: 3x, RTO 20% → 3 x 0.80 = 2.4x (check: ₹100 ads → ₹300 orders → ₹240 delivered ✔)
- Budget moves to B, though A looks better in Ads Manager.

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 8 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
No external figures. All rates and amounts are the example's assumptions. Delivered ROAS is revenue based, not profit. No real numbers claimed, no courier named, no OrderZup.

## Status
Self-checked; approved in advance for this run.
