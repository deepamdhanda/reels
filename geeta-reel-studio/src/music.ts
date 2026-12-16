// Background flute for every reel. To use a licensed recording you chose, put it in public/audio/,
// change `file`, and record its source and licence in public/audio/LICENCE.md.
// Set MUSIC to null for no background music.
export const MUSIC: { file: string; underVoice: number; alone: number; fadeSec: number } | null = {
  file: "audio/flute.wav", // original melody made by `npm run flute`
  underVoice: 0.12, // volume while there is a voiceover
  alone: 0.3, // volume with no voiceover (preview)
  fadeSec: 1.2,
};
