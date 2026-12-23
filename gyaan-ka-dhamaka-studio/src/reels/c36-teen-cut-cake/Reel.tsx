// 3D puzzle reel c36: three straight cuts give at most 8 pieces of cake (the trap answer is 6).
// The cakes, knife, balance and drawer are an artist's drawing. Piece counts and sock counts are exact (10 black, 10 white).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c36-teen-cut-cake/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, R = 2, H = 0.75, GAP = 0.34;
const REVEAL = a(16), COUNT_AT = REVEAL - 150;

/** A slice of a disc, angles a0..a1, standing on y = y0. */
const sector = (r: number, a0: number, a1: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.absarc(0, 0, r, a0, a1, false); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 14 });
  g.rotateX(-PI / 2);
  return g;
};
const layer = (a0: number, a1: number, y: number, filling: string) => [
  P(sector(R, a0, a1, 0.3), "#f0b24a", [0, y, 0]), P(sector(R, a0, a1, 0.15), filling, [0, y + 0.3, 0]), P(sector(R, a0, a1, 0.3), "#ffc961", [0, y + 0.45, 0]),
];
const topping = (a0: number, a1: number, y: number) => {
  const r = rng(Math.round(a0 * 100) + 3), mid = (a0 + a1) / 2;
  const on = (ang: number, d: number, h: number): V3 => [Math.cos(ang) * d, y + h, -Math.sin(ang) * d];
  return [
    P(sector(R + 0.05, a0, a1, 0.18), "#ff5d9e", [0, y, 0]),
    ...Array.from({ length: 6 }, (_, i) => P(ball(0.13, 1), "#ff5d9e", on(a0 + ((i + 0.5) / 6) * (a1 - a0), R - 0.01, 0.02), [0, 0, 0], [1, 1.5 + r(), 1])),
    P(ball(0.21, 1), "#d81f3c", on(mid, R * 0.68, 0.34)), P(cyl(0.015, 0.015, 0.26, 4), "#3f7a2a", on(mid, R * 0.68, 0.58), [0, 0, 0.35]),
    ...Array.from({ length: 4 }, (_, i) => P(ball(0.12, 1), "#fff6ee", on(a0 + ((i + 0.5) / 4) * (a1 - a0), R * 0.9, 0.22))),
    ...Array.from({ length: 14 }, (_, i) => P(box(0.11, 0.035, 0.035), ["#fff", "#ffd21f", "#4fd0ff", "#7ee05a"][i % 4], on(a0 + 0.12 + r() * (a1 - a0 - 0.24), 0.3 + r() * 1.3, 0.2), [0, r() * 3, 0])),
  ];
};

