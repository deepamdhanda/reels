// Moving backdrops for story scenes: the Hastinapur palace, the Kurukshetra battlefield seen in a
// vision bubble, the beam of divya drishti, and the stream of words from narrator to listener.
// All decoration: no data-el, so check them by looking at the frames.
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { CAST } from "./People";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Palace hall: pillars, arches, curtains and flickering hanging lamps. Full frame width. */
export const Palace: React.FC<{ at: number; top?: number; height?: number }> = ({ at, top = 200, height = 1300 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const fade = interpolate(frame - at, [0, 10], [0, 1], clamp);
  const pillars = [40, 300, 780, 1040];
  return (
    <svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} aria-hidden style={{ position: "absolute", left: 0, top, opacity: fade }}>
      <defs>
        <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.colors.bg2} />
          <stop offset="1" stopColor={b.colors.bg} />
        </linearGradient>
      </defs>
      <rect width={1080} height={height} fill="url(#hall)" opacity={0.85} />
      {/* back arches */}
      {[180, 540, 900].map((x) => (
        <path key={x} d={`M${x - 150} ${height * 0.78} L${x - 150} 360 Q${x} 170 ${x + 150} 360 L${x + 150} ${height * 0.78}`} fill={b.colors.bg} opacity={0.55} stroke={b.colors.gold} strokeOpacity={0.35} strokeWidth={6} />
      ))}
      {/* floor */}
      <rect y={height * 0.78} width={1080} height={height * 0.22} fill={b.colors.bg} />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={540} y1={height * 0.78} x2={-600 + i * 285} y2={height} stroke={b.colors.gold} strokeOpacity={0.18} strokeWidth={3} />
      ))}
      {/* pillars */}
      {pillars.map((x) => (
        <g key={x}>
          <rect x={x - 34} y={140} width={68} height={height * 0.78 - 140} fill={b.colors.accent2} opacity={0.9} />
          <rect x={x - 34} y={140} width={68} height={height * 0.78 - 140} fill="none" stroke={b.colors.gold} strokeWidth={5} />
          <rect x={x - 50} y={120} width={100} height={30} rx={6} fill={b.colors.gold} />
          <rect x={x - 50} y={height * 0.78 - 30} width={100} height={30} rx={6} fill={b.colors.gold} />
        </g>
      ))}
      {/* curtain swag along the top */}
      <path d={`M0 60 Q135 170 270 60 Q405 170 540 60 Q675 170 810 60 Q945 170 1080 60 L1080 0 L0 0 Z`} fill={b.colors.accent2} />
      <path d={`M0 60 Q135 170 270 60 Q405 170 540 60 Q675 170 810 60 Q945 170 1080 60`} fill="none" stroke={b.colors.gold} strokeWidth={6} />
      {/* hanging lamps */}
      {[170, 540, 910].map((x, i) => {
        const flick = 0.75 + 0.25 * Math.sin(frame / 3 + i * 2) * Math.sin(frame / 7 + i);
        return (
          <g key={x}>
            <line x1={x} y1={110} x2={x} y2={210} stroke={b.colors.gold} strokeWidth={3} />
            <path d={`M${x - 26} 210 Q${x} 240 ${x + 26} 210 Z`} fill={b.colors.gold} />
            <ellipse cx={x} cy={196} rx={9 * flick} ry={18 * flick} fill="#FFD27A" />
            <circle cx={x} cy={200} r={60 * flick} fill="#FFD27A" opacity={0.12} />
          </g>
        );
      })}
    </svg>
  );
};

