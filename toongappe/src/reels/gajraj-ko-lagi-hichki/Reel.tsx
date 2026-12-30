// Reel "gajraj-ko-lagi-hichki": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/gajraj-ko-lagi-hichki/scenes.json; pictures come from `npm run images -- gajraj-ko-lagi-hichki`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/gajraj-ko-lagi-hichki/captions.words.json";
import spec from "../../../projects/gajraj-ko-lagi-hichki/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/gajraj-ko-lagi-hichki/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="gajraj-ko-lagi-hichki" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