/** The cake table. Pieces: q = quadrant (0 front right, going round), j = 0 bottom, 1 top. */
const cakeWorld = () => {
  const S = stage({ sky: ["#5a2a86", "#d8649a", "#ffd9a8"], sun: [-7, 14, 10], sunColor: "#fff3d6", sunPower: 2.4, ambient: "#fff0e6", groundLight: "#8a5a70", ambientPower: 1.6, shadow: 8 });
  const cloth: THREE.BufferGeometry[] = [];
  for (let i = -10; i < 10; i++) for (let k = -10; k < 10; k++) cloth.push(P(box(1.3, 0.1, 1.3), (i + k) % 2 ? "#e8f6f4" : "#3fb3a8", [i * 1.3 + 0.65, -0.5, k * 1.3 + 0.65]));
  S.add(mesh(cloth));
  S.add(mesh([P(cyl(2.85, 2.85, 0.14, 40), "#fdfbf5", [0, -0.08, 0]), P(cyl(0.6, 1.1, 0.34, 20), "#e7dccb", [0, -0.3, 0])]));
  // party things behind
  const party: THREE.BufferGeometry[] = [];
  for (const [x, z, c] of [[-4.6, -4.5, "#ffd21f"], [4.4, -5.2, "#4fd0ff"], [-2.2, -7, "#7ee05a"], [2.0, -7.6, "#ff8a1f"]] as const) party.push(P(cyl(0.5, 0.35, 0.8, 12), c, [x, -0.05, z]), P(ball(0.62, 1), "#fff0d8", [x, 0.55, z], [0, 0, 0], [1, 0.75, 1]), P(ball(0.16, 1), "#d81f3c", [x, 1.1, z]));
  for (let i = 0; i < 17; i++) { const x = -8 + i; party.push(P(new THREE.ConeGeometry(0.36, 0.8, 3), ["#ffd21f", "#ff4a6a", "#4fd0ff", "#7ee05a"][i % 4], [x, 4.6 + (x * x) * 0.035, -10], [PI, 0, 0], [1, 1, 0.2])); }
  S.add(mesh(party, { shadow: false }));

  const pieces = [0, 1, 2, 3].flatMap((q) => [0, 1].map((j) => {
    const a0 = (q * PI) / 2, a1 = a0 + PI / 2, mid = a0 + PI / 4;
    const m = mesh(j ? [...layer(a0, a1, H, "#fff6ee"), ...topping(a0, a1, 2 * H)] : layer(a0, a1, 0, "#d81f3c"));
    S.add(m);
    return { m, q, j, sx: Math.sign(Math.cos(mid)), sz: -Math.sign(Math.sin(mid)), mid };
  }));
  const six = new THREE.Group(); S.add(six);
  for (let k = 0; k < 6; k++) {
    const a0 = (k * PI) / 3, mid = a0 + PI / 6;
    const m = mesh([...layer(a0, a0 + PI / 3, 0, "#d81f3c"), ...layer(a0, a0 + PI / 3, H, "#fff6ee"), ...topping(a0, a0 + PI / 3, 2 * H)]);
    m.position.set(Math.cos(mid) * 0.22, 0, -Math.sin(mid) * 0.22); six.add(m);
  }
  // knife: blade in the y-z plane, edge down, handle toward +z
  const knife = new THREE.Group(); S.add(knife);
  knife.add(mesh([P(box(0.07, 0.62, 4.6), "#eef3f8", [0, 0.31, 0]), P(box(0.09, 0.1, 4.6), "#aab6c4", [0, 0.62, 0]), P(box(0.22, 0.34, 1.3), "#4a2a1c", [0, 0.45, 2.95]), P(box(0.26, 0.6, 0.14), "#f2b632", [0, 0.4, 2.3])]));
  // the flat cut shown as a glowing sheet at the middle height
  const plane = new THREE.Mesh(cyl(R + 0.65, R + 0.65, 0.06, 40), glow("#7df3ff", 0.75)); plane.position.y = H; S.add(plane);
  /** dx, dz = how far the halves have moved; up = how far the top layer has lifted */
  const set = (dx: number, dz: number, up: number) => {
    six.visible = false; plane.visible = false; knife.visible = false; knife.scale.set(1, 1, 1); knife.rotation.set(0, 0, 0);
    for (const p of pieces) { p.m.visible = true; p.m.position.set(p.sx * dx, p.j * up, p.sz * dz); }
  };
  /** Centre of a piece, for its number tag. */
  const tag = (i: number, dx: number, dz: number, up: number): V3 => {
    const p = pieces[i];
    return [Math.cos(p.mid) * 1.25 + p.sx * dx, p.j ? 2 * H + 0.55 + up : 0.4, -Math.sin(p.mid) * 1.25 + p.sz * dz + (p.j ? 0 : 0.5)];
  };
  return { stage: S, pieces, six, knife, plane, set, tag };
};

const balanceWorld = () => {
  const S = stage({ sky: ["#12508f", "#3f9fd8", "#ffe2ac"], sun: [-6, 12, 10], sunPower: 2.6, ambient: "#fff3dd", groundLight: "#7a6050", ambientPower: 1.6, shadow: 7 });
  S.add(mesh(P(box(30, 0.4, 20), "#b9783f", [0, -0.2, 0])));
  S.add(mesh([P(cyl(0.9, 1.2, 0.4, 16), "#3b3f55", [0, 0.2, 0]), P(cyl(0.16, 0.22, 2.6, 10), "#f2b632", [0, 1.6, 0]), P(box(5, 0.16, 0.2), "#f2b632", [0, 2.9, 0]), P(ball(0.24, 1), "#ffd35c", [0, 3.08, 0])]));
  const pan = (x: number) => mesh([P(cyl(1.15, 0.95, 0.18, 24), "#cfd8e3", [x, 1.5, 0]), ...[-0.9, 0.9].map((d) => P(cyl(0.025, 0.025, 1.6, 5), "#8b949c", [x + d / 2, 2.2, 0], [0, 0, (d > 0 ? 1 : -1) * 0.57]))]);
  S.add(pan(-1.75), pan(1.75));
  S.add(mesh([P(box(1.7, 0.75, 0.85), "#c2452d", [-1.75, 1.97, 0]), P(box(1.72, 0.06, 0.87), "#e8ddcc", [-1.75, 1.97, 0]), P(box(0.06, 0.77, 0.87), "#e8ddcc", [-1.75, 1.97, 0])]));
  const weights = [-0.52, 0.52].map((d) => { const m = mesh([P(cyl(0.4, 0.46, 0.8, 16), "#3b3f55", [0, 0.4, 0]), P(torus(0.16, 0.06, 14, 6), "#3b3f55", [0, 0.92, 0])]); m.position.set(1.75 + d, 1.59, 0); S.add(m); return m; });
  return { stage: S, weights };
};

