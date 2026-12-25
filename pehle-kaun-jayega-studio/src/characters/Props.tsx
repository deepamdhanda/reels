// Moving props for Pehle Kaun Jayega? story scenes. All decoration (no data-el): check them in the frames.
//   Machine, Toy, ClockRing        factory puzzles
//   Shark, Snake, Mosquito         animal puzzles
//   StormSky, Skyscraper, Bolt, Tree   weather puzzles
//   Bar                            a growing bar for "number races"
import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const METAL = "#8C97B8";
const METAL_DARK = "#5B6585";
const TOY_COLOURS = ["#FF4D2E", "#FFC83D", "#3DD68C", "#4DA3FF", "#B57BFF"];

// ---------------------------------------------------------------- factory
/** A cartoon toy (a ball with a stripe). */
export const Toy: React.FC<{ size?: number; colour?: number }> = ({ size = 40, colour = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
    <circle cx={20} cy={20} r={18} fill={TOY_COLOURS[colour % TOY_COLOURS.length]} />
    <path d="M3 20 Q20 30 37 20" fill="none" stroke="#FFFFFF" strokeWidth={4} />
    <circle cx={13} cy={12} r={4} fill="#FFFFFF" opacity={0.6} />
  </svg>
);

/** A machine with a spinning gear and a chute. It pops a toy out at each frame in `pops`. */
export const Machine: React.FC<{ size?: number; at?: number; pops?: number[]; colour?: number }> = ({ size = 150, at = -30, pops = [], colour = 0 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 160 } });
  const shake = pops.some((p) => frame - p >= 0 && frame - p < 6) ? Math.sin(frame * 3) * 3 : 0;
  const last = [...pops].reverse().find((p) => frame >= p);
  const age = last === undefined ? -1 : frame - last;
  const toyY = age < 0 ? 0 : interpolate(age, [0, 8, 14], [0, 40, 34], clamp);
  return (
    <div style={{ position: "relative", width: size, height: size * 1.25, transform: `scale(${enter}) translateX(${shake}px)`, transformOrigin: "50% 100%" }}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={6} y={18} width={88} height={70} rx={10} fill={METAL} />
        <rect x={6} y={18} width={88} height={16} rx={8} fill={METAL_DARK} />
        <rect x={60} y={84} width={26} height={14} fill={METAL_DARK} />
        <g transform={`translate(32 56) rotate(${frame * 6})`}>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-4} y={-22} width={8} height={10} fill={b.colors.gold} transform={`rotate(${i * 45})`} />
          ))}
          <circle r={15} fill={b.colors.gold} />
          <circle r={6} fill={METAL_DARK} />
        </g>
        <circle cx={78} cy={50} r={6} fill={age >= 0 && age < 10 ? "#3DD68C" : "#FF4D2E"} />
      </svg>
      {age >= 0 ? (
        <div style={{ position: "absolute", left: size * 0.6, top: size * 0.8 + toyY * (size / 100) }}>
          <Toy size={size * 0.28} colour={colour} />
        </div>
      ) : null}
    </div>
  );
};

/** A clock ring that fills once between two frames, with a label in the middle. */
export const ClockRing: React.FC<{ from: number; to: number; size?: number; label?: string }> = ({ from, to, size = 170, label = "5 min" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, to], [0, 1], clamp);
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill={b.colors.surface} stroke={`${b.colors.text}22`} strokeWidth={16} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={b.colors.accent} strokeWidth={16} strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} strokeLinecap="round" />
      <line x1={size / 2} y1={size / 2} x2={size / 2 + Math.sin(p * Math.PI * 2) * r * 0.6} y2={size / 2 - Math.cos(p * Math.PI * 2) * r * 0.6} stroke={b.colors.text} strokeWidth={6} strokeLinecap="round" />
      <text x={size / 2} y={size * 0.78} textAnchor="middle" fontSize={size * 0.16} fontWeight={800} fill={b.colors.text} fontFamily="Mukta">{label}</text>
    </svg>
  );
};

