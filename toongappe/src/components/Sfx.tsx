import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export type SfxName = "boom" | "clang" | "dhol" | "whoosh" | "riser" | "shankh" | "roar" | "trumpet" | "pop" | "boing" | "sparkle" | "steps" | "ding" | "tick";

const LEVEL: Record<SfxName, number> = { boom: 0.7, clang: 0.45, dhol: 0.5, whoosh: 0.35, riser: 0.35, shankh: 0.4, roar: 0.6, trumpet: 0.45, pop: 0.4, boing: 0.4, sparkle: 0.35, steps: 0.6, ding: 0.35, tick: 0.3 };

/** Plays one original sound effect (made by `npm run sfx`) from a frame, usually a spoken word. */
export const Sfx: React.FC<{ name: SfxName; at: number; volume?: number }> = ({ name, at, volume }) => (
  <Sequence from={Math.max(0, at)} layout="none" name={`sfx ${name}`}>
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume ?? LEVEL[name]} />
  </Sequence>
);
