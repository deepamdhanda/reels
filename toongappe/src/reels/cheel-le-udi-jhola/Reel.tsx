// Reel "cheel-le-udi-jhola": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/cheel-le-udi-jhola/scenes.json; pictures come from `npm run images -- cheel-le-udi-jhola`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/cheel-le-udi-jhola/captions.words.json";
import spec from "../../../projects/cheel-le-udi-jhola/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/cheel-le-udi-jhola/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="cheel-le-udi-jhola" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
