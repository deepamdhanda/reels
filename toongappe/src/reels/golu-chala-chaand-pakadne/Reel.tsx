// Reel "golu-chala-chaand-pakadne": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/golu-chala-chaand-pakadne/scenes.json; pictures come from `npm run images -- golu-chala-chaand-pakadne`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/golu-chala-chaand-pakadne/captions.words.json";
import spec from "../../../projects/golu-chala-chaand-pakadne/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/golu-chala-chaand-pakadne/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="golu-chala-chaand-pakadne" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
