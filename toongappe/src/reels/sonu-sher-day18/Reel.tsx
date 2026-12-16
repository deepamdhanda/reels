// Reel "sonu-sher-day18": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/sonu-sher-day18/scenes.json; pictures come from `npm run images -- sonu-sher-day18`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/sonu-sher-day18/captions.words.json";
import spec from "../../../projects/sonu-sher-day18/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/sonu-sher-day18/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="sonu-sher-day18" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
