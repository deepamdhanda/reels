// Reel "chuhiya-sher-ka-bachcha": photo-animation version. Scenes, pictures, music and sound effects are data in
// projects/chuhiya-sher-ka-bachcha/scenes.json; pictures come from `npm run images -- chuhiya-sher-ka-bachcha`.
import React from "react";
import { brand as myBrand } from "../../brand";
import { PhotoReel, ReelFrame, type PhotoSpec, type ReelProps } from "../../components";
import { timing } from "../../timing";
import words from "../../../public/reels/chuhiya-sher-ka-bachcha/captions.words.json";
import spec from "../../../projects/chuhiya-sher-ka-bachcha/scenes.json";

export const t = timing(words);
export const AUDIO = "reels/chuhiya-sher-ka-bachcha/vo.wav";
export const durationInFrames = t.duration();

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
    <PhotoReel id="chuhiya-sher-ka-bachcha" spec={spec as PhotoSpec} words={words} probe={probe} />
  </ReelFrame>
);
