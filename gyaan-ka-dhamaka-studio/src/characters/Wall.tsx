// Props for the Great Wall puzzle (c12). Decoration only (no data-el).
//   GreatWall (a long wall with watchtowers winding over green hills; little flags wave), Telescope (a small
//   telescope on a stand that tilts up and down), DottedTrail (a dashed line that draws itself between two points).
//   No people, no deities.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const INK = "#121226";
const STONE = "#D9C49A";
const STONE_SHADE = "#A88B5C";
const HILL = "#5DBB63";
const HILL_DARK = "#3F9A4E";
const SKY_HAZE = "#8FD0FF";

/** The Great Wall winding over hills, `size` wide (height about 0.62 × size). Flags on the towers wave. */
export const GreatWall: React.FC<{ size?: number }> = ({ size = 480 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const wave = Math.sin(frame / 6) * 4;
  // the wall's top edge follows this path; towers sit on it
  const path = "M0 92 C30 70 50 60 72 74 S110 104 132 84 S170 46 200 58";
  const towers: [number, number][] = [
    [22, 74],
    [72, 70],
    [132, 80],
    [182, 52],
  ];
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 200 124" aria-hidden style={{ overflow: "visible" }}>
      {/* back and front hills */}
      <path d="M0 80 Q40 40 90 70 T200 48 L200 124 L0 124 Z" fill={HILL_DARK} />
      <path d="M0 104 Q50 76 100 98 T200 86 L200 124 L0 124 Z" fill={HILL} stroke={INK} strokeWidth={2.5} />
      <path d="M10 18 q8 -6 16 0 t16 0" fill="none" stroke={SKY_HAZE} strokeWidth={2} opacity={0.6} />
      {/* the wall body: a thick stroke with a lighter top walk */}
      <path d={path} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d={path} fill="none" stroke={STONE_SHADE} strokeWidth={13} strokeLinecap="round" />
      <path d={path} fill="none" stroke={STONE} strokeWidth={7} strokeLinecap="round" transform="translate(0 -3)" />
      {/* battlements along the top */}
      <path d={path} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="3 4" transform="translate(0 -8)" />
      {towers.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 9} y={y - 24} width={18} height={26} fill={STONE} stroke={INK} strokeWidth={2.5} />
          <rect x={x - 11} y={y - 28} width={22} height={6} fill={STONE_SHADE} stroke={INK} strokeWidth={2.5} />
          <rect x={x - 3} y={y - 16} width={6} height={8} rx={3} fill={INK} />
          <line x1={x} y1={y - 28} x2={x} y2={y - 42} stroke={INK} strokeWidth={2} />
          <path d={`M${x} ${y - 42} Q${x + 7} ${y - 40 + wave / 2} ${x + 13} ${y - 41 + wave} L${x + 13} ${y - 34 + wave} Q${x + 7} ${y - 34 + wave / 2} ${x} ${y - 35} Z`} fill={i % 2 ? b.colors.gold : b.colors.accent} />
        </g>
      ))}
    </svg>
  );
};

/** A small telescope on a tripod, `size` wide. It slowly tilts as if searching the sky. */
export const Telescope: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const tilt = -28 + Math.sin(frame / 14) * 8;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible" }}>
      <path d="M50 58 L30 96 M50 58 L70 96 M50 58 L50 96" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <g transform={`rotate(${tilt} 50 56)`}>
        <rect x={22} y={48} width={58} height={16} rx={5} fill={b.colors.accent2} stroke={INK} strokeWidth={3} />
        <rect x={76} y={45} width={12} height={22} rx={3} fill={b.colors.gold} stroke={INK} strokeWidth={3} />
        <rect x={14} y={51} width={10} height={10} rx={2} fill={INK} />
      </g>
      <circle cx={50} cy={57} r={5} fill={b.colors.gold} stroke={INK} strokeWidth={2.5} />
    </svg>
  );
};

/** A dashed line from (x1,y1) to (x2,y2) in screen pixels that draws itself from frame `at` over `dur` frames. */
export const DottedTrail: React.FC<{ at: number; x1: number; y1: number; x2: number; y2: number; dur?: number }> = ({ at, x1, y1, x2, y2, dur = 30 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={b.colors.gold} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
      {p > 0 ? <circle cx={x} cy={y} r={12} fill={b.colors.gold} /> : null}
    </svg>
  );
};
