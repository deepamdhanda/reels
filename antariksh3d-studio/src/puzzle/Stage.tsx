// Small helpers shared by puzzle reels with characters.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

/** Shows children only between two frames, without naming a scene (for backdrops and characters). */
export const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

/** A bobbing gold "?" centred on x. */
export const QMark: React.FC<{ x: number; y: number; delay?: number; size?: number }> = ({ x, y, delay = 0, size = 96 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const dy = Math.sin((frame + delay) / 6) * 10;
  return <div aria-hidden style={{ position: "absolute", left: x - size * 0.3, top: y + dy, fontSize: size, fontWeight: 800, color: b.colors.gold, fontFamily: b.fontFamily, transform: `rotate(${Math.sin((frame + delay) / 9) * 10}deg)` }}>?</div>;
};

/** A big decorative number or word that pops in at a frame. */
export const BigMark: React.FC<{ text: string; at: number; x: number; y: number; size?: number }> = ({ text, at, x, y, size = 150 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const s = Math.min(1, 0.4 + f / 8);
  return <div aria-hidden style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${s})`, fontFamily: b.fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1, color: b.colors.gold, textShadow: `0 0 30px ${b.colors.gold}88` }}>{text}</div>;
};
