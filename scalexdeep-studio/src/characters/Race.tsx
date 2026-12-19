// Props for the race-overtake puzzle (c19). Decoration only (no data-el).
//   Runner: a generic cartoon runner seen from the side, facing right, legs and arms pumping, with a bib
//           ("1", "2" or "TUM"). Not any real person.
//   Track:  a running track band with lanes, a scrolling dash line and speed streaks (the camera runs with them).
//   Medal:  a plain medal on a ribbon (gold, silver or bronze), no logo, that swings.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { CAST } from "./People";

const INK = "#121226";
const SHOE = "#F6F0E6";
const TRACK = "#B5443A";
const TRACK_DARK = "#8E3029";
const LANE = "#F6F0E6";
const GRASS = "#2F8F5B";

export const RUNNER_SHIRTS = { one: "#2F6FDE", two: "#3DAA6A", you: "" } as const;

/**
 * A runner `size` tall (width about 0.75 × size). `bib` is printed on the shirt. `shirt` defaults to the
 * brand accent ("TUM"). `speed` scales the stride; `phase` offsets it so a group never runs in step.
 */
export const Runner: React.FC<{ size?: number; bib: string; shirt?: string; speed?: number; phase?: number; glow?: boolean }> = ({ size = 300, bib, shirt, speed = 1, phase = 0, glow }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const t = (frame * 0.42 * speed) + phase;
  const swing = Math.sin(t) * 38;
  const bob = Math.abs(Math.sin(t)) * -6;
  const fill = shirt ?? b.colors.accent;
  const leg = (deg: number, back: boolean) => (
    <g transform={`rotate(${deg} 60 104)`} opacity={back ? 0.8 : 1}>
      <rect x={53} y={102} width={14} height={50} rx={7} fill={back ? CAST.skinShade : CAST.skin} />
      <path d="M52 148 L76 148 Q80 156 72 158 L52 158 Z" fill={SHOE} stroke={INK} strokeWidth={2} />
    </g>
  );
  const arm = (deg: number, back: boolean) => (
    <g transform={`rotate(${deg} 60 58)`} opacity={back ? 0.8 : 1}>
      <rect x={54} y={56} width={12} height={38} rx={6} fill={back ? CAST.skinShade : CAST.skin} />
    </g>
  );
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 120 160" aria-hidden style={{ overflow: "visible" }}>
      {glow ? <ellipse cx={60} cy={84} rx={62} ry={84} fill={b.colors.gold} opacity={0.28 + 0.1 * Math.sin(frame / 5)} /> : null}
      <ellipse cx={60} cy={158} rx={34} ry={5} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {leg(-swing, true)}
        {arm(swing * 1.2, true)}
        {arm(-swing * 1.2, false)}
        {/* body, leaning forward */}
        <g transform="rotate(10 60 80)">
          <rect x={42} y={52} width={36} height={56} rx={14} fill={fill} stroke={INK} strokeOpacity={0.2} strokeWidth={2} />
          <rect x={46} y={66} width={28} height={24} rx={4} fill={LANE} stroke={INK} strokeWidth={1.5} />
          <text x={60} y={84} textAnchor="middle" fontSize={bib.length > 2 ? 12 : 18} fontWeight={800} fill={INK} fontFamily={b.fontFamily}>{bib}</text>
        </g>
        {leg(swing, false)}
        {/* head */}
        <circle cx={70} cy={34} r={20} fill={CAST.skin} />
        <path d="M50 30 Q52 12 70 12 Q86 12 90 26 Q78 20 66 24 Q56 26 50 30 Z" fill={CAST.hair} />
        <rect x={50} y={24} width={40} height={6} rx={3} fill={fill} />
        <circle cx={80} cy={34} r={3} fill={INK} />
        <path d="M78 44 Q84 46 88 42" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      </g>
      {/* speed lines behind */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1={8 - ((frame * 6 + i * 14) % 30)} y1={60 + i * 22} x2={30 - ((frame * 6 + i * 14) % 30)} y2={60 + i * 22} stroke={LANE} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      ))}
    </svg>
  );
};

/** A running-track band `height` tall across the full width at `top`, with grass above and scrolling lane dashes. */
export const Track: React.FC<{ top: number; height?: number; lanes?: number }> = ({ top, height = 460, lanes = 3 }) => {
  const frame = useCurrentFrame();
  const grass = 60;
  const laneH = (height - grass) / lanes;
  const shift = (frame * 14) % 120;
  return (
    <svg aria-hidden width={1080} height={height} viewBox={`0 0 1080 ${height}`} style={{ position: "absolute", left: 0, top }}>
      <rect x={0} y={0} width={1080} height={grass} fill={GRASS} opacity={0.85} />
      <rect x={0} y={grass} width={1080} height={height - grass} fill={TRACK} />
      {Array.from({ length: lanes + 1 }, (_, i) => (
        <line key={i} x1={0} x2={1080} y1={grass + i * laneH} y2={grass + i * laneH} stroke={LANE} strokeWidth={i === 0 || i === lanes ? 6 : 3} />
      ))}
      {Array.from({ length: lanes }, (_, l) =>
        Array.from({ length: 11 }, (_, k) => (
          <rect key={`${l}-${k}`} x={k * 120 - shift} y={grass + l * laneH + laneH / 2 - 2} width={50} height={4} fill={TRACK_DARK} />
        )),
      )}
    </svg>
  );
};

const METAL = { gold: "#F5C542", silver: "#C9CCD6", bronze: "#C8834A" } as const;

/** A medal `size` tall on a V ribbon, with a number in the middle. It swings gently. */
export const Medal: React.FC<{ kind: keyof typeof METAL; label: string; size?: number }> = ({ kind, label, size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 10 + (kind === "silver" ? 1 : kind === "bronze" ? 2 : 0)) * 6;
  return (
    <svg width={size * 0.7} height={size} viewBox="0 0 70 100" aria-hidden style={{ overflow: "visible", transform: `rotate(${swing}deg)`, transformOrigin: "50% 0%" }}>
      <path d="M14 0 L32 46 L40 46 L24 0 Z" fill={b.colors.accent2} />
      <path d="M56 0 L38 46 L30 46 L46 0 Z" fill={b.colors.accent} />
      <circle cx={35} cy={68} r={27} fill={METAL[kind]} stroke={INK} strokeWidth={3} />
      <circle cx={35} cy={68} r={20} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={2} />
      <text x={35} y={77} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK} fontFamily={b.fontFamily}>{label}</text>
      <ellipse cx={26} cy={58} rx={6} ry={4} fill="#FFFFFF" opacity={0.4} />
    </svg>
  );
};
