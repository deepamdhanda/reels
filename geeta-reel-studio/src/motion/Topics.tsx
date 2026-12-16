// Graphics made for one verse's topic. All positions are canvas pixels passed in by the reel.
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";
import { ICONS } from "./Graphics";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Place = { x: number; y: number };
const at0: React.CSSProperties = { position: "absolute" };
const fadeIn = (f: number, d = 6) => interpolate(f, [0, d], [0, 1], clamp);

/** Clock hands spin, then stop at three o'clock. */
export const ClockSpin: React.FC<Place & { at: number; size?: number }> = ({ at, x, y, size = 220 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const turn = interpolate(f, [0, 28], [-1080, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <circle r={54} fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30})`} y1={-47} y2={-41} stroke={b.colors.text} strokeWidth={3} strokeLinecap="round" />)}
      <line transform={`rotate(${90 + turn * 0.25})`} y2={-25} stroke={b.colors.accent2} strokeWidth={6} strokeLinecap="round" />
      <line transform={`rotate(${turn})`} y2={-40} stroke={b.colors.text} strokeWidth={4} strokeLinecap="round" />
      <circle r={5} fill={b.colors.accent} />
    </svg>
  );
};

/** A browser strip whose tabs keep multiplying and shrinking. */
export const BrowserTabs: React.FC<Place & { at: number; width?: number; max?: number; every?: number }> = ({ at, x, y, width = 840, max = 22, every = 4 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const n = Math.min(max, Math.floor(f / every) + 1);
  const w = (width - 28) / n;
  return (
    <div aria-hidden style={{ ...at0, left: x, top: y, width, height: 96, background: b.colors.surface, borderRadius: 20, padding: "16px 14px 0", boxSizing: "border-box", display: "flex", alignItems: "flex-end", opacity: fadeIn(f, 3) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: w - 3, marginRight: 3, height: 66, flex: "none", boxSizing: "border-box", background: i === n - 1 ? b.colors.accent : `${b.colors.text}2E`, borderRadius: "12px 12px 0 0", display: "flex", alignItems: "center", justifyContent: "center", color: b.colors.surface, fontSize: 28, fontWeight: 800 }}>
          {w > 90 ? "×" : null}
        </div>
      ))}
    </div>
  );
};

/** Curving streaks of wind across the frame. */
export const WindLines: React.FC<Place & { at: number; width?: number; height?: number }> = ({ at, x, y, width = 900, height = 210 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 8) }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const yy = 25 + i * ((height - 50) / 4);
        return <path key={i} d={`M-40 ${yy} C ${width * 0.25} ${yy - 34}, ${width * 0.4} ${yy + 34}, ${width * 0.62} ${yy} S ${width * 0.82} ${yy - 42}, ${width * 0.78} ${yy - 12}`} pathLength={100} stroke={i % 2 ? b.colors.gold : b.colors.onBg} strokeOpacity={0.85} strokeWidth={8} strokeLinecap="round" strokeDasharray="34 66" strokeDashoffset={100 - ((f * (2.8 + i * 0.5) + i * 21) % 100)} />;
      })}
    </svg>
  );
};

/** Rings that keep spreading from a point, used around the diya in gentle moments. */
export const PulseRings: React.FC<Place & { at: number; radius?: number }> = ({ at, x, y, radius = 300 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return (
    <svg width={radius * 2} height={radius * 2} viewBox={`${-radius} ${-radius} ${radius * 2} ${radius * 2}`} fill="none" aria-hidden style={{ ...at0, left: x - radius, top: y - radius }}>
      {[0, 1, 2].map((i) => {
        const u = ((f + i * 20) % 60) / 60;
        return <circle key={i} r={40 + u * (radius - 44)} stroke={b.colors.gold} strokeWidth={5} opacity={(1 - u) * 0.8 * fadeIn(f, 10)} />;
      })}
    </svg>
  );
};

/** A switch that gets flipped off and springs straight back on. */
export const SwitchToggle: React.FC<Place & { at: number; width?: number }> = ({ at, x, y, width = 260 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const { fps } = useVideoConfig();
  if (f < 0) return null;
  const cycle = f % 34;
  const off = spring({ frame: cycle, fps, config: { damping: 14, stiffness: 220 } }) - spring({ frame: cycle - 15, fps, config: { damping: 9, stiffness: 240 } });
  const h = width / 2;
  const pad = h * 0.1;
  const knob = h - pad * 2;
  return (
    <div aria-hidden style={{ ...at0, left: x, top: y, width, height: h, borderRadius: h, background: off > 0.5 ? b.colors.text : b.colors.accent, border: `6px solid ${b.colors.gold}`, boxSizing: "border-box", opacity: fadeIn(f, 4) }}>
      <div style={{ position: "absolute", top: pad - 6, left: pad - 6 + (1 - off) * (width - knob - pad * 2), width: knob, height: knob, borderRadius: "50%", background: b.colors.surface }} />
    </div>
  );
};

/** A dot runs off and is brought back to the centre, again and again. */
export const ReturnLoop: React.FC<Place & { at: number; width?: number; height?: number }> = ({ at, x, y, width = 840, height = 260 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const P = 42;
  const pos = (g: number) => {
    const c = Math.floor(Math.max(0, g) / P);
    const u = (Math.max(0, g) % P) / P;
    const a = c * 2.4 + 0.5;
    const r = Math.sin(u * Math.PI);
    return [width / 2 + Math.cos(a) * r * width * 0.44, height / 2 + Math.sin(a) * r * height * 0.42 + Math.sin(u * 9) * r * 16];
  };
  const [dx, dy] = pos(f);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <circle cx={width / 2} cy={height / 2} r={42} fill="none" stroke={b.colors.gold} strokeWidth={7} />
      <circle cx={width / 2} cy={height / 2} r={10} fill={b.colors.gold} />
      {Array.from({ length: 9 }, (_, i) => {
        const [tx, ty] = pos(f - (i + 1) * 1.5);
        return <circle key={i} cx={tx} cy={ty} r={15 - i * 1.3} fill={b.colors.accent} opacity={0.55 - i * 0.055} />;
      })}
      <circle cx={dx} cy={dy} r={20} fill={b.colors.accent} />
    </svg>
  );
};

/** A row of moon phases that light up one after another. */
export const MoonPhases: React.FC<Place & { at: number; width?: number; count?: number }> = ({ at, x, y, width = 880, count = 5 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const cell = width / count;
  const r = cell * 0.36;
  const active = Math.floor(Math.max(0, f) / 12) % count;
  return (
    <svg width={width} height={cell} viewBox={`0 0 ${width} ${cell}`} aria-hidden style={{ ...at0, left: x, top: y }}>
      {Array.from({ length: count }, (_, i) => {
        const cx = cell * (i + 0.5);
        const offset = ((i - (count - 1) / 2) / ((count - 1) / 2)) * r * 1.6;
        return (
          <g key={i} opacity={fadeIn(f - i * 3) * (i === active ? 1 : 0.55)}>
            <clipPath id={`moon-${i}`}><circle cx={cx} cy={cell / 2} r={r} /></clipPath>
            <circle cx={cx} cy={cell / 2} r={r} fill={b.colors.gold} />
            {i === (count - 1) / 2 ? null : <circle cx={cx + offset} cy={cell / 2} r={r} fill={b.colors.bg} clipPath={`url(#moon-${i})`} />}
            <circle cx={cx} cy={cell / 2} r={r} fill="none" stroke={b.colors.gold} strokeWidth={i === active ? 6 : 3} />
          </g>
        );
      })}
    </svg>
  );
};

