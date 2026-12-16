// Reel "sonu-sher-day2": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/sonu-sher-day2/scenes.json; pictures come from `npm run images -- sonu-sher-day2`.
// (The earlier text-only version is kept in projects/sonu-sher-day2/old/.)
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/sonu-sher-day2/captions.words.json";
import spec from "../../../projects/sonu-sher-day2/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/sonu-sher-day2/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="sonu-sher-day2" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
