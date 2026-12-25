// Props for the "teen fact" reel and future animal/food facts. Decoration only (no data-el).
//   Goldfish (swims, can "bonk" the screen), Fishbowl, Octopus (three pulsing hearts), HoneyJar, Lever, Calendar
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD_FISH = "#FF8A1F";
const GOLD_FISH_DARK = "#E0620B";

/** A cartoon goldfish. `wiggle` moves the tail; `squash` (0..1) flattens it, for the screen bonk. */
export const Goldfish: React.FC<{ size?: number; squash?: number; flip?: boolean }> = ({ size = 200, squash = 0, flip }) => {
  const frame = useCurrentFrame();
  const tail = Math.sin(frame / 3) * 10;
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 200 140" aria-hidden style={{ overflow: "visible", transform: `${flip ? "scaleX(-1) " : ""}scale(${1 + squash * 0.15}, ${1 - squash * 0.25})` }}>
      <path d={`M40 70 L4 ${36 + tail} Q14 70 4 ${104 - tail} Z`} fill={GOLD_FISH_DARK} />
      <ellipse cx={110} cy={70} rx={74} ry={50} fill={GOLD_FISH} />
      <path d="M96 22 Q120 0 140 26 Z" fill={GOLD_FISH_DARK} />
      <path d="M100 116 Q118 136 132 112 Z" fill={GOLD_FISH_DARK} />
      <path d="M150 40 Q140 70 150 100" fill="none" stroke={GOLD_FISH_DARK} strokeWidth={4} />
      <circle cx={160} cy={58} r={16} fill="#FFFFFF" />
      <circle cx={164} cy={58} r={8} fill="#121226" />
      <circle cx={167} cy={54} r={3} fill="#FFFFFF" />
      <ellipse cx={182} cy={82} rx={6} ry={4 + Math.abs(Math.sin(frame / 5)) * 3} fill="#B23A0B" />
    </svg>
  );
};

/** A round glass bowl with water, a pebble floor, and a goldfish swimming inside. */
export const Fishbowl: React.FC<{ size?: number }> = ({ size = 220 }) => {
  const frame = useCurrentFrame();
  const x = Math.sin(frame / 20) * size * 0.16;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ position: "absolute", inset: 0 }}>
        <path d="M22 16 Q4 40 10 66 Q18 96 50 96 Q82 96 90 66 Q96 40 78 16 Z" fill="#CFE9FF" opacity={0.35} stroke="#E8F4FF" strokeWidth={3} />
        <path d="M12 44 Q50 38 88 44 Q92 66 84 80 Q70 94 50 94 Q30 94 16 80 Q8 66 12 44 Z" fill="#4DA3FF" opacity={0.45} />
        {[20, 34, 48, 62, 76].map((cx, i) => (
          <circle key={i} cx={cx} cy={88} r={5} fill={["#FFC83D", "#8C97B8", "#3DD68C", "#FF4D2E", "#B57BFF"][i]} opacity={0.8} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: size * 0.3 + x, top: size * 0.5 }}>
        <Goldfish size={size * 0.42} flip={Math.cos(frame / 20) < 0} />
      </div>
    </div>
  );
};

/** A cartoon octopus with three hearts that pulse one after another. */
export const Octopus: React.FC<{ size?: number; hearts?: boolean; blue?: boolean }> = ({ size = 220, hearts = true, blue = false }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const colour = "#B57BFF";
  const beat = (k: number) => 1 + 0.25 * Math.max(0, Math.sin(frame / 4 - k * 1.2));
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      {Array.from({ length: 8 }, (_, i) => {
        const x = 30 + i * 20;
        const w = Math.sin(frame / 6 + i) * 10;
        return <path key={i} d={`M${x + 10} 110 Q${x + w} 150 ${x + 10 + w} 186 Q${x + 18} 190 ${x + 16} 182`} fill="none" stroke={colour} strokeWidth={14} strokeLinecap="round" />;
      })}
      <ellipse cx={100} cy={78} rx={66} ry={62} fill={colour} />
      <circle cx={78} cy={78} r={14} fill="#FFFFFF" />
      <circle cx={122} cy={78} r={14} fill="#FFFFFF" />
      <circle cx={80} cy={80} r={7} fill="#121226" />
      <circle cx={124} cy={80} r={7} fill="#121226" />
      <path d="M86 104 Q100 114 114 104" fill="none" stroke="#121226" strokeWidth={4} strokeLinecap="round" />
      {hearts
        ? [56, 100, 144].map((cx, k) => (
            <path key={k} transform={`translate(${cx} 34) scale(${beat(k)})`} d="M0 6 C-12 -6 -12 -16 -4 -16 C0 -16 0 -12 0 -10 C0 -12 0 -16 4 -16 C12 -16 12 -6 0 6 Z" fill={blue ? "#4DA3FF" : b.colors.accent} stroke="#FFFFFF" strokeWidth={2} />
          ))
        : null}
    </svg>
  );
};

