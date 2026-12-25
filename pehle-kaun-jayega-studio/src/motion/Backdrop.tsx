import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { HEIGHT, WIDTH } from "../layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const COUNT = 34;
const SPAN = HEIGHT + 120;

/** 0 in normal scenes and 1 during a calm range, with a soft fade at both edges. */
const calmLevel = (frame: number, ranges: readonly (readonly [number, number])[]) =>
  Math.max(0, ...ranges.map(([from, to]) => Math.min(interpolate(frame, [from - 15, from], [0, 1], clamp), interpolate(frame, [to, to + 15], [1, 0], clamp))));

/**
 * Always-moving layer behind the content: turning light rays and rising embers.
 * `calm` ranges (the recited shloka, heavy scenes) drop it to a quiet glow.
 */
export const MotionBackdrop: React.FC<{ calm?: readonly (readonly [number, number])[] }> = ({ calm = [] }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const quiet = calmLevel(frame, calm);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }} aria-hidden>
      <div
        style={{
          position: "absolute",
          left: WIDTH / 2 - 1300,
          top: 880 - 1300,
          width: 2600,
          height: 2600,
          transform: `rotate(${frame * 0.09}deg)`,
          opacity: 0.1 - 0.05 * quiet,
          background: `repeating-conic-gradient(${b.colors.gold} 0deg 7deg, transparent 7deg 24deg)`,
          maskImage: "radial-gradient(circle, black 0%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 62%)",
        }}
      />
      {Array.from({ length: COUNT }, (_, i) => {
        const speed = 0.9 + random(`s${i}`) * 2.2;
        const size = 4 + random(`r${i}`) * 9;
        const y = SPAN - ((random(`y${i}`) * SPAN + frame * speed) % SPAN) - 60;
        const x = random(`x${i}`) * WIDTH + Math.sin(frame / (28 + random(`w${i}`) * 30) + i) * 26;
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(frame / (14 + random(`t${i}`) * 18) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: b.colors.gold,
              boxShadow: `0 0 ${size * 2}px ${b.colors.gold}`,
              opacity: twinkle * (0.75 - 0.4 * quiet),
            }}
          />
        );
      })}
    </div>
  );
};
