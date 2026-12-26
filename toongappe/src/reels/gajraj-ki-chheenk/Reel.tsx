// Reel "gajraj-ki-chheenk": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/gajraj-ki-chheenk/scenes.json; pictures come from `npm run images -- gajraj-ki-chheenk`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/gajraj-ki-chheenk/captions.words.json";
import spec from "../../../projects/gajraj-ki-chheenk/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/gajraj-ki-chheenk/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="gajraj-ki-chheenk" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
