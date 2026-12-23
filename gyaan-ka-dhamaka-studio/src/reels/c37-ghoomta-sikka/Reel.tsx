// 3D puzzle reel c37: a coin rolled once around an identical coin turns twice (the trap answer is once).
// Coins, table, socks and number tiles are an artist's drawing. The rolling motion is exact (no slipping: turn = 2 x angle gone round).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c37-ghoomta-sikka/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, R = 1.3, D = 2 * R;
const REVEAL = a(22), COUNT_AT = REVEAL - 150;

/** A coin facing +z. With `arrow`, a red arrow points up (+y). */
const coin = (body: string, face: string, edge: string, arrow: boolean, r = R) => {
  const k = r / R, flat: V3 = [PI / 2, 0, 0];
  const parts = [
    P(cyl(R - 0.05, R - 0.05, 0.42, 64), body, [0, 0, 0], flat),
    P(cyl(R - 0.22, R - 0.22, 0.46, 64), face, [0, 0, 0], flat),
    P(torus(R - 0.2, 0.055, 64, 6), edge, [0, 0, 0.23]),
    ...Array.from({ length: 56 }, (_, i) => { const g = (i / 56) * PI * 2; return P(box(0.075, 0.12, 0.44), edge, [Math.cos(g) * (R - 0.05), Math.sin(g) * (R - 0.05), 0], [0, 0, g + PI / 2]); }),
    ...(arrow
      ? [P(box(0.26, 1.0, 0.14), "#e0252f", [0, -0.2, 0.3]), P(new THREE.ConeGeometry(0.42, 0.62, 4), "#e0252f", [0, 0.6, 0.3], [0, 0, 0], [1, 1, 0.3])]
      : [...Array.from({ length: 5 }, (_, i) => { const g = (i / 5) * PI * 2; return P(new THREE.ConeGeometry(0.2, 0.66, 4), edge, [-Math.sin(g) * 0.34, Math.cos(g) * 0.34, 0.26], [0, 0, g], [1, 1, 0.3]); }), P(cyl(0.24, 0.24, 0.16, 5), edge, [0, 0, 0.26], flat)]),
  ];
  const m = mesh(parts); m.scale.setScalar(k); return m;
};
const silver = () => coin("#c9d3de", "#e8eef5", "#8e9bab", true);
const gold = () => coin("#e9a92a", "#ffc94a", "#b97a12", false);

const table = (S: ReturnType<typeof stage>, c1: string, c2: string, z = -0.55) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = -12; i < 12; i++) for (let k = -16; k < 16; k++) parts.push(P(box(1.4, 1.4, 0.2), (i + k) % 2 ? c1 : c2, [i * 1.4 + 0.7, k * 1.4 + 0.7, z]));
  const m = mesh(parts); m.castShadow = false; S.add(m);
};
const lights = { sun: [-7, 9, 14] as V3, sunColor: "#fff3d6", sunPower: 2.3, ambient: "#fff6e6", groundLight: "#9a8a70", ambientPower: 1.7, shadow: 9 };

/** Place of the rolling coin's centre after going `g` radians round (clockwise from the top). */
const spot = (g: number, z = 0): V3 => [Math.sin(g) * D, Math.cos(g) * D, z];

const coinWorld = () => {
  const S = stage({ sky: ["#0f6b5c", "#25a07f"], ...lights });
  table(S, "#15806a", "#1a8c74");
  const fixed = gold(); S.add(fixed);
  const roll = silver(); S.add(roll);
  const ghosts = [0, PI / 2].map((g) => { const m = silver(); m.position.set(...spot(g, -0.3)); m.rotation.z = -2 * g; m.scale.setScalar(0.96); S.add(m); return m; });
  const dots = Array.from({ length: 48 }, (_, i) => { const g = (i / 48) * PI * 2; const m = new THREE.Mesh(box(0.2, 0.09, 0.06), glow("#fff27a")); m.position.set(...spot(g, 0.34)); m.rotation.z = -g; S.add(m); return m; });
  /** g = how far round; path = how much of the centre's circle is drawn */
  const set = (g: number, path = 0) => {
    roll.position.set(...spot(g)); roll.rotation.z = -2 * g;
    ghosts.forEach((m) => { m.visible = false; });
    dots.forEach((m, i) => { m.visible = i < path * 48; });
  };
  return { stage: S, fixed, roll, ghosts, set };
};

