// 3D puzzle reel c38: a chessboard holds 204 squares, not 64 (64+49+36+25+16+9+4+1).
// Board, pieces and blocks are an artist's drawing. Every frame drawn on the board is an exact grid square, and the counts are true.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c38-shatranj-square/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 27);
const END = durationInFrames;
const PI = Math.PI;
const REVEAL = a(14), COUNT_AT = REVEAL - 150;
const RED = "#ff3d2e", GOLD = "#ffd21f";

/** A chess piece about 1.6 tall. kind: 0 pawn, 1 rook, 2 bishop, 3 queen, 4 king, 5 knight. */
const piece = (kind: number, c: string) => {
  const base = [P(cyl(0.36, 0.42, 0.18, 12), c, [0, 0.09, 0]), P(cyl(0.26, 0.34, 0.14, 12), c, [0, 0.24, 0])];
  const h = [0.55, 0.65, 0.85, 1.05, 1.15, 0.6][kind];
  const body = P(cyl(0.13, 0.27, h, 10), c, [0, 0.3 + h / 2, 0]), y = 0.3 + h;
  const top = [
    [P(cyl(0.22, 0.22, 0.07, 10), c, [0, y, 0]), P(ball(0.21, 1), c, [0, y + 0.2, 0])],
    [P(cyl(0.3, 0.26, 0.24, 10), c, [0, y + 0.08, 0]), ...[0, 1, 2, 3].map((i) => P(box(0.14, 0.16, 0.14), c, [Math.cos(i * PI / 2) * 0.22, y + 0.26, Math.sin(i * PI / 2) * 0.22]))],
    [P(ball(0.23, 1), c, [0, y + 0.2, 0], [0, 0, 0], [1, 1.45, 1]), P(ball(0.08, 0), c, [0, y + 0.6, 0])],
    [P(cyl(0.3, 0.14, 0.3, 8), c, [0, y + 0.12, 0]), P(ball(0.13, 1), c, [0, y + 0.36, 0])],
    [P(cyl(0.28, 0.15, 0.28, 10), c, [0, y + 0.12, 0]), P(box(0.11, 0.45, 0.11), c, [0, y + 0.48, 0]), P(box(0.34, 0.11, 0.11), c, [0, y + 0.52, 0])],
    [P(box(0.3, 0.55, 0.36), c, [0, y + 0.1, 0.02], [0.2, 0, 0]), P(box(0.28, 0.24, 0.5), c, [0, y + 0.38, 0.18], [0.35, 0, 0]), P(new THREE.ConeGeometry(0.08, 0.2, 4), c, [-0.09, y + 0.58, -0.02]), P(new THREE.ConeGeometry(0.08, 0.2, 4), c, [0.09, y + 0.58, -0.02])],
  ][kind];
  return mesh([...base, body, ...top]);
};

const lights = { sun: [-8, 16, 9] as V3, sunColor: "#fff3d6", sunPower: 2.2, ambient: "#fff6e6", groundLight: "#8a6a5a", ambientPower: 1.6, shadow: 11 };

const floor = (S: ReturnType<typeof stage>, c1: string, c2: string, y: number) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = -18; i < 18; i++) parts.push(P(box(1.95, 0.2, 80), i % 2 ? c1 : c2, [i * 2 + 1, y, 0]));
  const m = mesh(parts); m.castShadow = false; S.add(m);
};

/** Centre of a k x k square whose first cell is column i, row j. */
const mid = (k: number, i: number, j: number, y = 0.2): V3 => [i + k / 2 - 4, y, j + k / 2 - 4];

