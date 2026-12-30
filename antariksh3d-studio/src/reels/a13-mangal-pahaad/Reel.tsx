// 3D reel "a13-mangal-pahaad": Olympus Mons on Mars, about 2.5 times Everest.
// Artist's drawing. In the side views heights share one scale (1 unit = 1 km) but widths are
// squeezed. The top view uses one scale for width (600 km) and the Delhi-Lucknow line (420 km).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, ground, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a13-mangal-pahaad/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.38);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

const OLY = 21.9, EV = 8.85;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() * 0.5, -r() * 0.5 - 0.1).normalize().multiplyScalar(260 + r() * 80), s = 0.2 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};

/** A faceted mountain turned from a profile of [radius, height], roughened the same way every time. */
const mountain = (profile: [number, number][], colorAt: (h: number, r: number) => string, seed: number, rough: number) => {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 22).toNonIndexed();
  g.deleteAttribute("uv");
  const p = g.attributes.position, col = new Float32Array(p.count * 3), rand = rng(seed), seen = new Map<string, number>(), c = new THREE.Color();
  const top = Math.max(...profile.map((q) => q[1]));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
    if (!seen.has(key)) seen.set(key, 1 + (rand() - 0.5) * rough);
    const k = y > 0.05 && y < top - 0.8 ? seen.get(key)! : 1;
    p.setXYZ(i, x * k, y, z * k);
  }
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    c.set(colorAt(y / top, rand())).multiplyScalar(0.9 + rand() * 0.2);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return mesh(g, { shadow: false, double: true });
};
const olympus = () => mountain(
  [[9.4, 0], [9, 2.2], [7.4, 4], [6.2, 8.5], [4.9, 13], [3.6, 17], [2.5, 20], [1.8, OLY], [1.1, OLY - 0.8], [0, OLY - 0.9]],
  (h, r) => (h > 0.93 ? "#7a2e22" : h < 0.16 ? "#a8432a" : r > 0.6 ? "#e2703c" : "#cf5a30"), 4, 0.13);
const EVP: [number, number][] = [[3.6, 0], [2.7, 2], [2.1, 3.6], [1.25, 5.8], [0.7, 7.1], [0, EV]];
const everest = () => mountain(EVP, (h, r) => (h > 0.62 + r * 0.1 ? "#f4f8ff" : r > 0.5 ? "#8b93a8" : "#6e768d"), 9, 0.3);

/** See-through Everest copy, cut off at a height, to show "two and a half". */
const ghost = (cut: number) => {
  const pts: [number, number][] = EVP.filter(([, y]) => y < cut);
  if (cut < EV) {
    const i = EVP.findIndex(([, y]) => y >= cut), [r0, y0] = EVP[i - 1], [r1, y1] = EVP[i];
    pts.push([lerp(r0, r1, (cut - y0) / (y1 - y0)), cut], [0, cut]);
  } else pts.push(EVP[EVP.length - 1]);
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 10);
  const out = new THREE.Group();
  out.add(new THREE.Mesh(g, glow("#bfe8ff", 0.24)), new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color: "#dff6ff" })));
  return out;
};

const climber = () => mesh([
  P(cyl(0.2, 0.28, 0.8, 7), "#3fe6ff", [0, 0.75, 0]), P(ball(0.28, 1), "#ffffff", [0, 1.4, 0]), P(box(0.34, 0.16, 0.12), "#14101c", [0, 1.42, 0.22]),
  P(box(0.13, 0.4, 0.13), "#2c2a44", [-0.12, 0.2, 0]), P(box(0.13, 0.4, 0.13), "#2c2a44", [0.12, 0.2, 0]), P(box(0.32, 0.45, 0.22), "#ffd24a", [0, 0.82, -0.25]),
  P(cyl(0.025, 0.025, 1.2, 5), "#e8f8ff", [0.42, 0.7, 0.1], [0, 0, -0.25]),
], { shadow: false });

const bar = (len: number, color: string, thick: number) => mesh([
  P(box(len, thick, thick), color), P(box(thick, thick, 1.4), color, [-len / 2, 0, 0]), P(box(thick, thick, 1.4), color, [len / 2, 0, 0]),
], { shadow: false, material: glow(color) });

