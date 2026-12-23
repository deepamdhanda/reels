// Props for the three-doors puzzle (and any game-show reel). Decoration only (no data-el).
//   Door (opens on a hinge, shows a car or a goat behind), Car, Goat, MiniDoors (option icons),
//   Magazine and FlyingLetters (envelopes that fly in and pile up).
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WOOD = "#C0703A";
const WOOD_DARK = "#8E4B22";
const DOORWAY = "#14142E";
const INK = "#121226";
const CAR = "#E2553B";
const GLASS = "#9FD8F5";
const GOAT = "#F4F1EA";
const HORN = "#B9A47A";
const PAPER = "#FFFFFF";

/** A cartoon car, `size` wide. */
export const Car: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 5) * 2;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 140 84" aria-hidden style={{ overflow: "visible" }}>
      <g transform={`translate(0 ${bob})`}>
        <path d="M10 54 Q10 40 26 38 L42 18 Q46 14 54 14 L92 14 Q100 14 104 20 L116 38 Q132 40 132 54 L132 62 L10 62 Z" fill={CAR} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M48 22 L58 22 L58 38 L36 38 Z M66 22 L90 22 L102 38 L66 38 Z" fill={GLASS} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <circle cx={124} cy={48} r={4} fill="#FFE27A" />
      </g>
      {[38, 106].map((x) => (
        <g key={x}>
          <circle cx={x} cy={64} r={14} fill={INK} />
          <circle cx={x} cy={64} r={6} fill="#C9C9D6" />
        </g>
      ))}
    </svg>
  );
};

/** A cartoon goat, `size` wide. Its head bobs as if it bleats. */
export const Goat: React.FC<{ size?: number; flip?: boolean }> = ({ size = 180, flip }) => {
  const frame = useCurrentFrame();
  const nod = Math.sin(frame / 4) * 5;
  return (
    <svg width={size} height={size * 0.86} viewBox="0 0 120 104" aria-hidden style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      {[30, 44, 74, 88].map((x) => (
        <rect key={x} x={x} y={66} width={8} height={32} rx={3} fill={GOAT} stroke={INK} strokeWidth={2.5} />
      ))}
      <ellipse cx={60} cy={60} rx={38} ry={22} fill={GOAT} stroke={INK} strokeWidth={3} />
      <path d="M22 54 Q14 48 18 42" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <g transform={`rotate(${nod} 94 46)`}>
        <path d="M88 26 Q84 8 72 6 M98 26 Q100 8 112 4" fill="none" stroke={HORN} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={96} cy={38} rx={15} ry={18} fill={GOAT} stroke={INK} strokeWidth={3} />
        <ellipse cx={80} cy={32} rx={8} ry={4} fill={GOAT} stroke={INK} strokeWidth={2.5} transform="rotate(-20 80 32)" />
        <circle cx={100} cy={34} r={3.2} fill={INK} />
        <path d="M94 54 L98 70 L102 54 Z" fill={GOAT} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={104} cy={46} rx={4} ry={2} fill="#E7A9A0" />
      </g>
    </svg>
  );
};

type DoorProps = {
  num: number;
  width?: number;
  /** The door swings open from this frame, showing what is behind it. */
  openAt?: number;
  behind?: "car" | "goat";
  /** A gold glow around the door from this frame (the viewer's pick). */
  glowAt?: number;
  /** The closed door rattles from this frame (curiosity). */
  shakeFrom?: number;
};

