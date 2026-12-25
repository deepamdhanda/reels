import React from "react";
import { useCurrentFrame } from "remotion";

const ring = (count: number, radius: number, petal: number, color: string, width: number) =>
  Array.from({ length: count }, (_, i) => (
    <path
      key={`${radius}-${i}`}
      transform={`rotate(${(360 / count) * i})`}
      d={`M0 ${-radius} C ${petal} ${-radius - petal}, ${petal} ${-radius - petal * 2.2}, 0 ${-radius - petal * 3} C ${-petal} ${-radius - petal * 2.2}, ${-petal} ${-radius - petal}, 0 ${-radius} Z`}
      fill="none"
      stroke={color}
      strokeWidth={width}
    />
  ));

/** Slowly turning line mandala drawn in code. Decoration only, so it is not a checked element. */
export const Mandala: React.FC<{ color: string; size?: number; opacity?: number; style?: React.CSSProperties }> = ({ color, size = 1300, opacity = 0.16, style }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="-500 -500 1000 1000" style={{ opacity, ...style }} aria-hidden>
      <g transform={`rotate(${frame * 0.06})`}>
        {ring(16, 300, 45, color, 3)}
        <circle r={292} fill="none" stroke={color} strokeWidth={3} />
      </g>
      <g transform={`rotate(${-frame * 0.09})`}>
        {ring(12, 160, 38, color, 3)}
        <circle r={150} fill="none" stroke={color} strokeWidth={3} />
      </g>
      <g transform={`rotate(${frame * 0.14})`}>{ring(8, 40, 28, color, 3)}</g>
      <circle r={490} fill="none" stroke={color} strokeWidth={2} strokeDasharray="4 14" />
    </svg>
  );
};
