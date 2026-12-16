// ONE place to change the look. Every component re-skins itself from these values.
// Gyaan Ka Dhamaka: an "explosion of knowledge". Deep navy night, blast orange, spark yellow.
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
    bg: "#0A0F2C",
    bg2: "#2B1C72",
    surface: "#FFF7E6",
    text: "#121226",
    onBg: "#FFFFFF",
    accent: "#FF4D2E",
    accent2: "#7A3CFF",
    gold: "#FFC83D",
  },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@gyaankadhamaka",
};
