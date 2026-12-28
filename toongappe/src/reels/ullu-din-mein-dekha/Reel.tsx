// Reel "ullu-din-mein-dekha": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/ullu-din-mein-dekha/scenes.json; pictures come from `npm run images -- ullu-din-mein-dekha`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/ullu-din-mein-dekha/captions.words.json";
import spec from "../../../projects/ullu-din-mein-dekha/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/ullu-din-mein-dekha/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="ullu-din-mein-dekha" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
