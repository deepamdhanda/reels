// 3D reel "a10-voyager-ek-din": a message to Voyager 1 takes more than a full day.
// Artist's drawing: every distance and size (not to scale), the shape of the small probe model, the signal
// pulses, and the Sun/Moon/Voyager placed on one upright line (in the sky they are in different directions).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a10-voyager-ek-din/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.39);
export const durationInFrames = t.duration(1.4, 27);
const END = durationInFrames;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150 + r() * 100), s = 0.18 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};

/** A small drawing of Voyager: big dish, ten-sided body, gold disc and three booms. About 4 units wide. */
const probe = () => {
  const g = new THREE.Group();
  const dish = new THREE.LatheGeometry([0, 0.3, 0.6, 0.9, 1.2, 1.4].map((x) => new THREE.Vector2(x, x * x * 0.22)), 28);
  g.add(mesh([P(dish, "#f4f2ea")], { double: true, shadow: false }));
  g.add(mesh([
    P(torus(1.4, 0.05, 40, 6), "#c9ccd6", [0, 0.43, 0], [Math.PI / 2, 0, 0]),
    ...[0, 1, 2].map((i) => { const q = (i / 3) * Math.PI * 2; return P(cyl(0.025, 0.025, 1.3, 5), "#c9ccd6", [Math.sin(q) * 0.5, 0.65, Math.cos(q) * 0.5], [-Math.cos(q) * 0.8, 0, Math.sin(q) * 0.8]); }),
    P(cyl(0.2, 0.14, 0.18, 10), "#e8e6de", [0, 1.1, 0]),
    P(cyl(0.6, 0.6, 0.5, 10), "#d9a02b", [0, -0.27, 0]),
    P(cyl(0.3, 0.3, 0.05, 20), "#ffd35c", [0, -0.27, 0.61], [Math.PI / 2, 0, 0]),
    P(torus(0.17, 0.02, 20, 5), "#8a5a10", [0, -0.27, 0.65]),
    // power units on one side, instruments on the other, a long thin boom down
    P(cyl(0.04, 0.04, 1.6, 5), "#9aa0b0", [-1.3, -0.5, 0], [0, 0, 1.4]),
    ...[0, 1, 2].map((i) => P(cyl(0.19, 0.19, 0.36, 10), "#59607a", [-1.75 - i * 0.4, -0.58 - i * 0.07, 0], [0, 0, 1.4])),
    P(cyl(0.04, 0.04, 1.7, 5), "#9aa0b0", [1.35, -0.45, 0], [0, 0, -1.45]),
    P(box(0.42, 0.34, 0.34), "#c9ccd6", [2.2, -0.34, 0]), P(box(0.26, 0.26, 0.3), "#59607a", [1.75, -0.2, 0.05]),
    P(cyl(0.02, 0.02, 3.2, 4), "#c9ccd6", [0.9, -1.6, -0.3], [0, 0, 0.62]),
  ], { shadow: false }));
  return g;
};

const EARTH: V3 = [-0.7, -3, 0];
const CRAFT: V3 = [0.3, 2.2, 0];

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#10153c", "#3a2050"], sun: [-14, 8, 18], sunPower: 2.6, ambient: "#cbd2ff", groundLight: "#6a5a8a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(700, 21));
    const earth = mesh([P(ball(1, 3), "#2a86e0"), P(ball(0.45, 1), "#3fae5a", [0.35, 0.25, 0.66]), P(ball(0.36, 1), "#3fae5a", [-0.55, -0.15, 0.68]), P(ball(0.3, 1), "#3fae5a", [0.1, -0.6, 0.66]), P(ball(0.4, 2), "#f4fbff", [0, 0.72, 0])], { shadow: false }); S.add(earth);
    const moon = mesh([P(ball(1, 3), "#e6e2d6"), P(ball(0.24, 1), "#9a9891", [0.3, 0.3, 0.82]), P(ball(0.18, 1), "#9a9891", [-0.45, -0.2, 0.8]), P(ball(0.14, 1), "#9a9891", [0.1, -0.55, 0.78])], { shadow: false }); S.add(moon);
    const sun = new THREE.Group();
    sun.add(new THREE.Mesh(ball(1, 3), glow("#ffb021")), new THREE.Mesh(ball(1.18, 3), glow("#ff7a1a", 0.3))); S.add(sun);
    const craft = probe(); S.add(craft);
    const dashes = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(ball(0.07, 0), glow("#7f93e8")); S.add(m); return m; });
    const signal = () => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(ball(0.26, 2), glow("#5ff2ff")), new THREE.Mesh(ball(0.48, 2), glow("#5ff2ff", 0.3)));
      const rings = [1, 2, 3].map((i) => { const m = new THREE.Mesh(torus(0.34 + i * 0.16, 0.04, 32, 5), glow("#5ff2ff", 0.8 - i * 0.2)); g.add(m); return m; });
      S.add(g);
      return { g, rings };
    };
    return { stage: S, earth, moon, sun, craft, dashes, go: signal(), back: signal() };
  },
};