/** A line that rises and falls as it draws: good times and bad times both change. */
export const WaveLine: React.FC<Place & { at: number; dur?: number; width?: number; height?: number }> = ({ at, x, y, dur = 90, width = 860, height = 200 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const p = interpolate(f, [0, dur], [0, 1], clamp);
  const point = (u: number): [number, number] => [20 + u * (width - 40), height / 2 - Math.sin(u * Math.PI * 3 + 0.4) * (height / 2 - 18)];
  const pts = Array.from({ length: 61 }, (_, i) => point((p * i) / 60));
  const [hx, hy] = point(p);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y }}>
      <line x1={0} x2={width} y1={height / 2} y2={height / 2} stroke={b.colors.onBg} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="6 14" />
      <polyline points={pts.map((q) => q.join(",")).join(" ")} stroke={b.colors.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={15} fill={b.colors.accent} />
    </svg>
  );
};

/** A sun and a snowflake that keep trading places. */
export const SeasonOrbit: React.FC<Place & { at: number; size?: number }> = ({ at, x, y, size = 130 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const spin = f * 3;
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <circle r={40} fill="none" stroke={b.colors.text} strokeOpacity={0.2} strokeWidth={3} strokeDasharray="4 8" />
      <g transform={`rotate(${spin})`}>
        <g transform="translate(0 -40)">
          <circle r={13} fill={b.colors.accent} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} transform={`rotate(${i * 45})`} y1={-16} y2={-20} stroke={b.colors.accent} strokeWidth={3} strokeLinecap="round" />)}
        </g>
        <g transform="translate(0 40)" stroke="#2D7FB8" strokeWidth={3.5} strokeLinecap="round">
          {[0, 60, 120].map((a) => <line key={a} transform={`rotate(${a})`} y1={-15} y2={15} />)}
        </g>
      </g>
    </svg>
  );
};

/** Story circles with a turning gradient ring. */
export const StoryRings: React.FC<{ items: { icon: keyof typeof ICONS; label: string; at: number }[] }> = ({ items }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div data-el="title" data-kind="content" style={{ display: "flex", justifyContent: "space-between", fontFamily: b.fontFamily }}>
      {items.map(({ icon, label, at }) => {
        const p = spring({ frame: frame - at, fps, config: { damping: 11, stiffness: 170 } });
        return (
          <div key={label} style={{ width: 280, textAlign: "center", opacity: interpolate(frame - at, [0, 3], [0, 1], clamp) }}>
            <div style={{ width: 230, height: 230, margin: "0 auto", position: "relative", transform: `scale(${Math.min(1, p)})` }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `conic-gradient(from ${frame * 5}deg, ${b.colors.gold}, ${b.colors.accent}, ${b.colors.accent2}, ${b.colors.gold})` }} />
              <div style={{ position: "absolute", inset: 14, borderRadius: "50%", background: b.colors.surface, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={110} height={110} viewBox="0 0 64 64" fill="none" stroke={b.colors.accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">{ICONS[icon]}</svg>
              </div>
            </div>
            <div style={{ color: b.colors.onBg, fontSize: 52, fontWeight: 800, marginTop: 14 }}>{label}</div>
          </div>
        );
      })}
    </div>
  );
};

/** A winding road that draws itself with a walker at the tip. It wobbles because the road is your own. */
export const WalkPath: React.FC<Place & { at: number; dur?: number; width?: number; height?: number }> = ({ at, x, y, dur = 70, width = 860, height = 210 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const p = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const point = (u: number): [number, number] => [24 + u * (width - 48), height - 30 - u * (height - 90) - Math.sin(u * 15) * 26];
  const pts = Array.from({ length: 70 }, (_, i) => point((p * i) / 69));
  const [hx, hy] = point(p);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y }}>
      <polyline points={pts.map((q) => q.join(",")).join(" ")} stroke={b.colors.gold} strokeWidth={10} strokeDasharray="20 16" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={18} fill={b.colors.accent} stroke={b.colors.surface} strokeWidth={5} />
    </svg>
  );
};

/** A Follow button that gets tapped and turns into Following. */
export const FollowButton: React.FC<Place & { at: number; tapAt: number }> = ({ at, tapAt, x, y }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 170 } });
  const tap = frame - tapAt;
  const on = tap >= 0;
  const press = interpolate(tap, [-3, 0, 5], [1, 0.9, 1], clamp);
  const u = interpolate(tap, [0, 18], [0, 1], clamp);
  return (
    <div style={{ ...at0, left: x, top: y, transform: `scale(${Math.min(1, pop) * press})`, transformOrigin: "left center" }}>
      <div data-el="sticker" data-kind="content" style={{ fontFamily: b.fontFamily, fontSize: 64, fontWeight: 800, padding: "20px 56px", borderRadius: 20, background: on ? b.colors.surface : b.colors.accent, color: on ? b.colors.text : b.colors.surface, position: "relative" }}>
        {on ? "Following ✓" : "Follow"}
        {tap >= 0 && tap <= 18 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 200 * u, height: 200 * u, marginLeft: -100 * u, marginTop: -100 * u, borderRadius: "50%", border: `8px solid ${b.colors.gold}`, opacity: 1 - u }} /> : null}
      </div>
    </div>
  );
};

/** A leader with a line of followers tracing the same path. */
export const FollowerLine: React.FC<Place & { at: number; width?: number; height?: number; count?: number }> = ({ at, x, y, width = 900, height = 170, count = 9 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const SPAN = width + 500;
  const pos = (s: number) => {
    const v = ((s % SPAN) + SPAN) % SPAN;
    return [v - 250, height / 2 + Math.sin(v / 80) * (height / 2 - 28)];
  };
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 8) }}>
      {Array.from({ length: count }, (_, i) => {
        const [cx, cy] = pos(f * 10 + 500 - (i + 1) * 58);
        return <circle key={i} cx={cx} cy={cy} r={14} fill={b.colors.onBg} opacity={0.85 - i * 0.05} />;
      })}
      {(() => {
        const [cx, cy] = pos(f * 10 + 500);
        return <circle cx={cx} cy={cy} r={26} fill={b.colors.gold} />;
      })()}
    </svg>
  );
};

