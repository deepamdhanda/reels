// 3D explainer: why plane windows are round (cabin pressure, stress at corners, the 1954 Comet failures).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c43-khidki-gol/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.38);
export const durationInFrames = t.duration(1.0, 24);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;

/** Rounded rectangle outline, centred. r = corner radius. */
const rounded = <T extends THREE.Path>(s: T, w: number, h: number, r: number) => {
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const slab = (s: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 });

const cloud = () => mesh([P(ball(1, 1), "#ffffff"), P(ball(0.75, 1), "#ffffff", [1, -0.15, 0]), P(ball(0.7, 1), "#f2f8ff", [-0.95, -0.2, 0])], { shadow: false });

/** A passenger window on the wall: frame, glass and a glint. */
const windowAt = (x: number) => {
  const g = new THREE.Group();
  const ring = rounded(new THREE.Shape(), 1.78, 2.42, 0.82); ring.holes.push(rounded(new THREE.Path(), 1.42, 2.06, 0.66));
  g.add(mesh([P(slab(ring, 0.34), "#8d96a5", [0, 0, -0.2])]));
  g.add(mesh([P(slab(rounded(new THREE.Shape(), 1.46, 2.1, 0.68), 0.06), "#24507e", [0, 0, -0.06]), P(box(0.13, 1.0, 0.02), "#a9dcf4", [-0.36, 0.22, 0.02], [0, 0, -0.45]), P(box(0.06, 0.6, 0.02), "#a9dcf4", [-0.12, 0.34, 0.02], [0, 0, -0.45])], { shadow: false }));
  g.position.x = x;
  return g;
};

/** Original low-poly jet, nose towards +x, fuselage radius 1.1. Body and wings are separate so the body can swell. */
const jet = (stripe: string) => {
  const g = new THREE.Group();
  const shell = (from: number, to: number) => mesh([P(cyl(1.1, 1.1, to - from, 24), "#eef1f5", [(from + to) / 2, 0, 0], [0, 0, -HP]), P(box(to - from, 0.16, 0.06), stripe, [(from + to) / 2, -0.12, 1.09]), P(box(to - from, 0.16, 0.06), stripe, [(from + to) / 2, -0.12, -1.09]),
    ...Array.from({ length: Math.floor((to - from) / 0.7) }, (_, i) => from + 0.45 + i * 0.7).flatMap((x) => [1, -1].map((s) => P(ball(0.17, 1), "#24507e", [x, 0.3, s * 1.06], [0, 0, 0], [1, 1.25, 0.4])))]);
  const front = new THREE.Group(), back = new THREE.Group();
  front.add(shell(0, 4.2), mesh([P(ball(1.1, 2), "#eef1f5", [4.2, 0, 0], [0, 0, 0], [1.7, 1, 1]), P(box(0.5, 0.34, 1.2), "#1d2c3e", [5.35, 0.55, 0], [0, 0, -0.55])]));
  back.add(shell(-4.2, 0), mesh([P(new THREE.ConeGeometry(1.1, 3, 24), "#eef1f5", [-5.7, 0, 0], [0, 0, HP]), P(box(1.7, 2.4, 0.14), stripe, [-5.9, 1.65, 0], [0, 0, 0.45]), P(box(1.3, 0.12, 4.2), "#c3cad6", [-6.0, 0.25, 0])]));
  const wings = mesh([1, -1].flatMap((s) => [P(box(2.3, 0.18, 4.8), "#c3cad6", [-0.7, -0.55, s * 3.1], [0, s * -0.4, 0]), P(cyl(0.33, 0.27, 1.9, 12), "#8d96a5", [0.35, -0.6, s * 1.45], [0, 0, -HP]), P(cyl(0.28, 0.28, 0.06, 12), "#20242c", [1.32, -0.6, s * 1.45], [0, 0, -HP])]));
  g.add(front, back, wings);
  return { group: g, front, back, wings };
};

const arrow3 = (color: string, len: number) => {
  const g = new THREE.Group(), shaft = new THREE.Mesh(cyl(0.09, 0.09, len, 8), glow(color)), tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 10), glow(color));
  shaft.position.y = len / 2; tip.position.y = len + 0.2; g.add(shaft, tip); return g;
};

