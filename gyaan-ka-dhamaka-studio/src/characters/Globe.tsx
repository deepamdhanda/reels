// Props for time-zone and geography reels. Decoration only (no data-el).
//   Globe (a spinning cartoon Earth with made-up blob continents, no real borders),
//   WallClock (a clock with a sun, sunrise or moon badge), Flag (russia, france, usa, monaco, vatican, nauru, drawn plainly and simplified), Island, Magnifier.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#121226";
const OCEAN = "#3E8EDB";
const OCEAN_LIGHT = "#6FB3F0";
const LAND = "#5DBB63";
const LAND_DARK = "#3F9A4A";
const SAND = "#F2D38A";
const SUN = "#FFC83D";
const MOON = "#E9E4FF";
const NIGHT = "#2B1C72";
const DAWN = "#FF9E5E";

// Blob continents on a strip twice the globe's width, so they can scroll round forever.
const BLOBS = [
  "M20 60 Q40 30 75 42 Q100 50 92 80 Q86 110 60 118 Q30 112 24 90 Z",
  "M120 30 Q150 18 176 36 Q190 60 168 74 Q150 92 132 80 Q112 60 120 30 Z",
  "M140 110 Q160 100 178 120 Q186 150 164 166 Q146 170 140 150 Z",
  "M60 140 Q80 132 96 148 Q100 170 80 176 Q62 172 60 140 Z",
];

/** A spinning cartoon Earth, `size` across. The continents are invented blobs, not a real map. */
export const Globe: React.FC<{ size?: number; speed?: number }> = ({ size = 360, speed = 1 }) => {
  const frame = useCurrentFrame();
  const shift = ((frame * 0.9 * speed) % 200) - 200;
  const id = `globe-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={id}>
          <circle cx={100} cy={100} r={96} />
        </clipPath>
      </defs>
      <circle cx={104} cy={106} r={96} fill="#000" opacity={0.25} />
      <circle cx={100} cy={100} r={96} fill={OCEAN} />
      <g clipPath={`url(#${id})`}>
        {[0, 200, 400].map((dx) => (
          <g key={dx} transform={`translate(${shift + dx} 0)`}>
            {BLOBS.map((d, i) => (
              <path key={i} d={d} fill={i % 2 ? LAND_DARK : LAND} />
            ))}
          </g>
        ))}
        {[-60, -30, 0, 30, 60].map((x) => (
          <ellipse key={x} cx={100} cy={100} rx={Math.abs(x) < 1 ? 1 : Math.abs(x) * 1.5} ry={96} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={2} />
        ))}
        {[50, 100, 150].map((y) => (
          <line key={y} x1={0} y1={y} x2={200} y2={y} stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={2} />
        ))}
        <ellipse cx={70} cy={60} rx={40} ry={22} fill={OCEAN_LIGHT} opacity={0.35} />
      </g>
      <circle cx={100} cy={100} r={96} fill="none" stroke={INK} strokeWidth={5} />
    </svg>
  );
};

export type ClockBadge = "sun" | "dawn" | "moon";

/**
 * A round wall clock, `size` across, showing `hour`:`minute`. A small badge (sun, sunrise or moon)
 * sits on its top-right. `spinFrom` makes the hands race round from that frame (for the hook).
 */
export const WallClock: React.FC<{ size?: number; hour: number; minute?: number; badge?: ClockBadge; spinFrom?: number; label?: string }> = ({ size = 220, hour, minute = 0, badge, spinFrom, label }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const spin = spinFrom === undefined ? 0 : Math.max(0, frame - spinFrom) * 6;
  const minAngle = minute * 6 + spin * 12;
  const hourAngle = (hour % 12) * 30 + minute * 0.5 + spin;
  const secAngle = frame * 6;
  const wobble = Math.sin(frame / 7) * 2;
  const hand = (angle: number, len: number, w: number, colour: string) => (
    <line x1={100} y1={100} x2={100 + Math.sin((angle * Math.PI) / 180) * len} y2={100 - Math.cos((angle * Math.PI) / 180) * len} stroke={colour} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible", transform: `rotate(${wobble}deg)` }}>
      <circle cx={104} cy={106} r={90} fill="#000" opacity={0.25} />
      <circle cx={100} cy={100} r={90} fill={b.colors.surface} stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 64 : 72;
        return <line key={i} x1={100 + Math.sin(a) * r1} y1={100 - Math.cos(a) * r1} x2={100 + Math.sin(a) * 80} y2={100 - Math.cos(a) * 80} stroke={INK} strokeWidth={i % 3 === 0 ? 7 : 4} strokeLinecap="round" />;
      })}
      {hand(hourAngle, 44, 10, INK)}
      {hand(minAngle, 64, 7, INK)}
      {hand(secAngle, 70, 3, b.colors.accent)}
      <circle cx={100} cy={100} r={8} fill={b.colors.accent} />
      {label ? (
        <text x={100} y={150} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK} fontFamily={b.fontFamily}>
          {label}
        </text>
      ) : null}
      {badge ? <Badge kind={badge} frame={frame} /> : null}
    </svg>
  );
};