/** An eye that blinks and looks around. */
export const EyeBlink: React.FC<Place & { at: number; size?: number }> = ({ at, x, y, size = 170 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const c = f % 50;
  const open = c < 3 ? 1 - c / 3 : c < 6 ? (c - 3) / 3 : 1;
  const look = Math.sin(f / 13) * 11;
  return (
    <svg width={size} height={size * 0.65} viewBox="-60 -39 120 78" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <g transform={`scale(1 ${Math.max(0.08, open)})`}>
        <path d="M-54 0 C-28 -46 28 -46 54 0 C28 46 -28 46 -54 0 Z" fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={5} />
        <circle cx={look} r={21} fill={b.colors.accent} />
        <circle cx={look} r={10} fill={b.colors.bg} />
      </g>
    </svg>
  );
};

/** A heart that beats. */
export const HeartBeat: React.FC<Place & { at: number; size?: number }> = ({ at, x, y, size = 170 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const c = f % 26;
  const beat = 1 + 0.14 * Math.exp(-c / 4) * Math.sin(c * 0.9 + 1);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f), transform: `scale(${beat})` }}>
      <path d="M32 56 C8 38 4 26 8 17 C12 8 26 8 32 20 C38 8 52 8 56 17 C60 26 56 38 32 56 Z" fill={b.colors.accent} stroke={b.colors.gold} strokeWidth={3} />
    </svg>
  );
};

/** A balance beam that swings, then settles level at `levelAt`. */
export const BalanceScale: React.FC<Place & { at: number; levelAt: number; size?: number }> = ({ at, levelAt, x, y, size = 400 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const settle = interpolate(frame, [levelAt, levelAt + 16], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tilt = Math.sin(f / 8) * 13 * settle;
  const rad = (tilt * Math.PI) / 180;
  const L = 130;
  const ends = [-1, 1].map((d) => [d * L * Math.cos(rad), d * L * Math.sin(rad)]);
  return (
    <svg width={size} height={size * 0.55} viewBox="-200 -30 400 220" fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <line y1={0} y2={165} stroke={b.colors.gold} strokeWidth={9} strokeLinecap="round" />
      <line x1={-50} x2={50} y1={170} y2={170} stroke={b.colors.gold} strokeWidth={11} strokeLinecap="round" />
      <line x1={ends[0][0]} y1={ends[0][1]} x2={ends[1][0]} y2={ends[1][1]} stroke={b.colors.gold} strokeWidth={9} strokeLinecap="round" />
      <circle r={11} fill={settle < 0.05 ? b.colors.accent : b.colors.gold} />
      {ends.map(([ex, ey], i) => (
        <g key={i} transform={`translate(${ex} ${ey})`} stroke={b.colors.onBg} strokeWidth={4}>
          <line x2={-38} y2={62} />
          <line x2={38} y2={62} />
          <path d="M-46 62 H46 C42 92 -42 92 -46 62 Z" fill={i ? b.colors.accent2 : b.colors.accent} stroke="none" />
        </g>
      ))}
    </svg>
  );
};

/** Two words on a flip card, e.g. HERO then ZERO. */
export const FlipWord: React.FC<{ first: string; second: string; at: number; flipAt: number; size?: number }> = ({ first, second, at, flipAt, size = 190 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 170 } });
  const flip = interpolate(frame - flipAt, [0, 12], [0, 180], clamp);
  const showSecond = flip > 90;
  return (
    <div data-el="number" data-kind="content" style={{ width: "fit-content", fontFamily: b.fontFamily, fontSize: size, fontWeight: 800, lineHeight: 1, letterSpacing: 4, padding: "14px 54px", borderRadius: b.radius, background: showSecond ? b.colors.accent2 : b.colors.gold, color: showSecond ? "#FFFFFF" : b.colors.bg, transform: `perspective(900px) rotateX(${showSecond ? flip - 180 : flip}deg) scale(${Math.min(1, pop)})` }}>
      {showSecond ? second : first}
    </div>
  );
};

/** A row of chain links that join one by one. With `breakAt` it snaps in the middle. */
export const ChainRow: React.FC<Place & { at: number[]; breakAt?: number; width?: number }> = ({ at, breakAt, x, y, width = 860 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = at.length;
  const step = width / n;
  const w = step * 1.2;
  const apart = breakAt === undefined ? 0 : spring({ frame: frame - breakAt, fps, config: { damping: 11, stiffness: 150 } });
  return (
    <svg width={width + 120} height={120} viewBox={`-60 0 ${width + 120} 120`} fill="none" aria-hidden style={{ ...at0, left: x - 60, top: y }}>
      {at.map((a, i) => {
        const p = spring({ frame: frame - a, fps, config: { damping: 10, stiffness: 200 } });
        const shift = (i < n / 2 ? -1 : 1) * apart * 50;
        const tall = i % 2 === 0;
        return (
          <rect key={i} x={i * step + shift + step / 2 - w / 2} y={tall ? 30 : 40} width={w} height={tall ? 60 : 40} rx={tall ? 30 : 20} stroke={b.colors.gold} strokeWidth={tall ? 12 : 9} opacity={interpolate(frame - a, [0, 3], [0, 1], clamp)} transform={`translate(0 ${(1 - p) * -40})`} />
        );
      })}
    </svg>
  );
};

/** A row of days that fill in, where one misses, and the filled ones stay lit. */
export const StreakDots: React.FC<Place & { at: number; missAt: number; width?: number; count?: number; miss?: number }> = ({ at, missAt, x, y, width = 860, count = 7, miss = 4 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const size = width / count - 14;
  return (
    <div style={{ ...at0, left: x, top: y, width, display: "flex", justifyContent: "space-between" }} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const on = fadeIn(frame - at - i * 3, 4);
        const missed = i === miss && frame >= missAt;
        const dim = i > miss && frame >= missAt;
        return <div key={i} style={{ width: size, height: size, borderRadius: "50%", opacity: on * (dim ? 0.25 : 1), background: missed ? "transparent" : b.colors.gold, border: `8px solid ${missed ? b.colors.accent2 : b.colors.gold}` }} />;
      })}
    </div>
  );
};

