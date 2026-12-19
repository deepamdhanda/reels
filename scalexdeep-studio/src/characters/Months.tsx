// Props for the "28 din" trick question (c24). Decoration only (no data-el).
//   MonthPage:     one wall-calendar page: month name on a coloured header and a date grid (real month lengths).
//                  `ringAt` draws a gold ring round the 28th; `flipAt` flips the page down from its top hinge.
//   FlipCalendar:  a MonthPage that flips through a list of months between two frames.
//   PageStack:     `count` pages fanned behind a front page (for "1 / 7 / 12 months" option pictures).
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const INK = "#121226";
const PAPER = "#FFFFFF";
const PAPER_EDGE = "#DCE3F0";
const HEAD = "#FF4D2E";
const GOLD = "#F7C948";
const RING = "#5B6585";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Gregorian month names and lengths (February in a common year). Source: timeanddate.com "The Months of the Year". */
export const MONTHS: readonly (readonly [string, number])[] = [
  ["JANUARY", 31], ["FEBRUARY", 28], ["MARCH", 31], ["APRIL", 30], ["MAY", 31], ["JUNE", 30],
  ["JULY", 31], ["AUGUST", 31], ["SEPTEMBER", 30], ["OCTOBER", 31], ["NOVEMBER", 30], ["DECEMBER", 31],
];

/** One calendar page `size` wide (height 1.1 × size). `month` is 0-11. */
export const MonthPage: React.FC<{ month: number; size?: number; ringAt?: number; flipAt?: number; grid?: boolean; label?: boolean }> = ({ month, size = 260, ringAt, flipAt, grid = true, label = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [name, days] = MONTHS[((month % 12) + 12) % 12];
  const flip = flipAt === undefined ? 1 : spring({ frame: frame - flipAt, fps, config: { damping: 13, mass: 0.6 } });
  const ring = ringAt === undefined ? 0 : interpolate(frame, [ringAt, ringAt + 10], [0, 1], clamp);
  const cell = (d: number) => ({ x: 22 + ((d - 1) % 7) * 26, y: 92 + Math.floor((d - 1) / 7) * 25 });
  const r28 = cell(28);
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" aria-hidden style={{ overflow: "visible" }}>
      <rect x={8} y={16} width={184} height={198} rx={14} fill={PAPER_EDGE} />
      <g transform={`translate(0 18) scale(1 ${Math.max(0.02, flip)}) translate(0 -18)`}>
        <rect x={4} y={10} width={184} height={198} rx={14} fill={PAPER} />
        <path d="M4 24 Q4 10 18 10 L174 10 Q188 10 188 24 L188 62 L4 62 Z" fill={HEAD} />
        {label ? <text x={96} y={48} textAnchor="middle" fontSize={name.length > 7 ? 24 : 28} fontWeight={800} fill={PAPER} fontFamily="Mukta" letterSpacing={1}>{name}</text> : null}
        {grid
          ? Array.from({ length: days }, (_, i) => {
              const { x, y } = cell(i + 1);
              const is28 = i + 1 === 28;
              return (
                <text key={i} x={x} y={y} textAnchor="middle" fontSize={is28 && ring > 0 ? 17 : 14} fontWeight={is28 && ring > 0 ? 800 : 600} fill={INK} fontFamily="Mukta">
                  {i + 1}
                </text>
              );
            })
          : null}
        {ring > 0 ? <circle cx={r28.x} cy={r28.y - 5} r={15} fill="none" stroke={GOLD} strokeWidth={4.5} strokeDasharray={95} strokeDashoffset={95 * (1 - ring)} transform={`rotate(-90 ${r28.x} ${r28.y - 5})`} /> : null}
      </g>
      <circle cx={52} cy={12} r={7} fill={RING} />
      <circle cx={140} cy={12} r={7} fill={RING} />
    </svg>
  );
};

/** A calendar that flips through `months` between `from` and `to`, stopping on the last one. */
export const FlipCalendar: React.FC<{ months: number[]; from: number; to: number; size?: number; ringAt?: number }> = ({ months, from, to, size = 300, ringAt }) => {
  const frame = useCurrentFrame();
  const step = months.length > 1 ? (to - from) / (months.length - 1) : 1;
  const k = Math.max(0, Math.min(months.length - 1, Math.floor((frame - from) / step)));
  const last = k === months.length - 1;
  return <MonthPage key={k} month={months[k]} size={size} flipAt={from + Math.round(k * step)} ringAt={last ? ringAt : undefined} />;
};

/** `count` pages fanned behind a front page showing `front` (0-11). A light bob keeps it alive. */
export const PageStack: React.FC<{ count: number; front: number; size?: number }> = ({ count, front, size = 160 }) => {
  const frame = useCurrentFrame();
  const back = Math.min(count - 1, 11);
  const MAX = 9; // degrees either side; the box is padded so the fan stays inside it
  const spread = back > 0 ? (2 * MAX) / back : 0;
  const pad = Math.ceil(size * 1.1 * Math.sin((MAX * Math.PI) / 180));
  const bob = Math.sin(frame / 10) * 2;
  const page: React.CSSProperties = { position: "absolute", left: pad, top: 2, width: size, height: size * 1.1, lineHeight: 0 };
  return (
    <div style={{ position: "relative", width: size + 2 * pad, height: size * 1.1 + 4, transform: `translateY(${bob}px)` }}>
      {Array.from({ length: back }, (_, i) => {
        const a = -MAX + i * spread;
        return (
          <div key={i} style={{ ...page, transform: `rotate(${a}deg)`, transformOrigin: "50% 100%" }}>
            <MonthPage month={(front + 1 + i) % 12} size={size} grid={false} label={false} />
          </div>
        );
      })}
      <div style={page}>
        <MonthPage month={front} size={size} />
      </div>
    </div>
  );
};
