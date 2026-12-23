// Props for the "largest desert" puzzle (c21). Decoration only (no data-el).
//   Camel:       a cartoon camel seen from the side, facing right; `humps` 1 (Sahara) or 2 (Bactrian, Gobi). Can walk.
//   Penguin:     a small cartoon penguin that waddles and blinks.
//   IceLand:     a pale icy band (cold sky, snow field, ice shelves, snowflakes). Fills its width and height.
//   SunDunes:    a small icon: sun over two dunes (for the Sahara option card).
//   RainCloud:   a cloud with a few slow drops (`drops` controls how many).
//   Thermometer: a thermometer whose red level rises to `level` (0..1).
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const INK = "#121226";
const CAMEL = "#C98E4A";
const CAMEL_DARK = "#A8723A";
const SNOW = "#F2F7FC";
const ICE = "#BFE0F2";
const ICE_DARK = "#8CC3E3";
const PENGUIN = "#1E2233";
const BEAK = "#F2A93B";
const SAND = "#E9B872";
const SAND_DARK = "#C98E4A";
const RAIN = "#6FB7E8";
const RED = "#E5484D";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A camel `size` tall (width about 1.1 × size). */
export const Camel: React.FC<{ size?: number; humps?: 1 | 2; walk?: boolean; flip?: boolean }> = ({ size = 300, humps = 1, walk = false, flip }) => {
  const frame = useCurrentFrame();
  const step = walk ? Math.sin(frame * 0.25) * 14 : 0;
  const bob = walk ? Math.abs(Math.sin(frame * 0.25)) * -3 : Math.sin(frame / 10) * 1.2;
  const blink = frame % 90 >= 60 && frame % 90 < 63;
  const leg = (x: number, deg: number, back: boolean) => (
    <g transform={`rotate(${deg} ${x} 140)`}>
      <path d={`M${x} 140 L${x - 2} 190 L${x} 236`} fill="none" stroke={back ? CAMEL_DARK : CAMEL} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={x + 3} cy={238} rx={10} ry={5} fill={CAMEL_DARK} />
    </g>
  );
  const hump = humps === 2 ? "M56 112 Q66 30 94 100 Q120 30 136 112 Z" : "M62 112 Q96 40 132 112 Z";
  return (
    <svg width={size * 1.1} height={size} viewBox="0 0 264 240" aria-hidden style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <ellipse cx={120} cy={240} rx={90} ry={6} fill="#000" opacity={0.22} />
      {leg(70, -step, true)}
      {leg(150, step, true)}
      <g transform={`translate(0 ${bob})`}>
        <path d="M40 120 Q30 140 34 160" fill="none" stroke={CAMEL_DARK} strokeWidth={6} strokeLinecap="round" />
        <path d={hump} fill={CAMEL} />
        <ellipse cx={108} cy={128} rx={74} ry={34} fill={CAMEL} />
        {/* neck and head */}
        <path d="M166 118 Q196 110 200 70" fill="none" stroke={CAMEL} strokeWidth={26} strokeLinecap="round" />
        <ellipse cx={214} cy={62} rx={28} ry={16} fill={CAMEL} />
        <ellipse cx={238} cy={68} rx={10} ry={8} fill={CAMEL_DARK} />
        <path d="M198 46 L194 36" stroke={CAMEL_DARK} strokeWidth={6} strokeLinecap="round" />
        {blink ? <line x1={210} y1={56} x2={220} y2={56} stroke={INK} strokeWidth={3} strokeLinecap="round" /> : (
          <>
            <circle cx={215} cy={56} r={5} fill="#fff" />
            <circle cx={216} cy={56} r={2.8} fill={INK} />
          </>
        )}
      </g>
      {leg(80, step, false)}
      {leg(160, -step, false)}
    </svg>
  );
};

/** A penguin `size` tall (width about 0.75 × size). It waddles side to side and blinks. */
export const Penguin: React.FC<{ size?: number; waddle?: boolean; flip?: boolean }> = ({ size = 200, waddle = true, flip }) => {
  const frame = useCurrentFrame();
  const tilt = waddle ? Math.sin(frame * 0.22) * 6 : 0;
  const flap = Math.sin(frame * 0.22) * 8;
  const blink = frame % 75 >= 45 && frame % 75 < 48;
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 150 200" aria-hidden style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <ellipse cx={75} cy={198} rx={45} ry={5} fill="#000" opacity={0.2} />
      <g transform={`rotate(${tilt} 75 196)`}>
        <ellipse cx={58} cy={192} rx={16} ry={7} fill={BEAK} />
        <ellipse cx={94} cy={192} rx={16} ry={7} fill={BEAK} />
        <path d={`M30 90 Q${10 - flap / 2} 130 ${22 - flap / 2} 156`} fill="none" stroke={PENGUIN} strokeWidth={14} strokeLinecap="round" />
        <path d={`M120 90 Q${140 + flap / 2} 130 ${128 + flap / 2} 156`} fill="none" stroke={PENGUIN} strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={75} cy={120} rx={50} ry={72} fill={PENGUIN} />
        <ellipse cx={75} cy={132} rx={34} ry={56} fill={SNOW} />
        <ellipse cx={75} cy={58} rx={36} ry={34} fill={PENGUIN} />
        <ellipse cx={75} cy={66} rx={24} ry={20} fill={SNOW} />
        {blink ? (
          <>
            <line x1={60} y1={58} x2={68} y2={58} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <line x1={82} y1={58} x2={90} y2={58} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={64} cy={58} r={4.5} fill={INK} />
            <circle cx={86} cy={58} r={4.5} fill={INK} />
          </>
        )}
        <path d="M68 68 L82 68 L75 80 Z" fill={BEAK} />
      </g>
    </svg>
  );
};

