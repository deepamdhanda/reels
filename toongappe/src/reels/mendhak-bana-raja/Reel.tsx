// Reel "mendhak-bana-raja": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/mendhak-bana-raja/scenes.json; pictures come from `npm run images -- mendhak-bana-raja`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/mendhak-bana-raja/captions.words.json";
import spec from "../../../projects/mendhak-bana-raja/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/mendhak-bana-raja/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="mendhak-bana-raja" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
