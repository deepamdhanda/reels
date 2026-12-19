// Props for the owl-riddle reel (c14) and future night or jungle scenes. Decoration only (no data-el).
//   Owl (a big-eyed, friendly riddler owl that blinks, bobs, flaps and talks), Branch (a branch to perch on),
//   NightJungle (dark tree silhouettes along the bottom), Camera (photo icon with a flash), AirPuff (a breath
//   puff, the "saans" icon), Footprints (two little footprints, the "kadam" icon). No people, no deities.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#121226";
const FEATHER = "#8A5A3B";
const FEATHER_DARK = "#6B4329";
const BELLY = "#E9C99A";
const BARK = "#5A3A22";
const LEAF = "#1F4A33";
const LEAF_DARK = "#163626";

/**
 * A friendly cartoon owl, `size` tall (width about 0.8 × size). It bobs and blinks on its own.
 * - at: swoops down into place from above
 * - talk: frame ranges where the beak opens and closes
 * - flapAt: wings flap for about a second from that frame
 */
export const Owl: React.FC<{ size?: number; at?: number; talk?: readonly (readonly [number, number])[]; flapAt?: number }> = ({ size = 300, at = -30, talk = [], flapAt }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 110 } });
  const drop = interpolate(enter, [0, 1], [-260, 0]);
  const bob = Math.sin(frame / 9) * 3;
  const blink = (frame + 40) % 84 < 4; // offset so the cover frame (0) has open eyes
  const talking = talk.some(([s, e]) => frame >= s && frame < e);
  const beak = talking ? Math.abs(Math.sin(frame / 2.4)) * 7 : 0;
  const flapT = flapAt === undefined ? 1 : (frame - flapAt) / fps;
  const flap = flapT >= 0 && flapT < 1 ? Math.sin(flapT * Math.PI * 6) * 30 : 0;
  const tilt = Math.sin(frame / 17) * 4;
  const eye = (cx: number) => (
    <g>
      <circle cx={cx} cy={64} r={22} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
      {blink ? (
        <path d={`M${cx - 18} 64 Q${cx} 72 ${cx + 18} 64`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <>
          <circle cx={cx + 2} cy={66} r={12} fill={INK} />
          <circle cx={cx + 6} cy={61} r={4} fill="#FFFFFF" />
        </>
      )}
    </g>
  );
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 160 200" aria-hidden style={{ overflow: "visible", transform: `translateY(${drop + bob}px) rotate(${tilt}deg)`, opacity: Math.min(1, enter * 2), transformOrigin: "50% 100%" }}>
      {/* wings */}
      <g transform={`rotate(${-flap} 34 100)`}>
        <path d="M34 92 Q4 120 18 170 Q34 150 44 128 Z" fill={FEATHER_DARK} stroke={INK} strokeWidth={3} />
      </g>
      <g transform={`rotate(${flap} 126 100)`}>
        <path d="M126 92 Q156 120 142 170 Q126 150 116 128 Z" fill={FEATHER_DARK} stroke={INK} strokeWidth={3} />
      </g>
      {/* body and ear tufts */}
      <path d="M30 40 L40 6 L60 30 Q80 24 100 30 L120 6 L130 40 Q150 80 140 140 Q130 190 80 192 Q30 190 20 140 Q10 80 30 40 Z" fill={FEATHER} stroke={INK} strokeWidth={4} />
      <path d="M50 110 Q80 96 110 110 Q118 160 80 180 Q42 160 50 110 Z" fill={BELLY} />
      {[118, 134, 150].map((y) => (
        <path key={y} d={`M62 ${y} q6 6 12 0 M86 ${y} q6 6 12 0`} fill="none" stroke={FEATHER} strokeWidth={2.5} strokeLinecap="round" />
      ))}
      {/* face disc, eyes, little graduation-style gold brows */}
      <ellipse cx={58} cy={64} rx={30} ry={30} fill={BELLY} opacity={0.6} />
      <ellipse cx={102} cy={64} rx={30} ry={30} fill={BELLY} opacity={0.6} />
      {eye(58)}
      {eye(102)}
      <path d="M38 38 Q56 30 72 40" fill="none" stroke={b.colors.gold} strokeWidth={5} strokeLinecap="round" />
      <path d="M88 40 Q104 30 122 38" fill="none" stroke={b.colors.gold} strokeWidth={5} strokeLinecap="round" />
      {/* beak: upper and lower halves open when talking */}
      <path d="M72 84 L88 84 L80 98 Z" fill="#F2A93B" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M74 ${92 + beak * 0.2} L86 ${92 + beak * 0.2} L80 ${100 + beak} Z`} fill="#D98A22" stroke={INK} strokeWidth={2} strokeLinejoin="round" opacity={talking ? 1 : 0} />
      {/* feet */}
      <path d="M62 190 l-6 8 M66 190 v9 M70 190 l6 8 M90 190 l-6 8 M94 190 v9 M98 190 l6 8" stroke="#F2A93B" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

/** A gnarled branch coming in from the left or right edge, `width` wide, with a few leaves that sway. */
export const Branch: React.FC<{ width?: number; from?: "left" | "right" }> = ({ width = 600, from = "right" }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 12) * 2;
  return (
    <svg width={width} height={width * 0.25} viewBox="0 0 400 100" aria-hidden style={{ overflow: "visible", transform: from === "left" ? "scaleX(-1)" : undefined }}>
      <path d="M0 52 Q120 40 260 48 Q340 52 400 30 L400 62 Q330 76 250 70 Q120 66 0 72 Z" fill={BARK} stroke={INK} strokeWidth={4} />
      <path d="M300 54 Q330 20 360 6" fill="none" stroke={BARK} strokeWidth={10} strokeLinecap="round" />
      <g transform={`rotate(${sway} 360 6)`}>
        <ellipse cx={372} cy={0} rx={22} ry={11} fill={LEAF} stroke={INK} strokeWidth={2} transform="rotate(-30 372 0)" />
        <ellipse cx={350} cy={-6} rx={18} ry={9} fill={LEAF_DARK} stroke={INK} strokeWidth={2} transform="rotate(20 350 -6)" />
      </g>
    </svg>
  );
};

/** Dark jungle tree silhouettes along the bottom of the frame, their tops near screen y `top`. Full width. */
export const NightJungle: React.FC<{ top?: number }> = ({ top = 1300 }) => {
  const frame = useCurrentFrame();
  const trees = [
    [60, 0, 1.1],
    [230, 60, 0.9],
    [420, 20, 1.2],
    [640, 70, 0.85],
    [830, 10, 1.15],
    [1010, 50, 1],
  ] as const;
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0 }}>
      {trees.map(([x, dy, s], i) => {
        const sway = Math.sin(frame / 14 + i) * 3;
        const y = top + dy;
        return (
          <g key={i} transform={`rotate(${sway} ${x} ${y + 300})`}>
            <rect x={x - 14} y={y + 120} width={28} height={600} fill={LEAF_DARK} />
            <circle cx={x} cy={y + 60} r={110 * s} fill={LEAF} opacity={0.85} />
            <circle cx={x - 70 * s} cy={y + 130} r={80 * s} fill={LEAF_DARK} opacity={0.9} />
            <circle cx={x + 70 * s} cy={y + 130} r={80 * s} fill={LEAF_DARK} opacity={0.9} />
          </g>
        );
      })}
      <rect x={0} y={top + 240} width={1080} height={1920} fill={LEAF_DARK} />
      {/* fireflies */}
      {Array.from({ length: 10 }, (_, i) => {
        const fx = (i * 113 + frame * (0.6 + (i % 3) * 0.3)) % 1080;
        const fy = top + 40 + ((i * 71) % 200) + Math.sin(frame / 8 + i) * 20;
        const on = 0.4 + 0.6 * Math.abs(Math.sin(frame / 10 + i * 1.7));
        return <circle key={`f${i}`} cx={fx} cy={fy} r={5} fill="#FFF27A" opacity={on} />;
      })}
    </svg>
  );
};

/** A cartoon camera, `size` wide. The flash fires every couple of seconds. */
export const Camera: React.FC<{ size?: number }> = ({ size = 150 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const flash = interpolate(frame % 60, [0, 3, 10], [1, 1, 0], clamp);
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden style={{ overflow: "visible" }}>
      <rect x={30} y={8} width={26} height={12} rx={3} fill="#3A3F6B" stroke={INK} strokeWidth={3} />
      <rect x={6} y={18} width={88} height={56} rx={10} fill="#4B5088" stroke={INK} strokeWidth={3.5} />
      <circle cx={50} cy={46} r={20} fill="#2A2E52" stroke={INK} strokeWidth={3} />
      <circle cx={50} cy={46} r={12} fill="#6FB7F2" />
      <circle cx={45} cy={41} r={4} fill="#FFFFFF" opacity={0.8} />
      <rect x={74} y={24} width={12} height={8} rx={2} fill={b.colors.gold} stroke={INK} strokeWidth={2} />
      <circle cx={80} cy={28} r={18} fill="#FFFFFF" opacity={flash * 0.7} />
    </svg>
  );
};

/** A breath puff: swirly air lines drifting out, `size` wide (the "saans" icon). */
export const AirPuff: React.FC<{ size?: number }> = ({ size = 150 }) => {
  const frame = useCurrentFrame();
  const drift = (frame % 45) / 45;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden style={{ overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const p = (drift + i / 3) % 1;
        return (
          <path
            key={i}
            d={`M${8 + p * 20} ${20 + i * 20} q20 -12 40 0 t30 0 q10 6 4 14 q-6 6 -12 0`}
            fill="none"
            stroke="#BFE6FF"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={1 - p * 0.7}
          />
        );
      })}
    </svg>
  );
};

/** Two little footprints, one a step ahead of the other, `size` wide (the "kadam" icon). They press in turn. */
export const Footprints: React.FC<{ size?: number }> = ({ size = 150 }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 15) % 2;
  const foot = (x: number, y: number, flip: boolean, on: boolean) => (
    <g transform={`translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""}`} opacity={on ? 1 : 0.55}>
      <ellipse cx={0} cy={12} rx={11} ry={17} fill="#F6E9C8" stroke={INK} strokeWidth={2.5} />
      {[-8, -3, 2, 7].map((dx, i) => (
        <circle key={i} cx={dx} cy={-11 + Math.abs(dx) * 0.3} r={i === 0 ? 4.2 : 3.2} fill="#F6E9C8" stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden style={{ overflow: "visible" }}>
      {foot(34, 46, false, step === 0)}
      {foot(66, 24, true, step === 1)}
    </svg>
  );
};
