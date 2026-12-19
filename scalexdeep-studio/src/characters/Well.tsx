// Props for the snail-in-the-well puzzle (c10). Decoration only (no data-el).
//   Snail (a cartoon snail that crawls and blinks), Well (a cut-away well with a metre scale and the snail on its wall),
//   SkyBadge (a sun or a moon that swaps), DayTile (a tear-off calendar page with a number).
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const INK = "#121226";
const SHELL = "#FF9E3D";
const SHELL_DARK = "#D9681A";
const BODY = "#9BE36B";
const BODY_DARK = "#5FB23A";
const BRICK = "#B5653C";
const BRICK_DARK = "#8A4526";
const SHAFT = "#1B1440";
const WATER = "#3E8EDB";
const GRASS = "#5DBB63";
const SUN = "#FFC83D";
const MOON = "#E9E4FF";
const NIGHT = "#2B1C72";

/** A cartoon snail facing right, `size` wide. `crawl` makes the body stretch and squash. */
export const Snail: React.FC<{ size?: number; crawl?: boolean; sleepy?: boolean }> = ({ size = 160, crawl = true, sleepy = false }) => {
  const frame = useCurrentFrame();
  const s = crawl ? Math.sin(frame / 5) * 4 : 0;
  const blink = frame % 70 < 4 || sleepy;
  const eye = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      {blink ? <line x1={x - 6} y1={y} x2={x + 6} y2={y} stroke={INK} strokeWidth={3} strokeLinecap="round" /> : <circle cx={x + 2} cy={y} r={4} fill={INK} />}
    </g>
  );
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 200 140" aria-hidden style={{ overflow: "visible" }}>
      <path d={`M10 124 Q${60 - s} 104 ${150 + s} 106 Q178 108 178 122 Q178 132 160 132 L18 132 Q6 132 10 124 Z`} fill={BODY} stroke={INK} strokeWidth={4} />
      <path d={`M150 110 L${156 + s} 40 M168 112 L${180 + s} 46`} stroke={BODY_DARK} strokeWidth={6} strokeLinecap="round" />
      {eye(156 + s, 36)}
      {eye(180 + s, 42)}
      <path d={`M164 120 Q170 126 176 120`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={84} cy={70} r={52} fill={SHELL} stroke={INK} strokeWidth={5} />
      <path d="M84 70 m-36 0 a36 36 0 1 0 36 -36 a26 26 0 1 0 -24 26 a14 14 0 1 0 14 -12" fill="none" stroke={SHELL_DARK} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

/**
 * A cut-away well, `width` x `height`, with a metre scale (0 at the water, `depth` at the rim) on the left
 * and the snail on the right wall at `level` metres. `night` darkens the shaft.
 */
export const Well: React.FC<{ width?: number; height?: number; depth?: number; level: number; night?: boolean; marks?: number[] }> = ({ width = 520, height = 900, depth = 10, level, night = false, marks }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const rim = 80; // y of the ground line
  const bottom = height - 70; // y of the water line
  const y = (m: number) => bottom - (m / depth) * (bottom - rim);
  const wall = 44;
  const shaftL = 120;
  const shaftR = width - 30;
  const ripple = Math.sin(frame / 8) * 4;
  const snailSize = Math.round((shaftR - shaftL) * 0.5);
  const snailY = y(Math.max(0, Math.min(depth + 0.6, level)));
  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* ground and grass */}
        <rect x={0} y={rim - 30} width={width} height={34} rx={10} fill={GRASS} stroke={INK} strokeWidth={4} />
        {/* shaft */}
        <rect x={shaftL} y={rim} width={shaftR - shaftL} height={bottom - rim + 40} fill={night ? NIGHT : SHAFT} stroke={INK} strokeWidth={5} />
        {/* brick walls */}
        {[shaftL - wall, shaftR].map((x) => (
          <g key={x}>
            <rect x={x} y={rim} width={wall} height={bottom - rim + 40} fill={BRICK} stroke={INK} strokeWidth={4} />
            {Array.from({ length: Math.floor((bottom - rim) / 44) + 1 }, (_, i) => (
              <line key={i} x1={x} y1={rim + i * 44} x2={x + wall} y2={rim + i * 44} stroke={BRICK_DARK} strokeWidth={3} />
            ))}
          </g>
        ))}
        {/* water */}
        <path d={`M${shaftL} ${bottom + ripple} Q${(shaftL + shaftR) / 2} ${bottom - 12 - ripple} ${shaftR} ${bottom + ripple} L${shaftR} ${bottom + 40} L${shaftL} ${bottom + 40} Z`} fill={WATER} />
        {/* metre scale */}
        <line x1={40} y1={rim} x2={40} y2={bottom} stroke={b.colors.gold} strokeWidth={5} />
        {Array.from({ length: depth + 1 }, (_, m) => (
          <g key={m}>
            <line x1={28} y1={y(m)} x2={m % 5 === 0 ? 64 : 52} y2={y(m)} stroke={b.colors.gold} strokeWidth={m % 5 === 0 ? 5 : 3} />
            {(marks ?? [0, 5, 10]).includes(m) ? (
              <text x={4} y={y(m) + 10} fontSize={30} fontWeight={800} fill={b.colors.gold} fontFamily={b.fontFamily} textAnchor="start">
                {m}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      {/* the snail climbs the right-hand wall, head up, its tail at `level` (rotated, it is 0.7 x 1 of size) */}
      <div style={{ position: "absolute", left: shaftR - snailSize * 0.85, top: snailY - snailSize * 0.85, transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}>
        <Snail size={snailSize} sleepy={night} />
      </div>
    </div>
  );
};

/** A sun (day) or a moon (night) in a round badge, `size` across. */
export const SkyBadge: React.FC<{ night: boolean; size?: number }> = ({ night, size = 150 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden style={{ overflow: "visible" }}>
      <circle r={46} fill={night ? NIGHT : "#BFE3FF"} stroke={INK} strokeWidth={4} />
      {night ? (
        <g>
          <path d="M-6 -24 A24 24 0 1 0 18 14 A18 18 0 1 1 -6 -24 Z" fill={MOON} />
          <circle cx={22} cy={-20} r={3} fill={MOON} opacity={0.5 + 0.5 * Math.sin(frame / 5)} />
          <circle cx={-26} cy={18} r={2.5} fill={MOON} opacity={0.5 + 0.5 * Math.cos(frame / 6)} />
        </g>
      ) : (
        <g transform={`rotate(${frame * 2})`}>
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={0} y1={-20} x2={0} y2={-34} stroke={SUN} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
          <circle r={16} fill={SUN} />
        </g>
      )}
    </svg>
  );
};

/** A tear-off calendar page with a big number, `size` wide. */
export const DayTile: React.FC<{ n: number; size?: number }> = ({ n, size = 150 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible", transform: `rotate(${Math.sin(frame / 9) * 3}deg)` }}>
      <rect x={6} y={10} width={88} height={84} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <rect x={6} y={10} width={88} height={24} rx={10} fill={b.colors.accent} stroke={INK} strokeWidth={4} />
      <circle cx={30} cy={10} r={5} fill={INK} />
      <circle cx={70} cy={10} r={5} fill={INK} />
      <text x={50} y={80} textAnchor="middle" fontSize={40} fontWeight={800} fill={INK} fontFamily={b.fontFamily}>
        {n}
      </text>
    </svg>
  );
};
