# Shloka sources and verification

Text in `src/shlokas/library.ts` was compared on 2026-11-06 using the raw text of these pages:

- **Vedabase:** https://vedabase.io/en/library/bg/ (full verse and transliteration)
- **Holy Bhagavad Gita:** https://www.holy-bhagavad-gita.org/ (full verse)
- **IIT Kanpur Gita Supersite:** https://heritage.iitk.ac.in/gitasupersite/ (only the first line was readable automatically)
- **Open dataset:** https://github.com/gita/gita (`data/verse.json`; it closely follows the IIT Kanpur spellings, so it may not be fully independent)

## Choices made

Where editions use different standard spellings, the meaning does not change and one form was chosen:

| Verse | Used | Also seen |
|---|---|---|
| 2.62 | सञ्जायते | संजायते |
| 2.63 | संमोहः | सम्मोहः |
| 4.7 | तदात्मानं | तदाऽऽत्मानं |
| 4.8 | सम्भवामि | संभवामि |
| 6.5 | आत्मनात्मानं | आत्मनाऽऽत्मानं |

## Week 1 verses added on 2026-11-06

2.3, 2.7, 2.40, 2.48, 2.50, 2.70, 3.21, 3.35, 5.18, 6.17, 6.34, 6.35, 17.15 and 18.63 were compared by program using the raw page text. Holy Bhagavad Gita and Vedabase matched letter for letter on all 14, and the text was copied into the library by program. Each card was then read in a `ShlokaProof` frame. The transliteration comes from the open dataset and was converted to IAST by program.

The open dataset differs in three verses:

| Verse | Used | Dataset has | Note |
|---|---|---|---|
| 2.7 | धर्मसम्मूढचेताः | धर्मसंमूढचेताः | Spelling variant |
| 2.7 | निश्चितं | निश्िचतं | Dataset typo |
| 5.18 | सम्पन्ने | संपन्ने | Spelling variant |
| 6.35 | चलम् | चलं | Dataset form differs at the line end |

## 3.37 added on 2026-12-03 (Make next)

Compared by program using the raw page text of Vedabase and Holy Bhagavad Gita. After normalising, both matched letter for letter, and the text was copied into the library by program. The transliteration is Vedabase's IAST. The open dataset could not be reached (timeout), so only two sources were used. Read the card in a `ShlokaProof` frame before the reel that uses it.

| Source quirk | Normalised to |
|---|---|
| Vedabase has an invisible joiner (U+200D) inside समुद्भ‍वः | समुद्भवः |
| Holy Bhagavad Gita types a colon (समुद्भव:) | visarga (ः) |

## 3.38 added on 2026-12-07 (Make next)

Compared by program using the raw page text of Vedabase, Holy Bhagavad Gita and the open dataset. Line 1 matched letter for letter on Vedabase and Holy Bhagavad Gita (the dataset writes यथाऽऽदर्शो, a spelling variant). Line 2 was copied by program from Holy Bhagavad Gita; the dataset agrees. The transliteration is Vedabase's IAST. Added as tomorrow's verse for the closing question of `d8v1-dushman-3-37`. Read the card in a `ShlokaProof` frame before the reel that uses it.

## 3.41 added on 2026-12-09 (Make next)

Compared by program using the raw page text of Vedabase and Holy Bhagavad Gita. After removing invisible joiners and the verse number, both lines matched letter for letter, and the text was copied into the library by program. The transliteration is Vedabase's IAST. Added as tomorrow's verse for the closing question of `d8v2-dhuaan-3-38`. Read the card in a `ShlokaProof` frame before the reel that uses it.

## 3.42 added on 2026-12-09 (Make next)

Compared by program using the raw page text of Vedabase and Holy Bhagavad Gita. After normalising (Holy Bhagavad Gita types a colon for visarga; Vedabase's verse number and dandas removed), both lines matched letter for letter, and the text was copied into the library by program. The transliteration is Vedabase's IAST. Added as tomorrow's verse for the closing question of `d8v3-indriyan-3-41`. The verse says only "saḥ" for what is beyond the intellect; the "(aatma)" in `meaningHi` is the common reading (both sources translate it as the soul) and is bracketed as interpretation. Read the card in a `ShlokaProof` frame before the reel that uses it.

## 3.43 added on 2026-12-11 (Make next)

Compared by program using the raw page text of Vedabase and Holy Bhagavad Gita. After normalising (Holy Bhagavad Gita types a colon for visarga in बुद्धेः; verse numbers and dandas removed), both lines matched letter for letter, and the text was copied into the library by program. The transliteration is Vedabase's IAST, joined into two lines. `meaningHi`/`meaningEn` are this project's own paraphrase; "(aatma)" is bracketed as the common reading, and "ātmānam ātmanā" is read differently by traditions (see the library note). Added as tomorrow's verse for the closing question of `d9v1-seedhi-3-42`. Read the card in a `ShlokaProof` frame before the reel that uses it.

## 4.1 added on 2026-12-16 (Make next)

Compared by program using the raw page text of Vedabase and Holy Bhagavad Gita. After normalising (speaker line "श्रीभगवानुवाच" dropped; Holy Bhagavad Gita's "|" and both sites' verse numbers and dandas removed), both lines matched letter for letter, and the text was copied into the library by program. The transliteration follows Vedabase's IAST, joined into two lines. `meaningHi`/`meaningEn` are this project's own paraphrase; both sources gloss Vivasvan as the sun-god, so the library says "Vivasvan (Surya)". Added as tomorrow's verse for the closing question of `d9v2-mahabaho-3-43`. The card was read in a `ShlokaProof` frame on 2026-12-16 and displays correctly.

## Source errors found and not copied

| Verse | Error | Correct | Source with the error |
|---|---|---|---|
| 2.20 | नायं, breaking the line's sandhi | कदाचि-न्नायं | Holy Bhagavad Gita |
| 4.8 | साधुनां | साधूनां | Vedabase |
| 4.8 | धर्मसंस्थानार्थाय | धर्मसंस्थापनार्थाय | Vedabase |
| 18.66 | अहं त्वा | अहं त्वां | Open dataset |
| 3.38 | तेनेदमावृत्तम् | तेनेदमावृतम् (Vedabase's own IAST says āvṛtam) | Vedabase |

Some sources also type a plain colon (:) in place of visarga (ः). The library always uses visarga.

## Still needs a human

- A Sanskrit-literate person has not proofread this library. Have one review it before relying on it publicly.
- `meaningHi` and `meaningEn` are this project's own paraphrases. They are not scholarly translations, and they need the same review.