/** A round vision of Kurukshetra: two armies, waving flags, rolling chariots and dust. */
export const Battlefield: React.FC<{ at: number; x: number; y: number; r?: number }> = ({ at, x, y, r = 250 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  const open = interpolate(f, [0, 14], [0, 1], { ...clamp });
  if (f < 0) return null;
  const d = r * 2;
  const roll = Math.min(f, 200) * 0.35; // the armies creep towards each other
  const Chariot: React.FC<{ cx: number; cy: number; s: number; dir: 1 | -1 }> = ({ cx, cy, s, dir }) => (
    <g transform={`translate(${cx} ${cy}) scale(${s * dir} ${s})`}>
      <path d="M-40 -10 L30 -10 L40 -40 L-30 -40 Z" fill={CAST.wood} />
      <line x1={10} y1={-40} x2={10} y2={-110} stroke={CAST.wood} strokeWidth={4} />
      <path d={`M10 -110 L${48 + Math.sin(frame / 4 + cx) * 6} ${-100 + Math.sin(frame / 5 + cx) * 4} L10 -88 Z`} fill={dir === 1 ? b.colors.accent : b.colors.accent2} />
      <g transform={`translate(-10 0) rotate(${frame * 8 * dir})`}>
        <circle r={18} fill="none" stroke={b.colors.gold} strokeWidth={5} />
        <line x1={-18} y1={0} x2={18} y2={0} stroke={b.colors.gold} strokeWidth={3} />
        <line x1={0} y1={-18} x2={0} y2={18} stroke={b.colors.gold} strokeWidth={3} />
      </g>
      <path d="M40 -26 Q70 -46 92 -30 L96 -6 L52 -8 Z" fill={CAST.white} opacity={0.9} />
    </g>
  );
  return (
    <svg width={d + 40} height={d + 40} viewBox={`${-r - 20} ${-r - 20} ${d + 40} ${d + 40}`} aria-hidden style={{ position: "absolute", left: x - r - 20, top: y - r - 20, transform: `scale(${open})` }}>
      <defs>
        <clipPath id="vision">
          <circle r={r} />
        </clipPath>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.colors.accent} />
          <stop offset="0.6" stopColor={b.colors.gold} />
        </linearGradient>
      </defs>
      <circle r={r + 14} fill="#FFD27A" opacity={0.25 + 0.1 * Math.sin(frame / 5)} />
      <g clipPath="url(#vision)">
        <rect x={-r} y={-r} width={d} height={d} fill="url(#sky)" />
        <circle cx={r * 0.45} cy={-r * 0.35} r={r * 0.16} fill="#FFF3C4" />
        <path d={`M${-r} ${r * 0.1} Q${-r * 0.4} ${-r * 0.15} 0 ${r * 0.08} Q${r * 0.5} ${-r * 0.2} ${r} ${r * 0.1} L${r} ${r} L${-r} ${r} Z`} fill={b.colors.accent2} opacity={0.55} />
        <rect x={-r} y={r * 0.25} width={d} height={r} fill="#8A5A2B" />
        {/* left army */}
        {[0, 1, 2].map((i) => (
          <Chariot key={`l${i}`} cx={-r * 0.85 + i * 70 + roll} cy={r * 0.48 + (i % 2) * 34} s={0.9} dir={1} />
        ))}
        {/* right army */}
        {[0, 1, 2].map((i) => (
          <Chariot key={`r${i}`} cx={r * 0.85 - i * 70 - roll} cy={r * 0.48 + ((i + 1) % 2) * 34} s={0.9} dir={-1} />
        ))}
        {/* dust */}
        {Array.from({ length: 14 }, (_, i) => {
          const px = (random(`dx${i}`) - 0.5) * d;
          const life = ((frame + random(`dt${i}`) * 60) % 60) / 60;
          return <circle key={i} cx={px + life * 30} cy={r * 0.7 - life * 70} r={6 + life * 14} fill="#E8C99A" opacity={0.5 * (1 - life)} />;
        })}
      </g>
      <circle r={r} fill="none" stroke={b.colors.gold} strokeWidth={10} />
    </svg>
  );
};

/** A widening golden beam between two points: divya drishti from Sanjay's eyes to the vision. */
export const Beam: React.FC<{ at: number; from: [number, number]; to: [number, number]; width?: number }> = ({ at, from, to, width = 220 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const grow = interpolate(f, [0, 12], [0, 1], clamp);
  const [x1, y1] = from;
  const x2 = x1 + (to[0] - x1) * grow;
  const y2 = y1 + (to[1] - y1) * grow;
  const ang = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const w = (width / 2) * grow;
  const pts = `${x1},${y1} ${x2 + Math.cos(ang) * w},${y2 + Math.sin(ang) * w} ${x2 - Math.cos(ang) * w},${y2 - Math.sin(ang) * w}`;
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={to[0]} y2={to[1]}>
          <stop offset="0" stopColor="#FFF6D6" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFD27A" stopOpacity={0.15} />
        </linearGradient>
      </defs>
      <polygon points={pts} fill="url(#beam)" opacity={0.6 + 0.2 * Math.sin(frame / 4)} />
    </svg>
  );
};

/** Little golden sparks that travel along a curve, from the narrator's mouth to the listener's ear. */
export const WordStream: React.FC<{ at: number; from: [number, number]; to: [number, number]; lift?: number }> = ({ at, from, to, lift = 160 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const cx = (from[0] + to[0]) / 2;
  const cy = Math.min(from[1], to[1]) - lift;
  const point = (t: number) => {
    const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * cx + t * t * to[0];
    const y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * cy + t * t * to[1];
    return [x, y];
  };
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 10 }, (_, i) => {
        const t = ((f + i * 6) % 60) / 60;
        const [x, y] = point(t);
        const s = 1 - Math.abs(t - 0.5);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${f * 6 + i * 40})`} opacity={Math.min(1, s * 1.6)}>
            <path d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill={b.colors.gold} />
          </g>
        );
      })}
    </svg>
  );
};
