// 3D reel "a11-pluto-vs-bharat": Pluto is narrower than India is long.
// To one scale (1 unit = 400 km): India's two length rulers, Pluto, our Moon and Charon.
// Artist's drawing: surface markings, the small moons' size and shape, all moon orbits and distances.
// No map outline of India is drawn on purpose: rulers only.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a11-pluto-vs-bharat/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

const KM = 1 / 400;
const PLUTO = (2377 / 2) * KM, MOON = (3475 / 2) * KM, CHARON = (1212 / 2) * KM;
const NS = 3214 * KM, EW = 2933 * KM;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(160 + r() * 100), s = 0.18 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};

/** A faceted ball whose triangles are coloured by the direction they face. */
const world = (radius: number, detail: number, colour: (d: THREE.Vector3, r: number) => string, seed: number) => {
  const g = new THREE.IcosahedronGeometry(radius, detail);
  g.deleteAttribute("uv"); g.deleteAttribute("normal");
  const p = g.attributes.position, col = new Float32Array(p.count * 3), r = rng(seed), c = new THREE.Color(), d = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    d.set(0, 0, 0);
    for (let k = 0; k < 3; k++) d.add(v.fromBufferAttribute(p as THREE.BufferAttribute, i + k));
    const q = r();
    c.set(colour(d.normalize(), q)).multiplyScalar(0.93 + q * 0.12);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, vmat());
  return m;
};
const near = (d: THREE.Vector3, x: number, y: number, z: number) => d.angleTo(new THREE.Vector3(x, y, z).normalize());

const plutoColour = (d: THREE.Vector3, q: number) => {
  // the pale "heart": two round lobes and a point below them
  const wob = (q - 0.5) * 0.07;
  if (near(d, -0.02, -0.1, 1) < 0.3 + wob || near(d, 0.5, -0.06, 0.86) < 0.3 + wob || near(d, 0.24, -0.4, 0.88) < 0.28 + wob) return "#fff3df";
  if (near(d, -0.75, -0.45, 0.5) < 0.55 + wob * 3) return "#7a3f2c";
  if (d.y > 0.68 + wob) return "#e8c79a";
  return q > 0.7 ? "#c9976a" : "#d8ab7c";
};
const moonColour = (d: THREE.Vector3, q: number) => {
  const wob = (q - 0.5) * 0.1;
  if (near(d, -0.35, 0.45, 0.82) < 0.34 + wob || near(d, 0.3, 0.2, 0.93) < 0.26 + wob || near(d, -0.15, -0.1, 1) < 0.2 + wob) return "#8f8d8a";
  if (near(d, 0.1, -0.72, 0.68) < 0.12) return "#f4f1e8";
  return q > 0.72 ? "#c3c0b8" : "#d8d5cc";
};

/** A measuring bar with end caps and a mark every 500 km, lying along y. */
const ruler = (len: number, color: string) => {
  const marks: number[] = [];
  for (let y = -len / 2 + 500 * KM; y < len / 2 - 0.2; y += 500 * KM) marks.push(y);
  const g = new THREE.Group();
  g.add(mesh([
    P(box(0.24, len, 0.12), color),
    P(box(0.95, 0.14, 0.14), color, [0, len / 2 - 0.07, 0]), P(box(0.95, 0.14, 0.14), color, [0, -len / 2 + 0.07, 0]),
  ], { shadow: false, material: glow(color) }));
  g.add(mesh(marks.map((y) => P(box(0.5, 0.07, 0.16), "#14101c", [0, y, 0])), { shadow: false, material: glow("#14101c") }));
  return g;
};

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#101a48", "#3b2460"], sun: [-14, 10, 20], sunPower: 2.4, ambient: "#cbd2ff", groundLight: "#6a5a8a", ambientPower: 1.6 });
    S.sun.castShadow = false;
    S.add(stars(700, 11));
    const pluto = world(PLUTO, 9, plutoColour, 4); S.add(pluto);
    const moon = world(MOON, 9, moonColour, 9); S.add(moon);
    const ns = ruler(NS, "#ffb12b"); S.add(ns);
    const ew = ruler(EW, "#3fe6ff"); S.add(ew);
    const across = ruler(PLUTO * 2, "#ffffff"); S.add(across);
    const charon = world(CHARON, 5, (d, q) => (d.y > 0.72 ? "#8a5040" : q > 0.6 ? "#9d9a98" : "#b4b0ac"), 2); S.add(charon);
    const small = [0.34, 0.3, 0.26, 0.28].map((r, i) => { const m = world(r, 1, () => "#e4e0d8", 30 + i); m.scale.set(1.3, 0.85, 1); const g = new THREE.Group(); g.add(m); S.add(g); return g; });
    return { stage: S, pluto, moon, ns, ew, across, charon, small };
  },
};

type Scene = {
  pluto?: V3; moon?: V3; ns?: { p: V3; grow?: number }; ew?: { p: V3; grow?: number }; across?: { p: V3; grow?: number }; moons?: number;
};

