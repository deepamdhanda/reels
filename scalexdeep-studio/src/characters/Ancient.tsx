// Props for the Oxford-or-Aztec puzzle (c11). Decoration only (no data-el).
//   University (a gothic college with a clock tower whose hands turn), LakeCity (an island city on a lake
//   with a stepped temple, little houses and moving waves). No people, no deities.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { Pyramid } from "./History";

const INK = "#121226";
const STONE = "#E3D3A8";
const STONE_SHADE = "#B79E6C";
const ROOF = "#4B3C78";
const GLASS = "#1B1440";
const LAKE = "#3E8EDB";
const LAKE_DARK = "#2A67AE";
const GRASS = "#5DBB63";
const SAND = "#E9B872";
const HOUSE = "#F2E6CC";

/** A gothic university building, `size` wide (height about 1.05 × size). The clock hands turn. */
export const University: React.FC<{ size?: number }> = ({ size = 360 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const glow = 0.75 + Math.sin(frame / 9) * 0.2;
  const minute = (frame * 6) % 360;
  const hour = (frame * 0.5) % 360;
  const win = (x: number, y: number, w: number, h: number, k: string) => (
    <path key={k} d={`M${x} ${y + h} L${x} ${y + w / 2} Q${x + w / 2} ${y - w / 3} ${x + w} ${y + w / 2} L${x + w} ${y + h} Z`} fill={GLASS} stroke={INK} strokeWidth={2} />
  );
  const lit = (x: number, y: number, w: number, h: number, k: string) => (
    <path key={k} d={`M${x + 3} ${y + h - 3} L${x + 3} ${y + w / 2 + 2} Q${x + w / 2} ${y - w / 4} ${x + w - 3} ${y + w / 2 + 2} L${x + w - 3} ${y + h - 3} Z`} fill={b.colors.gold} opacity={glow * 0.7} />
  );
  const wingWindows = (x0: number) =>
    [0, 1, 2].flatMap((i) => [win(x0 + i * 22, 118, 14, 30, `w${x0}-${i}`), lit(x0 + i * 22, 118, 14, 30, `l${x0}-${i}`)]);
  return (
    <svg width={size} height={size * 1.05} viewBox="0 0 200 210" aria-hidden style={{ overflow: "visible" }}>
      {/* side wings with battlements */}
      {[8, 128].map((x) => (
        <g key={x}>
          <rect x={x} y={100} width={64} height={100} fill={STONE} stroke={INK} strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={x + i * 17} y={90} width={10} height={12} fill={STONE} stroke={INK} strokeWidth={2.5} />
          ))}
          <rect x={x} y={160} width={64} height={6} fill={STONE_SHADE} />
        </g>
      ))}
      {wingWindows(14)}
      {wingWindows(134)}
      {/* central tower and spire */}
      <rect x={70} y={60} width={60} height={140} fill={STONE} stroke={INK} strokeWidth={3} />
      <rect x={70} y={60} width={14} height={140} fill={STONE_SHADE} opacity={0.6} />
      <path d="M66 62 L100 2 L134 62 Z" fill={ROOF} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M62 62 L62 46 L70 54 Z M138 62 L138 46 L130 54 Z" fill={ROOF} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={100} cy={4} r={4} fill={b.colors.gold} />
      {/* clock */}
      <circle cx={100} cy={92} r={20} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      <line x1={100} y1={92} x2={100} y2={78} stroke={INK} strokeWidth={3} strokeLinecap="round" transform={`rotate(${minute} 100 92)`} />
      <line x1={100} y1={92} x2={100} y2={83} stroke={b.colors.accent} strokeWidth={4} strokeLinecap="round" transform={`rotate(${hour} 100 92)`} />
      {/* big doorway */}
      <path d="M84 200 L84 150 Q100 126 116 150 L116 200 Z" fill={GLASS} stroke={INK} strokeWidth={3} />
      <path d="M88 198 L88 152 Q100 134 112 152 L112 198 Z" fill={b.colors.gold} opacity={glow * 0.45} />
      <rect x={0} y={198} width={200} height={10} rx={4} fill={STONE_SHADE} stroke={INK} strokeWidth={2.5} />
    </svg>
  );
};

/** An island city on a lake: a stepped temple in the middle, little houses, reeds and moving waves. `size` wide. */
export const LakeCity: React.FC<{ size?: number }> = ({ size = 420 }) => {
  const frame = useCurrentFrame();
  const wave = (y: number, phase: number, k: string) => {
    const s = Math.sin(frame / 8 + phase) * 6;
    return <path key={k} d={`M${20 + s} ${y} q12 -6 24 0 t24 0 M${140 - s} ${y + 8} q12 -6 24 0 t24 0`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />;
  };
  const w = size;
  const templeW = w * 0.34;
  return (
    <div style={{ position: "relative", width: w, height: w * 0.86 }}>
      <svg width={w} height={w * 0.86} viewBox="0 0 200 172" aria-hidden style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ellipse cx={100} cy={132} rx={98} ry={38} fill={LAKE} stroke={INK} strokeWidth={3} />
        <ellipse cx={100} cy={140} rx={86} ry={26} fill={LAKE_DARK} opacity={0.5} />
        {wave(150, 0, "a")}
        {wave(162, 2, "b")}
        <ellipse cx={100} cy={124} rx={70} ry={20} fill={SAND} stroke={INK} strokeWidth={3} />
        <ellipse cx={100} cy={120} rx={62} ry={14} fill={GRASS} />
        {/* little flat-roof houses */}
        {[
          [44, 108],
          [58, 114],
          [138, 110],
          [150, 116],
        ].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width={14} height={11} fill={HOUSE} stroke={INK} strokeWidth={2} />
            <rect x={x + 5} y={y + 5} width={4} height={6} fill={GLASS} />
          </g>
        ))}
        {/* reeds at the shore */}
        {[22, 28, 172, 178].map((x, i) => (
          <path key={i} d={`M${x} 140 Q${x + Math.sin(frame / 10 + i) * 3} 126 ${x + 2} 118`} fill="none" stroke={GRASS} strokeWidth={3} strokeLinecap="round" />
        ))}
      </svg>
      <div style={{ position: "absolute", left: (w - templeW) / 2, top: w * 0.6 - templeW * 0.6 }}>
        <Pyramid kind="mexico" width={templeW} />
      </div>
    </div>
  );
};
