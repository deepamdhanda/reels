// Background flute for every reel. To use a licensed recording you chose, put it in public/audio/,
// change `file`, and record its source and licence in public/audio/LICENCE.md.
// Set MUSIC to null for no background music.
// Pehle Kaun Jayega?: no music yet. The flute belongs to the Gita page's sound. Add an original or
// properly licensed track here (and record it in public/audio/LICENCE.md) before turning this on.
export const MUSIC: { file: string; underVoice: number; alone: number; fadeSec: number } | null = null;
// The Gita page used: { file: "audio/flute.wav", underVoice: 0.12, alone: 0.3, fadeSec: 1.2 }
