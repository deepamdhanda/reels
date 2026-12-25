# d10-address-line

**Page:** @scalexdeep · Teardown · RTO Loss Diary Day 10 (self-approved, pre-approved run)

## The leak
COD orders placed with an incomplete address (no flat/house number, no landmark) fail delivery and come back as RTO. Checkout/address pillar; not used in DIARY.md before.

## Hook (frame 0)
"Adhoora address = ₹14,500 ka loss?" qualified for Shopify brands with 1,000 COD orders/month. Labelled Example.

## The calculation (worked EXAMPLE, labelled on screen)
Assumptions: 1,000 COD orders/month; 100 of them have an incomplete address; 50 of those 100 end as RTO; shipping ₹70 forward + ₹70 return = ₹140; ad cost ₹150 per order. Product and packing cost not counted.
- Pass 1: per RTO ₹140 + ₹150 = ₹290; 50 x ₹290 = ₹14,500 per month.
- Pass 2: shipping 50 x ₹140 = ₹7,000; ads 50 x ₹150 = ₹7,500; total ₹7,000 + ₹7,500 = ₹14,500 ✔

## The one fix
Shopify admin → Settings → Checkout → Customer information → "Address line 2 (apartment, unit, etc.)" → Required. Change its label to "Flat / house no. + landmark" in the checkout language settings.
Before (made-up example): "Near market, Jaipur". After: "Flat 12, Shiv Mandir ke paas, Jaipur".
Caveat (in the caption): a required field can stop some customers, so watch checkout completion. A required field also does not guarantee a correct address.

## Closing question
"Tumhara RTO kitna hai: 15%, 25% ya 35%+?" then "Day 11 kal."

## Spoken script
See captions.txt.

## Sources and assumptions
Setting and its options (Don't include / Optional / Required): Shopify Help Center, https://help.shopify.com/en/manual/checkout-settings/checkout-form-options
Label editing: Shopify Help Center, https://help.shopify.com/en/manual/checkout-settings/checkout-language (the exact field name for the label was seen only in community posts).
All order counts and costs are the example's assumptions. No courier named, no real numbers claimed, no OrderZup.

## Status
Approved in advance for this run.

## Voice notes
60 words. The raw voice was 35.6 s; pauses were shortened and tempo raised 1.17x (pitch kept, ffmpeg) before sync, giving about 27 s. Sync matched 100%. ₹14,500 (Example) is on screen from frame 0; the ledger total counts up at about 13 s. Check: no blocking problems; one pacing warning (calculation scene about 9.5 s), left as is because rows and a card keep appearing. Contact sheet reviewed.