// ---- stress panel ----
const H = 0.85; // half side of the square hole
const XS = [0.18, 0.5, 0.85, 1.25, 1.72];
const squareLine = (x0: number, i: number, s: number): V3[] => { const x = s * (H + [0.07, 0.15, 0.25, 0.4, 0.74][i]), own = s * x0; return [[own, 2.05, 0.26], [own, 1.65, 0.26], [x, H, 0.26], [x, -H, 0.26], [own, -1.65, 0.26], [own, -2.05, 0.26]]; };
const roundLine = (x0: number, _i: number, s: number): V3[] => Array.from({ length: 41 }, (_, k) => { const y = 2.05 - (k / 40) * 4.1; return [s * Math.sqrt(x0 * x0 + 1.12 * 1.12 * Math.exp(-Math.pow(y / 1.15, 4))), y, 0.26] as V3; });
const flow = (parent: THREE.Object3D, make: (x0: number, i: number, s: number) => V3[], color: string) => {
  const g = new THREE.Group(); parent.add(g);
  const paths = [1, -1].flatMap((s) => XS.map((x0, i) => { const pts = make(x0, i, s).map((p) => new THREE.Vector3(...p)); const c = new THREE.CurvePath<THREE.Vector3>(); for (let k = 1; k < pts.length; k++) c.add(new THREE.LineCurve3(pts[k - 1], pts[k])); const geo = new THREE.TubeGeometry(c, 160, 0.032, 5, false); g.add(new THREE.Mesh(geo, glow(color))); return { c, geo }; }));
  const dots = paths.flatMap((q, i) => [0, 0.5].map((o) => { const m = new THREE.Mesh(ball(0.075, 1), glow("#ffffff")); g.add(m); return { m, q, o: o + i * 0.137 }; }));
  return { group: g, tick(T: number, k: number) { g.visible = k > 0.01; paths.forEach((q) => q.geo.setDrawRange(0, Math.floor((q.geo.index!.count * clamp(k)) / 30) * 30)); dots.forEach((d) => { const u = (T * 0.45 + d.o) % 1; d.m.visible = u < k; d.m.position.copy(d.q.c.getPointAt(u)); d.m.position.z += 0.03; }); } };
};

