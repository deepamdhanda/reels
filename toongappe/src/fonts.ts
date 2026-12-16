// Google fonts, loaded once. Remotion waits for them before it renders a frame
// (needs internet the first time). Want another font? Import it the same way from
// "@remotion/google-fonts/<FontName>" (list: https://www.remotion.dev/docs/google-fonts)
// and add it to FONTS.
import { loadFont as loadBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

export const FONTS = {
  Inter: loadInter("normal", { weights: ["400", "600", "800"], subsets: ["latin"] }).fontFamily,
  SpaceGrotesk: loadSpaceGrotesk("normal", { weights: ["400", "600", "700"], subsets: ["latin"] }).fontFamily,
  // Rounded, ultra-bold, kid-friendly; also covers Devanagari for Hindi text.
  Baloo2: loadBaloo2("normal", { weights: ["500", "700", "800"], subsets: ["latin", "devanagari"] }).fontFamily,
  Nunito: loadNunito("normal", { weights: ["400", "600", "800"], subsets: ["latin"] }).fontFamily,
};

export type FontName = keyof typeof FONTS;
