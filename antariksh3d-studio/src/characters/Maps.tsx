// Props for the map riddle reel and future geography reels. Decoration only (no data-el).
//   MapSheet (a folding paper map with a sea, a forest, a river and a city dot), House, Painting, DreamCloud, Wave
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PAPER = "#F6E9C8";
const PAPER_FOLD = "#E4D3A8";
const SEA = "#7FC4F0";
const SEA_LINE = "#4E9FD6";
const FOREST = "#6CC46A";
const FOREST_DARK = "#4FA352";
const ROOF = "#E2553B";
const WALL = "#FFFFFF";

/** A tiny cartoon house, `size` wide. */
export const House: React.FC<{ size?: number }> = ({ size = 60 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden style={{ overflow: "visible" }}>
    <rect x={10} y={26} width={40} height={30} rx={3} fill={WALL} stroke="#121226" strokeWidth={3} />
    <path d="M4 30 L30 6 L56 30 Z" fill={ROOF} stroke="#121226" strokeWidth={3} strokeLinejoin="round" />
    <rect x={25} y={38} width={11} height={18} rx={2} fill="#8B5A3C" />
    <rect x={14} y={32} width={9} height={9} fill="#7FC4F0" />
  </svg>
);

/** Three animated wave lines (the sea icon), `size` wide. */
export const Wave: React.FC<{ size?: number }> = ({ size = 110 }) => {
  const frame = useCurrentFrame();
  const s = Math.sin(frame / 6) * 4;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden style={{ overflow: "visible" }}>
      {[14, 38, 62].map((y, i) => (
        <path key={y} d={`M4 ${y} q12 ${-10 + (i % 2 ? s : -s)} 24 0 t24 0 t24 0 t24 0`} fill="none" stroke={SEA_LINE} strokeWidth={8} strokeLinecap="round" />
      ))}
    </svg>
  );
};

/**
 * A paper map. `width` wide, 3:4 tall-ish (0.75 × width high).
 * - housesFrom: little houses sit on the city dot and pop away one by one from that frame
 * - unfoldAt: the map starts folded in three and opens out
 * - focus: frames at which the city, the forest and the sea pulse with a gold ring
 */
export const MapSheet: React.FC<{ width?: number; housesFrom?: number; unfoldAt?: number; focus?: { city?: number; forest?: number; sea?: number } }> = ({ width = 600, housesFrom, unfoldAt, focus = {} }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = unfoldAt === undefined ? 1 : spring({ frame: frame - unfoldAt, fps, config: { damping: 14, stiffness: 90 } });
  const wave = Math.sin(frame / 8) * 3;
  const dash = -(frame * 2) % 40;
  const ring = (at?: number) => {
    if (at === undefined || frame < at) return 0;
    return 0.5 + 0.5 * Math.sin((frame - at) / 4);
  };
  const houses = [
    [-34, -26],
    [6, -38],
    [38, -18],
    [-20, 14],
    [26, 18],
  ];
  // the left and right panels swing in from behind the middle one
  const panel = (i: number) => (i === 1 ? 1 : open);
  return (
    <div style={{ position: "relative", width, height: width * 0.75 }}>
      <svg width={width} height={width * 0.75} viewBox="0 0 400 300" aria-hidden style={{ overflow: "visible" }}>
        <defs>
          <clipPath id="map-open">
            <rect x={200 - 200 * (1 / 3 + (2 / 3) * open)} y={0} width={400 * (1 / 3 + (2 / 3) * open)} height={300} />
          </clipPath>
        </defs>
        <rect x={200 - 200 * (1 / 3 + (2 / 3) * open) + 6} y={8} width={400 * (1 / 3 + (2 / 3) * open)} height={300} rx={10} fill="#000" opacity={0.25} />
        <g clipPath="url(#map-open)">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={i * 133.3} y={0} width={133.4} height={300} fill={i === 1 ? PAPER : PAPER_FOLD} opacity={panel(i) > 0.05 ? 1 : 0} />
          ))}
          {/* sea on the left with moving wave lines */}
          <path d="M0 0 L120 0 Q90 60 110 120 Q140 190 90 240 Q60 280 70 300 L0 300 Z" fill={SEA} />
          {[60, 140, 220].map((y) => (
            <path key={y} d={`M14 ${y + wave} q10 -8 20 0 t20 0 t20 0`} fill="none" stroke={SEA_LINE} strokeWidth={4} strokeLinecap="round" />
          ))}
          <circle cx={50} cy={150} r={46} fill="none" stroke={b.colors.gold} strokeWidth={8} opacity={ring(focus.sea)} />
          {/* river from the hills into the sea */}
          <path d="M400 40 Q330 70 300 130 Q270 190 200 200 Q150 210 110 180" fill="none" stroke={SEA_LINE} strokeWidth={7} strokeLinecap="round" />
          {/* forest: a green patch, no trees */}
          <path d="M260 210 Q290 180 340 195 Q390 205 380 250 Q370 290 320 285 Q270 290 255 260 Q240 235 260 210 Z" fill={FOREST} />
          <path d="M290 230 Q310 215 335 228" fill="none" stroke={FOREST_DARK} strokeWidth={5} strokeLinecap="round" />
          <circle cx={318} cy={245} r={66} fill="none" stroke={b.colors.gold} strokeWidth={8} opacity={ring(focus.forest)} />
          {/* a dashed road between two towns */}
          <path d="M235 105 Q280 150 330 120" fill="none" stroke="#9C7A4B" strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={dash} />
          <circle cx={330} cy={120} r={8} fill={ROOF} />
          {/* the city: just a dot */}
          <circle cx={230} cy={100} r={30 + 10 * ring(focus.city)} fill="none" stroke={b.colors.gold} strokeWidth={8} opacity={ring(focus.city)} />
          <circle cx={230} cy={100} r={13} fill={ROOF} stroke="#121226" strokeWidth={3} />
          {/* fold creases */}
          <line x1={133.3} y1={0} x2={133.3} y2={300} stroke="#C9B585" strokeWidth={2} />
          <line x1={266.6} y1={0} x2={266.6} y2={300} stroke="#C9B585" strokeWidth={2} />
          {/* compass rose */}
          <g transform={`translate(370 40) rotate(${Math.sin(frame / 15) * 12})`}>
            <path d="M0 -22 L6 0 L0 22 L-6 0 Z" fill={ROOF} />
            <path d="M-22 0 L0 6 L22 0 L0 -6 Z" fill="#121226" opacity={0.6} />
          </g>
        </g>
      </svg>
      {housesFrom === undefined
        ? null
        : houses.map(([dx, dy], i) => {
            const goAt = housesFrom + i * 7;
            const p = interpolate(frame - goAt, [0, 8], [1, 0], clamp);
            if (p <= 0) return null;
            const s = width / 400;
            return (
              <div key={i} style={{ position: "absolute", left: (230 + dx) * s - 24 * s, top: (100 + dy) * s - 24 * s, transform: `scale(${p * (1 + (1 - p) * 0.6)}) translateY(${(1 - p) * -30}px)`, opacity: p }}>
                <House size={48 * s} />
              </div>
            );
          })}
    </div>
  );
};

