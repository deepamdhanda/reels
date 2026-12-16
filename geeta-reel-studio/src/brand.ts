// ONE place to change the look. Every component re-skins itself from these values.
import type { FontName } from "./fonts";

export type Brand = {
  colors: {
    bg: string; // video background, top
    bg2: string; // video background, bottom (soft glow)
    surface: string; // cards and caption strip (parchment)
    text: string; // text on cards and captions
    onBg: string; // text directly on the background
    accent: string; // highlights and active caption keywords, must read on bg and surface
    accent2: string; // stickers
    gold: string; // mandala, diya, lotus and card trim
  };
  font: FontName; // see src/fonts.ts
  radius: number; // corner roundness in px
  shadow: boolean; // soft drop shadow under cards
  handle: string; // shown above the title and on the end card
};

export const brand: Brand = {
  colors: {
    bg: "#1C0A12",
    bg2: "#431222",
    surface: "#FBF1DC",
    text: "#2A1408",
    onBg: "#FBEFD5",
    accent: "#E0670F",
    accent2: "#B0261C",
    gold: "#E5B53B",
  },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@VasudevKiGita",
};