type Body = { p: V3; s: number } | null;
type Scene = { earth?: Body; moon?: Body; sun?: Body; craft?: Body; path?: [V3, V3]; go?: number; back?: number };

/** Sets every object of the shared world, so nothing is left over from the last shot. */
const set = (w: any, T: number, o: Scene) => {
  const put = (m: THREE.Object3D, b: Body | undefined) => { m.visible = !!b; if (b) { m.position.set(...b.p); m.scale.setScalar(b.s); } };
  put(w.earth, o.earth); put(w.moon, o.moon); put(w.sun, o.sun); put(w.craft, o.craft);
  w.earth.rotation.y = Math.sin(T * 0.6) * 0.35;
  w.moon.rotation.y = Math.sin(T * 0.5) * 0.2;
  w.craft.rotation.set(0.75, Math.sin(T * 0.7) * 0.25, -0.18);
  const path = o.path;
  w.dashes.forEach((d: THREE.Mesh, i: number) => { d.visible = !!path; if (path) d.position.set(...mix3(path[0], path[1], (i + 0.5) / 18)); });
  for (const [sig, k, rev] of [[w.go, o.go, false], [w.back, o.back, true]] as const) {
    sig.g.visible = !!path && k !== undefined;
    if (!path || k === undefined) continue;
    const from = rev ? path[1] : path[0], to = rev ? path[0] : path[1];
    sig.g.position.set(...mix3(from, to, k));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize());
    sig.rings.forEach((r: THREE.Mesh, i: number) => { r.quaternion.copy(q); r.position.set(0, 0, -(i + 1) * 0.3).applyQuaternion(q); r.scale.setScalar(1 + Math.sin(T * 9 - i) * 0.08); });
  }
};

