// Props for the bat-and-ball puzzle (c13). Decoration only (no data-el).
//   CricketBat (a willow bat that sways), CricketBall (a red ball with a seam that spins), PriceTag (a swinging
//   paper tag with a price), CoinStack (a little pile of gold rupee coins), ShopCounter (a sports-shop counter with
//   an awning and a bat and stumps on the shelf), SeeSaw (a balance that tips: heavy left vs light right).
//   No people, no deities.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const INK = "#121226";
const WILLOW = "#F2D39B";
const WILLOW_SHADE = "#C99D5A";
const GRIP = "#2F6FDE";
const BALL_RED = "#D7263D";
const WOOD = "#9C6B3F";
const WOOD_DARK = "#6E4626";

/** A cricket bat, `size` tall (width about 0.3 × size). It sways gently from the handle. */
export const CricketBat: React.FC<{ size?: number; tilt?: number }> = ({ size = 360, tilt = 0 }) => {
  const frame = useCurrentFrame();
  const sway = tilt + Math.sin(frame / 10) * 4;
  return (
    <svg width={size * 0.3} height={size} viewBox="0 0 60 200" aria-hidden style={{ overflow: "visible" }}>
      <g transform={`rotate(${sway} 30 10)`}>
        <rect x={24} y={2} width={12} height={62} rx={5} fill={GRIP} stroke={INK} strokeWidth={3} />
        {[14, 26, 38, 50].map((y) => (
          <line key={y} x1={25} y1={y} x2={35} y2={y + 6} stroke={INK} strokeWidth={1.5} opacity={0.5} />
        ))}
        <path d="M18 64 L42 64 Q50 66 50 76 L50 186 Q50 196 40 196 L20 196 Q10 196 10 186 L10 76 Q10 66 18 64 Z" fill={WILLOW} stroke={INK} strokeWidth={3} />
        <path d="M38 72 L44 76 L44 186 Q44 190 40 190 L38 190 Z" fill={WILLOW_SHADE} />
        <rect x={16} y={110} width={26} height={22} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
        <path d="M20 121 L38 121" stroke={BALL_RED} strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** A red cricket ball, `size` wide. The seam turns, so it looks like it is spinning. */
export const CricketBall: React.FC<{ size?: number; spin?: number }> = ({ size = 120, spin = 1 }) => {
  const frame = useCurrentFrame();
  const r = (frame * 4 * spin) % 360;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible" }}>
      <circle cx={50} cy={50} r={44} fill={BALL_RED} stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${r} 50 50)`}>
        <path d="M30 12 Q50 50 30 88" fill="none" stroke="#FFF1D6" strokeWidth={3} />
        <path d="M38 10 Q58 50 38 90" fill="none" stroke="#FFF1D6" strokeWidth={3} strokeDasharray="3 4" />
      </g>
      <ellipse cx={34} cy={32} rx={10} ry={6} fill="#FFFFFF" opacity={0.35} />
    </svg>
  );
};

/** A paper price tag on a string, swinging. `text` is the price, e.g. "₹110". */
export const PriceTag: React.FC<{ text: string; size?: number }> = ({ text, size = 220 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 9) * 8;
  return (
    <div style={{ width: size, height: size * 0.62, transform: `rotate(${swing}deg)`, transformOrigin: "8% 50%" }}>
      <svg width={size} height={size * 0.62} viewBox="0 0 200 124" aria-hidden style={{ position: "absolute", overflow: "visible" }}>
        <path d="M40 12 L188 12 Q196 12 196 20 L196 104 Q196 112 188 112 L40 112 L6 62 Z" fill={b.colors.gold} stroke={INK} strokeWidth={5} />
        <circle cx={34} cy={62} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: size * 0.22,
          right: size * 0.03,
          top: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "inherit",
          fontWeight: 900,
          fontSize: size * 0.26,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** A small pile of gold rupee coins, `size` wide. `count` coins (1-6), the top one bobs. */
export const CoinStack: React.FC<{ size?: number; count?: number }> = ({ size = 160, count = 3 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 7) * 3;
  const n = Math.max(1, Math.min(6, count));
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const y = 82 - i * 11 + (i === n - 1 ? bob : 0);
        return (
          <g key={i}>
            <ellipse cx={50} cy={y + 5} rx={34} ry={11} fill="#C9921B" stroke={INK} strokeWidth={3} />
            <ellipse cx={50} cy={y} rx={34} ry={11} fill={b.colors.gold} stroke={INK} strokeWidth={3} />
            {i === n - 1 ? (
              <text x={50} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={900} fill={INK}>
                ₹
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

/** A sports-shop counter with a striped awning, a bat and stumps on the back shelf. `width` wide, height about 0.8 × width. */
export const ShopCounter: React.FC<{ width?: number }> = ({ width = 700 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const flap = Math.sin(frame / 8) * 2;
  return (
    <svg width={width} height={width * 0.8} viewBox="0 0 250 200" aria-hidden style={{ overflow: "visible" }}>
      {/* back wall and shelf */}
      <rect x={10} y={40} width={230} height={120} fill="#2B2F5C" stroke={INK} strokeWidth={3} />
      <rect x={20} y={96} width={210} height={6} fill={WOOD} stroke={INK} strokeWidth={2} />
      {/* stumps */}
      {[150, 160, 170].map((x) => (
        <rect key={x} x={x} y={58} width={5} height={38} fill={WILLOW} stroke={INK} strokeWidth={1.5} />
      ))}
      <rect x={148} y={55} width={29} height={4} fill={WILLOW_SHADE} stroke={INK} strokeWidth={1.5} />
      {/* bat on the shelf, leaning */}
      <g transform="rotate(-14 60 96)">
        <rect x={56} y={50} width={6} height={18} fill={GRIP} stroke={INK} strokeWidth={1.5} />
        <rect x={52} y={66} width={14} height={30} rx={3} fill={WILLOW} stroke={INK} strokeWidth={1.5} />
      </g>
      {/* balls on the shelf */}
      <circle cx={105} cy={90} r={6} fill={BALL_RED} stroke={INK} strokeWidth={1.5} />
      <circle cx={118} cy={90} r={6} fill={BALL_RED} stroke={INK} strokeWidth={1.5} />
      <circle cx={210} cy={90} r={6} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
      {/* striped awning */}
      <g transform={`translate(0 ${flap})`}>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${5 + i * 24} 20 L${29 + i * 24} 20 L${29 + i * 24} 42 Q${17 + i * 24} 52 ${5 + i * 24} 42 Z`} fill={i % 2 ? "#FFFFFF" : b.colors.accent} stroke={INK} strokeWidth={2.5} />
        ))}
      </g>
      {/* the counter */}
      <rect x={0} y={150} width={250} height={14} fill={WOOD} stroke={INK} strokeWidth={3} />
      <rect x={8} y={164} width={234} height={36} fill={WOOD_DARK} stroke={INK} strokeWidth={3} />
      <rect x={95} y={170} width={60} height={22} rx={4} fill={b.colors.gold} stroke={INK} strokeWidth={2.5} />
      <text x={125} y={186} textAnchor="middle" fontSize={14} fontWeight={900} fill={INK}>
        SPORTS
      </text>
    </svg>
  );
};

