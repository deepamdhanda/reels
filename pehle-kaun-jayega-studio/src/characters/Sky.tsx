// Props for the "paper to the Moon" reel and future height / space facts. Decoration only (no data-el).
//   FoldingPaper (a sheet that keeps folding in half), PaperTower (a stack of layers), Everest, Moon, EarthCurve, Stars
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PAPER = "#FFFFFF";
const PAPER_LINE = "#C9D2EA";

/**
 * A sheet of paper that folds in half again and again (every `every` frames, up to `max` folds, then restarts).
 * A flap swings over on each fold and the sheet gets smaller and thicker.
 */
export const FoldingPaper: React.FC<{ size?: number; every?: number; max?: number; from?: number }> = ({ size = 300, every = 22, max = 4, from = 0 }) => {
  const b = useBrand();
  const frame = Math.max(0, useCurrentFrame() - from);
  const cycle = every * (max + 1);
  const local = frame % cycle;
  const k = Math.min(max, Math.floor(local / every));
  const p = interpolate(local - k * every, [0, every * 0.6], [0, 1], clamp);
  const W = size;
  const H = size * 1.3;
  const w = W / 2 ** Math.ceil(k / 2);
  const h = H / 2 ** Math.floor(k / 2);
  const folding = k < max;
  const vertical = k % 2 === 0; // fold the width first, then the height
  const thick = Math.min(18, 2 + k * 4);
  const cx = size / 2;
  const cy = H / 2;
  return (
    <svg width={size} height={H} viewBox={`0 0 ${size} ${H}`} aria-hidden style={{ overflow: "visible" }}>
      {/* the stack edge, thicker each fold */}
      <rect x={cx - w / 2 + thick / 2} y={cy - h / 2 + thick / 2} width={w} height={h} rx={6} fill={PAPER_LINE} />
      {folding ? (
        vertical ? (
          <>
            <rect x={cx - w / 2} y={cy - h / 2} width={w / 2} height={h} rx={6} fill={PAPER} />
            <rect x={p > 0.5 ? cx - (w / 2) * (2 * p - 1) : cx} y={cy - h / 2} width={(w / 2) * Math.abs(1 - 2 * p)} height={h} rx={6} fill={p > 0.5 ? "#E8ECF8" : PAPER} />
            <line x1={cx} y1={cy - h / 2} x2={cx} y2={cy + h / 2} stroke={PAPER_LINE} strokeWidth={3} strokeDasharray="10 8" />
          </>
        ) : (
          <>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h / 2} rx={6} fill={PAPER} />
            <rect x={cx - w / 2} y={p > 0.5 ? cy - (h / 2) * (2 * p - 1) : cy} width={w} height={(h / 2) * Math.abs(1 - 2 * p)} rx={6} fill={p > 0.5 ? "#E8ECF8" : PAPER} />
            <line x1={cx - w / 2} y1={cy} x2={cx + w / 2} y2={cy} stroke={PAPER_LINE} strokeWidth={3} strokeDasharray="10 8" />
          </>
        )
      ) : (
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={6} fill={PAPER} />
      )}
      {/* "x2" spark on every fold */}
      {folding && p > 0.55 ? (
        <text x={cx + w / 2 + 20} y={cy - h / 2 + 10} fontSize={size * 0.16} fontWeight={800} fill={b.colors.gold} fontFamily={b.fontFamily} opacity={1 - (p - 0.55) * 1.6}>
          ×2
        </text>
      ) : null}
    </svg>
  );
};