const worlds: Worlds = {
  wall: () => {
    const S = stage({ sky: ["#123f86", "#4f9edb", "#d8f1ff"], fog: ["#bfe2f2", 40, 120], sun: [-6, 8, 12], sunColor: "#fff3d6", sunPower: 2.3, ambient: "#eef7ff", groundLight: "#8fa7c9", ambientPower: 1.7, shadow: 7 });
    S.add(mesh([P(new THREE.CylinderGeometry(3.3, 3.3, 30, 64), "#f3f1ea", [0, 0, -3.5], [0, 0, HP])]));
    S.add(mesh([P(box(30, 0.13, 0.1), "#d3222e", [0, -1.72, -0.66]), P(box(30, 0.05, 0.1), "#2f5fae", [0, -1.95, -0.79])]));
    const main = windowAt(0); S.add(main); [-5.2, -2.6, 2.6, 5.2].forEach((x) => S.add(windowAt(x)));
    const sparks = [[-1.15, 1.25], [1.2, 0.7], [-1.2, -0.7], [1.05, -1.25], [0.2, 1.55]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), glow("#ffd21f")); m.position.set(x, y, 0.35); S.add(m); return m; });
    const hole = new THREE.Group(); hole.add(mesh([P(new THREE.CircleGeometry(0.075, 20), "#0b1420", [0, 0, 0]), P(torus(0.09, 0.022, 24, 8), "#e8eef5", [0, 0, 0.01])], { shadow: false })); hole.position.set(0, -0.7, 0.08); S.add(hole);
    const halo = new THREE.Mesh(torus(0.27, 0.035, 36, 8), glow("#ffd21f")); halo.position.set(0, -0.7, 0.14); S.add(halo);
    return { stage: S, sparks, hole, halo };
  },
  sky: () => {
    const S = stage({ sky: ["#0d3577", "#3f93d8", "#ffe9c4"], fog: ["#cfe3ee", 45, 140], sun: [6, 16, 12], sunColor: "#fff0d0", sunPower: 2.5, ambient: "#eef7ff", groundLight: "#9fb6d2", ambientPower: 1.7, shadow: 10 });
    const A = jet("#d3222e"), B = jet("#2f5fae"); S.add(A.group, B.group);
    const clouds = Array.from({ length: 16 }, (_, i) => { const c = cloud(); S.add(c); return c; });
    const rings = new THREE.Group(); const arrows = Array.from({ length: 8 }, (_, i) => { const g = arrow3("#ffd21f", 0.75), an = (i / 8) * PI * 2; g.rotation.x = an; g.userData.an = an; rings.add(g); return g; }); A.group.add(rings);
    // antenna window on the roof: a squarish dark panel with rivets round it
    const adf = new THREE.Group(); A.group.add(adf);
    const patch = (w: number, th: number, r: number, c: string) => mesh([P(new THREE.CylinderGeometry(r, r, w, 16, 1, true, HP - th / 2, th), c, [0, 0, 0], [0, 0, HP])], { double: true, shadow: false });
    const on = (x: number, an: number, r = 1.14): V3 => [x, Math.cos(an) * r, Math.sin(an) * r];
    const frame = patch(1.12, 1.02, 1.108, "#8d96a5"), pane = patch(0.92, 0.82, 1.12, "#27313f"); frame.position.x = pane.position.x = 1.8; adf.add(frame, pane);
    const rivets = [...[-0.51, -0.3, -0.1, 0.1, 0.3, 0.51].flatMap((x) => [on(1.8 + x, -0.46), on(1.8 + x, 0.46)]), ...[-0.27, -0.09, 0.09, 0.27].flatMap((an) => [on(1.29, an), on(2.31, an)])];
    rivets.forEach((p) => { const m = new THREE.Mesh(ball(0.03, 0), glow("#e8eef5")); m.position.set(...p); adf.add(m); });
    const zig: [number, number][] = [[1.29, 0.46], [1.12, 0.5], [1.02, 0.66], [0.82, 0.64], [0.68, 0.8], [0.45, 0.8], [0.3, 0.96], [0.05, 0.98]];
    const crack = zig.slice(1).map((q, i) => { const from = new THREE.Vector3(...on(zig[i][0], zig[i][1], 1.15)), to = new THREE.Vector3(...on(q[0], q[1], 1.15)), d = to.clone().sub(from), m = new THREE.Mesh(cyl(0.028, 0.028, 1, 6), glow("#ff2a12")); m.position.copy(from).addScaledVector(d, 0.5); m.scale.y = d.length() + 0.03; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); adf.add(m); return m; });
    const bursts = [A, B].map(() => { const g = new THREE.Group(); const r = rng(12); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glow(i % 2 ? "#ff5a1c" : "#ffd21f")); m.userData.d = [r() - 0.5, r() - 0.5, r() - 0.5]; g.add(m); } S.add(g); return g; });
    return { stage: S, A, B, clouds, arrows, rings, adf, crack, bursts };
  },
  panel: () => {
    const S = stage({ sky: ["#1b1440", "#3a2b72", "#6b4a9a"], sun: [-5, 7, 10], sunColor: "#fff3d6", sunPower: 2.2, ambient: "#f0f4ff", groundLight: "#7a6a9a", ambientPower: 1.7, shadow: 6 });
    const skin = (hole: THREE.Path) => { const s = rounded(new THREE.Shape(), 4.9, 4.8, 0.35); s.holes.push(hole); const g = new THREE.Group(); g.add(mesh([P(slab(s, 0.2), "#8fa0b8", [0, 0, -0.05])]), mesh([...[-2.25, 2.25].flatMap((x) => Array.from({ length: 11 }, (_, i) => P(ball(0.06, 0), "#e3e9ef", [x, -2 + i * 0.4, 0.16]))), P(box(4.3, 4.3, 0.05), "#1d3a63", [0, 0, -0.5])], { shadow: false })); S.add(g); return g; };
    const sq = skin(rounded(new THREE.Path(), H * 2, H * 2, 0.04));
    const circle = new THREE.Path(); circle.absarc(0, 0, 0.98, 0, PI * 2, false);
    const rd = skin(circle);
    const sqFlow = flow(S.scene, squareLine, "#ffd21f"), rdFlow = flow(S.scene, roundLine, "#5dff9a");
    const hot = [[-H, H], [H, H], [-H, -H], [H, -H]].map(([x, y]) => { const g = new THREE.Group(); g.add(new THREE.Mesh(ball(0.2, 2), glow("#ff2a12", 0.85)), new THREE.Mesh(ball(0.36, 2), glow("#ff5a3c", 0.35))); g.position.set(x, y, 0.3); S.add(g); return g; });
    const zig: [number, number][] = [[H, H], [1.02, 1.05], [0.98, 1.2], [1.3, 1.34], [1.28, 1.55], [1.62, 1.68], [1.66, 1.92], [2.05, 2.1]];
    const crack = zig.slice(1).map((q, i) => { const from = new THREE.Vector3(zig[i][0], zig[i][1], 0.34), d = new THREE.Vector3(q[0], q[1], 0.34).sub(from), m = new THREE.Mesh(box(0.11, 1, 0.08), glow("#12060a")); m.position.copy(from).addScaledVector(d, 0.5); m.scale.y = d.length() + 0.05; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); S.add(m); return m; });
    return { stage: S, sq, rd, sqFlow, rdFlow, hot, crack };
  },
};

