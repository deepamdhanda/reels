// ONE place to change the look. Every component re-skins itself from these values.
// Antariksh 3D: deep space navy, sun orange, star gold, ice blue.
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
    bg: "#03040F",
    bg2: "#14235A",
    surface: "#F4F7FF",
    text: "#0B1026",
    onBg: "#FFFFFF",
    accent: "#E85D0C",
    accent2: "#1C8FD1",
    gold: "#FFD24A",
  },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@antariksh3d",
};
