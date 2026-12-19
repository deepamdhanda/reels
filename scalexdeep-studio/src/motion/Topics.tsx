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