const worlds: Worlds = {
  peak: () => {
    const S = stage({ sky: ["#12102e", "#6a2f55", "#f39a5c"], sun: [-30, 26, 34], sunPower: 2.5, ambient: "#ffe3cf", groundLight: "#8a4a3a", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(350, 3));
    S.add(ground(520, 520, 70, ["#a84a2c", "#b9552f", "#98402a"], { bump: 0.5, seed: 11 }));
    const r = rng(100);
    S.add(mesh(Array.from({ length: 70 }, () => P(ball(0.2 + r() * 0.5, 0), "#7d2f22", [(r() - 0.5) * 60, 0.1, 8 + r() * 28], [r() * 3, r() * 3, 0], [1, 0.6, 1])), { shadow: false }));
    const oly = olympus(); oly.position.set(4.4, 0, 0); S.add(oly);
    const ev = everest(); ev.position.set(-8.8, 0, 2); S.add(ev);
    const ghosts = [ghost(EV), ghost(EV * 0.5)];
    ghosts.forEach((g, i) => { g.position.set(-8.8, (i + 1) * EV, 2); S.add(g); });
    const ruler = mesh([
      P(box(0.22, OLY, 0.22), "#ffd24a", [0, OLY / 2, 0]), P(box(1.6, 0.2, 0.2), "#ffd24a", [0, 0.1, 0]), P(box(1.6, 0.2, 0.2), "#ffd24a", [0, OLY, 0]),
      ...[5, 10, 15, 20].map((y) => P(box(0.8, 0.12, 0.12), "#ffd24a", [0, y, 0])),
    ], { shadow: false, material: glow("#ffd24a") });
    ruler.position.set(-4.6, 0, 6); S.add(ruler);
    const man = climber(); S.add(man);
    const europa = new THREE.Group();
    europa.add(mesh(P(ball(1, 3), "#e9e2cf"), { shadow: false }));
    const cr = rng(60);
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(torus(1.01, 0.014, 40, 4), glow("#a4603f")); m.rotation.set(cr() * 3, cr() * 3, cr() * 3); europa.add(m); }
    S.add(europa);
    return { stage: S, ev, ghosts, ruler, man, europa };
  },
  globe: () => {
    const S = stage({ sky: ["#03040f", "#141a48", "#2c1c48"], sun: [-20, 14, 24], sunPower: 2.4, ambient: "#cbd2ff", groundLight: "#7a5a6a", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(350, 8));
    const mars = new THREE.Group();
    const g = new THREE.IcosahedronGeometry(6, 9), r = rng(5), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const dark = Math.sin(x * 0.8 + y * 0.5) + Math.sin(y * 1.1 - z * 0.7) > 1.0;
      c.set(y > 5.55 ? "#f6f1ea" : dark ? "#8e3b2a" : r() > 0.5 ? "#c8582f" : "#d9693a").multiplyScalar(0.92 + r() * 0.16);
      for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    mars.add(mesh(g, { shadow: false }));
    // Olympus Mons: true footprint (about 9% of the globe's width), height drawn much taller
    const dir = new THREE.Vector3(-0.28, 0.22, 0.93).normalize();
    const bump = mesh(P(new THREE.ConeGeometry(0.56, 0.5, 14), "#f08a4a"), { shadow: false });
    bump.position.copy(dir).multiplyScalar(6.12);
    bump.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const ring = new THREE.Mesh(torus(0.95, 0.06, 40, 6), glow("#ffd24a"));
    ring.position.copy(dir).multiplyScalar(6.15);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    mars.add(bump, ring);
    S.add(mars);
    return { stage: S, mars, ring };
  },
  top: () => {
    const S = stage({ sky: ["#3a1a2a", "#6a2f3a"], sun: [-20, 30, 10], sunPower: 2.2, ambient: "#ffe3cf", groundLight: "#8a4a3a", ambientPower: 1.6 });
    S.sun.castShadow = false;
    S.add(ground(160, 160, 60, ["#8e3b26", "#9a432a", "#823522"], { bump: 0.2, seed: 2 }));
    // 1 unit = 30 km: 600 km is 20 units
    const base = mountain([[10, 0], [9.5, 0.25], [6, 0.5], [2, 0.73], [1.1, 0.73], [0.8, 0.55], [0, 0.55]], (h, r) => (h > 0.9 ? "#6a271e" : h < 0.3 ? "#b84c2c" : r > 0.5 ? "#e2703c" : "#d35f32"), 6, 0.06);
    base.position.y = 0.3; S.add(base);
    const wide = bar(20, "#ffd24a", 0.34); wide.position.set(0, 1, 11); S.add(wide);
    const road = bar(14, "#5ff2ff", 0.34); S.add(road);
    const dots = [-7, 7].map((x) => { const m = new THREE.Mesh(ball(0.55, 2), glow("#ffffff")); m.position.set(x, 1.8, 2.5); S.add(m); return m; });
    return { stage: S, road, dots };
  },
  lab: () => {
    const S = stage({ sky: ["#0a0c24", "#2a1a44", "#5a2a3a"], sun: [-10, 16, 24], sunPower: 2.2, ambient: "#ffe3cf", groundLight: "#8a4a3a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(300, 12));
    // two falling rocks: Earth and Mars
    const drop = new THREE.Group();
    const rocks = [-3.1, 3.1].map((x) => { const m = mesh(P(ball(1.2, 0), "#c9b6a6"), { shadow: false }); drop.add(m); m.position.x = x; return m; });
    ([["#3f8fd8", -3.1], ["#c8582f", 3.1]] as const).forEach(([c, x]) => { const m = mesh(P(cyl(2.3, 2.5, 0.8, 18), c), { shadow: false }); m.position.set(x, -7, 0); drop.add(m); });
    const arrows = [1, 0.38].map((k) => {
      const g = mesh([P(box(0.5, 4 * k, 0.3), "#ffd24a", [0, -2 * k, 0]), P(new THREE.ConeGeometry(0.75, 1.1, 4), "#ffd24a", [0, -4 * k - 0.5, 0], [Math.PI, 0, 0])], { shadow: false, material: glow("#ffd24a") });
      drop.add(g); return g;
    });
    S.add(drop);
    // a cut-open volcano: every new lava flow covers the older, smaller ones
    const pile = new THREE.Group();
    const flows = Array.from({ length: 8 }, (_, i) => {
      const w = 2 + i * 0.68, h = 1.5 + i * 1.02, s = new THREE.Shape();
      s.moveTo(-w, 0); s.lineTo(-w * 0.82, h * 0.34); s.lineTo(-w * 0.22, h); s.lineTo(w * 0.22, h); s.lineTo(w * 0.82, h * 0.34); s.lineTo(w, 0);
      const m = mesh(P(new THREE.ShapeGeometry(s), i % 2 ? "#a83f26" : "#e2703c"), { shadow: false, double: true });
      m.position.z = -i * 0.05; pile.add(m); return m;
    });
    const soil = mesh(P(box(30, 5, 0.5), "#6a2a22", [0, -2.5, -0.6]), { shadow: false });
    const pipe = mesh(P(box(0.55, 1, 0.1), "#ffb12b"), { shadow: false, material: glow("#ffb12b") });
    const chamber = new THREE.Mesh(ball(1, 3), glow("#ff8a1f"));
    const blobs = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(ball(0.3, 1), glow("#ffe27a")); pile.add(m); return m; });
    pile.add(soil, pipe, chamber);
    S.add(pile);
    return { stage: S, drop, rocks, arrows, pile, flows, pipe, chamber, blobs };
  },
};

const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 6);
const HOOK_A: V3 = [-6, 11, 94], HOOK_B: V3 = [4, 10, 89], LOOK: V3 = [0, 12, 0];