// ---------------------------------------------------------------- animals
/** A cartoon shark that bobs, with a moving tail. */
export const Shark: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 8) * 4;
  const tail = Math.sin(frame / 4) * 8;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 200 120" aria-hidden style={{ overflow: "visible", transform: `translateY(${bob}px)` }}>
      <path d={`M20 62 Q60 26 130 40 Q170 48 182 64 Q170 80 130 84 Q60 92 20 62 Z`} fill="#6C8BB8" />
      <path d="M40 66 Q90 86 160 72 Q130 84 90 86 Q60 84 40 66 Z" fill="#E8EEF7" />
      <path d="M90 42 L112 6 L118 44 Z" fill="#5A76A0" />
      <path d={`M24 62 L${-4} ${36 + tail} L8 62 L${-4} ${88 - tail} Z`} fill="#5A76A0" />
      <circle cx={150} cy={56} r={5} fill="#121226" />
      <path d="M160 70 L176 70" stroke="#121226" strokeWidth={3} />
    </svg>
  );
};

/** A cartoon snake that wiggles. */
export const Snake: React.FC<{ size?: number }> = ({ size = 200 }) => {
  const frame = useCurrentFrame();
  const w = Math.sin(frame / 6) * 10;
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 200 120" aria-hidden style={{ overflow: "visible" }}>
      <path d={`M14 90 Q50 ${50 + w} 86 90 Q122 ${130 - w} 150 80 Q170 50 160 34`} fill="none" stroke="#3DA35D" strokeWidth={20} strokeLinecap="round" />
      <path d={`M14 90 Q50 ${50 + w} 86 90 Q122 ${130 - w} 150 80`} fill="none" stroke="#FFC83D" strokeWidth={4} strokeDasharray="6 14" />
      <ellipse cx={162} cy={30} rx={18} ry={14} fill="#3DA35D" />
      <circle cx={168} cy={26} r={3.5} fill="#121226" />
      <path d={`M178 34 L192 ${30 + (frame % 20 < 10 ? 0 : 6)} M192 ${30 + (frame % 20 < 10 ? 0 : 6)} l6 -4 M192 ${30 + (frame % 20 < 10 ? 0 : 6)} l6 4`} stroke="#E8361A" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
};

/** A cartoon mosquito with buzzing wings. `drift` makes it wander a little. */
export const Mosquito: React.FC<{ size?: number; drift?: boolean }> = ({ size = 160, drift = true }) => {
  const frame = useCurrentFrame();
  const flap = frame % 2 === 0 ? 1 : 0.35;
  const dx = drift ? Math.sin(frame / 7) * 10 : 0;
  const dy = drift ? Math.cos(frame / 5) * 8 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible", transform: `translate(${dx}px, ${dy}px)` }}>
      <ellipse cx={42} cy={36} rx={22} ry={10 * flap} fill="#CFE6FF" opacity={0.8} transform="rotate(-30 42 36)" />
      <ellipse cx={58} cy={34} rx={22} ry={10 * flap} fill="#CFE6FF" opacity={0.8} transform="rotate(30 58 34)" />
      <ellipse cx={50} cy={56} rx={10} ry={20} fill="#3B3355" />
      <circle cx={50} cy={32} r={9} fill="#3B3355" />
      <circle cx={46} cy={30} r={3} fill="#FF4D2E" />
      <circle cx={54} cy={30} r={3} fill="#FF4D2E" />
      <path d="M50 38 L50 54" stroke="#121226" strokeWidth={2} />
      <path d="M50 24 L50 6" stroke="#3B3355" strokeWidth={2.5} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s} stroke="#3B3355" strokeWidth={2.5} fill="none" strokeLinecap="round">
          <path d={`M${50 + s * 6} 52 L${50 + s * 26} 64 L${50 + s * 30} 84`} />
          <path d={`M${50 + s * 6} 58 L${50 + s * 22} 76 L${50 + s * 22} 96`} />
        </g>
      ))}
    </svg>
  );
};

