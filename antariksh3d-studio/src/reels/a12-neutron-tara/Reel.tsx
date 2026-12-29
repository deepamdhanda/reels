// 3D reel "a12-neutron-tara": a sugar-cube piece of a neutron star outweighs all people.
// Artist's drawing, nothing here is to scale: balances, stars, beams, city and the cube.
// The only true measure is the 20 km bar, which matches the drawn star's width over the city.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, cyl, glow, join, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a12-neutron-tara/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.34);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(160 + r() * 100), s = 0.18 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};

/** A glowing faceted ball of radius 1 with mottled colours. */
const orb = (colors: string[], seed: number, detail = 4) => {
  const g = new THREE.IcosahedronGeometry(1, detail), r = rng(seed), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    c.set(colors[Math.floor(r() * colors.length)]);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
};
const halo = (color: string) => {
  const g = new THREE.Group();
  [[1.12, 0.3], [1.28, 0.16], [1.5, 0.08]].forEach(([s, o]) => {
    const m = new THREE.Mesh(ball(1, 3), glow(color, o));
    m.scale.setScalar(s);
    g.add(m);
  });
  return g;
};

const neutronStar = () => {
  const g = new THREE.Group(), core = orb(["#ffffff", "#cdeeff", "#9fd8ff", "#7fc4ff"], 3);
  const beams = new THREE.Group();
  [1, -1].forEach((d) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 4.5, 16, 1, true), glow("#7fe9ff", 0.28));
    cone.position.y = d * 2.9;
    cone.rotation.z = d > 0 ? Math.PI : 0;
    beams.add(cone);
  });
  beams.rotation.z = 0.45;
  const rings = new THREE.Group();
  [1.75, 2.15].forEach((R, i) => {
    const m = new THREE.Mesh(torus(R, 0.025, 48, 5), glow("#b58cff", 0.7));
    m.rotation.set(Math.PI / 2 - 0.35 + i * 0.15, 0.45, 0);
    rings.add(m);
  });
  g.add(core, halo("#6fc8ff"), beams, rings);
  return { group: g, core, beams, rings };
};

const personGeo = (cloth: string) => join([
  P(cyl(0.13, 0.19, 0.55, 6), cloth, [0, 0.45, 0]),
  P(box(0.09, 0.22, 0.09), "#2c2a44", [-0.07, 0.11, 0]), P(box(0.09, 0.22, 0.09), "#2c2a44", [0.07, 0.11, 0]),
  P(ball(0.14, 1), "#c98d62", [0, 0.86, 0]),
]);
/** A pyramid of people, base at y = 0. */
const heap = () => {
  const g = new THREE.Group(), colors = ["#ff8a1f", "#3fe6ff", "#ffd24a", "#e8567c", "#6fd36f", "#f3efe6"], r = rng(21);
  const geos = colors.map(personGeo), list: THREE.Mesh[] = [];
  [[1.95, 26], [1.45, 18], [1.0, 11], [0.55, 6], [0.12, 2]].forEach(([R, n], layer) => {
    for (let i = 0; i < n; i++) {
      const q = (i / n) * Math.PI * 2 + layer, k = i % 3 === 2 ? 0.6 : 1;
      const m = mesh(geos[Math.floor(r() * geos.length)], { shadow: false });
      m.position.set(Math.cos(q) * R * k, layer * 0.62, Math.sin(q) * R * k);
      m.rotation.y = (r() - 0.5) * 1.2;
      g.add(m);
      list.push(m);
    }
  });
  return { group: g, list };
};

const pan = () => {
  const g = new THREE.Group();
  g.add(mesh([
    P(cyl(2.3, 2.0, 0.3, 20), "#d9a02b", [0, -0.15, 0]),
    ...[-1, 1].map((d) => P(cyl(0.035, 0.035, 4.6, 5), "#ffd35c", [d * 1.1, 2.0, 0], [0, 0, d * 0.5])),
  ], { shadow: false }));
  return g;
};

const cube = () => {
  const g = new THREE.Group();
  const core = mesh(P(box(1, 1, 1), "#e8f8ff"), { shadow: false, material: glow("#e8f8ff") });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box(1.002, 1.002, 1.002)), new THREE.LineBasicMaterial({ color: "#2b7fd0" }));
  const shine = new THREE.Mesh(box(1.25, 1.25, 1.25), glow("#6fc8ff", 0.22));
  const grain: THREE.BufferGeometry[] = [], r = rng(8);
  for (let i = 0; i < 26; i++) grain.push(P(box(0.07, 0.07, 0.02), "#8fcfff", [r() * 0.84 - 0.42, r() * 0.84 - 0.42, 0.505]));
  g.add(core, edges, shine, mesh(grain, { shadow: false, material: glow("#8fcfff") }));
  return g;
};