/**
 * A see-saw that tips down to the left from frame `at` (the heavy side). Put things to sit on it as `left` and
 * `right`. `width` wide, height about 0.55 × width.
 */
export const SeeSaw: React.FC<{ at: number; width?: number; left?: React.ReactNode; right?: React.ReactNode; tip?: number }> = ({ at, width = 760, left, right, tip = 12 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 90 } });
  const angle = interpolate(s, [0, 1], [0, -tip]);
  const h = width * 0.55;
  return (
    <div style={{ position: "relative", width, height: h }}>
      <svg width={width} height={h} viewBox="0 0 300 165" aria-hidden style={{ position: "absolute", overflow: "visible" }}>
        <path d="M150 112 L120 160 L180 160 Z" fill={b.colors.accent2} stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${angle} 150 108)`}>
          <rect x={10} y={102} width={280} height={12} rx={6} fill={WOOD} stroke={INK} strokeWidth={4} />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${angle}deg)`, transformOrigin: `50% ${(108 / 165) * 100}%` }}>
        <div style={{ position: "absolute", left: width * 0.04, bottom: h * (1 - 102 / 165), width: width * 0.4, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>{left}</div>
        <div style={{ position: "absolute", right: width * 0.04, bottom: h * (1 - 102 / 165), width: width * 0.4, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>{right}</div>
      </div>
    </div>
  );
};