/** A phone battery that keeps draining and turns red near empty. */
export const BatteryDrain: React.FC<Place & { at: number; dur?: number; width?: number }> = ({ at, dur = 80, x, y, width = 420 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const level = interpolate(f, [0, dur], [1, 0.08], { ...clamp, easing: Easing.out(Easing.quad) });
  const height = width * 0.42;
  return (
    <div style={{ ...at0, left: x, top: y, opacity: fadeIn(f), display: "flex", alignItems: "center" }} aria-hidden>
      <div style={{ width, height, border: `10px solid ${b.colors.onBg}`, borderRadius: 28, padding: 10 }}>
        <div style={{ width: `${level * 100}%`, height: "100%", borderRadius: 12, background: level < 0.3 ? b.colors.accent2 : b.colors.gold }} />
      </div>
      <div style={{ width: 20, height: height * 0.4, background: b.colors.onBg, borderRadius: "0 10px 10px 0" }} />
    </div>
  );
};

/** Rivers flow into a level ocean, and the ocean stays where it is. */
export const OceanRivers: React.FC<Place & { at: number; width?: number; height?: number }> = ({ at, x, y, width = 880, height = 270 }) => {
  const b = useBrand();
  const f = useCurrentFrame() - at;
  const flow = interpolate(f, [0, 30], [1, 0], clamp);
  const wave = (shift: number, level: number) => {
    let d = `M0 ${level}`;
    for (let px = 0; px <= width; px += 20) d += ` L${px} ${(level + Math.sin((px + f * 2.2 + shift) / 55) * 7).toFixed(1)}`;
    return `${d} L${width} ${height} L0 ${height} Z`;
  };
  return (
    <svg width={width} height={height} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 10) }}>
      {[0.12, 0.38, 0.62, 0.88].map((p, i) => (
        <path key={p} d={`M${p * width} 0 C${p * width} ${height * 0.25}, ${width / 2 + (p - 0.5) * 300} ${height * 0.3}, ${width / 2 + (p - 0.5) * 300} ${height * 0.56}`} fill="none" stroke={b.colors.gold} strokeWidth={8} strokeLinecap="round" strokeDasharray="22 22" strokeDashoffset={-(f + i * 7) * 2.2} pathLength={undefined} opacity={1 - flow} />
      ))}
      <path d={wave(0, height * 0.55)} fill={b.colors.accent2} opacity={0.75} />
      <path d={wave(90, height * 0.66)} fill={b.colors.gold} opacity={0.55} />
    </svg>
  );
};

/** A comment being typed, which pauses and gets rubbed out. */
export const TypingBubble: React.FC<Place & { at: number; eraseAt: number; width?: number; text?: string }> = ({ at, eraseAt, x, y, width = 780, text = "Bro, tumse toh..." }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const shown = Math.round(interpolate(frame - at, [0, 24], [0, text.length], clamp));
  const gone = Math.round(interpolate(frame - eraseAt, [0, 14], [0, text.length], clamp));
  const count = Math.max(0, shown - gone);
  return (
    <div aria-hidden style={{ ...at0, left: x, top: y, width, opacity: fadeIn(frame - at), background: b.colors.surface, color: b.colors.text, fontFamily: b.fontFamily, fontSize: 56, fontWeight: 700, borderRadius: b.radius, padding: "22px 30px", minHeight: 74, boxSizing: "content-box" }}>
      {text.slice(0, count)}
      <span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1, color: b.colors.accent }}>|</span>
    </div>
  );
};

/** Several different circles settle at one size on one level line. */
export const EqualRow: React.FC<Place & { at: number; levelAt: number; width?: number; count?: number }> = ({ at, levelAt, x, y, width = 860, count = 5 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const level = spring({ frame: frame - levelAt, fps, config: { damping: 18, stiffness: 90 } });
  const start = [0.55, 1.2, 0.8, 1.35, 0.65];
  const base = 118;
  return (
    <div aria-hidden style={{ ...at0, left: x, top: y, width, height: base * 1.4, display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderBottom: `8px solid ${b.colors.gold}`, paddingBottom: 14, opacity: fadeIn(frame - at, 10) }}>
      {Array.from({ length: count }, (_, i) => {
        const size = base * (start[i % start.length] + (1 - start[i % start.length]) * level);
        return <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: b.colors.gold }} />;
      })}
    </div>
  );
};

/** A conch shell that wobbles in, glows from `glowAt`, and sends out sound rings from `soundAt`. */
export const ConchShell: React.FC<Place & { at: number; size?: number; glowAt?: number; soundAt?: number }> = ({ at, x, y, size = 260, glowAt, soundAt }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  const pop = spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } });
  const glow = glowAt === undefined ? 0 : interpolate(frame - glowAt, [0, 10], [0, 1], clamp);
  const ring = (i: number) => (soundAt === undefined || frame < soundAt ? 0 : ((frame - soundAt + i * 12) % 36) / 36);
  const wobble = Math.sin(frame / 10) * 4;
  return (
    <svg width={size} height={size} viewBox="-70 -70 140 140" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f), transform: `scale(${pop}) rotate(${wobble}deg)`, filter: glow ? `drop-shadow(0 0 ${18 * glow}px ${b.colors.gold})` : undefined }}>
      {[0, 1, 2].map((i) => (soundAt !== undefined && frame >= soundAt ? <circle key={i} cx={42} cy={-30} r={10 + ring(i) * 40} fill="none" stroke={b.colors.gold} strokeWidth={4} opacity={1 - ring(i)} /> : null))}
      <path d="M-50 22 C-58 -8 -30 -46 8 -44 C40 -42 58 -18 50 4 L36 12 C30 32 4 46 -22 42 C-38 40 -48 34 -50 22 Z" fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={5} />
      <path d="M-34 18 C-30 -6 -8 -26 18 -24 M-24 30 C-16 8 6 -6 30 -4 M-6 38 C0 22 18 10 38 10" fill="none" stroke={b.colors.gold} strokeWidth={4} strokeLinecap="round" />
      <path d="M50 4 L64 -6 L60 14 Z" fill={b.colors.gold} />
    </svg>
  );
};

