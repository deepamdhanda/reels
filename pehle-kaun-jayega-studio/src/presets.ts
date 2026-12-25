// Pehle Kaun Jayega? looks: road-sign green by night (`brand.ts`) and by day. Export names come from the engine.
import { brand, type Brand } from "./brand";

export const dhamakaNight: Brand = brand;

export const dhamakaDay: Brand = {
  colors: { bg: "#E3F6EF", bg2: "#9FE0C8", surface: "#FFFFFF", text: "#0C1F1C", onBg: "#0C1F1C", accent: "#C2185B", accent2: "#1257C0", gold: "#4E8A00" },
  font: "Mukta",
  radius: 28,
  shadow: true,
  handle: "@pehlekaunjayega",
};

export const PRESETS = { dhamakaNight, dhamakaDay };