// ---- helpers that set everything, every shot ----
const wallSet = (w: any, T: number, o: { spark?: number; hole?: number }) => {
  w.sparks.forEach((m: THREE.Mesh, i: number) => { const k = o.spark ?? 0; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k * (0.55 + 0.45 * Math.sin(T * 7 + i * 2)))); m.rotation.set(0, T * 3 + i, 0); });
  const h = o.hole ?? 0; w.hole.visible = h > 0.01; w.halo.visible = h > 0.5; w.halo.scale.setScalar(1 + 0.18 * Math.sin(T * 8));
};
const skyClouds = (w: any, T: number) => w.clouds.forEach((c: THREE.Mesh, i: number) => { const x = ((((i * 5.3 - T * 5) % 48) + 48) % 48) - 24; c.position.set(x, i % 3 === 0 ? 7 + (i % 4) : -6 - (i % 4) * 1.2, -8 - (i % 5) * 3); c.scale.setScalar(1.3 + (i % 3) * 0.5); });
const place = (j: any, p: V3, ry = 0, rz = 0, split = 0) => { j.group.visible = true; j.group.position.set(...p); j.group.rotation.set(0, ry, rz); j.front.position.set(split * 1.3, -split * 0.5, 0); j.front.rotation.z = -split * 0.35; j.back.position.set(-split * 1.3, split * 0.2, 0); j.back.rotation.z = split * 0.3; j.wings.position.set(0, -split * 1.2, 0); j.wings.rotation.x = split * 0.3; };
const swell = (j: any, k: number) => { j.front.scale.set(1, k, k); j.back.scale.set(1, k, k); };
const panelSet = (w: any, T: number, o: { round?: boolean; lines: number; hot?: number; crack?: number }) => {
  w.sq.visible = !o.round; w.rd.visible = !!o.round;
  w.sqFlow.tick(T, o.round ? 0 : o.lines); w.rdFlow.tick(T, o.round ? o.lines : 0);
  w.hot.forEach((g: THREE.Group, i: number) => { const k = o.round ? 0 : o.hot ?? 0; g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * (1 + 0.22 * Math.sin(T * 10 + i)))); });
  w.crack.forEach((m: THREE.Mesh, i: number) => { m.visible = !o.round && (o.crack ?? 0) * w.crack.length > i + 0.2; });
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "wall", draw: (w, s, p, T) => { wallSet(w, T, {}); w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.0, -0.3, 7.4], [0.8, 0, 6.2], smooth(p)), [0, 0.1, 0], 0, 48); } },
  { name: "pretty", from: a(5), to: a(10), world: "wall", draw: (w, s, p, T) => { wallSet(w, T, { spark: ramp(p, 0, 0.25) }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 0.6, 8.0], [-1.0, 0.3, 7.6], smooth(p)), [0, 0.1, 0], 0, 48); } },
  { name: "swell", from: a(10), to: a(21), world: "sky", draw: (w, s, p, T) => {
    skyClouds(w, T); w.B.group.visible = false; w.adf.visible = false; w.bursts.forEach((g: THREE.Group) => (g.visible = false));
    const k = ramp(p, 0.3, 0.75), breathe = 1 + 0.2 * k + 0.012 * Math.sin(T * 9) * k;
    place(w.A, [0, Math.sin(T * 1.6) * 0.12, 0], 0, 0.04); swell(w.A, breathe);
    w.rings.visible = k > 0.02; w.rings.position.x = 2.6; w.arrows.forEach((g: THREE.Group) => { const an = g.userData.an, r = 1.12 * breathe + 0.15; g.position.set(0, Math.cos(an) * r, Math.sin(an) * r); g.scale.setScalar(Math.max(0.01, k)); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([20, 4.6, 15], [17, 3.6, 12], smooth(p)), [0.6, 0, 0], 0, 46);
    return [{ text: "Andar dabaav", at: [0, -3.0, 0], show: ramp(p, 0.4, 0.5), size: 60, color: "#ffd21f" }];
  } },
  { name: "square", from: a(21), to: a(28), world: "panel", draw: (w, s, p, T) => { panelSet(w, T, { lines: ramp(p, 0, 0.5), hot: ramp(p, 0.4, 0.62) }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.0, 0.3, 11.2], [-0.7, 0.2, 10.4], smooth(p)), [0, 0.15, 0], 0, 48); return [{ text: "Kone par zor!", at: [0, 0, 0.5], show: ramp(p, 0.55, 0.65), size: 58, color: "#ff8a6a" }]; } },
  { name: "crack", from: a(28), to: a(33), world: "panel", draw: (w, s, p, T) => { panelSet(w, T, { lines: 1, hot: 1, crack: ramp(p, 0.1, 0.8) }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.6, 0.8, 9.6], [1.3, 1.0, 8.6], smooth(p)), [0.55, 0.65, 0], p > 0.15 && p < 0.55 ? Math.sin(T * 60) * 0.008 : 0, 48); return [{ text: "Daraar", at: [1.3, -0.1, 0.5], show: ramp(p, 0.45, 0.6), size: 60, color: "#ff8a6a" }]; } },
  { name: "round", from: a(33), to: a(40), world: "panel", draw: (w, s, p, T) => { panelSet(w, T, { round: true, lines: ramp(p, 0, 0.45) }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.0, 0.2, 10.6], [0.4, 0.2, 10.8], smooth(p)), [0, 0.15, 0], 0, 48); return [{ text: "Aaram se!", at: [0, 0, 0.5], show: ramp(p, 0.45, 0.55), size: 62, color: "#7dff9a" }]; } },
  { name: "jets", from: a(40), to: a(50), world: "sky", draw: (w, s, p, T) => {
    skyClouds(w, T); w.adf.visible = false; w.rings.visible = false; swell(w.A, 1); swell(w.B, 1);
    [w.A, w.B].forEach((j: any, i: number) => { const b = i ? 0.55 : 0.36, k = ramp(p, b, b + 0.28), fall = Math.max(0, p - b - 0.05); const pos: V3 = [(i ? -1.5 : 0.2) + p * 1.4, (i ? -2.6 : 2.7) - fall * fall * 8, i ? 1 : -2]; place(j, pos, 0, -fall * 0.5, k); const g: THREE.Group = w.bursts[i], q = (p - b) / 0.3; g.visible = q > 0 && q < 1; g.position.set(...pos); g.children.forEach((m: any) => { const d = m.userData.d; m.position.set(d[0] * q * 7, d[1] * q * 7, d[2] * q * 7); m.scale.setScalar(Math.max(0.01, 1 - q)); }); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([9, 2, 30], [6, 1, 27], smooth(p)), [0, 0, 0], 0, 46);
    return [{ text: "Comet jet", at: [1.6, 5.0, -2], show: ramp(p, 0.1, 0.2) * (1 - ramp(p, 0.55, 0.62)), size: 60, color: "#ffd21f" }];
  } },
  { name: "antenna", from: a(50), to: a(59), world: "sky", draw: (w, s, p, T) => {
    skyClouds(w, T); w.B.group.visible = false; w.rings.visible = false; w.bursts.forEach((g: THREE.Group) => (g.visible = false)); place(w.A, [0, 0, 0]); swell(w.A, 1); w.adf.visible = true;
    const k = ramp(p, 0.45, 0.85); w.crack.forEach((m: THREE.Mesh, i: number) => { m.visible = k * w.crack.length > i + 0.2; });
    w.stage.follow([1.5, 1, 0]); w.stage.look(mix3([4.6, 6.4, 6.4], [2.4, 5.2, 4.3], smooth(p)), [1.3, 0.8, 0.3], 0, 46);
    return [{ text: "Chhat ki antenna khidki", at: [1.9, 1.2, -1.0], show: ramp(p, 0.1, 0.2), size: 56, color: "#ffd21f" }, { text: "Daraar", at: [0.8, 1.8, 0.7], show: ramp(p, 0.65, 0.75), size: 60, color: "#ff8a6a" }];
  } },
  { name: "think", from: a(59), to: a(66), world: "wall", draw: (w, s, p, T) => { wallSet(w, T, {}); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-7.2, 0.8, 10.6], [-4.6, 0.4, 9.6], smooth(p)), [0, 0.1, 0], 0, 48); } },
  { name: "next", from: a(66), to: END, world: "wall", draw: (w, s, p, T) => { wallSet(w, T, { hole: 1 }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.2, -0.6, 4.6], [1.8, -0.2, 7.2], ramp(p, 0.45, 1)), mix3([0, -0.3, 0], [0, 0.1, 0], ramp(p, 0.45, 1)), 0, 48); } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c43-khidki-gol/vo.wav" worlds={worlds} shots={shots} flashes={[a(10), a(28)]} keywords={["gol", "Nahi", "phoolta", "chaukor", "daraar", "Gol", "Comet", "antenna", "socha", "Kyun", "chhed", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(5)} /><Sfx name="boom" at={a(10)} volume={0.4} /><Sfx name="riser" at={a(15)} volume={0.3} /><Sfx name="whoosh" at={a(21)} /><Sfx name="clang" at={a(28)} volume={0.45} /><Sfx name="whoosh" at={a(33)} /><Sfx name="whoosh" at={a(40)} /><Sfx name="boom" at={a(47)} volume={0.35} /><Sfx name="whoosh" at={a(50)} /><Sfx name="clang" at={a(54)} volume={0.3} /><Sfx name="whoosh" at={a(59)} /><Sfx name="dhol" at={a(66)} />
    </>}>
    <Big from={0} to={a(5)} text="Plane ki khidki|*gol kyun?*" size={104} />
    <Big from={a(5)} to={a(10)} text="Bas *sundar*|dikhne ko?" size={104} />
    <Big from={a(10)} to={a(13)} text="*Nahi!*" size={150} />
    <Big from={a(13)} to={a(21)} text="Plane *phoolta*|hai!" size={104} />
    <Big from={a(21)} to={a(28)} text="*Chaukor* kona" size={104} />
    <Big from={a(28)} to={a(33)} text="*Daraar!*" size={140} />
    <Big from={a(33)} to={a(40)} text="*Gol* kinara" size={108} />
    <Big from={a(40)} to={a(50)} text="*1954:* 2 jet|hawa mein toote" size={96} />
    <Big from={a(50)} to={a(59)} text="Ek ki daraar|*chaukor* khidki se" size={88} />
    <Big from={a(59)} to={a(63)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(63)} to={a(66)} text="*Roz ka Kyun*" size={108} />
    <Big from={a(66)} to={END} text="Kal: khidki mein|*chhed kyun?*|Follow karo" size={88} />
  </WorldReel>
);
