import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";

export type SfxName = "boom" | "clang" | "dhol" | "whoosh" | "riser" | "shankh" | "tick";

const LEVEL: Record<SfxName, number> = { boom: 0.8, clang: 0.5, dhol: 0.55, whoosh: 0.4, riser: 0.4, shankh: 0.45, tick: 0.3 };

/** Plays one original sound effect (made by `npm run sfx`) starting at a frame, usually a spoken word. */
export const Sfx: React.FC<{ name: SfxName; at: number; volume?: number }> = ({ name, at, volume }) => (
  <Sequence from={at} layout="none" name={`sfx ${name}`}>
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume ?? LEVEL[name]} />
  </Sequence>
);

/**
 * Camera shake and a colour flash on the given frames. Spread `style` on a wrapper around the scenes
 * and render `flash` as an overlay colour with that opacity. Off when `off` is true (the self-check).
 */
export const useImpact = (hits: number[], { off = false, power = 18 }: { off?: boolean; power?: number } = {}) => {
  const frame = useCurrentFrame();
  if (off) return { style: {} as React.CSSProperties, flash: 0 };
  let amount = 0;
  for (const hit of hits) {
    const age = frame - hit;
    if (age >= 0 && age < 12) amount = Math.max(amount, 1 - age / 12);
  }
  const x = Math.sin(frame * 2.7) * power * amount;
  const y = Math.cos(frame * 3.9) * power * amount;
  return {
    style: { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + 0.025 * amount).toFixed(4)})` } as React.CSSProperties,
    flash: amount * amount * 0.4,
  };
};