const boardWorld = () => {
  const S = stage({ sky: ["#2a1066", "#6a2fa0", "#c65a78"], ...lights });
  floor(S, "#3b2378", "#43298a", -0.75);
  const rim = mesh([P(box(9, 0.45, 9), "#6b3a18", [0, -0.34, 0]), ...[[0, -4.3, 8.72, 0.12], [0, 4.3, 8.72, 0.12], [-4.3, 0, 0.12, 8.72], [4.3, 0, 0.12, 8.72]].map(([x, z, w, d]) => P(box(w, 0.05, d), "#f2b632", [x, -0.1, z]))]);
  S.add(rim);
  const inner = mesh([P(box(4.7, 0.4, 4.7), "#6b3a18", [0, -0.34, 0])]); S.add(inner);
  const tiles = Array.from({ length: 64 }, (_, n) => {
    const i = n % 8, j = Math.floor(n / 8), dark = (i + j) % 2 === 1;
    const m = new THREE.Mesh(box(0.97, 0.3, 0.97), new THREE.MeshLambertMaterial({ color: dark ? "#8a5230" : "#f6e2b8", flatShading: true }));
    m.receiveShadow = true; m.position.set(...mid(1, i, j, -0.1)); S.add(m);
    return { m, i, j, dark };
  });
  // one outline for every size 1..8, moved to its place when used
  const frames = Array.from({ length: 8 }, (_, q) => {
    const k = q + 1, w = 0.15, g = new THREE.Group();
    const bars: [number, number, number, number][] = [[0, -k / 2, k + w, w], [0, k / 2, k + w, w], [-k / 2, 0, w, k + w], [k / 2, 0, w, k + w]];
    bars.forEach(([x, z, bw, bd]) => { const m = new THREE.Mesh(box(bw, 0.16, bd), glow(RED)); m.position.set(x, 0, z); g.add(m); });
    const fill = new THREE.Mesh(box(k - w, 0.02, k - w), glow(GOLD, 0.45)); fill.position.y = -0.08; g.add(fill);
    S.add(g); return g;
  });
  const dots = Array.from({ length: 49 }, () => { const m = new THREE.Mesh(ball(0.19, 1), glow(RED)); S.add(m); return m; });
  const pieces = Array.from({ length: 32 }, (_, n) => {
    const side = n < 16 ? 0 : 1, c = n % 8, row = Math.floor((n % 16) / 8);
    const kind = row ? 0 : [1, 5, 2, 3, 4, 2, 5, 1][c];
    const m = piece(kind, side ? "#fff1d8" : "#2b1d2e"); S.add(m);
    const home: V3 = mid(1, c, side ? 7 - row : row, 0.05);
    return { m, home, side };
  });
  const deco = [[-5.6, -6.4, 4, "#f2b632"], [5.7, -6.8, 3, "#e8e0f0"], [-2.2, -8.2, 1, "#e8e0f0"], [2.6, -8.6, 2, "#f2b632"]] as const;
  deco.forEach(([x, z, k, c]) => { const m = piece(k, c); m.position.set(x, -0.65, z); m.scale.setScalar(1.75); S.add(m); });

  /** reset everything, then each shot turns on what it needs */
  const reset = () => {
    tiles.forEach(({ m, dark }) => { m.visible = true; m.position.y = -0.1; (m.material as THREE.MeshLambertMaterial).color.set(dark ? "#8a5230" : "#f6e2b8"); (m.material as THREE.MeshLambertMaterial).emissive.set("#000000"); });
    frames.forEach((g) => { g.visible = false; });
    dots.forEach((m) => { m.visible = false; });
    pieces.forEach(({ m, home }) => { m.visible = false; m.position.set(...home); m.scale.setScalar(0.85); m.rotation.set(0, 0, 0); });
    rim.visible = true; inner.visible = false;
  };
  const frame = (k: number, i: number, j: number, y = 0.2) => { const g = frames[k - 1]; g.visible = true; g.position.set(...mid(k, i, j, y)); };
  const lit = (n: number, color: string, lift = 0.14) => { const m = tiles[n].m, mt = m.material as THREE.MeshLambertMaterial; mt.color.set(color); mt.emissive.set("#3a2600"); m.position.y = -0.1 + lift; };
  const showRim = (on: boolean) => { rim.visible = on; inner.visible = !on; };
  return { stage: S, tiles, frames, dots, pieces, reset, frame, lit, showRim };
};

