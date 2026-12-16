// Small animated graphics. Decoration has no data-el, so look at the frames to check it.
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type IconName = "mail" | "reply" | "eye" | "refresh" | "flame" | "chat" | "clock" | "cloud" | "tick" | "cross" | "play" | "briefcase" | "plane" | "shield";
export const ICONS: Record<IconName, React.ReactNode> = {
  shield: <path d="M32 6 L52 14 V30 C52 44 43 53 32 58 C21 53 12 44 12 30 V14 Z M23 32 L30 39 L42 25" />,
  refresh: <path d="M52 32 A20 20 0 1 1 46 18 M48 6 V19 H35" />,
  flame: <path d="M32 6 C36 20 50 26 50 40 A18 18 0 0 1 14 40 C14 32 20 28 22 20 C26 24 28 26 28 30 C32 24 34 16 32 6 Z" />,
  chat: <path d="M8 14 H56 V44 H28 L16 56 V44 H8 Z" />,
  clock: (
    <>
      <circle cx={32} cy={32} r={24} />
      <path d="M32 18 V32 L42 38" />
    </>
  ),
  cloud: <path d="M18 48 A12 12 0 0 1 16 24 A16 16 0 0 1 46 20 A14 14 0 0 1 48 48 Z" />,
  tick: <path d="M12 34 L26 48 L52 16" />,
  cross: <path d="M16 16 L48 48 M48 16 L16 48" />,
  play: <path d="M20 12 L52 32 L20 52 Z" />,
  briefcase: (
    <>
      <rect x={8} y={22} width={48} height={32} rx={5} />
      <path d="M24 22 V14 H40 V22" />
    </>
  ),
  plane: <path d="M6 30 L58 8 L44 56 L30 38 Z M30 38 L58 8" />,
  mail: (
    <>
      <rect x={8} y={14} width={48} height={36} rx={6} />
      <path d="M10 18 L32 36 L54 18" />
    </>
  ),
  reply: <path d="M26 14 L10 30 L26 46 M10 30 H38 C48 30 54 37 54 50" />,
  eye: (
    <>
      <path d="M6 32 C18 12 46 12 58 32 C46 52 18 52 6 32 Z" />
      <circle cx={32} cy={32} r={8} />
    </>
  ),
};

/** A phone-notification row that slides in from the right and buzzes. */
export const NotifyRow: React.FC<{ icon: IconName; at: number; children: React.ReactNode }> = ({ icon, at, children }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 150 } });
  const f = frame - at;
  const buzz = f > 8 && f < 22 ? Math.sin(f * 2.4) * (22 - f) * 0.5 : 0;
  const badge = spring({ frame: frame - at - 9, fps, config: { damping: 8, stiffness: 220 } });
  return (
    <div
      data-el="card"
      data-kind="content"
      style={{
        opacity: interpolate(f, [0, 3], [0, 1], clamp),
        transform: `translateX(${(1 - inP) * 900 + buzz}px)`,
        display: "flex",
        alignItems: "center",
        gap: 28,
        background: b.colors.surface,
        color: b.colors.text,
        fontFamily: b.fontFamily,
        borderRadius: b.radius,
        boxShadow: b.boxShadow,
        padding: "22px 28px",
        fontSize: 62,
        fontWeight: 700,
        lineHeight: 1.1,
      }}
    >
      <div style={{ position: "relative", flex: "none", width: 92, height: 92, borderRadius: "50%", background: b.colors.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={58} height={58} viewBox="0 0 64 64" fill="none" stroke={b.colors.surface} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          {ICONS[icon]}
        </svg>
        <div style={{ position: "absolute", right: 0, top: 0, width: 30, height: 30, borderRadius: "50%", background: b.colors.accent2, border: `4px solid ${b.colors.surface}`, transform: `scale(${Math.min(1, Math.max(0, badge))})` }} />
      </div>
      <div>{children}</div>
    </div>
  );
};

/** A refresh arrow that keeps spinning, like an app stuck on reload. */
export const RefreshRing: React.FC<{ at: number; size?: number; style?: React.CSSProperties }> = ({ at, size = 220, style }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  const turn = f * 11;
  return (
    <svg width={size} height={size} viewBox="-60 -60 120 120" fill="none" aria-hidden style={{ opacity: interpolate(f, [0, 6], [0, 1], clamp), ...style }}>
      <circle r={50} stroke={b.colors.gold} strokeOpacity={0.25} strokeWidth={8} />
      <g transform={`rotate(${turn})`} stroke={b.colors.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 -50 A50 50 0 1 1 -47 -17" />
        <path d="M-12 -62 L2 -50 L-12 -38" />
      </g>
    </svg>
  );
};

/** A tick or a cross that draws itself. */
export const DrawMark: React.FC<{ kind: "tick" | "cross" | "dot"; at: number; size?: number }> = ({ kind, at, size = 66 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const p = interpolate(frame - at, [2, 12], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const color = kind === "tick" ? b.colors.accent : b.colors.accent2;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {kind === "dot" ? (
        <circle cx={32} cy={32} r={11 * (1 - p)} fill={b.colors.gold} stroke={b.colors.gold} strokeWidth={4} />
      ) : kind === "tick" ? (
        <path d="M10 34 L26 50 L54 16" pathLength={1} strokeDasharray={1} strokeDashoffset={p} />
      ) : (
        <>
          <path d="M14 14 L50 50" pathLength={1} strokeDasharray={1} strokeDashoffset={p} />
          <path d="M50 14 L14 50" pathLength={1} strokeDasharray={1} strokeDashoffset={p} />
        </>
      )}
    </svg>
  );
};

/** Burst of rays and two expanding rings, for the moment the Gita is named. */
export const RayBurst: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > 40) return null;
  const grow = interpolate(f, [0, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fade = interpolate(f, [12, 40], [1, 0], clamp);
  return (
    <svg width={1400} height={1400} viewBox="-700 -700 1400 1400" aria-hidden style={{ position: "absolute", left: x - 700, top: y - 700, opacity: fade }}>
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} transform={`rotate(${i * 15})`} x1={0} y1={-120 - grow * 170} x2={0} y2={-180 - grow * 460} stroke={b.colors.gold} strokeWidth={i % 2 ? 6 : 12} strokeLinecap="round" />
      ))}
      <circle r={120 + grow * 480} fill="none" stroke={b.colors.gold} strokeWidth={8} />
      <circle r={60 + grow * 320} fill="none" stroke={b.colors.accent} strokeWidth={6} />
    </svg>
  );
};