const sock = (c: string, cuff: string) => [
  P(cyl(0.21, 0.2, 0.72, 10), c, [0, 0, -0.12], [PI / 2, 0, 0], [1, 1, 0.6]), P(cyl(0.225, 0.225, 0.17, 10), cuff, [0, 0, -0.5], [PI / 2, 0, 0], [1, 1, 0.65]),
  P(ball(0.215, 1), c, [0, 0, 0.26], [0, 0, 0], [1, 0.62, 1]), P(cyl(0.18, 0.2, 0.46, 10), c, [0.22, 0, 0.3], [0, 0, PI / 2], [0.62, 1, 1]), P(ball(0.19, 1), cuff, [0.46, 0, 0.3], [0, 0, 0], [1, 0.62, 1]),
];
const sockWorld = () => {
  const S = stage({ sky: ["#0d1240", "#27307a"], sun: [-5, 12, 6], sunColor: "#ffe9c0", sunPower: 2.3, ambient: "#cfd8ff", groundLight: "#6a5a80", ambientPower: 1.7, shadow: 7 });
  S.add(mesh(P(box(40, 0.3, 40), "#2b2f63", [0, -0.75, 0])));
  S.add(mesh([P(box(4.9, 0.2, 6.5), "#c98f55", [0, -0.35, 0]), ...[-2.55, 2.55].map((x) => P(box(0.24, 0.85, 6.7), "#8a5530", [x, -0.05, 0])), ...[-3.33, 3.33].map((z) => P(box(5.3, 0.85, 0.24), "#8a5530", [0, -0.05, z])), P(cyl(0.2, 0.2, 0.3, 12), "#f2b632", [0, -0.05, 3.55], [PI / 2, 0, 0])]));
  const r = rng(12);
  const socks = Array.from({ length: 20 }, (_, i) => {
    const col = i % 4, row = Math.floor(i / 4), dark = (col + row) % 2 === 0;
    const m = mesh(dark ? sock("#1d1f2b", "#565b75") : sock("#f7f4ec", "#ff8a8a"));
    m.position.set(-1.72 + col * 1.1 + (r() - 0.5) * 0.14, -0.1, -2.45 + row * 1.2 + (r() - 0.5) * 0.14); m.rotation.y = (r() - 0.5) * 0.9; S.add(m);
    return { m, home: m.position.clone(), turn: m.rotation.y };
  });
  const set = () => socks.forEach((s) => { s.m.position.copy(s.home); s.m.rotation.set(0, s.turn, 0); s.m.scale.setScalar(1); });
  return { stage: S, socks, set };
};

const worlds: Worlds = { cake: cakeWorld, balance: balanceWorld, socks: sockWorld };