const COL = ["#ff5a4a", "#ff8a1f", "#ffd21f", "#8fdc4a", "#3fd6c0", "#4aa8ff", "#a47bff", "#ff6ad0"];
const towerWorld = () => {
  const S = stage({ sky: ["#08204f", "#1a5aa8", "#59b8d0"], ...lights });
  floor(S, "#173a6e", "#1c447e", -0.2);
  const C = 0.82, H = 0.78;
  const all = new THREE.Group(); S.add(all);
  const layers = Array.from({ length: 8 }, (_, q) => {
    const n = 8 - q, parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) parts.push(P(box(C - 0.07, H - 0.06, C - 0.07), (i + j) % 2 ? COL[q] : "#fff1d0", [(i - (n - 1) / 2) * C, 0, (j - (n - 1) / 2) * C]));
    const m = mesh(parts); all.add(m); return m;
  });
  const set = (s: number) => layers.forEach((m, q) => { const k = ramp(s, q * 0.09, q * 0.09 + 0.3); m.visible = k > 0.01; m.position.y = q * H + H / 2 + (1 - k) * 7; });
  return { stage: S, all, layers, set, H, C };
};

const worlds: Worlds = { board: boardWorld, tower: towerWorld };

const tag = (text: string, at: V3, show: number, size = 60, color = GOLD) => ({ text, at, show, size, color });
/** Camera over the board. */
const over = (w: any, dist: number, yaw: number, pitch = 0.95, aim: V3 = [0, 0, -0.2]) => w.stage.orbit(aim, dist, yaw, pitch, 42);
const COUNTER: V3 = [0, 0.4, -5.3];

/** Sweep a k x k frame over all its places, leaving a dot at each one. */
const sweep = (w: any, k: number, p: number) => {
  const side = 9 - k, total = side * side, n = Math.max(1, Math.min(total, Math.ceil(p * total)));
  for (let q = 0; q < n; q++) { const d = w.dots[q]; d.visible = true; d.position.set(...mid(k, q % side, Math.floor(q / side), 0.3)); d.scale.setScalar(k === 3 ? 1.15 : 1); }
  w.frame(k, (n - 1) % side, Math.floor((n - 1) / side), 0.22);
  return n;
};

