import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

/** Clay lamp whose flame rises with the voice. `voice` is 0 (silent) to 1 (loud). */
export const Diya: React.FC<{ voice: number; size?: number; style?: React.CSSProperties }> = ({ voice, size = 280, style }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const flicker = Math.sin(frame * 0.37) * 0.04 + Math.sin(frame * 0.91) * 0.03;
  const scale = 0.82 + voice * 0.38 + flicker;
  const sway = Math.sin(frame * 0.23) * 2.5;
  return (
    <div data-el="diya" data-kind="decor" style={{ width: size, height: size, ...style }}>
      <svg width={size} height={size} viewBox="0 0 280 280" aria-hidden>
        <defs>
          <radialGradient id="diya-glow">
            <stop offset="0%" stopColor={b.colors.gold} stopOpacity={0.55} />
            <stop offset="100%" stopColor={b.colors.gold} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="diya-flame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF3B0" />
            <stop offset="55%" stopColor="#FFB020" />
            <stop offset="100%" stopColor="#E0520F" />
          </linearGradient>
          <linearGradient id="diya-clay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4622D" />
            <stop offset="100%" stopColor="#7A3213" />
          </linearGradient>
        </defs>
        <circle cx={140} cy={108} r={70 + voice * 34} fill="url(#diya-glow)" />
        <g transform={`translate(140 170) rotate(${sway}) scale(${scale}) translate(-140 -170)`}>
          <path d="M140 62 C 168 106, 170 138, 140 170 C 110 138, 112 106, 140 62 Z" fill="url(#diya-flame)" />
          <path d="M140 110 C 152 130, 152 150, 140 168 C 128 150, 128 130, 140 110 Z" fill="#FFF6CC" />
        </g>
        <path d="M46 176 C 80 190, 200 190, 234 176 C 228 222, 192 246, 140 246 C 88 246, 52 222, 46 176 Z" fill="url(#diya-clay)" />
        <ellipse cx={140} cy={176} rx={94} ry={15} fill="#3D1707" />
        <ellipse cx={140} cy={176} rx={80} ry={10} fill={b.colors.gold} opacity={0.75} />
        <path d="M80 214 C 110 228, 170 228, 200 214" fill="none" stroke={b.colors.gold} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      </svg>
    </div>
  );
};