/** A wooden game-show door, `width` wide and 1.6 × as tall, with a big number. */
export const Door: React.FC<DoorProps> = ({ num, width = 240, openAt, behind, glowAt, shakeFrom }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const height = width * 1.6;
  const open = openAt === undefined ? 0 : spring({ frame: frame - openAt, fps, config: { damping: 12, stiffness: 110 } });
  const glow = glowAt === undefined ? 0 : interpolate(frame - glowAt, [0, 8], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(frame / 5));
  const shake = shakeFrom !== undefined && frame >= shakeFrom && open < 0.05 ? Math.sin(frame * 1.3) * 2.2 * (Math.sin(frame / 9) > 0 ? 1 : 0.2) : 0;
  const prize = interpolate(open, [0.3, 0.8], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width, height, transform: `rotate(${shake}deg)`, transformOrigin: "50% 100%" }}>
      {/* frame and the doorway behind */}
      <div style={{ position: "absolute", inset: -10, borderRadius: 18, background: b.colors.gold, boxShadow: glow ? `0 0 ${60 * glow}px ${b.colors.gold}` : "none" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: DOORWAY, overflow: "hidden", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: height * 0.1 }}>
        <div style={{ opacity: prize, transform: `scale(${0.6 + 0.4 * prize})`, transformOrigin: "50% 100%" }}>
          {behind === "car" ? <Car size={width * 0.86} /> : behind === "goat" ? <Goat size={width * 0.8} /> : null}
        </div>
      </div>
      {/* the door leaf, hinged on the left */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `perspective(${width * 4}px) rotateY(${-78 * open}deg)` }}>
        <svg width={width} height={height} viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden>
          <rect x={0} y={0} width={100} height={160} rx={5} fill={WOOD} stroke={WOOD_DARK} strokeWidth={3} />
          <rect x={12} y={72} width={76} height={36} rx={4} fill="none" stroke={WOOD_DARK} strokeWidth={3} />
          <rect x={12} y={116} width={76} height={34} rx={4} fill="none" stroke={WOOD_DARK} strokeWidth={3} />
          <circle cx={84} cy={92} r={5} fill={b.colors.gold} stroke={WOOD_DARK} strokeWidth={2} />
        </svg>
        <div style={{ position: "absolute", left: "50%", top: height * 0.06, transform: "translateX(-50%)", width: width * 0.5, height: width * 0.5, borderRadius: 999, background: b.colors.gold, color: INK, fontFamily: b.fontFamily, fontWeight: 800, fontSize: width * 0.34, display: "flex", alignItems: "center", justifyContent: "center", border: `4px solid ${WOOD_DARK}` }}>
          {num}
        </div>
      </div>
    </div>
  );
};

/** Three doors in a row, centred on x 540. */
export const DoorRow: React.FC<{ top: number; width?: number; gap?: number; doors: Omit<DoorProps, "width">[] }> = ({ top, width = 240, gap = 34, doors }) => {
  const total = doors.length * width + (doors.length - 1) * gap;
  return (
    <div style={{ position: "absolute", top, left: 540 - total / 2, display: "flex", gap }}>
      {doors.map((d) => (
        <Door key={d.num} width={width} {...d} />
      ))}
    </div>
  );
};

