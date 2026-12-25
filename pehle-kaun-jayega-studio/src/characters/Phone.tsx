// Props for the Cleopatra puzzle (c18). Decoration only (no data-el).
//   Smartphone: a generic touchscreen phone (no logo, no brand), with a glowing screen, app tiles that
//   twinkle and a soft halo. It floats gently.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const BODY = "#1A1A2E";
const EDGE = "#C9CCD6";
const SCREEN = "#2B5FD9";
const SCREEN_LIGHT = "#5FA8FF";
const TILES = ["#FF6B5B", "#3DD68C", "#FFC93C", "#B07CFF", "#FFFFFF", "#4FD1E8"];

/** A smartphone `size` tall (width = size × 0.52). */
export const Smartphone: React.FC<{ size?: number }> = ({ size = 300 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 14) * 6;
  const halo = 0.35 + Math.sin(frame / 8) * 0.12;
  return (
    <svg width={size * 0.52} height={size} viewBox="0 0 104 200" aria-hidden style={{ overflow: "visible", transform: `translateY(${float}px)` }}>
      <ellipse cx={52} cy={100} rx={74} ry={110} fill={b.colors.gold} opacity={halo * 0.45} />
      <rect x={4} y={4} width={96} height={192} rx={16} fill={EDGE} />
      <rect x={8} y={8} width={88} height={184} rx={13} fill={BODY} />
      <defs>
        <linearGradient id="phoneScreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={SCREEN_LIGHT} />
          <stop offset="1" stopColor={SCREEN} />
        </linearGradient>
      </defs>
      <rect x={13} y={20} width={78} height={160} rx={6} fill="url(#phoneScreen)" />
      <rect x={40} y={11} width={24} height={4} rx={2} fill="#3A3A52" />
      {TILES.flatMap((c, i) =>
        [0, 1].map((r) => {
          const k = i + r * 6;
          const x = 20 + (k % 4) * 17;
          const y = 32 + Math.floor(k / 4) * 20;
          const tw = 0.75 + 0.25 * Math.sin(frame / 6 + k);
          return <rect key={k} x={x} y={y} width={13} height={13} rx={3.5} fill={TILES[(i + r * 2) % TILES.length]} opacity={tw} />;
        }),
      )}
      {/* a shine sweeping across the glass */}
      <clipPath id="phoneGlass">
        <rect x={13} y={20} width={78} height={160} rx={6} />
      </clipPath>
      <g clipPath="url(#phoneGlass)">
        <path d={`M${13 + ((frame * 2) % 160) - 40} 20 l20 0 l-40 160 l-20 0 Z`} fill="#FFFFFF" opacity={0.12} />
      </g>
    </svg>
  );
};