/** A sealed honey jar with a dripping lid and a little dipper. */
export const HoneyJar: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const drip = 10 + Math.abs(Math.sin(frame / 12)) * 12;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      <rect x={52} y={30} width={96} height={30} rx={8} fill="#B5651D" />
      <path d={`M60 58 Q70 ${58 + drip} 78 58 Z`} fill={b.colors.gold} />
      <path d="M44 64 Q36 120 46 168 Q54 190 100 190 Q146 190 154 168 Q164 120 156 64 Z" fill={b.colors.gold} stroke="#E8A800" strokeWidth={4} />
      <rect x={60} y={104} width={80} height={46} rx={10} fill="#FFF7E6" />
      <text x={100} y={136} textAnchor="middle" fontSize={26} fontWeight={800} fill="#B5651D" fontFamily="Mukta">SHAHAD</text>
      <ellipse cx={70} cy={86} rx={10} ry={18} fill="#FFFFFF" opacity={0.35} />
    </svg>
  );
};

/** A lever on a food dispenser. Each frame in `presses` pushes the lever down and drops a pellet. */
export const Lever: React.FC<{ size?: number; presses: number[] }> = ({ size = 220, presses }) => {
  const frame = useCurrentFrame();
  const last = [...presses].reverse().find((p) => frame >= p);
  const age = last === undefined ? 99 : frame - last;
  const down = age < 8 ? 1 - age / 8 : 0;
  const pellet = interpolate(age, [2, 14], [0, 1], clamp);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      <rect x={110} y={20} width={70} height={90} rx={10} fill="#8C97B8" />
      <rect x={130} y={100} width={30} height={20} fill="#5B6585" />
      <g transform={`rotate(${-25 + down * 30} 110 70)`}>
        <rect x={30} y={64} width={84} height={12} rx={6} fill="#5B6585" />
        <circle cx={34} cy={70} r={14} fill="#FF4D2E" />
      </g>
      {age < 20 ? <circle cx={145} cy={120 + pellet * 60} r={8} fill="#B5651D" /> : null}
    </svg>
  );
};

/** A tear-off calendar that flips from month 1 to month `to` between two frames. */
export const Calendar: React.FC<{ from: number; to: number; months?: number; size?: number }> = ({ from, to, months = 3, size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [from, to], [0, 1], clamp);
  const month = Math.max(1, Math.min(months, 1 + Math.floor(p * months)));
  const flip = spring({ frame: frame - (from + Math.floor(((month - 1) * (to - from)) / months)), fps, config: { damping: 12 } });
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden>
      <rect x={20} y={30} width={160} height={150} rx={16} fill="#FFFFFF" />
      <rect x={20} y={30} width={160} height={46} rx={16} fill={b.colors.accent} />
      <rect x={20} y={56} width={160} height={20} fill={b.colors.accent} />
      <circle cx={60} cy={30} r={8} fill="#5B6585" />
      <circle cx={140} cy={30} r={8} fill="#5B6585" />
      <g transform={`translate(100 140) scale(1 ${flip})`}>
        <text x={0} y={0} textAnchor="middle" fontSize={64} fontWeight={800} fill="#121226" fontFamily="Mukta">{month}</text>
      </g>
      <text x={100} y={64} textAnchor="middle" fontSize={24} fontWeight={800} fill="#FFFFFF" fontFamily="Mukta">MAHINA</text>
    </svg>
  );
};
