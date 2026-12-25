// History props for Pehle Kaun Jayega?: pyramids of three styles, a desert, a field of pyramids that
// pops up one by one, a thought cloud and the pharaoh's double crown. All decoration (no data-el).
import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAND = "#E9B872";
const SAND_DARK = "#C98E4A";
const STONE = "#D9A866";
const STONE_SHADE = "#A8743C";

export type PyramidKind = "egypt" | "meroe" | "mexico";

/** One pyramid. `width` is the base; each kind has its own slope (Meroë is steep and narrow). */
export const Pyramid: React.FC<{ kind: PyramidKind; width: number; at?: number; style?: React.CSSProperties }> = ({ kind, width, at = -30, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 11, stiffness: 160 } });
  const h = kind === "egypt" ? width * 0.62 : kind === "meroe" ? width * 1.35 : width * 0.6;
  const body =
    kind === "mexico" ? (
      <>
        {[0, 1, 2, 3].map((i) => {
          const w = width * (1 - i * 0.2);
          const y = h - (i + 1) * (h / 4.4);
          return <rect key={i} x={(width - w) / 2} y={y} width={w} height={h / 4.4} fill={i % 2 ? STONE : STONE_SHADE} />;
        })}
        <rect x={width * 0.4} y={0} width={width * 0.2} height={h * 0.12} fill={STONE_SHADE} />
        <rect x={width * 0.46} y={h * 0.12} width={width * 0.08} height={h * 0.88} fill={STONE} opacity={0.7} />
      </>
    ) : (
      <>
        <path d={`M0 ${h} L${width / 2} 0 L${width} ${h} Z`} fill={STONE} />
        <path d={`M${width / 2} 0 L${width} ${h} L${width * 0.62} ${h} Z`} fill={STONE_SHADE} />
        {kind === "meroe" ? <rect x={width * 0.36} y={h * 0.78} width={width * 0.28} height={h * 0.22} fill={STONE_SHADE} /> : null}
      </>
    );
  return (
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} aria-hidden style={{ overflow: "visible", transform: `scaleY(${p})`, transformOrigin: "50% 100%", opacity: interpolate(frame - at, [0, 3], [0, 1], clamp), ...style }}>
      {body}
    </svg>
  );
};

/** Desert band: sky glow, sun, dunes. Place it absolutely; it fills its width and height. */
export const Desert: React.FC<{ top: number; height: number; at: number }> = ({ top, height, at }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} aria-hidden style={{ position: "absolute", left: 0, top, opacity: interpolate(frame - at, [0, 8], [0, 1], clamp) }}>
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.colors.bg2} />
          <stop offset="0.75" stopColor={b.colors.accent} stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <rect width={1080} height={height} fill="url(#dusk)" opacity={0.6} />
      <circle cx={820} cy={height * 0.32} r={70 + Math.sin(frame / 10) * 3} fill={b.colors.gold} opacity={0.9} />
      <path d={`M0 ${height * 0.7} Q270 ${height * 0.6} 540 ${height * 0.7} T1080 ${height * 0.68} L1080 ${height} L0 ${height} Z`} fill={SAND_DARK} />
      <path d={`M0 ${height * 0.8} Q300 ${height * 0.72} 620 ${height * 0.8} T1080 ${height * 0.78} L1080 ${height} L0 ${height} Z`} fill={SAND} />
    </svg>
  );
};

/** Steep Meroë pyramids that pop up one by one along the dunes, from `from` to `to`. */
export const PyramidField: React.FC<{ from: number; to: number; baseY: number; count?: number }> = ({ from, to, baseY, count = 16 }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const depth = random(`d${i}`);
      const w = 50 + depth * 70;
      const x = 40 + ((i * 61 + random(`x${i}`) * 40) % 940);
      const y = baseY - 70 + depth * 120;
      const at = from + Math.round(((to - from) * i) / count);
      return (
        <div key={i} style={{ position: "absolute", left: x, top: y - w * 1.35, zIndex: Math.round(depth * 10) }}>
          <Pyramid kind="meroe" width={w} at={at} />
        </div>
      );
    })}
  </>
);

/** A cloud-shaped thought bubble with small trailing puffs towards the thinker (bottom-left). */
export const ThoughtCloud: React.FC<{ at: number; width: number; height: number; children?: React.ReactNode; popAt?: number }> = ({ at, width, height, children, popAt }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 150 } });
  const burst = popAt === undefined ? 0 : interpolate(frame - popAt, [0, 8], [0, 1], clamp);
  if (burst >= 1) return null;
  return (
    <div style={{ position: "relative", width, height, transform: `scale(${p * (1 + burst * 0.3)})`, opacity: 1 - burst, transformOrigin: "20% 100%" }}>
      <svg width={width} height={height} viewBox="0 0 100 70" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }} aria-hidden>
        <path d="M18 55 Q4 55 6 42 Q0 28 14 24 Q14 8 32 10 Q42 0 56 8 Q72 2 80 16 Q98 18 94 34 Q100 48 86 54 Q80 64 66 58 Q56 66 44 58 Q30 64 18 55 Z" fill={b.colors.surface} />
      </svg>
      <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: "absolute", left: 30, bottom: -70 }} aria-hidden>
        <circle cx={40} cy={14} r={14} fill={b.colors.surface} />
        <circle cx={20} cy={52} r={9} fill={b.colors.surface} />
      </svg>
      <div style={{ position: "absolute", inset: "14% 14% 18% 14%", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6 }}>{children}</div>
    </div>
  );
};

/** The pharaoh's double crown (white inner, red outer, gold cobra) that lowers from above at `at`. */
export const DoubleCrown: React.FC<{ at: number; size?: number; drop?: number }> = ({ at, size = 170, drop = 360 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 90 } });
  const glow = interpolate(frame - at, [14, 22], [0, 1], clamp);
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 100 125" aria-hidden style={{ overflow: "visible", transform: `translateY(${(1 - p) * -drop}px)`, opacity: interpolate(frame - at, [0, 4], [0, 1], clamp) }}>
      <circle cx={50} cy={70} r={60} fill={b.colors.gold} opacity={0.25 * glow} />
      <path d="M30 120 L30 30 Q34 0 50 2 Q66 0 70 30 L70 120 Z" fill="#F4EFE2" stroke="#BDB39E" strokeWidth={2} />
      <path d="M8 120 L8 56 L36 56 L36 74 L64 74 L64 40 L92 30 L92 120 Z" fill="#C0392B" />
      <path d="M92 30 Q100 16 90 8" fill="none" stroke={b.colors.gold} strokeWidth={4} strokeLinecap="round" />
      <path d="M22 70 Q14 58 22 50 Q30 58 22 70 Z" fill={b.colors.gold} />
    </svg>
  );
};
