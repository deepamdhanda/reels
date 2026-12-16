// Three Gita looks. `brand.ts` is the first one. Copy another there to switch,
// or render a variant directly: npx remotion render Preview-ParchmentDawn
import { brand, type Brand } from "./brand";

export const diyaNight: Brand = brand;

export const parchmentDawn: Brand = {
  colors: { bg: "#F7E8C8", bg2: "#F2C98A", surface: "#FFF9EC", text: "#2A1408", onBg: "#3A1508", accent: "#B8460B", accent2: "#8E1D2C", gold: "#B98512" },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@VasudevKiGita",
};

export const yamunaBlue: Brand = {
  colors: { bg: "#071433", bg2: "#123A6B", surface: "#FBF4E2", text: "#10203F", onBg: "#F7F0DD", accent: "#D97706", accent2: "#A5281F", gold: "#EDBE4F" },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@VasudevKiGita",
};

export const PRESETS = { diyaNight, parchmentDawn, yamunaBlue };
