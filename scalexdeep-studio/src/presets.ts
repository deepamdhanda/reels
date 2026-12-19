// Scale with Deep looks. `brand.ts` is the first one.
import { brand, type Brand } from "./brand";

export const ledgerNight: Brand = brand;

export const ledgerDay: Brand = {
  colors: { bg: "#F4F7F5", bg2: "#CFEFE2", surface: "#FFFFFF", text: "#0B1220", onBg: "#0B1220", accent: "#E5262B", accent2: "#00875F", gold: "#E0A400" },
  font: "Mukta",
  radius: 24,
  shadow: true,
  handle: "@scalexdeep",
};

export const PRESETS = { ledgerNight, ledgerDay };
