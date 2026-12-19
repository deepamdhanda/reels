// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as preview from "./preview/Reel";
import * as r_d1_rto_30 from "./d1-rto-30/Reel";
import * as r_d2_cod_late from "./d2-cod-late/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  { id: "Preview", Component: preview.Reel, durationInFrames: preview.durationInFrames, variants: [{ suffix: "Day", props: { brand: PRESETS.ledgerDay } }] },
  { id: "d1-rto-30", Component: r_d1_rto_30.Reel, durationInFrames: r_d1_rto_30.durationInFrames },
  { id: "d2-cod-late", Component: r_d2_cod_late.Reel, durationInFrames: r_d2_cod_late.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
