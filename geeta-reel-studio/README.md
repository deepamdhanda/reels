# Geeta Reel Studio

Makes vertical Bhagavad Gita reels with Claude Code: verified shlokas, script, voice, word-synced captions, a sacred visual theme, background flute, render and self-check.

Adapted from Reel Studio Kit (MIT licence, see `LICENSE`).

## Start

Open this folder in Claude Code and type one line:

```
geeta reel banao: krodh par kaabu
```

Claude picks a verse, writes the script, and **stops for your approval** before making anything.

## What is included

- **9 checked shlokas** (2.14, 2.20, 2.47, 2.62, 2.63, 4.7, 4.8, 6.5, 18.66), with Devanagari, transliteration and plain meanings. See `SOURCES.md`.
- **Shloka cards** that always show the chapter and verse. Reels refer to a verse by id, so it cannot be mistyped.
- **Sacred theme:** turning mandala, a diya whose flame follows the voice, lotus dividers, and Devanagari fonts.
- **3 looks:** Diya Night (default), Parchment Dawn, Yamuna Blue.
- **Background flute** that loops quietly and fades in and out.
- **Self-check** of every frame, plus a contact sheet.

## Before you publish

- **Handle:** the page is @VasudevKiGita, set in `src/brand.ts`.
- **Shlokas:** have someone who reads Sanskrit review `src/shlokas/library.ts` and the meanings. They were compared across sources, but no scholar has proofread them.
- **Voice:** listen to it. AI voices often mispronounce Sanskrit, and your own voice may be the best choice.
- **Flute:** the default melody is synthesised, not a real player. To use a real recording, choose a licensed track and follow `public/audio/LICENCE.md`.

## Setup

```bash
npm install
npm run setup:captions
```

Add voice keys to `.env` yourself if you use an AI voice. See `.env.example`.

## Commands

See `CLAUDE.md`.