// The same coin rolling straight along the length its centre travels: two of its own edges.
const r2 = 0.6, LEN = 4 * PI * r2;
const stripWorld = () => {
  const S = stage({ sky: ["#3a2380", "#7a4fc0"], ...lights });
  table(S, "#4a2f96", "#53379f");
  const x0 = -LEN / 2;
  const bar = (from: number, len: number, y: number, c: string) => { const m = mesh(P(box(len - 0.06, 0.32, 0.3), c, [from + len / 2, y, 0])); S.add(m); return m; };
  bar(x0, LEN / 2, 0, "#ffd21f"); bar(0, LEN / 2, 0, "#ff8a1f");
  const own = bar(x0, LEN / 2, -2.1, "#e8eef5");
  const c = coin("#c9d3de", "#e8eef5", "#8e9bab", true, r2); S.add(c);
  return { stage: S, c, own, set: (p: number) => { const d = p * LEN; c.position.set(x0 + d, 0.16 + r2, 0); c.rotation.z = -d / r2; } };
};

const sock = (c: string, cuff: string) => mesh([
  P(box(0.62, 1.5, 0.3), c, [0, -0.85, 0]), P(box(0.68, 0.36, 0.34), cuff, [0, -0.12, 0]),
  P(box(0.95, 0.6, 0.3), c, [0.17, -1.8, 0]), P(ball(0.32, 1), cuff, [0.66, -1.8, 0], [0, 0, 0], [0.8, 0.95, 0.55]), P(box(0.14, 0.42, 0.42), "#d9a02b", [0, 0.1, 0]),
]);
const sockWorld = () => {
  const S = stage({ sky: ["#1b6fd0", "#8fd0f5", "#ffe9bd"], ...lights });
  S.add(mesh(P(cyl(0.05, 0.05, 20, 6), "#7a4a22", [0, 1.2, 0], [0, 0, PI / 2])));
  const socks = [["#1d1f2b", "#565b75"], ["#f7f4ec", "#ff6a7a"], ["#1d1f2b", "#565b75"]].map(([c, k], i) => { const m = sock(c, k); m.position.set((i - 1) * 1.7, 1.1, 0); S.add(m); return m; });
  return { stage: S, socks };
};

const numberWorld = () => {
  const S = stage({ sky: ["#101a4a", "#2c4a9a"], ...lights });
  table(S, "#1c2a66", "#213172", -0.6);
  const tiles = Array.from({ length: 100 }, (_, i) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const x = cv.getContext("2d")!; x.fillStyle = "#fff6dc"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#1d1330"; x.font = `bold ${i === 99 ? 62 : 76}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${i + 1}`, 64, 68);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(box(0.68, 0.68, 0.2), new THREE.MeshBasicMaterial({ map: tex }));
    m.position.set(((i % 10) - 4.5) * 0.76, (4.5 - Math.floor(i / 10)) * 0.76, 0); S.add(m); return m;
  });
  return { stage: S, tiles };
};

const worlds: Worlds = { coins: coinWorld, strip: stripWorld, socks: sockWorld, numbers: numberWorld };