const city = () => {
  const r = rng(14), parts: THREE.BufferGeometry[] = [P(cyl(5.6, 5.2, 0.5, 40), "#3a4068", [0, -0.25, 0])];
  const colors = ["#f3efe6", "#e8a36b", "#8fb7d8", "#d7667a", "#c9c2ea"], windows: THREE.BufferGeometry[] = [];
  for (let x = -4.6; x <= 4.6; x += 0.82) for (let z = -4.6; z <= 4.6; z += 0.82) {
    if (Math.hypot(x, z) > 4.9) continue;
    const h = 0.3 + r() * r() * 1.5, w = 0.42 + r() * 0.16;
    parts.push(P(box(w, h, w), colors[Math.floor(r() * colors.length)], [x, h / 2, z]));
    windows.push(P(box(w * 0.6, 0.07, 0.02), "#ffd98a", [x, h * 0.65, z + w / 2 + 0.01]));
  }
  const g = new THREE.Group();
  g.add(mesh(parts, { shadow: false }), mesh(windows, { shadow: false, material: glow("#ffd98a") }));
  return g;
};

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#101a48", "#3b2460"], sun: [-14, 16, 20], sunPower: 2.3, ambient: "#cbd2ff", groundLight: "#6a5a8a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(700, 17));
    const stand = mesh([
      P(cyl(0.22, 0.3, 8, 10), "#b9832a", [0, -2, -0.6]),
      P(cyl(1.6, 2.0, 0.5, 16), "#8a5f1e", [0, -6.1, -0.6]),
      P(ball(0.45, 1), "#ffd35c", [0, 2, -0.3]),
    ], { shadow: false });
    const beam = mesh(P(box(8, 0.28, 0.28), "#ffd35c"), { shadow: false });
    const left = pan(), right = pan();
    S.add(stand, beam, left, right);
    const sugar = cube(); S.add(sugar);
    const people = heap(); S.add(people.group);
    const ns = neutronStar(); S.add(ns.group);
    const big = new THREE.Group(); big.add(orb(["#ff6a2a", "#ff8a1f", "#f04a2a", "#ffb12b"], 5), halo("#ff6a2a")); S.add(big);
    const sol = new THREE.Group(); sol.add(orb(["#ffd24a", "#ffb12b", "#ffe680"], 7), halo("#ffb12b")); S.add(sol);
    const town = city(); S.add(town);
    const bar = mesh([
      P(box(6, 0.14, 0.14), "#ffd24a"), P(box(0.14, 0.8, 0.14), "#ffd24a", [-3, 0, 0]), P(box(0.14, 0.8, 0.14), "#ffd24a", [3, 0, 0]),
    ], { shadow: false, material: glow("#ffd24a") });
    S.add(bar);
    const dust = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(ball(0.11, 0), glow("#bfe8ff")); S.add(m); return m; });
    return { stage: S, stand, beam, left, right, sugar, people, ns, big, sol, town, bar, dust };
  },
};

const hideAll = (w: any) => {
  [w.stand, w.beam, w.left, w.right, w.sugar, w.people.group, w.ns.group, w.big, w.sol, w.town, w.bar, ...w.dust].forEach((m: THREE.Object3D) => (m.visible = false));
};
const put = (m: THREE.Object3D, p: V3, s = 1) => { m.visible = true; m.position.set(...p); m.scale.setScalar(Math.max(0.001, s)); };
const star = (w: any, T: number, p: V3, s: number, beams = true) => {
  put(w.ns.group, p, s);
  w.ns.core.rotation.y = T * 2.4;
  w.ns.beams.visible = beams;
  w.ns.beams.rotation.y = T * 2.2;
  w.ns.rings.visible = beams;
  w.ns.rings.rotation.y = T * 0.8;
};
const sugarAt = (w: any, T: number, p: V3, s: number, yaw = 0.5) => { put(w.sugar, p, s); w.sugar.rotation.set(0.12, yaw + Math.sin(T * 0.8) * 0.2, 0); };

/** Draws the balance; tilt > 0 means the left pan is down. Returns the two pan floors. */
const balance = (w: any, tilt: number) => {
  const dy = Math.sin(tilt) * 4, dx = Math.cos(tilt) * 4;
  const L: V3 = [-dx * 0.72, 2 - dy - 4.1, 0], R: V3 = [dx * 0.72, 2 + dy - 4.1, 0];
  w.stand.visible = true;
  put(w.beam, [0, 2, -0.3]);
  w.beam.rotation.z = tilt;
  w.beam.scale.set(0.82, 1, 1);
  put(w.left, L, 1); put(w.right, R, 1);
  w.left.scale.set(1.0, 1, 1); w.right.scale.set(1.0, 1, 1);
  return { L, R };
};
const cubeVsPeople = (w: any, T: number, tilt: number, count = 1) => {
  const { L, R } = balance(w, tilt);
  sugarAt(w, T, [L[0], L[1] + 0.9, 0], 1.7);
  put(w.people.group, R, 1);
  const n = Math.round(count * w.people.list.length);
  w.people.list.forEach((m: THREE.Mesh, i: number) => (m.visible = i < n));
  return { L, R };
};