const HOPS: [number, number, number][] = [[4, 2, 2], [2, 1, 3], [1, 3, 4], [3, 4, 1], [6, 1, 1], [8, 0, 0], [2, 5, 4], [5, 0, 3]];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "board", draw: (w, s, p, T) => {
    w.reset(); w.pieces.forEach(({ m }: any) => { m.visible = true; });
    const h = HOPS[Math.floor(T * 2.6) % HOPS.length]; w.frame(h[0], h[1], h[2], 0.25);
    over(w, lerp(27.5, 24.5, smooth(p)), lerp(-0.3, -0.12, p), 0.9);
  } },
  { name: "trap", from: a(7), to: COUNT_AT, world: "board", draw: (w, s, p, T) => {
    w.reset(); w.pieces.forEach(({ m, home, side }: any, i: number) => { const k = ramp(s, (i % 8) * 0.04, (i % 8) * 0.04 + 0.7); m.visible = k < 0.98; m.position.set(home[0] + (home[0] >= 0 ? 1 : -1) * k * 4, home[1] + k * 9, home[2] + (side ? 1 : -1) * k * 2); m.rotation.z = k * (i % 2 ? 3 : -3); });
    w.tiles.forEach(({ i, j }: any, n: number) => { if (s > 0.6 && (i + j) / 14 < ramp(s, 0.6, 1.8)) w.lit(n, (i + j) % 2 ? "#e8a020" : "#ffe27a", 0.06); });
    over(w, lerp(24.5, 23.5, p), lerp(0.2, 0, p), lerp(0.92, 1.05, p));
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "board", draw: (w, s, p, T) => {
    w.reset(); const h = HOPS[Math.floor(s * 1.6) % HOPS.length]; w.frame(h[0], h[1], h[2], 0.25);
    over(w, 25, lerp(-0.25, 0.25, p), lerp(1.0, 0.9, p), [0, 0, 0]);
  } },
  { name: "answer", from: REVEAL, to: a(19), world: "board", draw: (w, s, p, T) => {
    w.reset(); [[8, 0, 0], [6, 1, 1], [4, 0, 4], [3, 5, 0], [2, 5, 5], [1, 2, 1]].forEach(([k, i, j], q) => { if (s > q * 0.12) w.frame(k, i, j, 0.2 + q * 0.09); });
    over(w, lerp(22.5, 25, smooth(ramp(s, 0, 0.8))), lerp(0.3, 0.05, p), 0.85);
    return [tag("204", COUNTER, ramp(s, 0.05, 0.3), 130)];
  } },
  { name: "one", from: a(19), to: a(23), world: "board", draw: (w, s, p, T) => {
    w.reset(); const n = Math.floor(ramp(s, 0, 0.95) * 64);
    for (let q = 0; q < n; q++) w.lit(q, w.tiles[q].dark ? "#e8a020" : "#ffe27a", 0.12);
    over(w, lerp(23, 22.5, p), lerp(-0.12, 0.05, p), 1.1);
    return [tag("1×1", [-3.2, 0.4, -5.3], 1, 70, "#fff"), tag(`${n}`, [2.6, 0.4, -5.3], 1, 110)];
  } },
  { name: "two", from: a(23), to: a(32), world: "board", draw: (w, s, p, T) => {
    w.reset(); const n = sweep(w, 2, ramp(s, 0.25, (a(31) - a(23)) / 30));
    over(w, lerp(22.5, 23.5, smooth(p)), lerp(0.15, -0.12, p), 1.05);
    return [tag("2×2", [-3.2, 0.4, -5.3], 1, 70, "#fff"), tag(`${n}`, [2.6, 0.4, -5.3], 1, 110)];
  } },
  { name: "three", from: a(32), to: a(37), world: "board", draw: (w, s, p, T) => {
    w.reset(); const n = sweep(w, 3, ramp(s, 0.05, (a(36) - a(32)) / 30));
    over(w, lerp(24, 23, smooth(p)), lerp(-0.2, 0.08, p), 0.95);
    return [tag("3×3", [-3.2, 0.4, -5.3], 1, 70, "#fff"), tag(`${n}`, [2.6, 0.4, -5.3], 1, 110)];
  } },
  { name: "rest", from: a(37), to: a(46), world: "board", draw: (w, s, p, T) => {
    w.reset(); const f = a(37) + s * 30;
    const k = f >= a(42) ? 8 : f >= a(41) ? 7 : f >= a(40) ? 6 : f >= a(39) ? 5 : 4;
    w.frame(k, k === 8 ? 0 : Math.floor((8 - k) / 2), k === 8 ? 0 : Math.floor((8 - k) / 2), 0.25);
    over(w, lerp(23, 25, p), lerp(0.18, -0.15, p), 1.0);
    return [tag(`${k}×${k}`, [-3.2, 0.4, -5.3], 1, 70, "#fff"), tag(`${(9 - k) ** 2}`, [2.6, 0.4, -5.3], 1, 110)];
  } },
  { name: "tower", from: a(46), to: a(51), world: "tower", draw: (w, s, p, T) => {
    w.set(s + 0.12); w.all.rotation.y = 0.55 + s * 0.12; w.stage.orbit([0, 3.0, 0], lerp(25, 23.5, smooth(p)), 0, 0.42, 42);
    return [64, 49, 36, 25, 16, 9, 4, 1].map((n, q) => tag(`${n}`, [q % 2 ? -4.3 : 4.3, q * w.H + 0.4, 0], ramp(s, q * 0.09 + 0.15, q * 0.09 + 0.35), 60, "#fff"));
  } },
  { name: "kal", from: a(51), to: a(55), world: "tower", draw: (w, s, p, T) => {
    w.set(9); w.all.rotation.y = 0.75 + s * 0.35; w.stage.orbit([0, 3.3, 0], lerp(28, 29.5, p), 0, 0.5, 42);
  } },
  { name: "four", from: a(55), to: END, world: "board", draw: (w, s, p, T) => {
    w.reset(); const k = ramp(s, 0.05, 0.7);
    // the outer ring of squares drops away and leaves a 4 x 4 board
    w.tiles.forEach(({ m, i, j }: any, n: number) => { if (i < 2 || i > 5 || j < 2 || j > 5) { m.position.y = -0.1 - k * 6; m.visible = k < 0.9; } });
    w.pieces.forEach(({ m }: any) => { m.visible = false; });
    const small: [number, number, number][] = [[1, 2, 2], [2, 3, 3], [3, 2, 3], [4, 2, 2], [2, 4, 2]];
    const rimOn = k < 0.3; w.showRim(rimOn);
    if (s > 0.8) { const h = small[Math.floor(s * 1.8) % small.length]; w.frame(h[0], h[1], h[2], 0.25); }
    over(w, lerp(23, 14.5, smooth(ramp(s, 0.1, 1.4))) - p * 0.6, lerp(-0.2, 0.15, p), 0.95);
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}><div style={{ width: "100%", display: "flex", justifyContent: "center" }}>{children}</div></div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c38-shatranj-square/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["square", "64", "percent", "do", "sau", "chaar", "49", "36", "25", "16", "9", "4", "20"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(7)} /><CountdownTicks at={COUNT_AT} /><Sfx name="boom" at={REVEAL} />
      <Sfx name="whoosh" at={a(19)} /><Sfx name="clang" at={a(31)} volume={0.35} /><Sfx name="whoosh" at={a(32)} /><Sfx name="clang" at={a(36)} volume={0.35} /><Sfx name="whoosh" at={a(37)} />
      <Sfx name="dhol" at={a(46)} /><Sfx name="boom" at={a(48)} volume={0.4} /><Sfx name="whoosh" at={a(51)} /><Sfx name="whoosh" at={a(55)} /><Sfx name="riser" at={END - 75} volume={0.3} />
    </>}>
    <Big from={0} to={a(7)} text="Kitne *square*|hain?" size={118} />
    <Big from={a(7)} to={a(8)} text="*64?*" size={150} />
    <Big from={a(8)} to={COUNT_AT} text="Sirf *2%* log|sahi batate!" size={100} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={270}><Countdown at={COUNT_AT} size={240} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1190}><CommentBanner at={COUNT_AT} text="Kitne square?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(19)} text="*64 nahi!*" size={130} />
    <Big from={a(19)} to={a(23)} text="Chhote khaane|*64*" size={104} />
    <Big from={a(23)} to={a(32)} text="2 by 2 wale|*49 aur!*" size={104} />
    <Big from={a(32)} to={a(37)} text="3 by 3 wale|*36 aur!*" size={104} />
    <Big from={a(37)} to={a(46)} text="Bade bhi|*gino!*" size={108} />
    <Big from={a(46)} to={a(51)} text="Total|*204!*" size={136} />
    <Slot name="kal-card" from={a(51)} to={a(55)} top={290}><AnswerCard at={a(51)} label="Pichhla jawab" answer="20 baar" why="1 se 100 mein 9" /></Slot>
    <Big from={a(55)} to={END} text="*4 by 4* mein|kitne?" size={112} />
  </WorldReel>
);