/** A tall column of stacked paper layers from `bottom` up to `top` (screen y), centred on x. */
export const PaperTower: React.FC<{ x: number; top: number; bottom: number; width?: number }> = ({ x, top, bottom, width = 90 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const h = Math.max(0, bottom - top);
  const shimmer = (frame * 6) % 40;
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <pattern id="paper-layers" width={width} height={40} patternUnits="userSpaceOnUse" y={shimmer}>
          <rect width={width} height={40} fill={PAPER} />
          <line x1={0} y1={10} x2={width} y2={10} stroke={PAPER_LINE} strokeWidth={3} />
          <line x1={0} y1={30} x2={width} y2={30} stroke={PAPER_LINE} strokeWidth={3} />
        </pattern>
      </defs>
      <rect x={x - width / 2 - 14} y={top - 6} width={width + 28} height={h + 6} rx={10} fill={b.colors.gold} opacity={0.18} />
      <rect x={x - width / 2} y={top} width={width} height={h} fill="url(#paper-layers)" />
      <rect x={x - width / 2 - 8} y={top - 10} width={width + 16} height={16} rx={6} fill={PAPER} />
    </svg>
  );
};

/** A snowy cartoon Everest with a little flag on top. Width is `size`; the peak is at the top centre. */
export const Everest: React.FC<{ size?: number }> = ({ size = 480 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const wave = Math.sin(frame / 4) * 6;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 300 240" aria-hidden style={{ overflow: "visible" }}>
      <path d="M0 240 L90 110 L130 150 L170 40 L300 240 Z" fill="#5B6585" />
      <path d="M170 40 L210 102 L192 96 L178 112 L162 94 L146 106 L150 74 Z" fill="#FFFFFF" />
      <path d="M90 110 L108 136 L96 132 L84 140 L78 128 Z" fill="#E8ECF8" />
      <path d="M170 40 L300 240 L230 240 Z" fill="#48506F" opacity={0.6} />
      <line x1={170} y1={40} x2={170} y2={6} stroke="#FFFFFF" strokeWidth={4} />
      <path d={`M170 6 Q186 ${10 + wave / 2} 200 ${8 + wave} L200 ${26 + wave} Q186 ${26 + wave / 2} 170 24 Z`} fill={b.colors.accent} />
    </svg>
  );
};

/** A glowing cartoon Moon with craters and a sleepy smile. */
export const Moon: React.FC<{ size?: number }> = ({ size = 300 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const glow = 0.35 + 0.15 * Math.sin(frame / 10);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden style={{ overflow: "visible" }}>
      <circle cx={100} cy={100} r={98} fill={b.colors.gold} opacity={glow * 0.5} />
      <circle cx={100} cy={100} r={80} fill="#FFF3C4" />
      <circle cx={70} cy={70} r={14} fill="#EAD9A0" />
      <circle cx={132} cy={124} r={18} fill="#EAD9A0" />
      <circle cx={128} cy={64} r={8} fill="#EAD9A0" />
      <circle cx={66} cy={132} r={9} fill="#EAD9A0" />
      <circle cx={84} cy={96} r={5} fill="#121226" />
      <circle cx={116} cy={96} r={5} fill="#121226" />
      <path d="M86 116 Q100 128 114 116" fill="none" stroke="#121226" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** The curve of the blue Earth along the bottom of the screen, its top edge at screen y `top`. */
export const EarthCurve: React.FC<{ top: number }> = ({ top }) => (
  <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <ellipse cx={540} cy={top + 900} rx={1100} ry={900} fill="#4DA3FF" opacity={0.25} />
    <ellipse cx={540} cy={top + 920} rx={1060} ry={880} fill="#2F7FD8" />
    <path d={`M140 ${top + 120} Q260 ${top + 60} 360 ${top + 110} Q330 ${top + 190} 200 ${top + 200} Z`} fill="#3DD68C" />
    <path d={`M640 ${top + 70} Q780 ${top + 30} 900 ${top + 100} Q860 ${top + 170} 700 ${top + 150} Z`} fill="#3DD68C" />
  </svg>
);

/** Twinkling stars across the frame, fading in with `opacity`. */
export const Stars: React.FC<{ opacity?: number; count?: number }> = ({ opacity = 1, count = 60 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const x = random(`sx${i}`) * 1080;
        const y = random(`sy${i}`) * 1920;
        const r = 1.5 + random(`sr${i}`) * 3;
        const tw = 0.5 + 0.5 * Math.sin(frame / 7 + i);
        return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.3 + tw * 0.7} />;
      })}
    </svg>
  );
};