/** Sets every object of the peak world. ghosts: 1 = the real Everest only, 3 = two and a half. */
const peak = (w: any, o: { ghosts?: number; ruler?: number; man?: V3; europa?: number; ev?: boolean }) => {
  w.ev.visible = o.ev !== false;
  w.ghosts.forEach((g: THREE.Object3D, i: number) => {
    const k = ramp(o.ghosts ?? 0, i + 1, i + 2);
    g.visible = k > 0.01;
    g.position.y = (i + 1) * EV + (1 - k) * 5;
  });
  const r = o.ruler ?? 0;
  w.ruler.visible = r > 0.01;
  w.ruler.scale.set(1, Math.max(0.01, r), 1);
  w.man.visible = !!o.man;
  if (o.man) w.man.position.set(...o.man);
  w.europa.visible = (o.europa ?? 0) > 0.01;
  w.europa.position.set(-7, 22, -4);
  w.europa.scale.setScalar(Math.max(0.001, 3.2 * (o.europa ?? 0)));
};
const names = (show = 1) => [
  { text: "Everest", at: [-8.8, 3.4, 6] as V3, size: 52, color: "#ffffff", show },
  { text: "Mangal ka pahaad", at: [4.4, 4, 10] as V3, size: 46, color: "#ffd24a", show },
];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(11), world: "peak", draw: (w, s, p, T) => {
    peak(w, { ghosts: lerp(1, 3, ramp(T * 30, a(4), a(9))) });
    w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), LOOK, 0, 30);
    return [
      ...names(),
      { text: "2", at: [-8.8, 12.6, 4], size: 64, color: "#5ff2ff", show: on(T, 5) },
      { text: "2.5", at: [-8.8, 19.6, 4], size: 72, color: "#5ff2ff", show: on(T, 8) },
    ];
  } },
  { name: "mars", from: a(11), to: a(16), world: "globe", draw: (w, s, p, T) => {
    w.mars.rotation.y = lerp(0.7, 0.06, ramp(T * 30, a(11), a(16)));
    w.ring.scale.setScalar(1 + Math.sin(T * 7) * 0.09);
    w.ring.visible = T * 30 > a(14);
    w.stage.look(mix3([3, 2, 62], [-2, 2, 42], smooth(p)), mix3([0, 0, 0], [-0.6, 0.6, 0], p), 0, 30);
    const d = new THREE.Vector3(-0.28, 0.22, 0.93).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), w.mars.rotation.y).multiplyScalar(6.4);
    return [
      { text: "Olympus Mons", at: [d.x, d.y + 1.7, d.z], size: 52, color: "#ffd24a", show: on(T, 14) },
    ];
  } },
  { name: "height", from: a(16), to: a(23) + 15, world: "peak", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(18), a(20) + 6);
    peak(w, { ruler: k });
    w.stage.look(mix3([-20, 8, 88], [-11, 11, 86], smooth(p)), [-1, 11.2, 0], 0, 30);
    return [
      { text: `≈ ${Math.max(1, Math.round(k * 22))} km`, at: [-6.5, lerp(7, 15, k), 6], size: 80, color: "#ffd24a", show: on(T, 18) },
      { text: "Olympus Mons", at: [4.4, 4, 10], size: 50, color: "#ffd24a" },
      { text: "Everest ≈ 9 km", at: [-8.8, 2.6, 6], size: 44, color: "#ffffff" },
    ];
  } },
  { name: "wide", from: a(23) + 15, to: a(36), world: "top", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(28), a(31)), z = 2.5;
    w.road.visible = k > 0.01;
    w.road.position.set(-7 + 7 * k, 1.8, z);
    w.road.scale.set(Math.max(0.01, k), 1, 1);
    w.dots[0].visible = k > 0.01; w.dots[1].visible = k > 0.95;
    w.stage.look([lerp(-5, 3, smooth(p)), lerp(92, 85, smooth(p)), 36], [0, 0, 1.5], 0, 30);
    return [
      { text: "≈ 600 km chauda", at: [0, 1.5, 8.4], size: 62, color: "#ffd24a", show: on(T, 25) },
      { text: "Dilli", at: [-7, 2, z - 2.4], size: 48, color: "#5ff2ff", show: on(T, 28) },
      { text: "Lucknow", at: [7, 2, z - 2.4], size: 48, color: "#5ff2ff", show: on(T, 30) },
      { text: "≈ 420 km (seedha)", at: [0, 2, z + 2.6], size: 44, color: "#5ff2ff", show: on(T, 32) },
    ];
  } },
  { name: "how", from: a(36), to: a(39), world: "peak", draw: (w, s, p) => {
    peak(w, { ev: false });
    w.stage.look(mix3([-14, 2, 74], [-6, 2.5, 64], smooth(p)), [3, 11.5, 0], 0, 34);
    return [];
  } },
  { name: "gravity", from: a(39), to: a(44), world: "lab", draw: (w, s, p, T) => {
    w.pile.visible = false; w.drop.visible = true;
    w.drop.position.y = 0.8;
    // same time, same drop: Mars' pull is 0.38 of Earth's, so its rock falls that much less
    const fall = Math.min(1, s / 1.05) ** 2 * 8.6;
    w.rocks[0].position.y = 4 - fall; w.rocks[1].position.y = 4 - fall * 0.38;
    w.rocks.forEach((m: THREE.Mesh) => m.rotation.set(s * 1.3, s * 0.8, 0));
    w.arrows.forEach((g: THREE.Object3D, i: number) => { g.position.set(i ? 3.1 : -3.1, w.rocks[i].position.y - 1.4, 0.5); g.visible = i === 1 || fall < 3.2; });
    w.stage.look(mix3([-2, 1, 52], [1, 0, 48], smooth(p)), [0, -0.6, 0], 0, 30);
    return [
      { text: "Prithvi: 1", at: [-3.1, -5.2, 2.5], size: 50, color: "#5ff2ff" },
      { text: "Mangal: 0.38", at: [3.1, -5.2, 2.5], size: 50, color: "#ffd24a", show: on(T, 40) },
    ];
  } },
  { name: "lava", from: a(44), to: a(54), world: "lab", draw: (w, s, p, T) => {
    w.drop.visible = false; w.pile.visible = true;
    w.pile.position.y = -4.4;
    const n = lerp(3, 8, ramp(T * 30, a(44), a(53)));
    w.flows.forEach((m: THREE.Mesh, i: number) => {
      const k = ramp(n, i, i + 1);
      m.visible = i === 0 || k > 0.01;
      m.scale.setScalar(i === 0 ? 1 : lerp(i / (i + 1.2), 1, k));
    });
    const top = 1.5 + (n - 1) * 1.02;
    w.pipe.position.set(0, (top - 3) / 2, 0.3); w.pipe.scale.set(1, top + 3, 1);
    w.chamber.position.set(0, -3.4, 0.3); w.chamber.scale.set(2.4 + Math.sin(T * 6) * 0.12, 1.2, 0.4);
    w.blobs.forEach((m: THREE.Mesh, i: number) => {
      const q = (T * 0.9 + i / 14) % 1;
      if (i < 8) m.position.set(Math.sin(i * 7) * 0.12, lerp(-3, top, q), 0.55);
      else { const d = i % 2 ? 1 : -1; m.position.set(d * q * 2.8, top + 0.2 + Math.sin(q * Math.PI) * 1.2 - q * q * 2.6, 0.55); }
    });
    w.stage.look(mix3([-4, 3, 54], [2, 2, 47], smooth(p)), [0, -0.4, 0], 0, 30);
    return [
      { text: "Lava par lava", at: [0, 5.4, 1], size: 54, color: "#ffd24a", show: on(T, 44) },
      { text: "Jagah wahi ki wahi", at: [0, -4.9, 1], size: 48, color: "#ffffff", show: on(T, 49) },
    ];
  } },
  { name: "climb", from: a(54), to: a(59), world: "peak", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(54), a(59));
    const man: V3 = [2.2, lerp(14.2, 15.4, k), lerp(5.1, 4.8, k)];
    peak(w, { man, ev: false });
    w.stage.look(mix3([-6, 17, 34], [-3, 18, 29], smooth(p)), [1.6, 16, 2], 0, 30);
    return [{ text: "Aap?", at: [man[0], man[1] + 2.7, man[2]], size: 62, color: "#5ff2ff" }];
  } },
  { name: "follow", from: a(59), to: END, world: "peak", draw: (w, s, p, T) => {
    const back = ramp(T * 30, END - 34, END - 1);
    const europa = ramp(T * 30, a(63), a(64) + 4) * (1 - back);
    peak(w, { europa, ghosts: 1 });
    w.stage.look(mix3(mix3([9, 9, 98], [-2, 10, 93], smooth(p)), HOOK_A, back), LOOK, 0, 30);
    return [
      ...names(back),
      { text: "Europa", at: [-7, 17.6, -4], size: 52, color: "#5ff2ff", show: europa },
      { text: "Follow karo", at: [-6.6, 13.5, 4], size: 62, color: "#ffd24a", show: on(T, 67) * (1 - back) },
    ];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a13-mangal-pahaad/vo.wav" worlds={worlds} shots={shots}
    keywords={["Everest", "dhaai", "guna", "Mangal", "Olympus", "Mons", "baees", "chheh", "sau", "Lucknow", "khinchaav", "lava", "Europa", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="tick" at={a(5)} />
      <Sfx name="whoosh" at={a(11)} />
      <Sfx name="whoosh" at={a(16)} />
      <Sfx name="riser" at={a(18)} volume={0.2} />
      <Sfx name="whoosh" at={a(23) + 15} />
      <Sfx name="tick" at={a(28)} />
      <Sfx name="boom" at={a(36)} volume={0.3} />
      <Sfx name="whoosh" at={a(39)} />
      <Sfx name="whoosh" at={a(44)} />
      <Sfx name="whoosh" at={a(54)} />
      <Sfx name="tick" at={a(63)} />
    </>}>
    <Big from={0} to={a(11)} text="EVEREST SE|*2.5 GUNA?*" size={112} />
    <Big from={a(11)} to={a(16)} text="Mangal|*par hai*" size={124} />
    <Big from={a(16)} to={a(23) + 15} text="Oonchai|*22 km*" size={124} />
    <Big from={a(23) + 15} to={a(36)} text="Chaudai|*600 km*" size={120} />
    <Big from={a(36)} to={a(39)} text="Itna bada|*kaise?*" size={120} />
    <Big from={a(39)} to={a(44)} text="Khinchaav|*kam*" size={120} />
    <Big from={a(44)} to={a(54)} text="Ek hi jagah|*lava*" size={112} />
    <Big from={a(54)} to={a(59)} text="Chadhna|*chahoge?*" size={116} />
    <Big from={a(59)} to={a(63)} text="Roz ek|*sawaal*" size={116} />
    <Big from={a(63)} to={END} text="Kal: *Europa*|ka samundar" size={104} />
  </WorldReel>
);