/** Steps that build one by one while a dot climbs them. */
export const StepsClimb: React.FC<{ at: number; size?: number; style?: React.CSSProperties }> = ({ at, size = 180, style }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  const STEPS = 4;
  const pos = interpolate(f, [6, 6 + STEPS * 9], [0, STEPS - 1], clamp);
  const i = Math.floor(pos);
  const dotX = 15 + pos * 30;
  const hop = Math.sin((pos - i) * Math.PI) * 20;
  const dotY = 96 - (pos + 1) * 22 - 11 - hop;
  return (
    <svg width={size} height={size} viewBox="0 0 130 110" aria-hidden style={style}>
      {Array.from({ length: STEPS }, (_, s) => (
        <rect key={s} x={s * 30} y={110 - (s + 1) * 22} width={28} height={(s + 1) * 22} rx={3} fill={b.colors.gold} opacity={interpolate(f, [s * 4, s * 4 + 5], [0, 1], clamp)} />
      ))}
      <circle cx={dotX} cy={dotY + 14} r={10} fill={b.colors.accent} opacity={interpolate(f, [4, 8], [0, 1], clamp)} />
    </svg>
  );
};

/** A paper plane that flies an arc with a dashed trail: the "send it to a friend" moment. */
export const SendPlane: React.FC<{ at: number; from?: [number, number]; to?: [number, number]; lift?: number }> = ({ at, from = [40, 1240], to = [1040, 880], lift = 240 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const DUR = 34;
  const f = frame - at;
  if (f < 0 || f > DUR + 8) return null;
  const point = (t: number): [number, number] => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * lift];
  const p = interpolate(f, [0, DUR], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const [x, y] = point(p);
  const [nx, ny] = point(Math.min(1, p + 0.02));
  const angle = (Math.atan2(ny - y, nx - x) * 180) / Math.PI;
  const fade = interpolate(f, [DUR, DUR + 8], [1, 0], clamp);
  const trail = Array.from({ length: 24 }, (_, i) => point((p * i) / 23));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" aria-hidden style={{ position: "absolute", inset: 0, opacity: fade }}>
      <polyline points={trail.map(([a, c]) => `${a},${c}`).join(" ")} fill="none" stroke={b.colors.gold} strokeWidth={7} strokeDasharray="4 22" strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path d="M62 0 L-44 -42 L-22 0 L-44 42 Z" fill={b.colors.surface} stroke={b.colors.accent} strokeWidth={5} strokeLinejoin="round" />
        <path d="M62 0 L-22 0" stroke={b.colors.accent} strokeWidth={5} />
      </g>
    </svg>
  );
};

/** A peacock feather that drifts in and sways. Its colours are the feather's own, not the brand's. */
export const Feather: React.FC<{ at: number; x: number; y: number; size?: number; rotate?: number }> = ({ at, x, y, size = 330, rotate = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - at;
  const inP = spring({ frame: f, fps, config: { damping: 18, stiffness: 70 } });
  const sway = Math.sin(frame / 22) * 5;
  const barbs = Array.from({ length: 13 }, (_, i) => 70 + i * 11);
  return (
    <svg width={size} height={size * 1.6} viewBox="-100 -20 200 320" aria-hidden style={{ position: "absolute", left: x, top: y, opacity: interpolate(f, [0, 8], [0, 1], clamp), transformOrigin: "50% 100%", transform: `translateX(${(1 - inP) * 280}px) rotate(${rotate + sway + (1 - inP) * 30}deg)` }}>
      <path d="M0 300 C4 220 -4 130 0 60" stroke="#C9A94E" strokeWidth={4} fill="none" strokeLinecap="round" />
      {barbs.map((by) => (
        <g key={by} stroke="#2E8B57" strokeWidth={3} strokeLinecap="round" opacity={0.8}>
          <path d={`M0 ${by + 34} C-24 ${by + 18} -48 ${by + 6} -${62 - (by - 70) * 0.2} ${by - 10}`} fill="none" />
          <path d={`M0 ${by + 34} C24 ${by + 18} 48 ${by + 6} ${62 - (by - 70) * 0.2} ${by - 10}`} fill="none" />
        </g>
      ))}
      <ellipse cy={56} rx={52} ry={72} fill="#1E7A5A" />
      <ellipse cy={60} rx={38} ry={54} fill="#D9A826" />
      <ellipse cy={64} rx={28} ry={40} fill="#0F8F8F" />
      <ellipse cy={70} rx={17} ry={25} fill="#16307A" />
    </svg>
  );
};
