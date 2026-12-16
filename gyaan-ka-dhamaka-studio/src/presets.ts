// Gyaan Ka Dhamaka looks. `brand.ts` is the first one.
import { brand, type Brand } from "./brand";

export const dhamakaNight: Brand = brand;

export const dhamakaDay: Brand = {
  colors: { bg: "#FFF3D6", bg2: "#FFC83D", surface: "#FFFFFF", text: "#121226", onBg: "#121226", accent: "#E8361A", accent2: "#6A2BEF", gold: "#F2A900" },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@gyaankadhamaka",
};

export const PRESETS = { dhamakaNight, dhamakaDay };
