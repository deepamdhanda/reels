// Reel "golu-jaadui-aam": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/golu-jaadui-aam/scenes.json; pictures come from `npm run images -- golu-jaadui-aam`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/golu-jaadui-aam/captions.words.json";
import spec from "../../../projects/golu-jaadui-aam/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/golu-jaadui-aam/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="golu-jaadui-aam" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
