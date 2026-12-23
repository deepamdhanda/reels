// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
// <new-reel-imports>

type Entry = { id: string; Component: React.FC<ReelProps>; durationInFrames: number; variants?: { suffix: string; props: ReelProps }[] };

export const REELS: Entry[] = [
  // <new-reel-entries>
];

export { PRESETS };
export type { Word };