const TOP = 2 * H + 0.2;
/** Knife hovering over the cake, swinging slowly. */
const hover = (w: any, T: number) => { w.knife.visible = true; w.knife.position.set(0, TOP + 0.75 + Math.sin(T * 3) * 0.12, 0); w.knife.rotation.set(0, 0.5 + Math.sin(T * 1.6) * 0.7, 0); };
const num = (n: number, at: V3, show: number, color = "#ffd21f") => ({ text: `${n}`, at, show, size: 70, color });

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: "cake", draw: (w, s, p, T) => {
    w.set(0, 0, 0); hover(w, T); w.stage.orbit([0, 1.35, 0], lerp(13.8, 12.6, smooth(p)), lerp(-0.45, 0.05, p), 0.42, 42);
  } },
  { name: "trap", from: a(9), to: COUNT_AT, world: "cake", draw: (w, s, p, T) => {
    w.set(0, 0, 0); w.pieces.forEach((x: any) => { x.m.visible = false; }); w.six.visible = true; w.six.rotation.y = lerp(-0.25, 0.3, p);
    w.stage.orbit([0, 0.9, 0], lerp(13.2, 14, smooth(p)), 0, lerp(0.7, 0.58, p), 42);
    const y = w.six.rotation.y;
    return [0, 1, 2, 3, 4, 5].map((k) => num(k + 1, [Math.cos(k * PI / 3 + PI / 6 + y) * 1.25, TOP + 0.45, -Math.sin(k * PI / 3 + PI / 6 + y) * 1.25], ramp(s, k * 0.08, k * 0.08 + 0.2), "#fff"));
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "cake", draw: (w, s, p, T) => {
    w.set(0, 0, 0); hover(w, T); w.stage.orbit([0, 1.3, 0], 14.2, lerp(-0.7, 0.7, p), lerp(0.3, 0.55, p), 42);
  } },
  { name: "answer", from: REVEAL, to: a(19), world: "cake", draw: (w, s, p, T) => {
    const k = ramp(s, (a(18) - REVEAL) / 30 - 0.1, (a(18) - REVEAL) / 30 + 0.3), d = GAP * 1.2 * k, up = 0.95 * k; w.set(d, d, up);
    w.stage.orbit([0, 1.4, 0], lerp(14.6, 15.4, smooth(p)), lerp(0.7, 0.4, p), 0.45, 42);
  } },
  { name: "cut1", from: a(19), to: a(23), world: "cake", draw: (w, s, p, T) => {
    const down = ramp(s, 0.05, 0.45), d = GAP * ramp(s, 0.5, 0.8); w.set(d, 0, 0);
    w.knife.visible = s < 0.75; w.knife.position.set(0, lerp(3.4, 0, down), 0);
    w.stage.orbit([0, 1.0, 0], lerp(14.6, 13.8, p), lerp(0.1, -0.05, p), 0.68, 42);
    return [num(1, [-1.2, TOP + 0.5, 0], ramp(s, 0.7, 0.9)), num(2, [1.2, TOP + 0.5, 0], ramp(s, 0.75, 0.95))];
  } },
  { name: "cut2", from: a(23), to: a(27), world: "cake", draw: (w, s, p, T) => {
    const down = ramp(s, 0.05, 0.4), d = GAP * ramp(s, 0.45, 0.75); w.set(GAP, d, 0);
    w.knife.visible = s < 0.65; w.knife.position.set(0, lerp(3.4, 0, down), 0); w.knife.rotation.y = PI / 2;
    w.stage.orbit([0, 1.0, 0], lerp(14.8, 14, p), lerp(0.05, 0.2, p), 0.78, 42);
    return [1, 3, 5, 7].map((i, k) => num(k + 1, w.tag(i, GAP, GAP, 0), ramp(s, 0.65 + k * 0.08, 0.85 + k * 0.08)));
  } },
  { name: "not-top", from: a(27), to: a(32), world: "cake", draw: (w, s, p, T) => {
    w.set(GAP, GAP, 0); w.knife.visible = true; w.knife.position.set(Math.sin(T * 9) * 0.35 * ramp(s, 0.5, 0.8), TOP + 1.2, 0); w.knife.rotation.y = PI / 4;
    w.stage.orbit([0, 1.4, 0], lerp(15, 14, smooth(p)), lerp(0.3, 0.45, p), 0.5, 42);
    return [{ text: "✕", at: [0, TOP + 1.6, 0], show: ramp(s, 0.7, 0.9), size: 150, color: "#ff3d2e" }];
  } },
  { name: "flat", from: a(32), to: a(36), world: "cake", draw: (w, s, p, T) => {
    const up = 0.85 * ramp(s, 1.15, 1.6); w.set(GAP, GAP, up);
    // blade lying flat at the middle height, sweeping across from the right
    w.plane.visible = s < 1.3; const k = Math.max(0.01, ramp(s, 0.05, 0.9)); w.plane.scale.set(k, 1, k);
    w.knife.visible = s < 1.35; w.knife.scale.y = 2; w.knife.rotation.z = PI / 2; w.knife.position.set(lerp(5.2, -1.6, ramp(s, 0.05, 1.1)), H, 0);
    w.stage.orbit([0, 1.2, 0], lerp(14.8, 14.2, p), lerp(0.25, 0.1, p), lerp(0.3, 0.42, p), 42);
  } },
  { name: "eight", from: a(36), to: a(41), world: "cake", draw: (w, s, p, T) => {
    w.set(GAP * 1.15, GAP * 1.15, 1.05); w.stage.orbit([0, 1.5, 0], lerp(15.6, 14.8, smooth(p)), lerp(0.2, 0.55, p), 0.46, 42);
    return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const n = i < 4 ? i * 2 : (i - 4) * 2 + 1; return num(i + 1, w.tag(n, GAP * 1.15, GAP * 1.15, 1.05), ramp(s, i * 0.04, i * 0.04 + 0.12), i < 4 ? "#fff" : "#ffd21f"); });
  } },
  { name: "kal", from: a(41), to: a(46), world: "balance", draw: (w, s, p, T) => {
    w.weights.forEach((m: THREE.Mesh, i: number) => { m.position.y = 1.59 + 2.2 * (1 - ramp(s, i * 0.18, i * 0.18 + 0.3)); });
    w.stage.look(mix3([-1.6, 4.6, 14.4], [0.6, 4.0, 13.6], smooth(p)), [0, 1.8, 0], 0, 42);
    return [{ text: "1 kg", at: [1.23, 1.95, 0.5], show: ramp(s, 0.5, 0.7), size: 48 }, { text: "1 kg", at: [2.27, 1.95, 0.5], show: ramp(s, 0.6, 0.8), size: 48 }, { text: "1 eent", at: [-1.75, 2.75, 0], show: 1, size: 48, color: "#ffd21f" }];
  } },
  { name: "socks", from: a(46), to: a(55), world: "socks", draw: (w, s, p, T) => {
    w.set(); w.stage.orbit([0, 0, -0.1], lerp(16.6, 15.6, smooth(p)), lerp(-0.16, 0.06, p), lerp(1.12, 1.0, p), 42);
    w.socks.forEach((x: any, i: number) => x.m.scale.setScalar(1 + 0.18 * Math.max(0, Math.sin(Math.PI * ramp(s, 0.2 + i * 0.09, 0.55 + i * 0.09)))));
  } },
  { name: "pair", from: a(55), to: END, world: "socks", draw: (w, s, p, T) => {
    w.set(); const k = ramp(s, 0.1, 1.1);
    [[9, -0.8], [10, 0.8]].forEach(([i, x]) => { const q = w.socks[i]; q.m.position.lerp(new THREE.Vector3(x, 2.6 + Math.sin(T * 3 + i) * 0.1, 0.3), k); q.m.scale.setScalar(1 + 0.7 * k); q.m.rotation.set(0.55 * k, q.turn * (1 - k) - 0.5 * k, 0); });
    w.stage.orbit([0, 0.3, -0.1], lerp(15.6, 14.8, smooth(p)), lerp(0.06, 0.2, p), lerp(1.0, 0.86, p), 42);
    return [{ text: "?", at: [0, 3.6, 0.3], show: k, size: 120, color: "#ffd21f" }];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}><div style={{ width: "100%", display: "flex", justifyContent: "center" }}>{children}</div></div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c36-teen-cut-cake/vo.wav" worlds={worlds} shots={shots} flashes={[a(18)]} keywords={["cut", "tukde", "8", "Chhe", "percent", "leta", "kilo", "kaale", "safed", "jodi"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(9)} /><CountdownTicks at={COUNT_AT} /><Sfx name="boom" at={a(18)} />
      <Sfx name="clang" at={a(19) + 10} volume={0.4} /><Sfx name="clang" at={a(23) + 9} volume={0.4} /><Sfx name="whoosh" at={a(32)} /><Sfx name="dhol" at={a(36)} /><Sfx name="whoosh" at={a(41)} /><Sfx name="whoosh" at={a(46)} /><Sfx name="riser" at={a(55) - 10} volume={0.3} />
    </>}>
    <Big from={0} to={a(9)} text="3 cut,|*kitne tukde?*" size={118} />
    <Big from={a(9)} to={a(10)} text="*6?*" size={150} />
    <Big from={a(10)} to={COUNT_AT} text="Sirf *2%* log|sahi batate!" size={100} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={400}><Countdown at={COUNT_AT} size={250} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1190}><CommentBanner at={COUNT_AT} text="Kitne tukde?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(18)} text="Jawab hai…" size={112} />
    <Big from={a(18)} to={a(19)} text="*8 tukde!*" size={140} />
    <Big from={a(19)} to={a(23)} text="Cut 1:|*2 tukde*" size={112} />
    <Big from={a(23)} to={a(27)} text="Cut 2:|*4 tukde*" size={112} />
    <Big from={a(27)} to={a(32)} text="Teesra cut|upar se *nahi!*" size={100} />
    <Big from={a(32)} to={a(36)} text="*Leta hua*|cut!" size={120} />
    <Big from={a(36)} to={a(41)} text="4 upar + 4 neeche|= *8*" size={96} />
    <Big from={a(41)} to={a(46)} text="Kal ka jawab:|*2 kilo!*" size={104} />
    <Big from={a(46)} to={a(55)} text="10 kaale,|*10 safed*" size={118} />
    <Big from={a(55)} to={END} text="Pakki jodi:|*kitne moze?*" size={104} />
  </WorldReel>
);