/** Icy band: cold sky, ice shelves, snow field and falling snowflakes. Place it absolutely. */
export const IceLand: React.FC<{ top: number; height: number; at: number }> = ({ top, height, at }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const flakes = Array.from({ length: 22 }, (_, i) => {
    const x = (i * 197) % 1080;
    const speed = 1.2 + (i % 5) * 0.35;
    const y = ((i * 131 + frame * speed) % (height * 0.75));
    return <circle key={i} cx={x + Math.sin((frame + i * 20) / 15) * 12} cy={y} r={3 + (i % 3)} fill={SNOW} opacity={0.8} />;
  });
  return (
    <svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} aria-hidden style={{ position: "absolute", left: 0, top, opacity: interpolate(frame - at, [0, 8], [0, 1], clamp) }}>
      <defs>
        <linearGradient id="coldsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.colors.bg2} />
          <stop offset="0.8" stopColor={ICE_DARK} stopOpacity={0.6} />
        </linearGradient>
      </defs>
      <rect width={1080} height={height} fill="url(#coldsky)" opacity={0.7} />
      <path d={`M0 ${height * 0.66} L120 ${height * 0.52} L230 ${height * 0.6} L360 ${height * 0.48} L470 ${height * 0.64} L1080 ${height * 0.64} L1080 ${height} L0 ${height} Z`} fill={ICE_DARK} />
      <path d={`M640 ${height * 0.66} L760 ${height * 0.5} L860 ${height * 0.58} L980 ${height * 0.46} L1080 ${height * 0.6} L1080 ${height} L640 ${height} Z`} fill={ICE} />
      <path d={`M0 ${height * 0.76} Q300 ${height * 0.7} 620 ${height * 0.77} T1080 ${height * 0.75} L1080 ${height} L0 ${height} Z`} fill={SNOW} />
      {flakes}
    </svg>
  );
};

/** Option-card icon: a sun above two dunes. */
export const SunDunes: React.FC<{ size?: number }> = ({ size = 170 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 200 160" aria-hidden>
      <circle cx={130} cy={56} r={30 + Math.sin(frame / 8) * 2} fill="#F7C948" />
      <path d="M0 140 Q60 80 120 130 Q160 96 200 128 L200 160 L0 160 Z" fill={SAND_DARK} />
      <path d="M0 160 Q80 110 200 150 L200 160 Z" fill={SAND} />
    </svg>
  );
};

/** A cloud with `drops` slow raindrops (0 = dry cloud). */
export const RainCloud: React.FC<{ size?: number; drops?: number }> = ({ size = 260, drops = 2 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 200 180" aria-hidden style={{ overflow: "visible" }}>
      {Array.from({ length: drops }, (_, i) => {
        const y = 90 + ((frame * 2.2 + i * 37) % 80);
        return <path key={i} d={`M${70 + i * 50} ${y} q-7 12 0 16 q7 -4 0 -16 Z`} fill={RAIN} opacity={1 - (y - 90) / 90} />;
      })}
      <g fill="#E3E8F0">
        <circle cx={60} cy={70} r={30} />
        <circle cx={100} cy={52} r={40} />
        <circle cx={145} cy={72} r={28} />
        <rect x={40} y={70} width={124} height={30} rx={15} />
      </g>
    </svg>
  );
};

/** A thermometer whose red column stands at `level` (0..1). */
export const Thermometer: React.FC<{ size?: number; level?: number }> = ({ size = 260, level = 0.8 }) => {
  const h = 150 * Math.max(0, Math.min(1, level));
  return (
    <svg width={size * 0.4} height={size} viewBox="0 0 80 200" aria-hidden>
      <rect x={26} y={10} width={28} height={160} rx={14} fill="#F2F2F2" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
      <rect x={33} y={168 - h} width={14} height={h} rx={7} fill={RED} />
      <circle cx={40} cy={176} r={20} fill={RED} stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
    </svg>
  );
};
