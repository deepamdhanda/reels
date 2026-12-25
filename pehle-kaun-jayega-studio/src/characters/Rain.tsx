// Props for the "geela" riddle (c22). Decoration only (no data-el).
//   Umbrella:   an open cartoon umbrella with scalloped canopy and a J handle; it sways and drips.
//   Towel:      a hanging striped towel with a fringe; `drip` drops fall from its hem.
//   RainShower: slanted rain streaks falling across a band (full width). Place it absolutely.
//   Puddle:     a flat puddle with spreading ripples.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

const INK = "#121226";
const RAIN = "#6FB7E8";
const RED = "#E5484D";
const GOLD = "#F7C948";
const TOWEL = "#2BB3A3";
const TOWEL_DARK = "#1F8C80";
const STRIPE = "#F2F7FC";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Falling drops under a point: `count` drops spaced out in time. */
const Drips: React.FC<{ xs: number[]; y: number; fall: number; speed?: number }> = ({ xs, y, fall, speed = 2.4 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {xs.map((x, i) => {
        const d = (frame * speed + i * 29) % fall;
        return <path key={i} d={`M${x} ${y + d} q-6 10 0 14 q6 -4 0 -14 Z`} fill={RAIN} opacity={1 - d / fall} />;
      })}
    </>
  );
};

/** An open umbrella `size` wide (height about 1.05 × size). */
export const Umbrella: React.FC<{ size?: number; drip?: boolean }> = ({ size = 260, drip = true }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 14) * 4;
  return (
    <svg width={size} height={size * 1.05} viewBox="0 0 200 210" aria-hidden style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 100 200)`}>
        <path d="M100 40 L100 176 Q100 196 84 196 Q70 196 70 182" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M10 92 Q100 -20 190 92 Z" fill={RED} />
        <path d="M100 18 Q70 40 64 92 L100 92 Z" fill={GOLD} />
        <path d="M100 18 Q130 40 136 92 L100 92 Z" fill={GOLD} />
        <path d="M10 92 Q28 78 46 92 Q64 78 82 92 Q100 78 118 92 Q136 78 154 92 Q172 78 190 92" fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={4} />
        <circle cx={100} cy={16} r={6} fill={INK} />
        {drip ? <Drips xs={[14, 186]} y={96} fall={70} /> : null}
      </g>
    </svg>
  );
};

/** A hanging towel `size` tall (width about 0.75 × size). */
export const Towel: React.FC<{ size?: number; drip?: boolean }> = ({ size = 260, drip = false }) => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 16) * 2.5;
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 150 200" aria-hidden style={{ overflow: "visible" }}>
      <rect x={6} y={10} width={138} height={10} rx={5} fill="#8A6A4A" />
      <g transform={`rotate(${swing} 75 16)`}>
        <path d="M18 16 L132 16 L136 172 Q75 180 14 172 Z" fill={TOWEL} />
        <path d="M18 16 L40 16 L36 174 L14 172 Z" fill={TOWEL_DARK} opacity={0.5} />
        <rect x={16} y={120} width={120} height={10} fill={STRIPE} />
        <rect x={16} y={138} width={120} height={6} fill={STRIPE} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={20 + i * 10} y1={174} x2={20 + i * 10} y2={186} stroke={TOWEL_DARK} strokeWidth={3} strokeLinecap="round" />
        ))}
        {drip ? <Drips xs={[40, 80, 115]} y={186} fall={60} speed={1.8} /> : null}
      </g>
    </svg>
  );
};

/** Slanted rain across a 1080-wide band `height` tall, starting at `top`. Fades in at `at`. */
export const RainShower: React.FC<{ top: number; height: number; at: number; count?: number }> = ({ top, height, at, count = 46 }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame - at, [0, 8], [0, 1], clamp);
  return (
    <svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} aria-hidden style={{ position: "absolute", left: 0, top, opacity: fade * 0.75 }}>
      {Array.from({ length: count }, (_, i) => {
        const x = (i * 211) % 1080;
        const speed = 14 + (i % 4) * 3;
        const y = ((i * 97 + frame * speed) % (height + 60)) - 60;
        return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke={RAIN} strokeWidth={4} strokeLinecap="round" opacity={0.55 + (i % 3) * 0.15} />;
      })}
    </svg>
  );
};

/** A puddle `width` wide with ripples spreading out. */
export const Puddle: React.FC<{ width?: number }> = ({ width = 600 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={width * 0.22} viewBox="0 0 300 66" aria-hidden style={{ overflow: "visible" }}>
      <ellipse cx={150} cy={33} rx={148} ry={30} fill={RAIN} opacity={0.45} />
      {[0, 1, 2].map((i) => {
        const p = ((frame + i * 20) % 60) / 60;
        const cx = [90, 170, 230][i];
        return <ellipse key={i} cx={cx} cy={34} rx={6 + p * 36} ry={2 + p * 8} fill="none" stroke={STRIPE} strokeWidth={2} opacity={1 - p} />;
      })}
    </svg>
  );
};
