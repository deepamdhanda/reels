// ONE place to change the look. Every component re-skins itself from these values.
// Scale with Deep (@scalexdeep): D2C money-leak teardowns. Dark ledger slate, loss red, profit green.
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
    bg: "#0B1220",
    bg2: "#0F3D2E",
    surface: "#F7FAF7",
    text: "#0B1220",
    onBg: "#FFFFFF",
    accent: "#FF3B3B",
    accent2: "#00B37E",
    gold: "#FFC83D",
  },
  font: "Mukta",
  radius: 24,
  shadow: true,
  handle: "@scalexdeep",
};