/** Camera straight at the table from `dist`, with a little sideways drift. */
const cam = (w: any, aim: V3, dist: number, dx = 0, dy = 0) => w.stage.look([aim[0] + dx, aim[1] + dy, dist], aim, 0, 42);
const tag = (text: string, at: V3, show: number, size = 60, color = "#ffd21f") => ({ text, at, show, size, color });

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(3), world: "coins", draw: (w, s, p, T) => {
    w.set(Math.sin(T * 5) * 0.16); cam(w, [0, 1.2, 0], lerp(19, 16.5, smooth(p)), lerp(-3, -1, p), -2);
  } },
  { name: "rule", from: a(3), to: a(10), world: "coins", draw: (w, s, p, T) => {
    const k = Math.sin(PI * ramp(s, 0.1, 1.9)); w.set(k * 0.7, ramp(s, 0.1, 1.6)); cam(w, [0, 0.3, 0], lerp(21.5, 22, p), lerp(1.5, -0.5, p), -1);
  } },
  { name: "ask", from: a(10), to: a(14), world: "coins", draw: (w, s, p, T) => {
    w.set(Math.sin(T * 4) * 0.2, 1); cam(w, [0, 0.4, 0], lerp(21.5, 20.5, smooth(p)), lerp(-2, 0, p), -3);
    return [tag("?", [2.3, 2.9, 0.5], ramp(s, 0.2, 0.45), 120)];
  } },
  { name: "trap", from: a(14), to: COUNT_AT, world: "coins", draw: (w, s, p, T) => {
    w.set(0, 1); cam(w, [0, 0.2, 0], lerp(21.5, 23, smooth(p)), lerp(0, 3, p), -2);
    return [tag("1 baar?", [2.4, 1.3, 0.5], ramp(s, 0.05, 0.3), 68, "#fff")];
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "coins", draw: (w, s, p, T) => {
    w.set(Math.sin(T * 3) * 0.1); cam(w, [0, 0.8, 0], 25.5, lerp(-3.5, 3.5, p), -2);
  } },
  { name: "answer", from: REVEAL, to: a(26), world: "coins", draw: (w, s, p, T) => {
    w.set(2 * PI * ramp(s, 0.05, 1.3), 1); cam(w, [0, -0.2, 0], lerp(24, 22.5, smooth(p)));
  } },
  { name: "arrow", from: a(26), to: a(35), world: "coins", draw: (w, s, p, T) => {
    const g0 = (a(29) - a(26)) / 30, g1 = (a(33) - a(26)) / 30, g = PI * ramp(s, g0 - 0.2, g1); w.set(g, g / (2 * PI));
    w.ghosts[0].visible = g > 0.5; w.ghosts[1].visible = g > 2.1;
    cam(w, [0, -0.2, 0], lerp(22.5, 23, p), lerp(-1, 1, p), -1);
    return [tag("Shuru ↑", [-2.3, 2.9, 0.5], ramp(g, 0.5, 0.9), 50, "#fff"), tag("1 chakkar ↑", [-2.0, -3.1, 0.6], ramp(g, PI - 0.2, PI), 60)];
  } },
  { name: "second", from: a(35), to: a(39), world: "coins", draw: (w, s, p, T) => {
    const g = PI + PI * ramp(s, 0.05, 1.3); w.set(g, g / (2 * PI)); cam(w, [0, -0.2, 0], lerp(23.5, 22.5, p), lerp(1, -1, p), -1);
    return [tag("1 chakkar", [2.8, -D, 0.6], 1, 56, "#fff"), tag("2 chakkar!", [2.8, D, 0.6], ramp(g, 2 * PI - 0.2, 2 * PI), 70)];
  } },
  { name: "why", from: a(39), to: a(43), world: "coins", draw: (w, s, p, T) => {
    w.set(2 * PI * ramp(s, 0.1, 1.6), ramp(s, 0.1, 1.2)); cam(w, [0, -0.2, 0], lerp(22, 23.5, smooth(p)), 0, -5);
    return [tag("beech ka raasta", [0, -D - 0.2, 0.8], ramp(s, 0.4, 0.7), 52)];
  } },
  { name: "double", from: a(43), to: a(50), world: "strip", draw: (w, s, p, T) => {
    w.set(ramp(s, 0.1, 2.0)); cam(w, [0.35, -0.3, 0], lerp(25, 24, smooth(p)), lerp(-1, 1, p), 1);
    return [tag("beech ka raasta", [0, -0.75, 0.4], ramp(s, 0.2, 0.5), 52), tag("sikke ka ghera", [-LEN / 4, -2.8, 0.4], ramp(s, 0.6, 0.9), 50, "#fff"), tag("1", [-LEN / 4, 2.1, 0.4], ramp(s, 0.9, 1.1), 70, "#fff"), tag("2", [LEN / 4, 2.1, 0.4], ramp(s, 1.7, 1.95), 70)];
  } },
  { name: "kal", from: a(50), to: a(55), world: "socks", draw: (w, s, p, T) => {
    w.socks.forEach((m: THREE.Mesh, i: number) => { m.rotation.z = Math.sin(T * 2.6 + i * 1.4) * 0.09; m.scale.setScalar(Math.max(0.01, ramp(s, i * 0.18, i * 0.18 + 0.25))); });
    cam(w, [0, 0.2, 0], lerp(17.5, 16.5, smooth(p)), lerp(-1.5, 1, p), 0);
  } },
  { name: "numbers", from: a(55), to: a(62), world: "numbers", draw: (w, s, p, T) => {
    w.tiles.forEach((m: THREE.Mesh, i: number) => { const k = ramp(s, i * 0.012, i * 0.012 + 0.18); m.scale.setScalar(Math.max(0.01, k)); m.position.z = 0; });
    cam(w, [0.15, -0.1, 0], lerp(26, 24.5, smooth(p)), lerp(-1.5, 0, p), -3);
  } },
  { name: "nine", from: a(62), to: END, world: "numbers", draw: (w, s, p, T) => {
    w.tiles.forEach((m: THREE.Mesh, i: number) => { m.scale.setScalar(1); m.position.z = 0.3 * Math.max(0, Math.sin(T * 4 - ((i % 10) + Math.floor(i / 10)) * 0.5)); });
    cam(w, [0.15, -0.1, 0], lerp(24.5, 23.8, smooth(p)), lerp(0, 1.5, p), -3);
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}><div style={{ width: "100%", display: "flex", justifyContent: "center" }}>{children}</div></div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c37-ghoomta-sikka/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["sikke", "ghoomega", "percent", "2", "chakkar", "dugna", "3", "moze", "9"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(3)} /><Sfx name="clang" at={a(10)} volume={0.35} /><CountdownTicks at={COUNT_AT} /><Sfx name="boom" at={REVEAL} />
      <Sfx name="whoosh" at={a(26)} /><Sfx name="clang" at={a(33)} volume={0.4} /><Sfx name="dhol" at={a(38)} /><Sfx name="whoosh" at={a(43)} /><Sfx name="whoosh" at={a(50)} /><Sfx name="whoosh" at={a(55)} /><Sfx name="riser" at={a(62) - 15} volume={0.3} />
    </>}>
    <Big from={0} to={a(10)} text="2 barabar sikke,|*kitni baar?*" size={104} />
    <Big from={a(10)} to={a(14)} text="Kitni baar|*ghoomega?*" size={112} />
    <Big from={a(14)} to={a(16)} text="*1 baar?*" size={140} />
    <Big from={a(16)} to={COUNT_AT} text="Sirf *2%* log|sahi batate!" size={100} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={400}><Countdown at={COUNT_AT} size={250} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1190}><CommentBanner at={COUNT_AT} text="Kitni baar?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(26)} text="*2 baar!*" size={150} />
    <Big from={a(26)} to={a(33)} text="Laal *teer*|dekho" size={108} />
    <Big from={a(33)} to={a(35)} text="Aadhe mein hi|*1 chakkar!*" size={100} />
    <Big from={a(35)} to={a(39)} text="Baaki aadhe mein|*doosra!*" size={94} />
    <Big from={a(39)} to={a(43)} text="*Kyun?*" size={140} />
    <Big from={a(43)} to={a(50)} text="Raasta|*dugna!*" size={120} />
    <Big from={a(50)} to={a(55)} text="Kal ka jawab:|*3 moze!*" size={104} />
    <Big from={a(55)} to={a(62)} text="1 se 100|*tak likho*" size={118} />
    <Big from={a(62)} to={END} text="*9* kitni|baar?" size={124} />
  </WorldReel>
);
