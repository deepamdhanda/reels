// ONE place to change the look. Every component re-skins itself from these values.
// Pehle Kaun Jayega?: road-sign green, signal pink, sign blue and a "go" lime.
import type { FontName } from "./fonts";

export type Brand = {
  colors: {
    bg: string; // video background, top
    bg2: string; // video background, glow
    surface: string; // cards and caption strip
    text: string; // text on cards and captions
    onBg: string; // text directly on the background
    accent: string; // highlights and active caption keywords, must read on bg and surface
    accent2: string; // stickers
    gold: string; // sparks, trims, burst lines
  };
  font: FontName; // see src/fonts.ts
  radius: number; // corner roundness in px
  shadow: boolean; // soft drop shadow under cards
  handle: string; // shown on the end card
};

export const brand: Brand = {
  colors: {
    bg: "#062A26",
    bg2: "#0F6B57",
    surface: "#F3FBF8",
    text: "#0C1F1C",
    onBg: "#FFFFFF",
    accent: "#D6246E",
    accent2: "#1565D8",
    gold: "#B8F23A",
  },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@pehlekaunjayega",
};