/** A road that splits in two. A walker reaches the fork, stops and thinks ("?" pulses), then takes a branch at `chooseAt`. */
export const ForkRoad: React.FC<Place & { at: number; chooseAt: number; width?: number; height?: number }> = ({ at, chooseAt, x, y, width = 860, height = 300 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const fx = width * 0.42;
  const fy = height / 2;
  const ends: [number, number][] = [[width - 40, 50], [width - 40, height - 50]];
  const draw = interpolate(f, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const walk = interpolate(f, [6, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const go = interpolate(frame - chooseAt, [0, 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const [ex, ey] = ends[1];
  const hx = go > 0 ? fx + (ex - fx) * go : 30 + (fx - 30) * walk;
  const hy = go > 0 ? fy + (ey - fy) * go : fy;
  const thinking = walk >= 1 && go <= 0;
  const q = thinking ? 1 + Math.sin(frame / 4) * 0.12 : 0;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <line x1={30} y1={fy} x2={30 + (fx - 30) * draw} y2={fy} stroke={b.colors.gold} strokeWidth={12} strokeLinecap="round" />
      {ends.map(([tx, ty], i) => (
        <line key={i} x1={fx} y1={fy} x2={fx + (tx - fx) * draw} y2={fy + (ty - fy) * draw} stroke={i === 1 && go > 0 ? b.colors.accent : b.colors.gold} strokeWidth={12} strokeLinecap="round" strokeDasharray="22 16" />
      ))}
      {ends.map(([tx, ty], i) => <circle key={`e${i}`} cx={tx} cy={ty} r={22 * draw} fill={i === 1 && go >= 1 ? b.colors.accent : b.colors.surface} stroke={b.colors.gold} strokeWidth={5} />)}
      {thinking ? <text x={fx} y={fy - 46} textAnchor="middle" fontSize={64 * q} fontWeight={800} fill={b.colors.gold}>?</text> : null}
      <circle cx={hx} cy={hy} r={22} fill={b.colors.accent} stroke={b.colors.surface} strokeWidth={5} />
    </svg>
  );
};

/** A figure bends under a stack of loads that drop in one by one. From `liftAt` the loads float up and away, and the figure stands straight. */
export const LoadDrop: React.FC<Place & { at: number; liftAt: number; width?: number; height?: number; labels?: string[] }> = ({ at, liftAt, x, y, width = 820, height = 460, labels = ["Kaam", "Ghar", "Result", "Log"] }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const lift = interpolate(frame - liftAt, [0, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const landed = labels.map((_, i) => spring({ frame: f - i * 7, fps, config: { damping: 13, stiffness: 150 } }));
  const weight = landed.reduce((s, v) => s + v, 0) / labels.length;
  const bend = weight * (1 - lift);
  const cx = width / 2;
  const ground = height - 16;
  const r = 34;
  const bodyH = 130 - bend * 36;
  const headY = ground - bodyH - 2 * r;
  const lean = bend * 14;
  const boxH = 56;
  const boxW = 240;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <line x1={cx - 220} y1={ground} x2={cx + 220} y2={ground} stroke={b.colors.gold} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      <path d={`M${cx + lean} ${ground - bodyH} Q${cx + bend * 26} ${ground - bodyH / 2} ${cx} ${ground}`} stroke={b.colors.accent} strokeWidth={34} strokeLinecap="round" />
      <circle cx={cx + lean} cy={headY + r} r={r} fill={b.colors.accent} stroke={b.colors.surface} strokeWidth={5} />
      {labels.map((label, i) => {
        const drop = (1 - landed[i]) * -160;
        const away = lift * (-260 - i * 60);
        const side = lift * (i % 2 ? 1 : -1) * (80 + i * 40);
        const by = headY - 10 - (i + 1) * boxH + drop + away;
        const tilt = (i % 2 ? 1 : -1) * (3 + lift * 14);
        return (
          <g key={label} transform={`translate(${cx - boxW / 2 + side + lean} ${by}) rotate(${tilt} ${boxW / 2} ${boxH / 2})`} opacity={Math.max(0, Math.min(landed[i], 1 - lift))}>
            <rect width={boxW} height={boxH - 6} rx={12} fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={4} />
            <text x={boxW / 2} y={boxH / 2 + 9} textAnchor="middle" fontSize={36} fontWeight={800} fill={b.colors.text} fontFamily={b.fontFamily}>{label}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** A compass whose needle swings about in confusion ("?" below it), then settles and points up at `settleAt`, where the label lights up. */
export const CompassSettle: React.FC<Place & { at: number; settleAt: number; size?: number; label?: string }> = ({ at, settleAt, x, y, size = 380, label = "Raah" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const s = frame - settleAt;
  const wander = Math.sin(f / 5) * 110 + Math.sin(f / 2.3) * 45;
  const settle = s < 0 ? 0 : spring({ frame: s, fps, config: { damping: 9, stiffness: 90 } });
  const angle = wander * (1 - settle);
  const lit = interpolate(s, [0, 10], [0, 1], clamp);
  const pop = spring({ frame: f, fps, config: { damping: 14, stiffness: 140 } });
  return (
    <svg width={size} height={(size * 260) / 200} viewBox="-100 -135 200 260" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f), transform: `scale(${0.6 + 0.4 * pop})` }}>
      <text y={-106} textAnchor="middle" fontSize={30} fontWeight={800} fill={lit > 0.5 ? b.colors.accent : b.colors.text} opacity={0.35 + 0.65 * lit} fontFamily={b.fontFamily}>{label}</text>
      <circle r={86} fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={7} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} transform={`rotate(${i * 45})`} y1={-76} y2={i % 2 ? -68 : -62} stroke={b.colors.text} strokeWidth={4} strokeLinecap="round" opacity={0.7} />)}
      <g transform={`rotate(${angle})`}>
        <path d="M0 -66 L13 0 L-13 0 Z" fill={b.colors.accent} />
        <path d="M0 66 L13 0 L-13 0 Z" fill={b.colors.gold} opacity={0.6} />
      </g>
      <circle r={10} fill={b.colors.gold} />
      {s < 0 ? <text y={122} textAnchor="middle" fontSize={40 + Math.sin(frame / 4) * 5} fontWeight={800} fill={b.colors.gold}>?</text> : null}
    </svg>
  );
};

/** A sun sits low under a horizon line. From `riseAt` it climbs in small steps (one per `every` frames), and its rays open
 *  as it clears the horizon. Small squares under the line count the steps, and the label lights up on the last one. */
export const SunRise: React.FC<Place & { at: number; riseAt: number; width?: number; height?: number; steps?: number; every?: number; label?: string }> = ({ at, riseAt, x, y, width = 520, height = 360, steps = 3, every = 14, label = "Ek kadam" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const done = Array.from({ length: steps }, (_, i) => spring({ frame: frame - riseAt - i * every, fps, config: { damping: 14, stiffness: 120 } }));
  const progress = done.reduce((s, v) => s + v, 0) / steps;
  const horizon = height * 0.72;
  const r = height * 0.17;
  const cx = width / 2;
  const cy = horizon + r * 0.55 - progress * (horizon - r * 1.6);
  const rays = interpolate(progress, [0.45, 1], [0, 1], clamp);
  const bob = Math.sin(f / 9) * 3;
  const lit = done[steps - 1] ?? 0;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f) }}>
      <defs><clipPath id="sunrise-sky"><rect width={width} height={horizon} /></clipPath></defs>
      <g clipPath="url(#sunrise-sky)">
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + f / 60;
          const r1 = r * 1.25;
          const r2 = r * (1.25 + 0.6 * rays);
          return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + bob + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + bob + Math.sin(a) * r2} stroke={b.colors.gold} strokeWidth={8} strokeLinecap="round" opacity={rays} />;
        })}
        <circle cx={cx} cy={cy + bob} r={r} fill={b.colors.gold} />
        <circle cx={cx} cy={cy + bob} r={r * 0.62} fill={b.colors.accent} opacity={0.35 + 0.4 * progress} />
      </g>
      <line x1={20} y1={horizon} x2={width - 20} y2={horizon} stroke={b.colors.gold} strokeWidth={7} strokeLinecap="round" />
      {done.map((d, i) => (
        <rect key={i} x={40 + i * 46} y={horizon + 26} width={34} height={34} rx={8} fill={d > 0.5 ? b.colors.accent : b.colors.surface} stroke={b.colors.gold} strokeWidth={4} transform={`translate(0 ${(1 - Math.min(d, 1)) * 10})`} />
      ))}
      <text x={width - 30} y={horizon + 56} textAnchor="end" fontSize={40} fontWeight={800} fill={lit > 0.5 ? b.colors.accent : b.colors.text} opacity={0.4 + 0.6 * lit} fontFamily={b.fontFamily}>{label}</text>
    </svg>
  );
};

/** An infinity sign draws itself, then a small light keeps travelling round it with no start and no end.
 *  Each label lights up at its `labelAt` frame (for "ajanma, nitya, shashwat"). Calm: no flashes. */
