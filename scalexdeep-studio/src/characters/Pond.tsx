// Props for the doubling-pond puzzle (c17). Decoration only (no data-el).
//   Pond: a village pond seen from above, with ripples and round green leaves (pads) that spread out from one spot.
//   `steps` says how many pads show from which frame; each new pad springs in when its step starts.
//   Plain green pads, no lotus flower (keeps religious symbols out of a maths puzzle).
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

const WATER = "#2F7FD8";
const WATER_DARK = "#1E5BA8";
const BANK = "#6B8F3A";
const BANK_DARK = "#4C6B26";
const PAD = "#3DD68C";
const PAD_DARK = "#1E9C5C";

const VW = 200;
const VH = 120;
const CX = 100;
const CY = 60;
const RX = 90;
const RY = 50;

/** Pad centres on a hex grid inside the pond, ordered by distance from a seed spot so the patch grows outwards. */
const PADS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const s = 14;
  for (let row = 0, y = CY - RY; y <= CY + RY; row++, y += s * 0.87) {
    for (let x = CX - RX + (row % 2 ? s / 2 : 0); x <= CX + RX; x += s) {
      const dx = (x - CX) / (RX - 10);
      const dy = (y - CY) / (RY - 10);
      if (dx * dx + dy * dy <= 1) pts.push([x, y]);
    }
  }
  const seed: [number, number] = [CX - 30, CY - 8];
  return pts.sort((a, b) => Math.hypot(a[0] - seed[0], a[1] - seed[1]) - Math.hypot(b[0] - seed[0], b[1] - seed[1]));
})();

/** How many pads fill the whole pond. */
export const POND_FULL = PADS.length;

export type PondStep = { at: number; count: number };

export const Pond: React.FC<{ size?: number; steps: PondStep[] }> = ({ size = 600, steps }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sorted = [...steps].sort((a, b) => a.at - b.at);
  const current = sorted.filter((s) => frame >= s.at).pop();
  const count = Math.min(POND_FULL, current?.count ?? 0);
  /** The frame each pad first appeared: the first step whose count covers it. */
  const bornAt = (i: number) => sorted.find((s) => s.count > i)?.at ?? 0;
  return (
    <svg width={size} height={(size * VH) / VW} viewBox={`-6 -6 ${VW + 12} ${VH + 12}`} aria-hidden style={{ overflow: "visible" }}>
      <ellipse cx={CX} cy={CY + 3} rx={RX + 8} ry={RY + 8} fill={BANK_DARK} />
      <ellipse cx={CX} cy={CY} rx={RX + 6} ry={RY + 6} fill={BANK} />
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill={WATER} stroke={WATER_DARK} strokeWidth={2} />
      {[0, 1, 2].map((k) => {
        const p = ((frame / 45 + k / 3) % 1 + 1) % 1;
        return <ellipse key={k} cx={CX + 40} cy={CY + 22} rx={6 + p * 30} ry={3 + p * 14} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5 * (1 - p)} />;
      })}
      {PADS.slice(0, count).map(([x, y], i) => {
        const s = spring({ frame: frame - bornAt(i) - (i % 4), fps, config: { damping: 10 } });
        const turn = (i * 47) % 360;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
            <path d="M0 0 L9.5 -2.5 A9.8 9.8 0 1 0 9.5 2.5 Z" fill={PAD} stroke={PAD_DARK} strokeWidth={1.2} />
            <path d="M0 0 L-6 -4 M0 0 L-6 4 M0 0 L-7 0" stroke={PAD_DARK} strokeWidth={0.8} />
          </g>
        );
      })}
    </svg>
  );
};