/** Small door icons for the option cards: "switch" (1 → 2 arrow), "stay" (door 1 with a hand) or "half" (50-50). */
export const MiniDoors: React.FC<{ kind: "switch" | "stay" | "half"; size?: number }> = ({ kind, size = 200 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const door = (x: number, n: number) => (
    <g key={n}>
      <rect x={x} y={34} width={44} height={70} rx={4} fill={WOOD} stroke={WOOD_DARK} strokeWidth={3} />
      <circle cx={x + 22} cy={52} r={11} fill={b.colors.gold} />
      <text x={x + 22} y={57} textAnchor="middle" fontSize={15} fontWeight={800} fill={INK} fontFamily={b.fontFamily}>{n}</text>
    </g>
  );
  const pulse = 1 + 0.06 * Math.sin(frame / 5);
  if (kind === "switch") {
    return (
      <svg width={size} height={size * 0.6} viewBox="0 0 160 110" aria-hidden style={{ overflow: "visible" }}>
        {door(20, 1)}
        {door(96, 2)}
        <path d="M42 28 Q80 -6 116 26" fill="none" stroke={b.colors.accent} strokeWidth={7} strokeLinecap="round" />
        <path d="M104 14 L118 28 L100 34" fill="none" stroke={b.colors.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "stay") {
    return (
      <svg width={size} height={size * 0.6} viewBox="0 0 160 110" aria-hidden style={{ overflow: "visible" }}>
        {door(58, 1)}
        <g transform={`translate(80 18) scale(${pulse})`}>
          <path d="M-14 4 L-14 -10 Q-14 -16 -9 -16 Q-4 -16 -4 -10 L-4 -18 Q-4 -24 1 -24 Q6 -24 6 -18 L6 -12 Q6 -18 11 -18 Q16 -18 16 -12 L16 6 Q16 18 2 18 Q-10 18 -14 4 Z" fill="#F2C29A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 160 110" aria-hidden style={{ overflow: "visible" }}>
      <path d="M30 80 L130 80 M80 80 L80 30" stroke={b.colors.gold} strokeWidth={6} strokeLinecap="round" />
      <g transform={`rotate(${Math.sin(frame / 8) * 6} 80 30)`}>
        <path d="M30 30 L130 30" stroke={b.colors.gold} strokeWidth={6} strokeLinecap="round" />
        <path d="M30 30 L16 60 L44 60 Z M130 30 L116 60 L144 60 Z" fill={b.colors.accent} />
      </g>
      <text x={80} y={108} textAnchor="middle" fontSize={26} fontWeight={800} fill={b.colors.accent} fontFamily={b.fontFamily}>50-50</text>
    </svg>
  );
};

/** A magazine with a cover stripe and three doors on the cover, `width` wide. */
export const Magazine: React.FC<{ width?: number; at?: number }> = ({ width = 340, at = 0 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 120 } });
  const tilt = -6 + Math.sin(frame / 14) * 2;
  return (
    <svg width={width} height={width * 1.3} viewBox="0 0 100 130" aria-hidden style={{ overflow: "visible", transform: `rotate(${tilt}deg) scale(${pop})`, opacity: pop }}>
      <rect x={4} y={4} width={92} height={122} rx={4} fill={PAPER} stroke={INK} strokeWidth={3} />
      <rect x={4} y={4} width={92} height={24} rx={4} fill={b.colors.accent} />
      <rect x={14} y={12} width={50} height={8} rx={3} fill={PAPER} />
      {[16, 42, 68].map((x, i) => (
        <g key={x}>
          <rect x={x} y={42} width={18} height={30} rx={2} fill={WOOD} stroke={WOOD_DARK} strokeWidth={1.5} />
          <circle cx={x + 9} cy={50} r={5} fill={b.colors.gold} />
          <text x={x + 9} y={52.5} textAnchor="middle" fontSize={7} fontWeight={800} fill={INK}>{i + 1}</text>
        </g>
      ))}
      {[84, 94, 104, 114].map((y, i) => (
        <rect key={y} x={14} y={y} width={i % 2 ? 56 : 72} height={5} rx={2.5} fill="#C9C4B8" />
      ))}
    </svg>
  );
};

const Envelope: React.FC<{ size: number; mark: string }> = ({ size, mark }) => (
  <svg width={size} height={size * 0.66} viewBox="0 0 90 60" aria-hidden style={{ overflow: "visible" }}>
    <rect x={2} y={2} width={86} height={56} rx={4} fill={PAPER} stroke={INK} strokeWidth={3} />
    <path d="M2 4 L45 34 L88 4" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={74} cy={44} r={10} fill={mark} />
  </svg>
);

/**
 * Envelopes that fly in from the edges, one after another from `at`, and land in a messy pile
 * around (cx, cy).
 */
export const FlyingLetters: React.FC<{ at: number; cx: number; cy: number; count?: number; every?: number; size?: number; spread?: number }> = ({ at, cx, cy, count = 14, every = 3, size = 130, spread = 330 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const start = at + i * every;
        if (frame < start) return null;
        const p = spring({ frame: frame - start, fps, config: { damping: 14, stiffness: 120 } });
        const side = i % 4;
        const fromX = side === 0 ? -200 : side === 1 ? 1280 : cx + ((i * 97) % 600) - 300;
        const fromY = side === 2 ? -200 : side === 3 ? 2100 : cy + ((i * 61) % 500) - 250;
        const ang = (i * 137.5 * Math.PI) / 180;
        const r = spread * (0.35 + ((i * 53) % 100) / 160);
        const toX = cx + Math.cos(ang) * r;
        const toY = cy + Math.sin(ang) * r * 0.75;
        const x = fromX + (toX - fromX) * p;
        const y = fromY + (toY - fromY) * p;
        const rot = ((i * 41) % 60) - 30 + (1 - p) * 180;
        return (
          <div key={i} aria-hidden style={{ position: "absolute", left: x - size / 2, top: y - size / 3, transform: `rotate(${rot}deg)` }}>
            <Envelope size={size} mark={i % 3 === 0 ? b.colors.accent : i % 3 === 1 ? b.colors.accent2 : b.colors.gold} />
          </div>
        );
      })}
    </>
  );
};
