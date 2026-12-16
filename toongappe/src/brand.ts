// ONE place to make the kit yours. Change these values and every component
// (title, card, number, sticker, captions, end card, mascot) re-skins itself.
import type { FontName } from "./fonts";

export type Brand = {
  colors: {
    bg: string; // video background
    surface: string; // cards and caption strip
    text: string; // main text
    accent: string; // highlights, big numbers, active caption word, mascot body
    accent2: string; // stickers and small details
  };
  font: FontName; // see src/fonts.ts
  radius: number; // corner roundness in px (0 = sharp)
  shadow: boolean; // soft drop shadow under cards
  handle: string; // shown above the title and on the end card
};

// Toongappe look: colours pulled from the monkey logo (brand/profile.png).
// Dark teal night background so the dramatic stories pop, bright caption
// yellow (#FFE600, per the viral playbook) and the monkey's orange.
export const brand: Brand = {
  colors: {
    bg: "#071E28", // deep teal night (logo ring, darkened)
    surface: "#0E3B4D", // logo teal, for cards and the caption strip
    text: "#FFFFFF",
    accent: "#FFE600", // caption yellow, big words, mascot body
    accent2: "#FF8A1F", // monkey orange, stickers
  },
  font: "Baloo2",
  radius: 28,
  shadow: true,
  handle: "@toongappe",
};
