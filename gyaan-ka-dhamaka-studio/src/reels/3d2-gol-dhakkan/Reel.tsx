// 3D explainer: why manhole covers are round (a square lid fits through its own hole, a round one cannot).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { autoGeo, buildingGeo, carGeo, coneGeo, worker } from "../../world3d/city";
import { at as put, box, clamp, cyl, glow, lerp, mesh, mix3, P, puffs, ramp, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d2-gol-dhakkan/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.35);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2, IRON = "#59636f", IRON2 = "#76828f";

/** Reuleaux outline of constant width w, centred on its centroid. */
const reuleaux = (w: number) => { const R = w / Math.sqrt(3), v = [0, 1, 2].map((k) => [Math.cos(HP + (k * 2 * PI) / 3) * R, Math.sin(HP + (k * 2 * PI) / 3) * R]), out: THREE.Vector2[] = []; for (let k = 0; k < 3; k++) { const c = v[k], a0 = HP + (k * 2 * PI) / 3 + PI - PI / 6; for (let i = 0; i < 16; i++) { const q = a0 + (i / 16) * (PI / 3); out.push(new THREE.Vector2(c[0] + Math.cos(q) * w, c[1] + Math.sin(q) * w)); } } return out; };
/** Distance from its centre down to the floor when turned by q. */
const drop = (w: number, q: number) => { const R = w / Math.sqrt(3); let best = 0; for (let k = 0; k < 3; k++) { const d = Math.atan2(Math.sin(-HP - q - (HP + (k * 2 * PI) / 3)), Math.cos(-HP - q - (HP + (k * 2 * PI) / 3))); if (Math.abs(d) <= PI / 6 + 1e-6) best = R * Math.cos(d); } if (best) return best; for (let k = 0; k < 3; k++) { const d = Math.atan2(Math.sin(HP - q - (HP + (k * 2 * PI) / 3)), Math.cos(HP - q - (HP + (k * 2 * PI) / 3))); if (Math.abs(d) <= PI / 6 + 1e-6) best = w - R * Math.cos(d); } return best; };

// lids lie flat, centred on the origin, 2 m wide
const bumps = (inside: (x: number, z: number) => boolean) => { const o: THREE.BufferGeometry[] = []; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (inside(x * 0.19, z * 0.19)) o.push(P(box(0.1, 0.05, 0.1), "#94a0ad", [x * 0.19, 0.08, z * 0.19], [0, PI / 4, 0])); return o; };
const roundLid = () => mesh([P(cyl(1, 1, 0.13, 40), IRON), P(torus(0.93, 0.05, 40, 5), "#f2b632", [0, 0.07, 0], [HP, 0, 0]), ...bumps((x, z) => Math.hypot(x, z) < 0.8)]);
const squareLid = () => mesh([P(box(2, 0.13, 2), IRON), ...[-1, 1].flatMap((s) => [P(box(1.96, 0.05, 0.09), "#f2b632", [0, 0.08, s * 0.93]), P(box(0.09, 0.05, 1.96), "#f2b632", [s * 0.93, 0.08, 0])]), ...bumps((x, z) => Math.abs(x) < 0.8 && Math.abs(z) < 0.8)]);
const triLid = (w = 2) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(reuleaux(w)), { depth: 0.3, bevelEnabled: false }), e = new THREE.ExtrudeGeometry(new THREE.Shape(reuleaux(w * 0.8)), { depth: 0.34, bevelEnabled: false }); return mesh([P(g, "#ff7a2a", [0, 0, -0.15]), P(e, "#ffd21f", [0, 0, -0.17])]); };

