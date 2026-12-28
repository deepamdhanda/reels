// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as preview from "./preview/Reel";
import * as r_r1_teen_gaadi from "./r1-teen-gaadi/Reel";
import * as r_r2_ulta_trikon from "./r2-ulta-trikon/Reel";
import * as r_r3_gol_chakkar from "./r3-gol-chakkar/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  { id: "Preview", Component: preview.Reel, durationInFrames: preview.durationInFrames, variants: [{ suffix: "Day", props: { brand: PRESETS.dhamakaDay } }] },
  { id: "r1-teen-gaadi", Component: r_r1_teen_gaadi.Reel, durationInFrames: r_r1_teen_gaadi.durationInFrames },
  { id: "r2-ulta-trikon", Component: r_r2_ulta_trikon.Reel, durationInFrames: r_r2_ulta_trikon.durationInFrames },
  { id: "r3-gol-chakkar", Component: r_r3_gol_chakkar.Reel, durationInFrames: r_r3_gol_chakkar.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