const HOOK_A: V3 = [1.6, 1.2, 41], HOOK_B: V3 = [-1.2, 0.6, 39];
const TILT = 0.34;
const hookTags = (L: V3, R: V3, show = 1) => [
  { text: "1 cube", at: [L[0], L[1] - 1.0, 2.2] as V3, size: 58, color: "#5ff2ff", show },
  { text: "Saare insaan", at: [R[0], R[1] - 1.0, 2.2] as V3, size: 50, color: "#ffd24a", show },
];
const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 6);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(15), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const { L, R } = cubeVsPeople(w, T, TILT + Math.sin(ramp(T * 30, 0, 40) * Math.PI * 3) * 0.05);
    w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), [0, -0.4, 0], 0, 30);
    return hookTags(L, R);
  } },
  { name: "name", from: a(15), to: a(19), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    star(w, T, [0, 0, 0], lerp(1.7, 2.3, smooth(p)));
    w.stage.look(mix3([-4, 3, 34], [0, 1, 30], smooth(p)), [0, 0, 0], 0, 30);
    return [];
  } },
  { name: "core", from: a(19), to: a(29), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const k = ramp(T * 30, a(24), a(27));
    const size = lerp(4.2, 0.2, k) * (1 + Math.sin(T * 9) * 0.015);
    if (k < 0.98) { put(w.big, [0, 0, 0], size); w.big.rotation.y = T * 0.5; }
    if (k > 0.5) star(w, T, [0, 0, 0], 1.1 * ramp(k, 0.5, 1), k > 0.95);
    // the outer layers are thrown off as the core is left behind
    const out = ramp(T * 30, a(26), a(29) + 10), r = rng(31);
    w.dust.forEach((m: THREE.Mesh) => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(1.2 + out * (6 + r() * 5));
      if (out > 0.01) put(m, [v.x, v.y, v.z], 1.6 - out * 0.8);
    });
    w.stage.look(mix3([5, 2, 42], [0, 0, 36], smooth(p)), [0, 0, 0], 0, 30);
    return [
      { text: "Bahut bada taara", at: [0, -5.6, 0], size: 54, color: "#ffb12b", show: 1 - k },
      { text: "Bacha hua core", at: [0, -3.4, 0], size: 58, color: "#5ff2ff", show: on(T, 26) },
    ];
  } },
  { name: "sun", from: a(29), to: a(34), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const tilt = lerp(-0.25, 0.32, ramp(T * 30, a(30), a(33)));
    const { L, R } = balance(w, tilt);
    star(w, T, [L[0], L[1] + 0.8, 0], 0.75, false);
    put(w.sol, [R[0], R[1] + 1.9, 0], 1.85);
    w.sol.rotation.y = T * 0.4;
    w.stage.look(mix3([-3, 1, 41], [1, 0, 39], smooth(p)), [0, -0.4, 0], 0, 30);
    return [
      { text: "Neutron tara", at: [L[0], L[1] - 1.0, 2.2], size: 46, color: "#5ff2ff" },
      { text: "Sooraj", at: [R[0], R[1] - 1.0, 2.2], size: 52, color: "#ffd24a" },
    ];
  } },
  { name: "city", from: a(34), to: a(43), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    put(w.town, [0, -5, 0]);
    w.town.rotation.y = lerp(-0.25, 0.25, p);
    star(w, T, [0, lerp(4, 1.4, ramp(T * 30, a(34), a(37))), 0], 3, false);
    const k = ramp(T * 30, a(37), a(40));
    if (k > 0.01) { put(w.bar, [0, 1.4, 3.3]); w.bar.scale.set(k, 1, 1); }
    w.stage.look(mix3([-4, 9, 43], [1, 7, 41], smooth(p)), [0, -0.3, 0], 0, 30);
    return [
      { text: "≈ 20 km", at: [0, 2.2, 3.4], size: 76, color: "#ffd24a", show: on(T, 38) },
      { text: "Ek shehar jitna", at: [0, -3.0, 5.4], size: 50, color: "#ffffff", show: on(T, 40) },
    ];
  } },
  { name: "dense", from: a(43), to: a(56), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const squeeze = ramp(T * 30, a(43), a(47));
    sugarAt(w, T, [0, -0.3, 0], lerp(4.6, 2.8, squeeze), 0.6);
    const r = rng(52);
    w.dust.forEach((m: THREE.Mesh) => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), phase = (T * 0.8 + r()) % 1;
      v.multiplyScalar(lerp(7, 1.8, phase));
      put(m, [v.x, v.y - 0.3, v.z], clamp(phase * 1.4, 0.1, 1));
    });
    w.stage.look(mix3([6, 4, 36], [-2, 2, 30], smooth(p)), [0, -0.2, 0], 0, 30);
    const c = ramp(T * 30, a(47), a(52) + 4);
    return [
      { text: "Cheeni ke cube jitna", at: [0, 3.6, 0], size: 50, color: "#5ff2ff", show: on(T, 47) },
      { text: c >= 0.999 ? "≈ 1 arab ton" : `${Math.max(1, Math.round(c * 100))} crore ton`, at: [0, -3.1, 2], size: 84, color: "#ffd24a", show: on(T, 47) },
    ];
  } },
  { name: "people", from: a(56), to: a(67), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const count = ramp(T * 30, a(56), a(62));
    // the pan of people fills up, yet the cube stays down
    const { L, R } = cubeVsPeople(w, T, lerp(0.42, TILT, ramp(T * 30, a(58), a(64))), Math.max(0.05, count));
    w.stage.look(mix3([7, 4, 40], [1, 1, 37], smooth(p)), [0, -0.6, 0], 0, 30);
    return [
      { text: "1 arab ton", at: [L[0], L[1] - 1.0, 2.2], size: 54, color: "#5ff2ff" },
      { text: "Saare insaan", at: [R[0], R[1] - 1.0, 2.2], size: 50, color: "#ffd24a" },
      { text: "Halke!", at: [R[0], R[1] + 4.2, 0], size: 66, color: "#ffffff", show: on(T, 64) },
    ];
  } },
  { name: "ask", from: a(67), to: a(73), world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    star(w, T, [0, 3.4, -8], 1.6);
    sugarAt(w, T, [0, -1.4 + Math.sin(T * 2.4) * 0.3, 0], 2.6, 0.2 + p * 1.2);
    w.stage.look(mix3([-5, 1, 33], [1, 0, 29], smooth(p)), [0, 0, 0], 0, 30);
    return [{ text: "Kahan rakhoge?", at: [0, 1.15, 2], size: 68, color: "#5ff2ff" }];
  } },
  { name: "follow", from: a(73), to: END, world: "space", draw: (w, s, p, T) => {
    hideAll(w);
    const back = ramp(T * 30, END - 36, END - 1);
    const { L, R } = cubeVsPeople(w, T, TILT);
    // drifts, then settles on the first picture so the reel loops
    w.sugar.rotation.y = lerp(w.sugar.rotation.y, 0.5, back);
    w.stage.look(mix3(mix3([-5, 3, 43], HOOK_B, smooth(p)), HOOK_A, back), [0, -0.4, 0], 0, 30);
    return [
      ...hookTags(L, R, back),
      { text: "Roz ek antariksh sawaal", at: [0, 4.5, 0], size: 50, color: "#ffffff", show: 1 - back },
      { text: "Follow karo", at: [0, 3.2, 0], size: 66, color: "#ffd24a", show: on(T, 81) * (1 - back) },
    ];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a12-neutron-tara/vo.wav" worlds={worlds} shots={shots} flashes={[a(26)]}
    keywords={["cube", "insaanon", "Neutron", "core", "Sooraj", "bees", "kilometre", "shehar", "arab", "ton", "zyada", "Mangal", "pahaad", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(15)} />
      <Sfx name="riser" at={a(19)} volume={0.25} />
      <Sfx name="boom" at={a(26)} volume={0.35} />
      <Sfx name="whoosh" at={a(29)} />
      <Sfx name="whoosh" at={a(34)} />
      <Sfx name="tick" at={a(38)} />
      <Sfx name="riser" at={a(43)} volume={0.25} />
      <Sfx name="boom" at={a(52)} volume={0.3} />
      <Sfx name="whoosh" at={a(56)} />
      <Sfx name="tick" at={a(67)} />
      <Sfx name="whoosh" at={a(73)} />
    </>}>
    <Big from={0} to={a(15)} text="1 CUBE >|*SAARE INSAAN*" size={112} />
    <Big from={a(15)} to={a(19)} text="Neutron|*tara*" size={128} />
    <Big from={a(19)} to={a(29)} text="Taare ka|*core*" size={120} />
    <Big from={a(29)} to={a(34)} text="Sooraj se|*bhaari*" size={116} />
    <Big from={a(34)} to={a(43)} text="Chaudai|*20 km*" size={120} />
    <Big from={a(43)} to={a(56)} text="Itna|*daba hua*" size={120} />
    <Big from={a(56)} to={a(67)} text="Insaanon se|*zyada bhaari!*" size={104} />
    <Big from={a(67)} to={a(73)} text="Aapka|*jawab?*" size={120} />
    <Big from={a(73)} to={END} text="Kal: *Mangal*|ka pahaad" size={108} />
  </WorldReel>
);