const Badge: React.FC<{ kind: ClockBadge; frame: number }> = ({ kind, frame }) => {
  const pulse = 1 + Math.sin(frame / 6) * 0.06;
  return (
    <g transform={`translate(168 32) scale(${pulse})`}>
      <circle r={32} fill={kind === "moon" ? NIGHT : kind === "dawn" ? DAWN : "#BFE3FF"} stroke={INK} strokeWidth={4} />
      {kind === "sun" ? (
        <g transform={`rotate(${frame * 2})`}>
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={0} y1={-14} x2={0} y2={-24} stroke={SUN} strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
          <circle r={11} fill={SUN} />
        </g>
      ) : kind === "dawn" ? (
        <g>
          <clipPath id="dawn-half">
            <rect x={-32} y={-32} width={64} height={38} />
          </clipPath>
          <circle cy={6} r={14} fill={SUN} clipPath="url(#dawn-half)" />
          <line x1={-24} y1={6} x2={24} y2={6} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M-4 -16 A16 16 0 1 0 12 10 A12 12 0 1 1 -4 -16 Z" fill={MOON} />
          <circle cx={14} cy={-14} r={2.5} fill={MOON} opacity={0.5 + 0.5 * Math.sin(frame / 5)} />
        </g>
      )}
    </g>
  );
};

export type FlagKind = "russia" | "france" | "usa" | "monaco" | "vatican" | "nauru";

/** A plain flag on a pole that waves gently, `size` wide. */
export const Flag: React.FC<{ kind: FlagKind; size?: number }> = ({ kind, size = 220 }) => {
  const frame = useCurrentFrame();
  const id = `flag-${kind}`;
  const w = (y: number) => Math.sin(frame / 6 + y / 20) * 3;
  const cloth = `M20 ${10 + w(0)} Q60 ${4 + w(1)} 100 ${10 + w(2)} T180 ${10 + w(3)} L180 ${110 + w(3)} Q140 ${116 + w(2)} 100 ${110 + w(1)} T20 ${110 + w(0)} Z`;
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 200 150" aria-hidden style={{ overflow: "visible" }}>
      <rect x={10} y={4} width={8} height={142} rx={4} fill="#8B5A3C" stroke={INK} strokeWidth={2} />
      <defs>
        <clipPath id={id}>
          <path d={cloth} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {kind === "russia" ? (
          <>
            <rect x={0} y={0} width={200} height={44} fill="#FFFFFF" />
            <rect x={0} y={44} width={200} height={34} fill="#0039A6" />
            <rect x={0} y={78} width={200} height={50} fill="#D52B1E" />
          </>
        ) : kind === "france" ? (
          <>
            <rect x={0} y={0} width={73} height={130} fill="#002395" />
            <rect x={73} y={0} width={54} height={130} fill="#FFFFFF" />
            <rect x={127} y={0} width={80} height={130} fill="#ED2939" />
          </>
        ) : kind === "monaco" ? (
          <>
            <rect x={0} y={0} width={200} height={62} fill="#CE1126" />
            <rect x={0} y={62} width={200} height={70} fill="#FFFFFF" />
          </>
        ) : kind === "vatican" ? (
          <>
            <rect x={0} y={0} width={100} height={130} fill="#FFE000" />
            <rect x={100} y={0} width={107} height={130} fill="#FFFFFF" />
            {/* two crossed keys, drawn plainly */}
            <g transform="translate(150 62)" strokeLinecap="round">
              <g transform="rotate(40)">
                <line x1={0} y1={-30} x2={0} y2={26} stroke="#E8B400" strokeWidth={5} />
                <circle cx={0} cy={30} r={7} fill="none" stroke="#E8B400" strokeWidth={4} />
                <path d="M0 -30 h9 M0 -22 h7" stroke="#E8B400" strokeWidth={4} />
              </g>
              <g transform="rotate(-40)">
                <line x1={0} y1={-30} x2={0} y2={26} stroke="#A9A9B8" strokeWidth={5} />
                <circle cx={0} cy={30} r={7} fill="none" stroke="#A9A9B8" strokeWidth={4} />
                <path d="M0 -30 h-9 M0 -22 h-7" stroke="#A9A9B8" strokeWidth={4} />
              </g>
            </g>
          </>
        ) : kind === "nauru" ? (
          <>
            <rect x={0} y={0} width={207} height={130} fill="#002B7F" />
            <rect x={0} y={52} width={207} height={8} fill="#FFC61E" />
            <g transform="translate(58 88)">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M0 -14 L3 -4 L-3 -4 Z" fill="#FFFFFF" transform={`rotate(${i * 30})`} />
              ))}
              <circle r={5} fill="#FFFFFF" />
            </g>
          </>
        ) : (
          <>
            {Array.from({ length: 7 }, (_, i) => (
              <rect key={i} x={0} y={i * 16} width={200} height={8} fill="#B22234" />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={`w${i}`} x={0} y={i * 16 + 8} width={200} height={8} fill="#FFFFFF" />
            ))}
            <rect x={0} y={0} width={90} height={60} fill="#3C3B6E" />
            {Array.from({ length: 12 }, (_, i) => (
              <circle key={`s${i}`} cx={34 + (i % 4) * 16} cy={20 + Math.floor(i / 4) * 14} r={3} fill="#FFFFFF" />
            ))}
          </>
        )}
      </g>
      <path d={cloth} fill="none" stroke={INK} strokeWidth={3} />
    </svg>
  );
};