const HR = 0.93; // the hole is slightly smaller than the lid: that is the lip it rests on
/** A slab of road with a hole and an open-fronted shaft below it. */
const slab = (kind: "round" | "square", w: number, d: number, front: number) => {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-w / 2, -front); s.lineTo(w / 2, -front); s.lineTo(w / 2, d); s.lineTo(-w / 2, d);
  const h = new THREE.Path(); if (kind === "round") h.absarc(0, 0, HR, 0, PI * 2, true); else { h.moveTo(-HR, -HR); h.lineTo(-HR, HR); h.lineTo(HR, HR); h.lineTo(HR, -HR); } s.holes.push(h);
  const top = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 40 }); top.rotateX(-HP);
  g.add(mesh([P(top, "#4a4f5c", [0, -0.37, 0])]));
  const rim = kind === "round" ? [P(torus(HR + 0.12, 0.07, 44, 5), IRON2, [0, -0.06, 0], [HP, 0, 0])] : [-1, 1].flatMap((q) => [P(box(2.24, 0.08, 0.12), IRON2, [0, -0.05, q * 1.06]), P(box(0.12, 0.08, 2.24), IRON2, [q * 1.06, -0.05, 0])]);
  g.add(mesh(rim));
  const pit = new THREE.Mesh(kind === "round" ? new THREE.CylinderGeometry(HR, HR, 7, 32, 1, true) : new THREE.CylinderGeometry(HR * Math.SQRT2, HR * Math.SQRT2, 7, 4, 1, true, PI / 4), new THREE.MeshLambertMaterial({ color: "#7a5a48", side: THREE.BackSide, flatShading: true })); pit.position.y = -3.85; pit.receiveShadow = true; g.add(pit);
  g.add(mesh([P(box(w, 14, 0.4), "#6b4a34", [0, -7.35, -HR - 0.45 - 0.35]), P(box((w - 2.3) / 2, 14, d), "#7d583e", [-(w + 2.3) / 4, -7.35, -d / 2 + front - 0.4]), P(box((w - 2.3) / 2, 14, d), "#7d583e", [(w + 2.3) / 4, -7.35, -d / 2 + front - 0.4])]));
  const floor = mesh([P(kind === "round" ? cyl(0.92, 0.92, 0.2, 24) : box(1.84, 0.2, 1.84), "#2f7fa8", [0, -7.1, 0]), P(box(2.35, 7, 2.35), "#5a3f2e", [0, -10.75, 0])], { shadow: false }); g.add(floor);
  return g;
};
const bar = (c: string) => { const m = new THREE.Mesh(box(1, 0.07, 0.07), glow(c)); return { m, set(p: V3, q: V3, k = 1) { const e = mix3(p, q, clamp(k)), d = new THREE.Vector3(e[0] - p[0], e[1] - p[1], e[2] - p[2]), l = d.length(); m.visible = l > 0.01; m.position.set((p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2); m.scale.set(Math.max(l, 0.001), 1, 1); if (l > 0.01) m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); } }; };

const lab = (kind: "round" | "square") => () => {
  const S = stage({ sky: ["#1b4f9c", "#5aa7e0", "#bfe6f5"], fog: ["#a7d8ee", 26, 70], sun: [-7, 14, 9], sunColor: "#fff3d6", sunPower: 2.8, ambient: "#eaf4ff", groundLight: "#8a6a50", ambientPower: 1.7, shadow: 9 });
  S.add(slab(kind, 9, 5, 1.18)); const G = mesh([P(box(9, 0.32, 0.5), "#d9d3c4", [0, -0.2, -4.7]), P(box(0.5, 0.05, 1.6), "#f4f1e6", [-2.7, -0.05, -1]), P(box(0.5, 0.05, 1.6), "#f4f1e6", [2.7, -0.05, -1])]); S.add(G);
  S.add(put(mesh(buildingGeo(1, 6, 9, 3)), [-4.4, -0.3, -9]), put(mesh(buildingGeo(2, 6, 11, 3)), [2.2, -0.3, -9.6]), put(mesh(buildingGeo(3, 6, 8, 3)), [8.4, -0.3, -9]), put(mesh(coneGeo()), [-2.1, -0.07, 0.3], 0, 1.2), put(mesh(coneGeo()), [2.2, -0.07, -0.6], 0, 1.2));
  const holder = new THREE.Group(), lid = kind === "round" ? roundLid() : squareLid(); holder.rotation.order = "YXZ"; holder.add(lid); S.add(holder);
  const b1 = bar("#5be0ff"), b2 = bar("#ffd21f"); S.add(b1.m, b2.m);
  const splash = puffs(14, "#c9ecff", { spread: 1.2, rise: 2, size: 0.4, life: 0.8, opacity: 0.8, basic: true }); splash.group.position.set(0, -6.9, 0); S.add(splash.group);
  const man = worker(); S.add(man.group);
  /** y height, tilt 0 flat..PI/2 upright, yaw */
  const pose = (y: number, tilt: number, yaw: number, x = 0, z = 0) => { holder.position.set(x, y, z); holder.rotation.set(tilt, yaw, 0); };
  return { stage: S, holder, lid, b1, b2, splash, man, pose };
};

