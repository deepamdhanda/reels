// Fonts that can show Devanagari and IAST letters such as ā, ṇ and ś. Remotion waits for them
// before rendering a frame (needs internet the first time).
import { loadFont as loadHind } from "@remotion/google-fonts/Hind";
import { loadFont as loadMukta } from "@remotion/google-fonts/Mukta";
import { loadFont as loadNotoSerifDevanagari } from "@remotion/google-fonts/NotoSerifDevanagari";

export const FONTS = {
  Mukta: loadMukta("normal", { weights: ["500", "700", "800"], subsets: ["devanagari", "latin", "latin-ext"] }).fontFamily,
  Hind: loadHind("normal", { weights: ["500", "700"], subsets: ["devanagari", "latin", "latin-ext"] }).fontFamily,
};

/** Serif used only for the Sanskrit of a shloka. */
export const SHLOKA_FONT = loadNotoSerifDevanagari("normal", { weights: ["500", "700"], subsets: ["devanagari"] }).fontFamily;

export type FontName = keyof typeof FONTS;
