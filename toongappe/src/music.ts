// Background music for photo reels: original loops made by `npm run music` (no licence needed).
// A reel picks one in projects/<id>/scenes.json ("music": "playful" | "adventure" | null).
export type MusicName = "playful" | "adventure";
export const MUSIC_FILES: Record<MusicName, string> = { playful: "audio/music-playful.wav", adventure: "audio/music-adventure.wav" };
/** Volume while the voice is speaking, and the fade at both ends (seconds). */
export const MUSIC_LEVEL = { underVoice: 0.13, fadeSec: 1.2 };