/** A little island with a palm tree, on waves, `size` wide. It rises out of the sea from `at`. */
export const Island: React.FC<{ size?: number; at?: number }> = ({ size = 260, at = -30 }) => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame - at, [0, 14], [40, 0], clamp);
  const sway = Math.sin(frame / 10) * 4;
  const wave = Math.sin(frame / 7) * 4;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 200 160" aria-hidden style={{ overflow: "visible" }}>
      <g transform={`translate(0 ${rise})`}>
        <ellipse cx={100} cy={124} rx={70} ry={20} fill={SAND} stroke={INK} strokeWidth={3} />
        <g transform={`rotate(${sway} 104 120)`}>
          <path d="M100 122 Q96 80 110 46" fill="none" stroke="#8B5A3C" strokeWidth={9} strokeLinecap="round" />
          {[-70, -30, 10, 50, 100].map((r) => (
            <path key={r} d="M110 46 q24 -10 44 6" fill="none" stroke={LAND_DARK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${r} 110 46)`} />
          ))}
        </g>
      </g>
      {[134, 150].map((y, i) => (
        <path key={y} d={`M0 ${y + (i ? -wave : wave)} q25 -10 50 0 t50 0 t50 0 t50 0`} fill="none" stroke={OCEAN_LIGHT} strokeWidth={7} strokeLinecap="round" />
      ))}
    </svg>
  );
};

/** A magnifying glass, `size` wide, that sways gently as if searching. */
export const Magnifier: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const frame = useCurrentFrame();
  const tilt = Math.sin(frame / 12) * 8;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible", transform: `rotate(${tilt}deg)` }}>
      <line x1={128} y1={128} x2={186} y2={186} stroke="#8B5A3C" strokeWidth={22} strokeLinecap="round" />
      <line x1={128} y1={128} x2={186} y2={186} stroke={INK} strokeWidth={22} strokeLinecap="round" strokeOpacity={0.2} />
      <circle cx={80} cy={80} r={64} fill="#BFE3FF" fillOpacity={0.35} stroke={INK} strokeWidth={14} />
      <circle cx={80} cy={80} r={64} fill="none" stroke="#D9DCE8" strokeWidth={6} />
      <path d="M44 62 Q52 40 74 34" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
    </svg>
  );
};