const worlds: Worlds = {
  street: () => {
    const S = stage({ sky: ["#1b5fb0", "#66b2ea", "#d3eefa"], fog: ["#bfe2f2", 40, 130], sun: [-14, 22, 12], sunColor: "#fff3d6", sunPower: 2.8, ambient: "#eaf4ff", groundLight: "#8a7a68", ambientPower: 1.6, shadow: 16 });
    const s = new THREE.Shape(); s.moveTo(-5, -30); s.lineTo(5, -30); s.lineTo(5, 90); s.lineTo(-5, 90); const h = new THREE.Path(); h.absarc(0, 0, HR, 0, PI * 2, true); s.holes.push(h); const r = new THREE.ShapeGeometry(s, 40); r.rotateX(-HP);
    S.add(mesh([P(r, "#4a4f5c", [0, -0.07, 0]), P(torus(HR + 0.12, 0.07, 44, 5), IRON2, [0, -0.05, 0], [HP, 0, 0]), ...Array.from({ length: 22 }, (_, i) => P(box(0.28, 0.02, 2), "#f4f1e6", [0, -0.05, i < 5 ? 25 - i * 5 : -4 - (i - 5) * 5]))]));
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(HR, HR, 6, 32, 1, true), new THREE.MeshLambertMaterial({ color: "#4a3a34", side: THREE.BackSide })); pit.position.y = -3.06; S.add(pit);
    for (const q of [-1, 1]) { S.add(mesh([P(box(4, 0.3, 120), "#d9d3c4", [q * 7, 0, -30]), P(box(0.3, 0.34, 120), "#f2b632", [q * 5.1, 0, -30])])); for (let i = 0; i < 9; i++) S.add(put(mesh(buildingGeo(i * 2 + (q > 0 ? 1 : 0), 7, 9 + ((i * 5 + q + 1) % 8), 7)), [q * 12.6, 0, 12 - i * 8.4], -q * HP)); for (let i = 0; i < 7; i++) S.add(put(mesh(treeGeo(i, "#4f9a43")), [q * 6.4, 0.1, 6 - i * 10], i, 0.85)); }
    const car = mesh(carGeo("#e0452f")), car2 = mesh(carGeo("#2f7fd1")), auto = mesh(autoGeo()); S.add(car, car2, auto);
    const rl = roundLid(), sl = squareLid(); const rh = new THREE.Group(); rh.rotation.order = "YXZ"; rh.add(rl); S.add(rh, sl);
    const man = worker(); S.add(man.group); S.add(put(mesh(coneGeo()), [-1.9, -0.06, 0.6], 0, 1.3), put(mesh(coneGeo()), [2.0, -0.06, -1.0], 0, 1.3));
    return { stage: S, car, car2, auto, rh, rl, sl, man, traffic(T: number) { car2.visible = auto.visible = true; put(car, [-3.2, -0.05, 24 - ((T * 9) % 80)], PI); put(car2, [3.4, -0.05, -60 + ((T * 8 + 12) % 80)]); put(auto, [3.3, -0.05, -60 + ((T * 6.5 + 44) % 80)]); } };
  },
  square: lab("square"),
  round: lab("round"),
  shape: () => {
    const S = stage({ sky: ["#12306b", "#2f6fbf", "#8fd0f0"], fog: ["#5a9fd6", 20, 60], sun: [-6, 12, 10], sunColor: "#fff3d6", sunPower: 2.8, ambient: "#eaf4ff", groundLight: "#5a6a9a", ambientPower: 1.7, shadow: 9 });
    S.add(mesh([P(box(40, 0.4, 5), "#e9e2d0", [0, -0.2, 0]), P(box(40, 6, 4.8), "#34508f", [0, -3.4, 0])])); const plank = mesh([P(box(7.5, 0.22, 1.7), "#c98a4a"), P(box(7.6, 0.06, 1.74), "#e8b06a", [0, 0.13, 0])]); S.add(plank);
    const car = mesh(carGeo("#e0452f")); car.scale.setScalar(0.5); S.add(car);
    const tris = [triLid(), triLid()]; S.add(...tris); return { stage: S, plank, tris, car };
  },
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(10), world: "street", draw: (w, s, p, T) => {
    w.traffic(T); const sq = T * 30 >= a(7), k = ramp(T * 30, a(7), a(7) + 7), pop = 1 + Math.sin(k * PI) * 0.35; w.rh.visible = !sq; w.rl.scale.setScalar(1); w.rh.position.set(0, 0, 0); w.rh.rotation.set(0, 0, 0); w.sl.visible = sq; w.sl.position.set(0, (1 - k) * 1.4, 0); w.sl.rotation.y = (1 - k) * 2; w.sl.scale.setScalar(pop);
    put(w.man.group, [0.95, -0.06, -1.9], -0.35); w.man.idle(T); w.man.armR.rotation.x = -0.9 + 0.12 * Math.sin(T * 6); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.8, 2.3, 4.6], [1.6, 3.7, 5.4], smooth(p)), mix3([0, 0.15, -0.6], [0, 0.1, -0.5], p), 0, 52);
  } },
  { name: "roll", from: a(10), to: a(16), world: "street", draw: (w, s, p, T) => {
    w.traffic(T); w.car2.visible = w.auto.visible = false; w.sl.visible = false; w.rh.visible = true; const z = lerp(6, -5, p), x = -0.4; w.rh.position.set(x, 0.95, z); w.rh.rotation.set(0, 0, 0); w.rl.scale.setScalar(1); w.rh.rotation.z = -HP; w.rl.rotation.y = z * 1.0;
    put(w.man.group, [x, -0.06, z + 1.35], PI); w.man.group.userData.y = -0.06; w.man.walk(T * 8, 0.7); w.man.armL.rotation.x = -1.35; w.man.armR.rotation.x = -1.35; w.stage.follow([0, 0, z]); w.stage.look([4.2 + p, 2.0, z + 5.6], [-0.3, 1.0, z - 0.1], 0, 48);
  } },
  { name: "dive", from: a(16), to: a(22), world: "street", draw: (w, s, p, T) => {
    w.traffic(T); w.sl.visible = false; w.rh.visible = true; w.rl.rotation.y = 0; w.rh.position.set(1.7 * ramp(p, 0, 0.3), 0.02 + 0.06 * ramp(p, 0, 0.2), 0); w.rh.rotation.set(0, 0, 0); put(w.man.group, [-1.6, -0.06, -1.2], 0.9); w.man.idle(T); w.man.armR.rotation.x = -1.2; w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.5, 3.4, 5.2], [0.1, 3.3, 1.7], smooth(p)), mix3([0.3, 0, -0.4], [0, -0.6, -0.2], p), lerp(0.05, -0.08, p), 52);
  } },
  { name: "tilt", from: a(22), to: a(27), world: "square", draw: (w, s, p, T) => {
    w.b1.m.visible = w.b2.m.visible = false; w.splash.group.visible = false; put(w.man.group, [-1.9, -0.07, -1.6], 0.8); w.man.idle(T); const q = ramp(T * 30, a(24), a(26) + 4); w.pose(lerp(0, 1.45, q), lerp(0, HP * 0.94, q), 0); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 2.5, 6.4], [2.2, 3.2, 7.2], p), [0, lerp(-0.4, 0.75, p), 0], 0, 48);
  } },
  { name: "measure", from: a(27), to: a(35), world: "square", draw: (w, s, p, T) => {
    w.splash.group.visible = false; put(w.man.group, [-2.3, -0.07, -2.4], 0.6); w.man.idle(T); w.pose(0, 0, 0, -9, 0); const d = ramp(T * 30, a(27), a(29) + 3), e = ramp(T * 30, a(30) - 3, a(31) + 3); w.b2.set([-0.93, 0.08, 0.93], [0.93, 0.08, -0.93], d); w.b1.set([-0.93, 0.08, 1.06], [0.93, 0.08, 1.06], e); w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 5.4, 4.4], [-0.5, 5.0, 4.0], p), [0, -0.7, 0], 0, 48);
    return [{ text: "1.41", at: [0.15, 0.3, 0.1], show: d, size: 62, color: "#ffd21f" }, { text: "1", at: [0, 0.05, 1.42], show: e, size: 62, color: "#5be0ff" }];
  } },
  { name: "fall", from: a(35), to: a(41), world: "square", draw: (w, s, p, T) => {
    w.b1.m.visible = w.b2.m.visible = false; const f = T * 30, y1 = ramp(f, a(35), a(36) + 4), g = clamp((f - a(38)) / (a(40) + 6 - a(38))), y = lerp(1.7, 1.25, y1) - g * g * 7.6; w.pose(y, HP, lerp(0, PI / 4, y1)); w.splash.group.visible = y < -5.4; w.splash.tick(T, 1); put(w.man.group, [-1.9, -0.07, -1.7], 0.9); w.man.idle(T); w.man.armL.rotation.x = w.man.armR.rotation.x = -2.7 * ramp(g, 0.2, 0.5); const c = ramp(g, 0.15, 1); w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 3.2, 6.0], [0.8, 0.6, 10.5], c), mix3([0, 0.4, 0], [0, -4.0, 0], c), Math.sin(T * 50) * 0.012 * ramp(g, 0.8, 1), 50);
  } },
  { name: "round", from: a(41), to: a(44), world: "round", draw: (w, s, p, T) => {
    w.b1.m.visible = w.b2.m.visible = false; w.splash.group.visible = false; put(w.man.group, [-1.9, -0.07, -1.6], 0.8); w.man.idle(T); const q = ramp(p, 0, 0.45); w.pose(lerp(1.5, 0, q), 0, lerp(3, 0, q)); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 2.4, 6.2], [0, 2.5, 6.4], p), [0, 0.1, 0], 0, 48);
  } },
  { name: "tries", from: a(44), to: a(51), world: "round", draw: (w, s, p, T) => {
    w.b1.m.visible = w.b2.m.visible = false; w.splash.group.visible = false; put(w.man.group, [-2.0, -0.07, -1.7], 0.9); w.man.idle(T); const f = T * 30, k = [[a(44), HP, 0], [a(46), 0.95, 0.7], [a(48), HP, PI / 3], [a(49) + 6, HP, 1.9]]; let i = 0; k.forEach((q, j) => { if (f >= q[0]) i = j; }); const c = k[i], pr = i ? k[i - 1] : [0, 0, 0], q = ramp(f, c[0], c[0] + 8), hit = clamp((f - c[0] - 8) / 6), rest = 0.37 * Math.sin(c[1]) ** 2 + 0.02, y = q < 1 ? lerp(0.4, 1.55, q) : 1.55 - (1.55 - rest) * hit * hit + Math.abs(Math.sin((f - c[0] - 14) * 0.7)) * 0.12 * clamp(1 - (f - c[0] - 14) / 10) * (hit >= 1 ? 1 : 0); w.pose(y, lerp(pr[1], c[1], q), lerp(pr[2], c[2], q)); w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.5, 2.6, 6.2], [-2.3, 2.9, 6.2], p), [0, 0.15, 0], 0, 48);
  } },
  { name: "width", from: a(51), to: a(55), world: "round", draw: (w, s, p, T) => {
    w.b1.m.visible = false; w.splash.group.visible = false; put(w.man.group, [-2.2, -0.07, -2.3], 0.6); w.man.idle(T); w.pose(0, 0, 0); const q = p * PI * 1.5; w.b2.set([-Math.cos(q), 0.16, -Math.sin(q)], [Math.cos(q), 0.16, Math.sin(q)], 1); w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 5.4, 4.2], [-0.4, 5.0, 3.9], p), [0, -0.6, 0], 0, 46); return [{ text: "Har taraf 1", at: [0, 0.2, 1.5], show: ramp(p, 0.05, 0.15), size: 56, color: "#ffd21f" }];
  } },
  { name: "jump", from: a(55), to: a(64), world: "round", draw: (w, s, p, T) => {
    w.b1.m.visible = w.b2.m.visible = false; w.splash.group.visible = false; w.pose(0, 0, 0); const j = Math.abs(Math.sin(T * 5.2)); w.man.group.userData.y = 0.08; put(w.man.group, [0, 0.08 + j * 0.5, 0], Math.sin(T * 1.3) * 0.5); w.man.armL.rotation.set(-2.6 * j, 0, 0); w.man.armR.rotation.set(-2.6 * j, 0, 0); w.man.legL.rotation.x = -0.5 * j; w.man.legR.rotation.x = 0.4 * j; w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 2.0, 6.6], [2.4, 1.9, 7.0], p), [0, 0.95, 0], j < 0.12 ? 0.008 * Math.sin(T * 70) : 0, 48);
  } },
  { name: "shape", from: a(64), to: END, world: "shape", draw: (w, s, p, T) => {
    const q = -(T * 1.9), run = 1 * -q; [0, 1].forEach((i) => { const g = q + i * 0.6, y = drop(2, g); w.tris[i].position.set(((run + 0) % 1) * 0 + (i ? 1.55 : -1.55), y, 0); w.tris[i].rotation.z = g; }); w.plank.position.set(Math.sin(T * 1.1) * 0.35, 2.11, 0); w.car.position.set(w.plank.position.x, 2.27, 0); w.car.rotation.y = HP; w.stage.follow([0, 1, 0]); w.stage.look(mix3([-3.6, 2.6, 12.4], [2.8, 3.2, 11.6], smooth(p)), [0, 0.95, 0], 0, 48);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d2-gol-dhakkan/vo.wav" worlds={worlds} shots={shots} flashes={[a(40) + 5, a(63)]} keywords={["gol", "Chaukor", "ludhkaana", "wajah", "tirchha", "lamba", "andar", "barabar", "nahi", "girta", "Kaunsa"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="clang" at={a(7) + 5} volume={0.4} /><Sfx name="whoosh" at={a(10)} /><Sfx name="riser" at={a(16)} volume={0.35} /><Sfx name="whoosh" at={a(24)} /><Sfx name="dhol" at={a(29)} /><Sfx name="whoosh" at={a(38)} /><Sfx name="boom" at={a(40) + 5} /><Sfx name="clang" at={a(41) + 14} volume={0.45} />{[44, 46, 48].map((n) => <Sfx key={n} name="clang" at={a(n) + 13} volume={0.4} />)}<Sfx name="clang" at={a(49) + 19} volume={0.4} /><Sfx name="whoosh" at={a(51)} /><Sfx name="boom" at={a(63)} /><Sfx name="whoosh" at={a(64)} /><Sfx name="riser" at={a(72)} volume={0.3} />
    </>}>
    <Big from={0} to={a(7)} text="Dhakkan *gol*|hi kyun?" size={112} />
    <Big from={a(7)} to={a(10)} text="*Chaukor*|kyun nahi?" size={112} />
    <Big from={a(10)} to={a(16)} text="Ludhkana *aasaan?*" size={92} />
    <Big from={a(16)} to={a(22)} text="*Badi wajah* aur hai" size={92} />
    <Big from={a(22)} to={a(27)} text="Chaukor ko *tirchha*" size={92} />
    <Big from={a(27)} to={a(35)} text="Kona *lamba* hai" size={102} />
    <Big from={a(38)} to={a(41)} text="*Andar gaya!*" size={122} color="#ff6a4a" />
    <Big from={a(41)} to={a(44)} text="Ab *gol*" size={122} />
    <Big from={a(44)} to={a(51)} text="Kaise bhi *ghumao*" size={98} />
    <Big from={a(51)} to={a(55)} text="Chaudaai *barabar*" size={98} />
    <Big from={a(55)} to={a(64)} text="Gir hi *nahi* sakta!" size={98} />
    <Big from={a(64)} to={a(75)} text="Gol nahi…|phir bhi *nahi girta*" size={96} />
    <Big from={a(75)} to={END} text="Iska *naam?*" size={124} />
  </WorldReel>
);