/** Sets every object of the shared world, so nothing is left over from the last shot. */
const set = (w: any, T: number, o: Scene) => {
  const put = (m: THREE.Object3D, p?: V3) => { m.visible = !!p; if (p) m.position.set(...p); };
  put(w.pluto, o.pluto); put(w.moon, o.moon);
  w.pluto.rotation.set(0, Math.sin(T * 0.55) * 0.22, 0);
  w.moon.rotation.set(0, Math.sin(T * 0.45) * 0.18, 0);
  put(w.ns, o.ns?.p); w.ns.scale.set(1, Math.max(0.001, o.ns?.grow ?? 1), 1);
  put(w.ew, o.ew?.p); w.ew.rotation.z = Math.PI / 2; w.ew.scale.set(1, Math.max(0.001, o.ew?.grow ?? 1), 1);
  put(w.across, o.across?.p); w.across.rotation.z = Math.PI / 2; w.across.scale.set(1, Math.max(0.001, o.across?.grow ?? 1), 1);
  const n = o.moons ?? 0, c = o.pluto ?? [0, 0, 0];
  [w.charon, ...w.small].forEach((m: THREE.Object3D, i: number) => {
    const k = ramp(n, i, i + 1);
    m.visible = k > 0.01;
    const R = [4.6, 5.4, 6.1, 6.7, 7.3][i], q = [0.55, 2.5, 3.9, 5.35, 1.55][i] + T * (0.22 - i * 0.02);
    m.position.set(c[0] + Math.cos(q) * R * 0.74, c[1] + Math.sin(q) * R * 0.82, c[2] + Math.sin(q) * 1.5);
    m.scale.setScalar(Math.max(0.001, k));
    m.rotation.set(T * 0.4 + i, T * 0.3, 0);
  });
};

