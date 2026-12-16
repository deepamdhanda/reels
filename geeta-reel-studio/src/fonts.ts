// Fonts that can show Devanagari and IAST letters such as ā, ṇ and ś. Remotion waits for them before rendering a frame.
// They are the same Google font files @remotion/google-fonts used to fetch, kept in public/fonts/ (made by
// `node tools/fetch-fonts.mjs`, SIL Open Font License) so renders and checks work on a slow or missing connection.
// The family names are unchanged, so every reel looks the same as before.
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import manifest from "../public/fonts/manifest.json";

type FontFile = { family: string; weight: string; subset: string; file: string; unicodeRange?: string };

const loadLocalFonts = () => {
  if (typeof document === "undefined" || typeof FontFace === "undefined") return;
  const handle = delayRender("Loading fonts from public/fonts", { timeoutInMilliseconds: 60000 });
  Promise.all(
    (manifest as FontFile[]).map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format("woff2")`, {
        weight: f.weight,
        style: "normal",
        display: "block",
        ...(f.unicodeRange ? { unicodeRange: f.unicodeRange } : {}),
      });
      (document.fonts as unknown as { add: (font: FontFace) => void }).add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => cancelRender(e));
};
loadLocalFonts();

export const FONTS = {
  Mukta: "Mukta",
  Hind: "Hind",
};

/** Serif used only for the Sanskrit of a shloka. */
export const SHLOKA_FONT = "Noto Serif Devanagari";

export type FontName = keyof typeof FONTS;