const E: Body = { p: EARTH, s: 1.05 };
const C: Body = { p: CRAFT, s: 0.62 };
const LINE: [V3, V3] = [[-0.55, -1.7, 0.2], [0.15, 1.1, 0.2]];
const HOOK_A: V3 = [1, 0.5, 26], HOOK_B: V3 = [-2.5, 0, 24], HOOK_TO: V3 = [0, 0, 0];
const hook = (w: any, T: number) => set(w, T, { earth: E, craft: { p: [0.2, 1.7, 0], s: 1.2 }, path: [[-0.6, -1.9, 0.3], [0.1, 0.4, 0.6]], go: (((0.45 + T * 0.32) % 1) + 1) % 1 });
const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 5);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "space", draw: (w, s, p, T) => {
    hook(w, T);
    w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO, 0, 42);
    return [{ text: "Prithvi", at: [EARTH[0] + 2.4, EARTH[1], 0], size: 48, color: "#5ff2ff" }];
  } },
  { name: "send", from: a(8), to: a(18), world: "space", draw: (w, s, p, T) => {
    set(w, T, { earth: { p: [-0.9, -2.6, 0], s: 1.6 }, craft: { p: [0.9, 3.1, -3], s: 0.48 }, path: [[-0.6, -0.8, 0.2], [0.85, 2.6, -2.8]], go: ramp(p, 0, 1) * 0.92 });
    w.stage.look(mix3([4, -2, 23], [1.5, 0, 25], smooth(p)), [0, -0.2, 0], 0, 42);
    return [{ text: "Poora 1 din!", at: [2, 0, 0], size: 60, color: "#ffd24a", show: on(T, 13) }];
  } },
  { name: "name", from: a(18), to: a(22), world: "space", draw: (w, s, p, T) => {
    set(w, T, { craft: { p: [0.1, 0.3, 0], s: 1.45 } });
    w.stage.look(mix3([-6, 3, 22], [-2, 2, 20], smooth(p)), [0, 0.2, 0], 0, 42);
    return [{ text: "Insaan ka banaya yaan", at: [0, -3.4, 0], size: 46, color: "#ffffff" }];
  } },
  { name: "launch", from: a(22), to: a(29), world: "space", draw: (w, s, p, T) => {
    const k = smooth(p), at = mix3([-0.3, -0.4, 1], [1, 2.8, 0], k);
    set(w, T, { earth: { p: [-0.9, -2.7, 0], s: 1.75 }, craft: { p: at, s: lerp(0.45, 0.75, k) }, path: [[-0.6, -1, 0.8], at] });
    w.stage.look(mix3([3, 1, 25], [-1, 0, 23], k), [0, -0.3, 0], 0, 42);
    return [{ text: "Launch: 1977", at: [-1.9, 1.6, 0], size: 58, color: "#ffd24a", show: on(T, 23) }];
  } },
  { name: "light", from: a(29), to: a(36), world: "space", draw: (w, s, p, T) => {
    set(w, T, { earth: E, craft: C, path: LINE, go: (s * 0.6) % 1 });
    w.stage.look(mix3([8, 1, 21], [5, -1, 20], smooth(p)), [0, -0.5, 0], 0, 42);
    return [{ text: "Roshni ki raftaar", at: [2.1, -0.6, 0], size: 50, color: "#5ff2ff" }];
  } },
  { name: "moon", from: a(36), to: a(40), world: "space", draw: (w, s, p, T) => {
    const line: [V3, V3] = [[-0.5, -1.4, 0], [0.5, 2.2, 0]];
    set(w, T, { earth: { p: [-0.8, -2.7, 0], s: 1.5 }, moon: { p: [0.7, 3, 0], s: 0.7 }, path: line, go: ramp(p, 0.05, 0.9) });
    w.stage.look(mix3([-3, 0, 24], [-1, 0, 22], smooth(p)), [0, -0.2, 0], 0, 42);
    return [{ text: "Chaand: ≈ 1.3 sec", at: [-0.9, 1, 1], size: 58, color: "#ffd24a" }];
  } },
  { name: "sun", from: a(40), to: a(44), world: "space", draw: (w, s, p, T) => {
    const line: [V3, V3] = [[0.45, 1, 1], [-0.7, -2.2, 0]];
    set(w, T, { earth: { p: [-0.9, -3, 0], s: 0.9 }, sun: { p: [1, 2.8, -1], s: 2 }, path: line, go: ramp(p, 0.05, 0.9) });
    w.stage.look(mix3([3, -1, 25], [1, 0, 24], smooth(p)), [0, -0.2, 0], 0, 42);
    return [{ text: "Sooraj: ≈ 8 min 20 sec", at: [0.5, -0.8, 1], size: 54, color: "#ffd24a" }];
  } },
  { name: "day", from: a(44), to: a(51), world: "space", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(44), a(49));
    set(w, T, { earth: E, craft: C, path: LINE, go: k });
    w.stage.look(mix3([-4, -1, 27], [0, 0, 23], smooth(p)), [0, -0.3, 0], 0, 42);
    return [{ text: `${Math.round(k * 24)} ghante${k > 0.98 ? "+" : ""}`, at: [1.8, -1.1, 0], size: 72, color: "#ffd24a" },
      { text: "Voyager 1", at: [-1.7, 3.1, 0], size: 46, color: "#ffffff" }];
  } },
  { name: "hello", from: a(51), to: a(57), world: "space", draw: (w, s, p, T) => {
    const goK = ramp(T * 30, a(51), a(54)), backK = ramp(T * 30, a(54), a(57) - 4), reply = T * 30 >= a(54);
    set(w, T, { earth: E, craft: C, path: LINE, go: reply ? undefined : goK, back: reply ? backK : undefined });
    w.stage.look(mix3([5, 0, 23], [2, 0, 22], smooth(p)), [0, -0.5, 0], 0, 42);
    return [{ text: reply ? "Jawab: ≈ 2 din baad" : "Hello! →", at: [1.9, -1, 0], size: 58, color: reply ? "#ffd24a" : "#5ff2ff" },
      { text: "sirf kalpana", at: [-2.2, 0.3, 0], size: 40, color: "#ffffff" }];
  } },
  { name: "ask", from: a(57), to: a(62), world: "space", draw: (w, s, p, T) => {
    set(w, T, { craft: { p: [0, 0.4, 0], s: 1.4 }, path: [[-3, -5, 0], [-0.2, -0.6, 0.6]], go: ramp(p, 0, 1) * 0.9 });
    w.stage.look(mix3([4, -1, 18], [1, 1, 17], smooth(p)), [0, -0.1, 0], 0, 42);
    return [{ text: "Aapka message?", at: [1.4, -2.2, 0], size: 58, color: "#5ff2ff" }];
  } },
  { name: "follow", from: a(62), to: END, world: "space", draw: (w, s, p, T) => {
    const back = ramp(T * 30, END - 36, END - 1);
    hook(w, T - END / 30); // ends exactly where frame 0 starts
    w.stage.look(mix3(mix3([-4, 1, 27], HOOK_B, smooth(p)), HOOK_A, back), HOOK_TO, 0, 42);
    return [{ text: "Roz ek antariksh sawaal", at: [0, -1.4, 2], size: 50, color: "#ffffff", show: 1 - back },
      { text: "Follow karo", at: [1.7, -2.5, 1], size: 62, color: "#ffd24a", show: on(T, 70) * (1 - back) }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a10-voyager-ek-din/vo.wav" worlds={worlds} shots={shots} flashes={[a(44)]}
    keywords={["din", "Voyager", "Message", "message", "Chaand", "Sooraj", "chaubees", "zyada", "parson", "Pluto", "Bharat", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(8)} />
      <Sfx name="tick" at={a(18)} />
      <Sfx name="whoosh" at={a(22)} />
      <Sfx name="tick" at={a(36)} />
      <Sfx name="tick" at={a(40)} />
      <Sfx name="riser" at={a(40)} volume={0.25} />
      <Sfx name="boom" at={a(44)} volume={0.35} />
      <Sfx name="whoosh" at={a(51)} />
      <Sfx name="tick" at={a(57)} />
      <Sfx name="whoosh" at={a(62)} />
    </>}>
    <Big from={0} to={a(8)} text="MESSAGE|*1 DIN!*" size={128} />
    <Big from={a(8)} to={a(18)} text="Itni door|*ek cheez*" size={112} />
    <Big from={a(18)} to={a(22)} text="Naam hai|*Voyager 1*" size={112} />
    <Big from={a(22)} to={a(29)} text="Nikla tha|*1977 mein*" size={112} />
    <Big from={a(29)} to={a(36)} text="Message ki speed|*= roshni*" size={88} />
    <Big from={a(36)} to={a(40)} text="Chaand tak|*sawa second*" size={104} />
    <Big from={a(40)} to={a(44)} text="Sooraj tak|*8 minute*" size={112} />
    <Big from={a(44)} to={a(51)} text="Voyager tak|*24 ghante+*" size={112} />
    <Big from={a(51)} to={a(57)} text="Jawab|*parson!*" size={120} />
    <Big from={a(57)} to={a(62)} text="Kya message|*bhejoge?*" size={108} />
    <Big from={a(62)} to={END} text="Kal: *Pluto*|aur Bharat" size={108} />
  </WorldReel>
);
