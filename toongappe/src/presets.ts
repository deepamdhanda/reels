// Toongappe looks plus three neutral ones. Copy one into src/brand.ts as a starting point,
// or render a preset directly: npx remotion render Demo-BoldDark
import type { Brand } from "./brand";

export const cleanLight: Brand = {
  colors: { bg: "#F5F5F2", surface: "#FFFFFF", text: "#14161A", accent: "#2B6CF6", accent2: "#12B886" },
  font: "Inter",
  radius: 32,
  shadow: true,
  handle: "@toongappe",
};

export const boldDark: Brand = {
  colors: { bg: "#0D0F14", surface: "#1B1F29", text: "#F4F5F7", accent: "#F5C518", accent2: "#38D6E8" },
  font: "SpaceGrotesk",
  radius: 12,
  shadow: false,
  handle: "@toongappe",
};

export const softPastel: Brand = {
  colors: { bg: "#FBF3EC", surface: "#FFFFFF", text: "#2A2433", accent: "#E8590C", accent2: "#7C5CFC" },
  font: "Nunito",
  radius: 44,
  shadow: true,
  handle: "@toongappe",
};

// Main look: dark teal + caption yellow + monkey orange, rounded Baloo 2 (matches src/brand.ts).
export const toongappeNight: Brand = {
  colors: { bg: "#071E28", surface: "#0E3B4D", text: "#FFFFFF", accent: "#FFE600", accent2: "#FF8A1F" },
  font: "Baloo2",
  radius: 28,
  shadow: true,
  handle: "@toongappe",
};

// Threat / spooky scenes: near-black with danger red highlights.
export const toongappeDanger: Brand = {
  colors: { bg: "#0A0A12", surface: "#1C1426", text: "#FFFFFF", accent: "#FFE600", accent2: "#FF3B30" },
  font: "Baloo2",
  radius: 28,
  shadow: true,
  handle: "@toongappe",
};

// Funny / daytime stories: warm sunny jungle.
export const toongappeSunny: Brand = {
  colors: { bg: "#FFF4D6", surface: "#FFFFFF", text: "#1A1A1A", accent: "#FF8A1F", accent2: "#0E7490" },
  font: "Baloo2",
  radius: 36,
  shadow: true,
  handle: "@toongappe",
};

export const PRESETS = { toongappeNight, toongappeDanger, toongappeSunny, cleanLight, boldDark, softPastel };
