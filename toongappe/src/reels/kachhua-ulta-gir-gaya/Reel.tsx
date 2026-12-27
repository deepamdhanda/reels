// Reel "kachhua-ulta-gir-gaya": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/kachhua-ulta-gir-gaya/scenes.json; pictures come from `npm run images -- kachhua-ulta-gir-gaya`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/kachhua-ulta-gir-gaya/captions.words.json";
import spec from "../../../projects/kachhua-ulta-gir-gaya/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/kachhua-ulta-gir-gaya/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="kachhua-ulta-gir-gaya" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
