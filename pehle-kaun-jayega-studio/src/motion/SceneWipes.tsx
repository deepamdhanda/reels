import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { WIDTH } from "../layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WIPE = 14;
const GLOW = 24;

/**
 * Scene changes. `cuts` get a fast diagonal wipe that hides the cut.
 * `soft` gets a slow gold glow, for going into and out of the recited shloka.
 * Place it under the captions so the words stay readable.
 */
export const SceneWipes: React.FC<{ cuts?: readonly number[]; soft?: readonly number[] }> = ({ cuts = [], soft = [] }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const cut = cuts.find((c) => frame >= c - WIPE / 2 && frame <= c + WIPE / 2);
  const glow = soft.find((c) => Math.abs(frame - c) <= GLOW / 2);
  return (
    <>
      {cut !== undefined ? (
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: -60,
            bottom: -60,
            width: WIDTH * 1.7,
            left: interpolate(frame, [cut - WIPE / 2, cut + WIPE / 2], [-WIDTH * 1.95, WIDTH * 1.25], { ...clamp, easing: Easing.inOut(Easing.cubic) }),
            transform: "skewX(-12deg)",
            background: b.colors.accent2,
            borderLeft: `34px solid ${b.colors.gold}`,
            borderRight: `34px solid ${b.colors.accent}`,
          }}
        />
      ) : null}
      {glow !== undefined ? (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 45%, ${b.colors.gold} 0%, transparent 72%)`,
            opacity: interpolate(Math.abs(frame - glow), [0, GLOW / 2], [0.6, 0], clamp),
          }}
        />
      ) : null}
    </>
  );
};