export const InfinityPath: React.FC<Place & { at: number; width?: number; labels?: string[]; labelAt?: number[] }> = ({ at, x, y, width = 760, labels = [], labelAt = [] }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const height = width * 0.42;
  const cx = width / 2;
  const cy = height / 2;
  const ax = width * 0.44;
  const ay = height * 0.44;
  // Lemniscate of Gerono: x = sin(a), y = sin(a)cos(a).
  const point = (u: number): [number, number] => {
    const a = u * Math.PI * 2;
    return [cx + Math.sin(a) * ax, cy + Math.sin(a) * Math.cos(a) * ay * 2];
  };
  const draw = interpolate(f, [0, 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = Array.from({ length: 121 }, (_, i) => point((draw * i) / 120));
  const loop = (k: number) => (((f - 40 - k) / 110) % 1 + 1) % 1;
  const travelling = f > 40;
  const labelH = labels.length ? 70 : 0;
  return (
    <svg width={width} height={height + labelH} viewBox={`0 0 ${width} ${height + labelH}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 10) }}>
      <polyline points={pts.map((q) => q.join(",")).join(" ")} stroke={b.colors.gold} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      {travelling
        ? Array.from({ length: 10 }, (_, i) => {
            const [tx, ty] = point(loop(i * 1.6));
            return <circle key={i} cx={tx} cy={ty} r={20 - i * 1.6} fill={b.colors.accent} opacity={(1 - i / 10) * (i === 0 ? 1 : 0.7)} />;
          })
        : null}
      {labels.map((label, i) => {
        const on = interpolate(frame - (labelAt[i] ?? at + 40 + i * 12), [0, 8], [0, 1], clamp);
        const lx = (width / labels.length) * (i + 0.5);
        return (
          <text key={label} x={lx} y={height + labelH - 12} textAnchor="middle" fontSize={46} fontWeight={800} fill={on > 0.5 ? b.colors.accent : b.colors.text} opacity={0.3 + 0.7 * on} fontFamily={b.fontFamily}>{label}</text>
        );
      })}
    </svg>
  );
};

/** Dark clouds drift in over a small light (adharm badhta hai). From `partAt` the clouds slide apart and the light
 *  grows, with soft rays (prakat). Only light is drawn, never a figure. `label` lights up when the clouds part. */
export const CloudsPart: React.FC<Place & { at: number; partAt: number; width?: number; height?: number; label?: string }> = ({ at, partAt, x, y, width = 760, height = 380, label }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const cx = width / 2;
  const cy = height * 0.5;
  const gather = interpolate(f, [0, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const part = spring({ frame: frame - partAt, fps, config: { damping: 16, stiffness: 70 } });
  const glow = 0.3 + 0.7 * part;
  const r = height * (0.08 + 0.1 * part);
  const flicker = 1 + Math.sin(f / 5) * 0.04;
  const labelH = label ? 70 : 0;
  // One cloud = three puffs on a flat base; drawn twice so the gold outline sits behind the dark fill.
  const puffs = (s: number, fill: string, stroke?: string) => (
    <g fill={fill} stroke={stroke} strokeWidth={stroke ? 10 : 0}>
      <ellipse cx={0} cy={s * 0.25} rx={s * 1.55} ry={s * 0.5} />
      <circle cx={-s * 0.65} cy={0} r={s * 0.55} />
      <circle cx={s * 0.2} cy={-s * 0.25} r={s * 0.75} />
      <circle cx={s * 0.95} cy={s * 0.05} r={s * 0.5} />
    </g>
  );
  const cloud = (side: -1 | 1, row: number) => {
    const home = cx + side * width * 0.8;
    const closed = cx + side * width * (0.1 + row * 0.1);
    const open = cx + side * width * 0.33;
    const px = interpolate(gather, [0, 1], [home, closed]) + (open - closed) * part + Math.sin(f / 20 + row * 2) * 6;
    const py = cy - height * 0.14 + row * height * 0.3;
    const s = height * (0.2 - row * 0.03);
    return (
      <g key={`${side}${row}`} transform={`translate(${px} ${py})`}>
        {puffs(s, b.colors.gold, b.colors.gold)}
        {puffs(s, b.colors.bg2)}
      </g>
    );
  };
  return (
    <svg width={width} height={height + labelH} viewBox={`0 0 ${width} ${height + labelH}`} fill="none" aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 10), overflow: "hidden" }}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + f / 80;
        const r1 = r * 1.4;
        const r2 = r * (1.4 + 1.6 * part);
        return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={b.colors.gold} strokeWidth={7} strokeLinecap="round" opacity={part * 0.8} />;
      })}
      <circle cx={cx} cy={cy} r={r * 1.9 * flicker} fill={b.colors.gold} opacity={0.2 * glow} />
      <circle cx={cx} cy={cy} r={r * flicker} fill={b.colors.gold} opacity={glow} />
      <circle cx={cx} cy={cy} r={r * 0.55} fill={b.colors.accent} opacity={0.3 + 0.5 * part} />
      {[0, 1].flatMap((row) => [cloud(-1, row), cloud(1, row)])}
      {label ? (
        <text x={cx} y={height + labelH - 14} textAnchor="middle" fontSize={50} fontWeight={800} fill={part > 0.5 ? b.colors.gold : b.colors.onBg} opacity={0.35 + 0.65 * part} fontFamily={b.fontFamily}>{label}</text>
      ) : null}
    </svg>
  );
};

/** A flame (aag) that smoke (dhuaan) rises over and hides from `coverAt`. From `clearAt` the smoke drifts away and
 *  the flame shows again, unchanged: it was there all along (Gita 3.38's image). `label` brightens when it clears. */
export const SmokeFlame: React.FC<Place & { at: number; coverAt: number; clearAt?: number; size?: number; label?: string }> = ({ at, coverAt, clearAt, x, y, size = 380, label }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const cover = interpolate(frame - coverAt, [0, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const clear = clearAt === undefined ? 0 : spring({ frame: frame - clearAt, fps, config: { damping: 18, stiffness: 60 } });
  const smoke = cover * (1 - clear);
  const flick = Math.sin(f / 4) * 0.05 + Math.sin(f / 7) * 0.03;
  const labelH = label ? 70 : 0;
  const cx = size / 2;
  const base = size * 0.86;
  const flame = (s: number, fill: string, o: number) => (
    <path
      transform={`translate(${cx} ${base}) scale(${s * (1 + flick)} ${s * (1 - flick)})`}
      d="M0 0 C-62 0 -78 -60 -48 -112 C-34 -136 -14 -150 -6 -190 C16 -160 22 -138 40 -112 C70 -66 62 0 0 0 Z"
      fill={fill}
      opacity={o}
    />
  );
  // Puffs rise from below the flame and pile up over it; on clear they drift up and out.
  // Wisps drift upward in a loop, so the smoke keeps moving; each one is a soft, blurred, semi-clear ellipse.
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const cycle = ((f + i * 11) % 66) / 66;
    const px = cx + side * (8 + ((i * 29) % 90)) * (0.6 + cycle * 0.6) + Math.sin(f / 15 + i) * 12 + side * clear * size * 0.6;
    const py = base - size * (0.12 + cycle * 0.62) - clear * size * 0.3;
    const r = size * (0.1 + (i % 3) * 0.03 + cycle * 0.07) * (0.4 + 0.6 * cover);
    const fade = Math.sin(cycle * Math.PI);
    return <ellipse key={i} cx={px} cy={py} rx={r * 1.25} ry={r} fill={i % 3 ? b.colors.onBg : b.colors.gold} opacity={(i % 3 ? 0.5 : 0.22) * fade * smoke} />;
  });
  const blur = `smoke-blur-${at}`;
  return (
    <svg width={size} height={size + labelH} viewBox={`0 0 ${size} ${size + labelH}`} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 8), overflow: "visible" }}>
      <defs><filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={size * 0.03} /></filter></defs>
      <ellipse cx={cx} cy={base - size * 0.28} rx={size * 0.34} ry={size * 0.36} fill={b.colors.gold} opacity={0.18 * (1 - smoke * 0.8)} />
      {flame(size / 400, b.colors.accent2, 1 - 0.55 * smoke)}
      {flame(size / 520, b.colors.accent, 1 - 0.55 * smoke)}
      {flame(size / 820, b.colors.gold, 1 - 0.55 * smoke)}
      <rect x={cx - size * 0.2} y={base} width={size * 0.4} height={size * 0.06} rx={size * 0.03} fill={b.colors.gold} />
      <g filter={`url(#${blur})`}>{puffs}</g>
      {label ? (
        <text x={cx} y={size + labelH - 12} textAnchor="middle" fontSize={50} fontWeight={800} fill={clear > 0.5 ? b.colors.gold : b.colors.onBg} opacity={0.4 + 0.6 * Math.max(clear, 1 - cover)} fontFamily={b.fontFamily}>{label}</text>
      ) : null}
    </svg>
  );
};

/** Three sense "gates" (eye, ear, tongue). Pings fly at them while open; each gate's doors swing shut at its `closeAt`. */
export const SenseGates: React.FC<Place & { at: number; closeAt: number[]; width?: number; labels?: string[] }> = ({ at, closeAt, x, y, width = 860, labels = ["Aankh", "Kaan", "Zubaan"] }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const gw = 200;
  const gh = 250;
  const top = 30;
  const labelH = 70;
  const gap = (width - gw * 3) / 2;
  const icon = (i: number, cx: number, cy: number) => {
    if (i === 0) {
      const look = Math.sin(f / 11) * 10;
      return (
        <g>
          <path d={`M${cx - 58} ${cy} C${cx - 30} ${cy - 44} ${cx + 30} ${cy - 44} ${cx + 58} ${cy} C${cx + 30} ${cy + 44} ${cx - 30} ${cy + 44} ${cx - 58} ${cy} Z`} fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={5} />
          <circle cx={cx + look} cy={cy} r={20} fill={b.colors.accent} />
          <circle cx={cx + look} cy={cy} r={9} fill={b.colors.bg} />
        </g>
      );
    }
    if (i === 1) {
      return (
        <g fill="none" stroke={b.colors.gold} strokeWidth={9} strokeLinecap="round">
          <path d={`M${cx - 26} ${cy - 10} C${cx - 26} ${cy - 62} ${cx + 40} ${cy - 62} ${cx + 36} ${cy - 8} C${cx + 34} ${cy + 22} ${cx + 6} ${cy + 20} ${cx + 6} ${cy + 48} C${cx + 6} ${cy + 62} ${cx - 14} ${cy + 64} ${cx - 20} ${cy + 52}`} />
          <path d={`M${cx - 6} ${cy - 10} C${cx - 4} ${cy - 34} ${cx + 18} ${cy - 30} ${cx + 14} ${cy - 10}`} />
        </g>
      );
    }
    return (
      <g>
        <path d={`M${cx - 56} ${cy - 10} Q${cx} ${cy + 56} ${cx + 56} ${cy - 10} Z`} fill={b.colors.surface} stroke={b.colors.gold} strokeWidth={5} />
        <ellipse cx={cx} cy={cy + 14} rx={22} ry={14 + Math.sin(f / 6) * 3} fill={b.colors.accent} />
      </g>
    );
  };
  const gates = [0, 1, 2].map((i) => {
    const gx = i * (gw + gap);
    const cx = gx + gw / 2;
    const cy = top + gh / 2;
    const shut = spring({ frame: frame - closeAt[i], fps, config: { damping: 13, stiffness: 140 } });
    const open = 1 - shut;
    const pings = Array.from({ length: 3 }, (_, k) => {
      const cyc = ((f + k * 13 + i * 7) % 40) / 40;
      return <circle key={k} cx={cx + (k - 1) * 70 * (1 - cyc)} cy={cy - 150 + cyc * 150} r={12} fill={b.colors.accent2} opacity={Math.sin(cyc * Math.PI) * open} />;
    });
    const leaf = (gw / 2 - 6) * shut;
    const arch = `M${gx} ${top + gh} V${top + 80} Q${cx} ${top - 60} ${gx + gw} ${top + 80} V${top + gh} Z`;
    const pop = interpolate(f, [i * 5, i * 5 + 10], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
    return (
      <g key={i} transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`}>
        {pings}
        <defs><clipPath id={`gate-${at}-${i}`}><path d={arch} /></clipPath></defs>
        <path d={arch} fill={b.colors.bg} stroke={b.colors.gold} strokeWidth={8} opacity={0.95} />
        {icon(i, cx, cy + 20)}
        <g clipPath={`url(#gate-${at}-${i})`}>
          <rect x={gx} y={top - 20} width={leaf + 6} height={gh + 20} fill={b.colors.accent} opacity={0.92} />
          <rect x={gx + gw - 6 - leaf} y={top - 20} width={leaf + 6} height={gh + 20} fill={b.colors.accent} opacity={0.92} />
        </g>
        <path d={arch} fill="none" stroke={b.colors.gold} strokeWidth={8} />
        {shut > 0.6 ? <circle cx={cx} cy={cy + 20} r={16 * shut} fill={b.colors.gold} /> : null}
        <text x={cx} y={top + gh + labelH - 14} textAnchor="middle" fontSize={46} fontWeight={800} fill={shut > 0.5 ? b.colors.gold : b.colors.onBg} fontFamily={b.fontFamily}>{labels[i]}</text>
      </g>
    );
  });
  return (
    <svg width={width} height={top + gh + labelH} viewBox={`0 0 ${width} ${top + gh + labelH}`} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 8), overflow: "visible" }}>
      {gates}
    </svg>
  );
};

/** Gita 3.42's ladder: rungs light from the bottom (senses, mind, intellect, "woh"); a marker can climb between rungs. */
export const PowerLadder: React.FC<Place & {
  at: number;
  lightAt: number[];
  labels?: string[];
  /** Marker stops: from frame `at`, the marker moves to rung `rung` (0 = bottom). */
  marker?: { at: number; rung: number }[];
  width?: number;
  height?: number;
}> = ({ at, lightAt, labels = ["Indriyaan", "Mann", "Buddhi", "Woh"], marker = [], x, y, width = 640, height = 720 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const n = labels.length;
  const railL = 40;
  const railR = width - 40;
  const top = 70;
  const bottom = height - 70;
  const rungY = (i: number) => bottom - (i * (bottom - top)) / (n - 1);
  const pillW = width - 150;
  const pillH = 104;
  // Marker position: eases between stops.
  let mPos: number | null = null;
  marker.forEach((s, k) => {
    if (frame < s.at) return;
    const prev = k === 0 ? s.rung : marker[k - 1].rung;
    const p = interpolate(frame, [s.at, s.at + 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    mPos = prev + (s.rung - prev) * p;
  });
  const rungs = labels.map((label, i) => {
    const lit = spring({ frame: frame - lightAt[i], fps, config: { damping: 12, stiffness: 150 } });
    const cy = rungY(i);
    const s = 0.92 + 0.08 * lit;
    const glow = frame >= lightAt[i] ? 0.35 + 0.25 * Math.sin((frame - lightAt[i]) / 7) : 0;
    return (
      <g key={i} transform={`translate(${width / 2} ${cy}) scale(${s}) translate(${-width / 2} ${-cy})`}>
        {glow > 0 ? <rect x={(width - pillW) / 2 - 10} y={cy - pillH / 2 - 10} width={pillW + 20} height={pillH + 20} rx={pillH / 2 + 10} fill={b.colors.gold} opacity={glow * lit} /> : null}
        <rect x={(width - pillW) / 2} y={cy - pillH / 2} width={pillW} height={pillH} rx={pillH / 2} fill={lit > 0.5 ? b.colors.accent : b.colors.bg} stroke={b.colors.gold} strokeWidth={6} />
        <text x={width / 2} y={cy + 17} textAnchor="middle" fontSize={50} fontWeight={800} fill={b.colors.onBg} opacity={0.45 + 0.55 * lit} fontFamily={b.fontFamily}>{label}</text>
      </g>
    );
  });
  const arrows = labels.slice(1).map((_, i) => {
    const show = interpolate(frame, [lightAt[i + 1] - 4, lightAt[i + 1] + 6], [0, 1], clamp);
    const y1 = rungY(i) - pillH / 2 - 4;
    const y2 = rungY(i + 1) + pillH / 2 + 4;
    const mid = (y1 + y2) / 2;
    const bob = Math.sin(frame / 6 + i) * 4;
    return (
      <path key={i} d={`M${width / 2 - 26} ${mid + 12 + bob} L${width / 2} ${mid - 12 + bob} L${width / 2 + 26} ${mid + 12 + bob}`} fill="none" stroke={b.colors.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={show} />
    );
  });
  const rails = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const railTop = bottom + 40 - (bottom + 40 - (top - 40)) * rails;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ ...at0, left: x, top: y, opacity: fadeIn(f, 8), overflow: "visible" }}>
      <line x1={railL} x2={railL} y1={bottom + 40} y2={railTop} stroke={b.colors.gold} strokeWidth={10} strokeLinecap="round" />
      <line x1={railR} x2={railR} y1={bottom + 40} y2={railTop} stroke={b.colors.gold} strokeWidth={10} strokeLinecap="round" />
      {arrows}
      {rungs}
      {mPos !== null ? (
        <g transform={`translate(${railR} ${rungY(mPos)})`}>
          <circle r={30} fill={b.colors.accent2} stroke={b.colors.gold} strokeWidth={5} />
          <circle r={11 + Math.sin(frame / 5) * 3} fill={b.colors.gold} />
        </g>
      ) : null}
    </svg>
  );
};

/**
 * Gita 3.43's "kaam, so hard to overcome": a game-style health bar for the inner enemy.
 * Each hit at `hitAt` flashes it and knocks off only a little; at `stampAt` a "KATHIN" stamp lands.
 * Draw kaam only as a bar, never as a person or group.
 */
export const BossBar: React.FC<Place & { at: number; hitAt: number[]; stampAt?: number; width?: number; label?: string; stamp?: string }> = ({ at, hitAt, stampAt, x, y, width = 840, label = "Kaam (ichha)", stamp = "KATHIN" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  if (f < 0) return null;
  const barH = 74;
  const pad = 8;
  // Health: starts full; each hit takes a small bite and eases there.
  let hp = 1;
  let flash = 0;
  let shake = 0;
  hitAt.forEach((h) => {
    const p = interpolate(frame, [h, h + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    hp -= 0.07 * p;
    const since = frame - h;
    if (since >= 0 && since < 10) {
      flash = Math.max(flash, 1 - since / 10);
      shake = Math.sin(since * 2.4) * (10 - since) * 1.4;
    }
  });
  // After the hits it heals back a little: hard to overcome.
  const lastHit = hitAt.length ? hitAt[hitAt.length - 1] : at;
  hp += interpolate(frame, [lastHit + 14, lastHit + 50], [0, 0.04], clamp);
  const grow = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const inner = (width - 2 * pad - 12) * Math.max(0, hp) * grow;
  const st = stampAt === undefined ? 0 : spring({ frame: frame - stampAt, fps, config: { damping: 9, stiffness: 170 } });
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <div aria-hidden style={{ ...at0, left: x + shake, top: y, width, opacity: fadeIn(f, 8) }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: b.fontFamily, fontWeight: 800, color: b.colors.onBg }}>
        <span style={{ fontSize: 52 }}>{label}</span>
        <span style={{ fontSize: 40, color: b.colors.gold }}>HP {Math.round(Math.max(0, hp) * 100)}%</span>
      </div>
      <div style={{ position: "relative", marginTop: 14, height: barH, borderRadius: barH / 2, border: `6px solid ${b.colors.gold}`, background: b.colors.bg, boxShadow: `0 0 ${18 + 14 * pulse}px ${b.colors.accent2}88` }}>
        <div style={{ position: "absolute", left: pad - 6, top: pad - 6, height: barH - 2 * pad, width: inner, borderRadius: (barH - 2 * pad) / 2, background: `linear-gradient(90deg, ${b.colors.accent2}, ${b.colors.accent})` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: barH / 2, background: b.colors.surface, opacity: flash * 0.75 }} />
      </div>
      {stampAt !== undefined && frame >= stampAt ? (
        <div style={{ marginTop: 40, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${1.8 - 0.8 * st}) rotate(-8deg)`, opacity: Math.min(1, st * 1.5), padding: "10px 34px", border: `8px solid ${b.colors.gold}`, borderRadius: 18, color: b.colors.gold, fontFamily: b.fontFamily, fontWeight: 900, fontSize: 96, letterSpacing: 6 }}>{stamp}</div>
        </div>
      ) : null}
    </div>
  );
};