/** Camera distance of the straight-on shots. Rulers drawn in front of Pluto are shrunk so perspective does not stretch them. */
const D = 42;
const FRONT = PLUTO + 0.15;
const TRUE = (D - FRONT) / D;
const crossSet = (w: any, T: number, o: Scene = {}) => {
  set(w, T, { pluto: [0, 0, 0], ns: { p: [0, 0, FRONT] }, ew: { p: [0, 0, FRONT + 0.02] }, ...o });
  w.ns.scale.multiplyScalar(TRUE); w.ew.scale.multiplyScalar(TRUE);
};
const HOOK_A: V3 = [2.2, -0.6, D], HOOK_B: V3 = [-1.2, 0.4, D + 1.5];
const crossTags = (show = 1) => [
  { text: "Bharat: 3,214 km", at: [0, NS / 2 + 0.55, FRONT] as V3, size: 50, color: "#ffb12b", show },
  { text: "Pluto: 2,377 km", at: [0, -NS / 2 - 0.45, FRONT] as V3, size: 50, color: "#ffffff", show },
];
const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 6);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(13), world: "space", draw: (w, s, p, T) => {
    crossSet(w, T);
    w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), [0, 0, 0], 0, 30);
    return crossTags();
  } },
  { name: "name", from: a(13), to: a(16), world: "space", draw: (w, s, p, T) => {
    set(w, T, { pluto: [0, -0.3, 0] });
    w.stage.look(mix3([-5, 2, 30], [-1.5, 0.5, 26], smooth(p)), [0, 0, 0], 0, 30);
  } },
  { name: "india", from: a(16), to: a(28), world: "space", draw: (w, s, p, T) => {
    const k = lerp(0.2, 1, ramp(T * 30, a(16), a(22)));
    set(w, T, { ns: { p: [0, (NS / 2) * (1 - k), 0], grow: k } });
    w.stage.look(mix3([6, -1, 39], [1, 0, 38], smooth(p)), [0, 0, 0], 0, 30);
    return [
      { text: "Uttar", at: [1.3, NS / 2, 0], size: 50, color: "#ffffff" },
      { text: "Dakshin", at: [1.5, -NS / 2, 0], size: 50, color: "#ffffff", show: ramp(k, 0.9, 1) },
      { text: `${Math.round(k * 3214).toLocaleString("en-US")} km`, at: [-2.3, 0, 0], size: 72, color: "#ffb12b", show: on(T, 16) },
    ];
  } },
  { name: "width", from: a(28), to: a(37), world: "space", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(30), a(33));
    set(w, T, { ns: { p: [-3.6, 0, 0] }, pluto: [1.1, 0, 0], across: { p: [1.1, 0, FRONT], grow: k } });
    w.across.scale.multiplyScalar((38 - FRONT) / 38);
    w.stage.look(mix3([-3, 1, 38], [0, 0, 38], smooth(p)), [0, 0, 0], 0, 30);
    return [
      { text: "Bharat 3,214", at: [-3.4, NS / 2 + 0.8, 0], size: 46, color: "#ffb12b" },
      { text: "Pluto", at: [1.1, PLUTO + 0.8, 0], size: 54, color: "#ffffff" },
      { text: "≈ 2,400 km", at: [1.1, -PLUTO - 0.9, 0], size: 62, color: "#ffffff", show: on(T, 33) },
    ];
  } },
  { name: "cover", from: a(37), to: a(51), world: "space", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(38), a(43));
    crossSet(w, T, { pluto: mix3([0, 9, -3], [0, 0, 0], k) });
    w.stage.look(mix3([-6, 3, D], [0, 0, D - 1], smooth(p)), [0, 0, 0], 0, 30);
    const out = on(T, 47);
    return [
      { text: "Bahar!", at: [1.6, NS / 2 - 0.35, FRONT], size: 54, color: "#ffb12b", show: out },
      { text: "Bahar!", at: [1.6, -NS / 2 + 0.35, FRONT], size: 54, color: "#ffb12b", show: out },
    ];
  } },
  { name: "moon", from: a(51), to: a(58), world: "space", draw: (w, s, p, T) => {
    set(w, T, { moon: [0, 3.2, 0], pluto: [0, -4.6, 0] });
    w.stage.look(mix3([5, 0, 66], [1, 0, 63], smooth(p)), [0, -0.1, 0], 0, 30);
    return [
      { text: "Chaand 3,475 km", at: [0, 3.2 - MOON + 0.7, MOON + 0.3], size: 52, color: "#ffd24a" },
      { text: "Pluto 2,377 km", at: [0, -4.6 - PLUTO + 0.6, PLUTO + 0.3], size: 52, color: "#ffffff" },
    ];
  } },
  { name: "five", from: a(58), to: a(66), world: "space", draw: (w, s, p, T) => {
    const n = ramp(T * 30, a(58) + 6, a(63) + 6) * 5;
    set(w, T, { pluto: [0, 0, 0], moons: n });
    w.stage.look(mix3([-4, 3, 50], [2, 1, 46], smooth(p)), [0, 0, 0], 0, 30);
    const count = Math.min(5, Math.floor(n + 0.2));
    return [{ text: `${count} chaand`, at: [0, -PLUTO - 0.9, PLUTO], size: 70, color: "#ffd24a", show: count > 0 ? 1 : 0 }];
  } },
  { name: "ask", from: a(66), to: a(72), world: "space", draw: (w, s, p, T) => {
    set(w, T, { pluto: [0, 0, 0], moons: 5 });
    w.stage.look(mix3([7, -2, 42], [1, -0.5, 36], smooth(p)), [0, 0, 0], 0, 30);
    return [{ text: "Graha?  Haan / Nahi", at: [0, -PLUTO - 0.6, PLUTO], size: 60, color: "#5ff2ff" }];
  } },
  { name: "follow", from: a(72), to: END, world: "space", draw: (w, s, p, T) => {
    crossSet(w, T);
    const back = ramp(T * 30, END - 40, END - 1);
    // drifts, then settles exactly on the first picture so the reel loops
    w.pluto.rotation.y = lerp(w.pluto.rotation.y, 0, back);
    w.stage.look(mix3(mix3([-5, 2, D + 3], HOOK_B, smooth(p)), HOOK_A, back), [0, 0, 0], 0, 30);
    return [
      ...crossTags(back),
      { text: "Roz ek antariksh sawaal", at: [0, -NS / 2 - 0.45, FRONT], size: 50, color: "#ffffff", show: 1 - back },
      { text: "Follow karo", at: [0, -1.6, FRONT + 0.5], size: 66, color: "#ffd24a", show: on(T, 79) * (1 - back) },
    ];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a11-pluto-vs-bharat/vo.wav" worlds={worlds} shots={shots} flashes={[a(43)]}
    keywords={["Pluto", "Bharat", "lambai", "chhoti", "teen", "hazaar", "chaar", "sau", "Chaand", "chaand", "paanch", "graha", "Neutron", "tara", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(13)} />
      <Sfx name="tick" at={a(17)} />
      <Sfx name="tick" at={a(28)} />
      <Sfx name="riser" at={a(37)} volume={0.25} />
      <Sfx name="boom" at={a(43)} volume={0.35} />
      <Sfx name="whoosh" at={a(51)} />
      <Sfx name="whoosh" at={a(58)} />
      <Sfx name="tick" at={a(66)} />
      <Sfx name="whoosh" at={a(72)} />
    </>}>
    <Big from={0} to={a(13)} text="PLUTO|*vs BHARAT*" size={128} />
    <Big from={a(13)} to={a(16)} text="Naam hai|*Pluto*" size={120} />
    <Big from={a(16)} to={a(28)} text="Bharat ki|*lambai*" size={112} />
    <Big from={a(28)} to={a(37)} text="Pluto ki|*chaudai*" size={112} />
    <Big from={a(37)} to={a(51)} text="Poora dhak|*bhi nahi!*" size={112} />
    <Big from={a(51)} to={a(58)} text="Chaand bhi|*bada hai*" size={112} />
    <Big from={a(58)} to={a(66)} text="Phir bhi|*5 chaand!*" size={120} />
    <Big from={a(66)} to={a(72)} text="Pluto|*graha hai?*" size={120} />
    <Big from={a(72)} to={END} text="Kal: *Neutron*|tara" size={108} />
  </WorldReel>
);
