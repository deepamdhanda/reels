import React from "react";

/** Small lotus between two gold lines, used as a divider in shloka cards. */
export const LotusDivider: React.FC<{ color: string; width?: number; style?: React.CSSProperties }> = ({ color, width = 420, style }) => (
  <svg width={width} height={44} viewBox="0 0 420 44" style={{ display: "block", ...style }} aria-hidden>
    <path d="M0 30 H150 M270 30 H420" stroke={color} strokeWidth={3} strokeLinecap="round" />
    <g fill={color}>
      <path d="M210 4 C 222 16, 222 30, 210 38 C 198 30, 198 16, 210 4 Z" />
      <path d="M186 12 C 202 18, 208 30, 208 38 C 194 38, 182 28, 186 12 Z" opacity={0.8} />
      <path d="M234 12 C 218 18, 212 30, 212 38 C 226 38, 238 28, 234 12 Z" opacity={0.8} />
      <path d="M166 24 C 182 24, 198 32, 204 39 C 188 42, 172 36, 166 24 Z" opacity={0.6} />
      <path d="M254 24 C 238 24, 222 32, 216 39 C 232 42, 248 36, 254 24 Z" opacity={0.6} />
    </g>
  </svg>
);
