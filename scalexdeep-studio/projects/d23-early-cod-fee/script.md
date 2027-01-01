# Day 23 · d23-early-cod-fee · Real fee of early COD remittance (myth vs data)

**Myth:** "0.99% to chhoti si fee hai."
**Leak:** taking the fastest early COD plan every month when the cash isn't needed that fast.
**One fix:** if you don't need the money two days sooner, take the 4-day plan.

## Source
Shiprocket blog, "Introducing Early COD": https://www.shiprocket.in/blog/early-cod-by-shiprocket/ (read 2027-01-01)
- Delivery + 2 days 0.99%, + 3 days 0.69%, + 4 days 0.49% of the COD amount, GST included.
- The blog is the launch post, so current rates may differ. The screen says to check your own rate card.

## Example (assumption, not a real brand): ₹5,00,000 delivered COD a month
Solve 1:
- 2-day plan: 5,00,000 × 0.99% = ₹4,950 a month; × 12 = ₹59,400 a year
- 4-day plan: 5,00,000 × 0.49% = ₹2,450 a month; × 12 = ₹29,400 a year
- Saved: ₹59,400 − ₹29,400 = ₹30,000 a year

Solve 2:
- Fee gap 0.99% − 0.49% = 0.50%; 0.50% of 5,00,000 = ₹2,500 a month; × 12 = ₹30,000 a year
- 2,500 + 2,450 = 4,950 ✓; 30,000 + 29,400 = 59,400 ✓

## Spoken (voice.txt is the Devanagari version)
COD paisa jaldi chahiye? 0.99% fee, saal ke ₹59,400.
Example: ₹5 lakh mahina. 2 din wala plan, ₹4,950.
4 din wala, ₹2,450.
Fix: jaldi zaroori nahi, toh 4 din wala lo, saal ke ₹30,000 bache.
Kal: prepaid refund pe gateway fee? Follow karo.

Voice is tightened after generation (gaps trimmed, tempo raised) to stay under 24 s.

## On-screen question (about second 12)
Early COD lete ho? Kaunsa plan: 2, 3 ya 4 din?
