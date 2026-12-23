import React from "react";
import { useCurrentFrame } from "remotion";

/** Slowly turning comic-style burst: rays, a dotted ring and sparks. Decoration only, like the mandala. */
export const Burst: React.FC<{ color: string; size?: number; opacity?: number }> = ({ color, size = 1500, opacity = 0.14 }) => {
  const frame = useCurrentFrame();
  const spin = frame * 0.12;
  return (
    <svg width={size} height={size} viewBox="-500 -500 1000 1000" style={{ opacity }} aria-hidden>
      <g transform={`rotate(${spin})`}>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 20})`} d="M-14 -120 L0 -480 L14 -120 Z" fill={color} />
        ))}
      </g>
      <g transform={`rotate(${-spin * 1.5})`}>
        {Array.from({ length: 36 }, (_, i) => (
          <circle key={i} transform={`rotate(${i * 10})`} cx={0} cy={-200} r={i % 3 ? 4 : 8} fill={color} />
        ))}
      </g>
      <circle r={110} fill="none" stroke={color} strokeWidth={6} />
    </svg>
  );
};