// ---------------------------------------------------------------- weather
/** Dark storm clouds and falling rain across the top of the frame. Bolts flash the sky at `flashes`. */
export const StormSky: React.FC<{ at: number; height?: number; flashes?: number[] }> = ({ at, height = 1500, flashes = [] }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame - at, [0, 10], [0, 1], clamp);
  const flash = Math.max(0, ...flashes.map((f) => (frame - f >= 0 && frame - f < 6 ? 1 - (frame - f) / 6 : 0)));
  return (
    <svg width={1080} height={height} aria-hidden style={{ position: "absolute", left: 0, top: 0, opacity: fade }}>
      <rect width={1080} height={height} fill="#0B0F24" opacity={0.6} />
      <rect width={1080} height={height} fill="#DDE6FF" opacity={flash * 0.35} />
      {[0, 1, 2, 3].map((i) => {
        const x = ((i * 320 + frame * (0.6 + i * 0.15)) % 1500) - 300;
        return (
          <g key={i} transform={`translate(${x} ${240 + (i % 2) * 70})`} fill={i % 2 ? "#2A3155" : "#353D66"}>
            <circle cx={0} cy={40} r={70} />
            <circle cx={80} cy={10} r={90} />
            <circle cx={170} cy={40} r={70} />
            <rect x={0} y={40} width={170} height={70} />
          </g>
        );
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const x = random(`rx${i}`) * 1080;
        const y = ((random(`ry${i}`) * height + frame * 38) % height);
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#9FB4FF" strokeWidth={3} opacity={0.5} />;
      })}
    </svg>
  );
};

/** A tall building with a spire. Windows flicker. */
export const Skyscraper: React.FC<{ width?: number; height?: number }> = ({ width = 260, height = 760 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} viewBox="0 0 260 760" aria-hidden style={{ overflow: "visible" }}>
      <rect x={124} y={0} width={12} height={150} fill="#B9C2DE" />
      <rect x={100} y={150} width={60} height={60} fill="#7D86A8" />
      <rect x={70} y={210} width={120} height={120} fill="#6A7398" />
      <rect x={30} y={330} width={200} height={430} fill="#58608A" />
      {Array.from({ length: 40 }, (_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const on = (Math.floor(frame / 20) + i * 7) % 5 !== 0;
        return <rect key={i} x={46 + col * 36} y={350 + row * 50} width={20} height={28} fill={on ? b.colors.gold : "#2A3155"} opacity={on ? 0.85 : 1} />;
      })}
    </svg>
  );
};

/** A zig-zag lightning bolt from (x, top) down to (x, bottom), visible for a few frames after `at`. */
export const Bolt: React.FC<{ at: number; x: number; top: number; bottom: number; seed?: string }> = ({ at, x, top, bottom, seed = "b" }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 9) return null;
  const steps = 7;
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const y = top + ((bottom - top) * i) / steps;
    const jitter = i === 0 || i === steps ? 0 : (random(`${seed}${i}`) - 0.5) * 120;
    return `${x + jitter},${y}`;
  }).join(" ");
  const o = f < 2 ? 1 : f < 4 ? 0.4 : f < 6 ? 1 : 1 - (f - 6) / 4;
  return (
    <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <polyline points={pts} fill="none" stroke="#FFF6C8" strokeWidth={22} strokeLinejoin="round" opacity={0.35} />
      <polyline points={pts} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinejoin="round" />
      <circle cx={x} cy={bottom} r={50} fill="#FFF6C8" opacity={0.35} />
    </svg>
  );
};

/** A lone tree on a small hill. */
export const Tree: React.FC<{ size?: number }> = ({ size = 260 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 6) * 4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ overflow: "visible" }}>
      <ellipse cx={50} cy={98} rx={48} ry={10} fill="#2E5A3A" />
      <rect x={45} y={52} width={10} height={44} fill="#6B4423" />
      <g transform={`rotate(${sway} 50 96)`}>
        <circle cx={50} cy={40} r={26} fill="#3A7D4B" />
        <circle cx={34} cy={50} r={18} fill="#347044" />
        <circle cx={66} cy={50} r={18} fill="#347044" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- numbers
/** A horizontal bar that grows to `fraction` of `width` from `at`. Decoration: put the numbers in a NameTag. */
export const Bar: React.FC<{ at: number; fraction: number; width?: number; height?: number; colour?: "accent" | "gold" | "muted" }> = ({ at, fraction, width = 560, height = 60, colour = "accent" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 18, stiffness: 70 } });
  const fill = colour === "accent" ? b.colors.accent : colour === "gold" ? b.colors.gold : "#8C97B8";
  return (
    <div aria-hidden style={{ width, height, borderRadius: height / 2, background: `${b.colors.surface}22` }}>
      <div style={{ width: Math.max(height, width * fraction * p), height, borderRadius: height / 2, background: fill, boxShadow: colour === "accent" ? `0 0 30px ${fill}` : undefined }} />
    </div>
  );
};
