// Reel "bandar-shikari-ki-topi": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/bandar-shikari-ki-topi/scenes.json; pictures come from `npm run images -- bandar-shikari-ki-topi`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/bandar-shikari-ki-topi/captions.words.json";
import spec from "../../../projects/bandar-shikari-ki-topi/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/bandar-shikari-ki-topi/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="bandar-shikari-ki-topi" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
