// Props for science "spot the false fact" reels. Decoration only (no data-el).
//   Banana (wobbles, with a face), Brain (pulses, sparks run across it), Venus (a slowly turning yellow planet
//   with swirling clouds; optional Sun and orbit ring)
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const BANANA = "#FFD84D";
const BANANA_DARK = "#E0A800";
const BRAIN = "#FF9FB8";
const BRAIN_DARK = "#D9668A";
const VENUS = "#F2C46B";
const VENUS_DARK = "#C98A2E";
const INK = "#121226"; // eyes on the banana

/** A cartoon banana with a little face. It rocks gently. */
export const Banana: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const frame = useCurrentFrame();
  const rock = Math.sin(frame / 9) * 8;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible", transform: `rotate(${rock}deg)` }}>
      <path d="M30 60 Q40 160 150 168 Q176 168 178 150 Q90 150 60 52 Z" fill={BANANA} stroke={BANANA_DARK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M44 70 Q70 140 150 156" fill="none" stroke={BANANA_DARK} strokeWidth={4} opacity={0.6} />
      <path d="M28 62 L22 38 L40 34 L60 52 Z" fill="#6B4A1E" />
      <circle cx={176} cy={156} r={6} fill="#6B4A1E" />
      <circle cx={88} cy={126} r={7} fill={INK} />
      <circle cx={112} cy={136} r={7} fill={INK} />
      <path d="M90 146 Q100 156 112 152" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** A cartoon brain that pulses, with small sparks running over it (it is busy everywhere). */
export const Brain: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const beat = 1 + 0.04 * Math.sin(frame / 5);
  const sparks = [
    [60, 70],
    [110, 50],
    [150, 80],
    [80, 120],
    [135, 125],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible", transform: `scale(${beat})` }}>
      <path d="M100 40 Q60 22 40 50 Q14 60 22 96 Q10 130 44 146 Q58 172 92 160 L100 160 Z" fill={BRAIN} stroke={BRAIN_DARK} strokeWidth={5} />
      <path d="M100 40 Q140 22 160 50 Q186 60 178 96 Q190 130 156 146 Q142 172 108 160 L100 160 Z" fill={BRAIN} stroke={BRAIN_DARK} strokeWidth={5} />
      <path d="M100 42 L100 158" stroke={BRAIN_DARK} strokeWidth={5} />
      <path d="M44 70 Q62 80 54 100 M70 118 Q86 108 80 136 M66 52 Q80 66 92 58" fill="none" stroke={BRAIN_DARK} strokeWidth={4} strokeLinecap="round" />
      <path d="M156 70 Q138 80 146 100 M130 118 Q114 108 120 136 M134 52 Q120 66 108 58" fill="none" stroke={BRAIN_DARK} strokeWidth={4} strokeLinecap="round" />
      <path d="M92 160 Q96 186 84 196 L116 196 Q104 186 108 160 Z" fill={BRAIN_DARK} />
      {sparks.map(([x, y], i) => {
        const on = 0.5 + 0.5 * Math.sin(frame / 3 + i * 1.7);
        return <circle key={i} cx={x} cy={y} r={5 + on * 4} fill={b.colors.gold} opacity={0.3 + on * 0.7} />;
      })}
    </svg>
  );
};

/** Venus: a yellow planet with cloud bands that drift very slowly. `orbit` adds a small Sun and an orbit ring. */
export const Venus: React.FC<{ size?: number; orbit?: boolean }> = ({ size = 200, orbit = false }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const drift = (frame * 0.35) % 60;
  const angle = (frame / 90) * Math.PI;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      {orbit ? (
        <>
          <ellipse cx={100} cy={100} rx={96} ry={34} fill="none" stroke={b.colors.gold} strokeWidth={3} strokeDasharray="8 8" opacity={0.8} />
          <circle cx={100 + Math.cos(angle) * 96} cy={100 + Math.sin(angle) * 34} r={14} fill={b.colors.gold} />
        </>
      ) : null}
      <defs>
        <clipPath id="venus-clip">
          <circle cx={100} cy={100} r={62} />
        </clipPath>
      </defs>
      <circle cx={100} cy={100} r={66} fill={VENUS_DARK} />
      <circle cx={100} cy={100} r={62} fill={VENUS} />
      <g clipPath="url(#venus-clip)">
        {[60, 85, 110, 135].map((y, i) => (
          <path key={i} d={`M${-60 + drift + i * 10} ${y} q30 -10 60 0 t60 0 t60 0 t60 0 t60 0`} fill="none" stroke={VENUS_DARK} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
        ))}
      </g>
      {/* no face on purpose: "Shukra" is also a name from scripture, and this is only the planet */}
      <circle cx={78} cy={76} r={12} fill="#FFFFFF" opacity={0.35} />
    </svg>
  );
};