/** A framed painting of a house, a tree and the sea: a picture that DOES show houses. */
export const Painting: React.FC<{ size?: number }> = ({ size = 220 }) => {
  const b = useBrand();
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 200 160" aria-hidden style={{ overflow: "visible" }}>
      <rect x={0} y={0} width={200} height={160} rx={8} fill={b.colors.gold} />
      <rect x={14} y={14} width={172} height={132} fill="#BFE3FF" />
      <rect x={14} y={112} width={172} height={34} fill={SEA} />
      <circle cx={160} cy={40} r={14} fill="#FFE07A" />
      <path d="M40 112 L40 80 L60 62 L80 80 L80 112 Z" fill={WALL} stroke="#121226" strokeWidth={3} />
      <path d="M34 82 L60 58 L86 82 Z" fill={ROOF} stroke="#121226" strokeWidth={3} strokeLinejoin="round" />
      <rect x={120} y={84} width={8} height={28} fill="#8B5A3C" />
      <circle cx={124} cy={76} r={18} fill={FOREST} />
    </svg>
  );
};

/** A sleepy dream cloud with a moon and "z z", optionally with a dream house inside. */
export const DreamCloud: React.FC<{ size?: number; house?: boolean }> = ({ size = 220, house = false }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 9) * 5;
  return (
    <div style={{ position: "relative", width: size, height: size * 0.75, transform: `translateY(${bob}px)` }}>
      <svg width={size} height={size * 0.75} viewBox="0 0 200 150" aria-hidden style={{ overflow: "visible" }}>
        <path d="M40 130 Q8 130 12 100 Q0 70 30 62 Q30 26 70 30 Q90 6 120 22 Q156 10 166 44 Q200 50 190 86 Q200 120 166 128 Q150 146 120 136 Q100 150 76 138 Q56 146 40 130 Z" fill="#E7E0FF" />
        <path d="M150 34 A18 18 0 1 0 168 58 A14 14 0 1 1 150 34 Z" fill={b.colors.gold} />
        <text x={26} y={56} fontSize={30} fontWeight={800} fill={b.colors.accent2} fontFamily={b.fontFamily} opacity={0.5 + 0.5 * Math.sin(frame / 7)}>
          z
        </text>
        <text x={44} y={38} fontSize={22} fontWeight={800} fill={b.colors.accent2} fontFamily={b.fontFamily} opacity={0.5 + 0.5 * Math.sin(frame / 7 + 2)}>
          z
        </text>
      </svg>
      {house ? (
        <div style={{ position: "absolute", left: size * 0.33, top: size * 0.24 }}>
          <House size={size * 0.34} />
        </div>
      ) : null}
    </div>
  );
};
