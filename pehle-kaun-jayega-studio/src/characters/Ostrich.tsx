// Props for the ostrich myth puzzle (c20). Decoration only (no data-el).
//   Ostrich:   a generic cartoon ostrich seen from the side, facing right. It breathes, blinks and can walk. `dip`
//              (0..1) bends the neck forward and down until the beak touches the ground. It never shows the head
//              inside the sand: the reel asks whether the myth is true, it does not show it as true.
//   SandMound: a small dune heap to stand in front of the ostrich's feet.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";

const INK = "#121226";
const FEATHER = "#2B2B36";
const FEATHER_LIGHT = "#44444F";
const PLUME = "#F6F0E6";
const SKIN = "#E9A79B";
const SKIN_SHADE = "#C98478";
const BEAK = "#E9B44C";
const SAND = "#E6B86A";
const SAND_DARK = "#C8944A";

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * An ostrich `size` tall (width about 0.8 × size). `dip` 0 = head up, 1 = beak at the ground in front of its feet.
 * `walk` moves the legs; `alarm` pops the eyes wide and ruffles the feathers.
 */
export const Ostrich: React.FC<{ size?: number; dip?: number; walk?: boolean; alarm?: boolean; flip?: boolean; glow?: boolean; lie?: number }> = ({ size = 360, dip = 0, walk = false, alarm = false, flip, glow, lie = 0 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  // `lie` (0..1): the real defence pose (c21). The bird drops to the ground, legs folded, head and neck flat on the ground.
  const L = Math.max(0, Math.min(1, lie));
  if (L > 0) return <LyingOstrich size={size} k={L} flip={flip} glow={glow} />;
  const k = Math.max(0, Math.min(1, dip));
  const t = frame * 0.3;
  const step = walk ? Math.sin(t) * 22 : 0;
  const breathe = Math.sin(frame / 9) * 1.5;
  const ruffle = alarm ? Math.sin(frame * 1.3) * 3 : 0;
  const blink = frame % 70 >= 40 && frame % 70 < 43 && !alarm;
  // neck: from the chest (132,112) to the head; control point and head move with the dip
  const hx = mix(152, 186, k);
  const hy = mix(30, 236, k);
  const cx = mix(150, 196, k);
  const cy = mix(80, 120, k);
  const headTilt = mix(0, 70, k);
  const leg = (deg: number, back: boolean) => (
    <g transform={`rotate(${deg} 96 168)`}>
      <path d="M96 168 L92 212 L98 252" fill="none" stroke={back ? SKIN_SHADE : SKIN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 252 L116 254" stroke={back ? SKIN_SHADE : SKIN} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 208 260" aria-hidden style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      {glow ? <ellipse cx={104} cy={140} rx={110} ry={130} fill={b.colors.gold} opacity={0.25 + 0.1 * Math.sin(frame / 5)} /> : null}
      <ellipse cx={104} cy={256} rx={60} ry={6} fill="#000" opacity={0.25} />
      {leg(-step, true)}
      <g transform={`translate(0 ${breathe})`}>
        {/* tail plume */}
        <path d={`M44 ${120 + ruffle} Q14 ${104 - ruffle} 22 ${140 + ruffle} Q12 ${160} 46 ${156} Z`} fill={PLUME} stroke={INK} strokeOpacity={0.15} strokeWidth={2} />
        {/* body */}
        <ellipse cx={92} cy={136} rx={58} ry={40} fill={FEATHER} />
        <path d={`M58 ${128 + ruffle} Q90 ${104} 128 ${122} Q100 ${150 + ruffle} 64 ${150} Z`} fill={FEATHER_LIGHT} />
        {/* white wing tips */}
        <path d={`M60 ${150 + ruffle} Q82 166 108 154 Q90 172 64 166 Z`} fill={PLUME} opacity={0.9} />
        {/* neck */}
        <path d={`M128 118 Q${cx} ${cy} ${hx} ${hy}`} fill="none" stroke={SKIN} strokeWidth={13} strokeLinecap="round" />
        {/* head */}
        <g transform={`translate(${hx} ${hy}) rotate(${headTilt})`}>
          <ellipse cx={0} cy={0} rx={15} ry={12} fill={SKIN} />
          <path d="M10 -3 L30 2 L10 7 Z" fill={BEAK} stroke={INK} strokeOpacity={0.3} strokeWidth={1.5} />
          {blink ? (
            <line x1={-2} y1={-3} x2={7} y2={-3} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
          ) : (
            <>
              <circle cx={3} cy={-3} r={alarm ? 6 : 4.5} fill="#fff" />
              <circle cx={4} cy={-3} r={alarm ? 3 : 2.6} fill={INK} />
            </>
          )}
          <path d="M-8 -12 Q-4 -20 2 -13 Q4 -21 9 -12" fill="none" stroke={FEATHER_LIGHT} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      </g>
      {leg(step, false)}
    </svg>
  );
};

/** The ostrich dropping to the ground: body lowered by `k`, neck stretched forward and flat along the ground. */
const LyingOstrich: React.FC<{ size: number; k: number; flip?: boolean; glow?: boolean }> = ({ size, k, flip, glow }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const drop = mix(0, 82, k);
  const breathe = Math.sin(frame / 9) * 1.2;
  // head goes from up (152,30) to flat on the ground in front (236,246)
  const hx = mix(152, 236, k);
  const hy = mix(30, 246, k);
  const cx = mix(150, 190, k);
  const cy = mix(80, 236, k);
  const blink = frame % 80 >= 50 && frame % 80 < 53;
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 208 260" aria-hidden style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      {glow ? <ellipse cx={130} cy={220} rx={140} ry={60} fill={b.colors.gold} opacity={0.25 + 0.1 * Math.sin(frame / 5)} /> : null}
      <ellipse cx={130} cy={256} rx={110} ry={7} fill="#000" opacity={0.25} />
      {k < 0.6 ? <path d={`M96 ${168 + drop} L92 ${212 + drop * 0.4} L98 252`} fill="none" stroke={SKIN} strokeWidth={9} strokeLinecap="round" opacity={1 - k / 0.6} /> : null}
      <g transform={`translate(0 ${drop + breathe})`}>
        <path d="M44 120 Q14 104 22 140 Q12 160 46 156 Z" fill={PLUME} stroke={INK} strokeOpacity={0.15} strokeWidth={2} />
        <ellipse cx={92} cy={136} rx={58} ry={40} fill={FEATHER} />
        <path d="M58 128 Q90 104 128 122 Q100 150 64 150 Z" fill={FEATHER_LIGHT} />
        <path d="M60 150 Q82 166 108 154 Q90 172 64 166 Z" fill={PLUME} opacity={0.9} />
      </g>
      <path d={`M128 ${118 + drop} Q${cx} ${cy} ${hx} ${hy}`} fill="none" stroke={SKIN} strokeWidth={13} strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy})`}>
        <ellipse cx={0} cy={0} rx={15} ry={11} fill={SKIN} />
        <path d="M10 -3 L30 2 L10 7 Z" fill={BEAK} stroke={INK} strokeOpacity={0.3} strokeWidth={1.5} />
        {blink ? <line x1={-2} y1={-3} x2={7} y2={-3} stroke={INK} strokeWidth={2.5} strokeLinecap="round" /> : (
          <>
            <circle cx={3} cy={-3} r={4.5} fill="#fff" />
            <circle cx={4} cy={-3} r={2.6} fill={INK} />
          </>
        )}
      </g>
    </svg>
  );
};

/** A sand heap `width` wide (height about 0.3 × width). */
export const SandMound: React.FC<{ width?: number }> = ({ width = 260 }) => (
  <svg width={width} height={width * 0.3} viewBox="0 0 200 60" aria-hidden style={{ overflow: "visible" }}>
    <path d="M0 60 Q40 18 100 14 Q160 18 200 60 Z" fill={SAND_DARK} />
    <path d="M14 60 Q60 30 112 28 Q170 34 192 60 Z" fill={SAND} />
    {[30, 80, 140].map((x) => (
      <circle key={x} cx={x} cy={52} r={2} fill={SAND_DARK} />
    ))}
  </svg>
);
