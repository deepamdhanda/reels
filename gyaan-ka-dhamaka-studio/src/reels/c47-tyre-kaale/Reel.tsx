// 3D explainer: why tyres are black (plain rubber wears fast; carbon black toughens it and helps against UV).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { carGeo } from "../../world3d/city";
import { at as put, ball, box, clamp, cyl, glow, ground, lerp, mesh, mix3, P, puffs, ramp, rng, smooth, stage, THREE, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c47-tyre-kaale/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.39);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;

/** A tyre of outer radius 1, axle along z, with its rim. spin() rolls it; crack(0..1) draws sun cracks. */
const tyre = (white = false) => {
  const body = white ? "#f3ecda" : "#26262d", tread = white ? "#d9cfb6" : "#17171c";
  const profile = [[0.62, -0.25], [0.74, -0.33], [0.9, -0.32], [0.99, -0.23], [0.99, 0.23], [0.9, 0.32], [0.74, 0.33], [0.62, 0.25]].map(([r, y]) => new THREE.Vector2(r, y));
  const group = new THREE.Group(), wheel = new THREE.Group(); group.add(wheel);
  const rubber = mesh([P(new THREE.LatheGeometry(profile, 40), body, [0, 0, 0], [HP, 0, 0]), ...[-0.34, 0.34].map((z) => P(new THREE.TorusGeometry(0.79, 0.014, 4, 40), tread, [0, 0, z]))], { double: true });
  const blocks = new THREE.Group();
  blocks.add(mesh(Array.from({ length: 30 }, (_, i) => { const q = (i / 30) * PI * 2; return [-0.12, 0.12].map((z) => P(box(0.1, 0.13, 0.2), tread, [Math.cos(q + z * 0.3) * 1.015, Math.sin(q + z * 0.3) * 1.015, z], [0, 0, q + HP])); }).flat()));
  const rim = mesh([P(cyl(0.63, 0.63, 0.34, 30), "#8d96a3", [0, 0, 0], [HP, 0, 0]), P(new THREE.TorusGeometry(0.57, 0.05, 6, 32), "#e4e9ef", [0, 0, 0.19]), P(cyl(0.17, 0.17, 0.46, 14), "#f2b632", [0, 0, 0], [HP, 0, 0]), ...[0, 1, 2, 3, 4].map((i) => { const q = (i / 5) * PI * 2; return P(box(0.13, 0.52, 0.06), "#e4e9ef", [-Math.sin(q) * 0.3, Math.cos(q) * 0.3, 0.19], [0, 0, q]); })]);
  wheel.add(rubber, blocks, rim);
  const r = rng(9), cracks = Array.from({ length: 16 }, (_, i) => { const q = (i / 16) * PI * 2 + r() * 0.2, g = new THREE.Group(); g.add(mesh([0, 1, 2].map((k) => P(box(0.13, 0.03, 0.02), "#4a3220", [0.69 + k * 0.1, (k % 2 ? 0.035 : -0.035), 0.355], [0, 0, k % 2 ? -0.6 : 0.6])), { shadow: false })); g.rotation.z = q; wheel.add(g); return g; });
  const spin = (q: number) => { wheel.rotation.z = q; };
  const crack = (k: number) => cracks.forEach((c, i) => { c.visible = k * 16 > i; });
  crack(0);
  return { group, wheel, blocks, spin, crack };
};
const place = (ty: ReturnType<typeof tyre>, p: V3, s = 1, ry = 0) => { put(ty.group, p, ry, s); ty.group.visible = true; };

const sky = (top: string, mid: string, low: string) => stage({ sky: [top, mid, low], fog: [low, 26, 80], sun: [-7, 13, 10], sunColor: "#fff3d6", sunPower: 2.7, ambient: "#eef5ff", groundLight: "#9a7a5a", ambientPower: 1.7, shadow: 11 });

const worlds: Worlds = {
  road: () => {
    const S = sky("#1b5fb0", "#6ab6ee", "#ffe2b0");
    S.add(ground(200, 200, 50, ["#8fae5a", "#86a552", "#98b763"], { bump: 0.05 }));
    S.add(mesh([P(box(7, 0.1, 160), "#8b8f9c", [0, 0.06, -40]), ...Array.from({ length: 30 }, (_, i) => P(box(0.18, 0.02, 2), "#f4f1e6", [-1.9, 0.12, 30 - i * 5])), ...[-3.6, 3.6].map((x) => P(box(0.35, 0.2, 160), "#f2b632", [x, 0.12, -40]))]));
    // the expansion joint teased for the next reel
    const joint = new THREE.Group(); joint.add(mesh([P(box(7, 0.03, 0.55), "#15151a", [0, 0.13, 0]), ...[-0.36, 0.36].map((z) => P(box(7, 0.06, 0.18), "#e4e9ef", [0, 0.14, z])), ...Array.from({ length: 15 }, (_, i) => P(box(0.22, 0.07, 0.3), "#e4e9ef", [-3.2 + i * 0.46, 0.14, i % 2 ? 0.14 : -0.14]))])); S.add(joint);
    const r = rng(5);
    for (let i = 0; i < 34; i++) S.add(put(mesh(treeGeo(i)), [(i % 2 ? 1 : -1) * (6 + r() * 14), 0, 8 - r() * 70], r() * 6, 0.9 + r() * 0.6));
    const car = mesh(carGeo("#e0452f")); S.add(car);
    const big = tyre(), white = tyre(true); S.add(big.group, white.group);
    const mud = new THREE.Group(); S.add(mud);
    const blobs = Array.from({ length: 26 }, (_, i) => { const q = r() * PI * 2, d = 0.62 + r() * 0.42, m = mesh(P(ball(0.07 + r() * 0.1, 0), i % 2 ? "#8a5a2e" : "#a8743c"), { shadow: false }); mud.add(m); return { m, x: Math.cos(q) * d, y: Math.sin(q) * d, o: r() }; });
    return { stage: S, car, big, white, mud, blobs, joint };
  },
  grove: () => {
    const S = sky("#1d6a70", "#7fcfc0", "#e9f6c9");
    S.add(ground(120, 120, 40, ["#6f9a45", "#66903f", "#7ba74e"], { bump: 0.08 }));
    const r = rng(12);
    for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 34, z = -3 - r() * 30; S.add(mesh([P(cyl(0.16, 0.22, 7, 7), "#b9a183", [x, 3.5, z]), ...[0, 1, 2].map((k) => P(ball(0.9, 1), k % 2 ? "#3f8f3f" : "#58a844", [x + (r() - 0.5), 6.6 + r(), z + (r() - 0.5)]))])); }
    // the tapped trunk, its slanting cut, a spout and a bowl of milky latex
    S.add(mesh([P(cyl(0.62, 0.74, 9, 14), "#a98b6b", [0, 4.5, 0]), ...Array.from({ length: 15 }, (_, i) => { const q = 0.85 - i * 0.1, y = 3.1 - i * 0.085, rr = 0.74 - (y / 9) * 0.12; return [P(box(0.11, 0.27, 0.07), "#6f5236", [Math.sin(q) * rr, y, Math.cos(q) * rr], [0, q, 0]), P(box(0.11, 0.08, 0.09), "#fffdf4", [Math.sin(q) * (rr + 0.02), y - 0.06, Math.cos(q) * (rr + 0.02)], [0, q, 0])]; }).flat(), P(box(0.1, 0.1, 0.5), "#8a8f98", [-0.42, 1.82, 0.78], [0.3, -0.5, 0])]));
    S.add(mesh([P(new THREE.CylinderGeometry(0.62, 0.4, 0.55, 20, 1, true), "#7a4a28", [-0.42, 0.68, 1.15]), P(cyl(0.4, 0.4, 0.06, 20), "#7a4a28", [-0.42, 0.42, 1.15]), P(box(0.12, 0.42, 0.12), "#6b4423", [-0.42, 0.2, 1.15])], { double: true }));
    const milk = mesh(P(cyl(0.55, 0.55, 0.05, 20), "#fffdf4", [0, 0, 0]), { shadow: false }); S.add(milk);
    const drops = Array.from({ length: 6 }, () => { const m = mesh(P(ball(0.075, 1), "#fffdf4", [0, 0, 0], [0, 0, 0], [1, 1.35, 1]), { shadow: false }); S.add(m); return m; });
    return { stage: S, milk, drops };
  },
  mix: () => {
    const S = sky("#3a2468", "#8a62c0", "#ffc9a0");
    S.add(mesh([P(box(80, 0.4, 60), "#c9a27a", [0, -0.2, 0])]));
    S.add(mesh([P(new THREE.CylinderGeometry(1.65, 1.35, 1.5, 28, 1, true), "#3d8fb8", [0, 0.85, 0]), P(new THREE.TorusGeometry(1.65, 0.09, 6, 36), "#f2b632", [0, 1.6, 0], [HP, 0, 0]), P(cyl(1.35, 1.35, 0.1, 28), "#2f6f90", [0, 0.1, 0])], { double: true }));
    const M = new THREE.MeshLambertMaterial({ color: "#fbf4e2", flatShading: true });
    const dough = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.5, 0.3, 28), M); dough.position.y = 1.32; S.add(dough);
    const lumps = Array.from({ length: 14 }, (_, i) => { const r = rng(30 + i), m = new THREE.Mesh(ball(0.25 + r() * 0.2, 1), M); const q = r() * 6.28, d = r() * 1.2; m.position.set(Math.cos(q) * d, 1.42, Math.sin(q) * d); m.castShadow = true; S.add(m); return m; });
    const hopper = mesh([P(new THREE.CylinderGeometry(0.85, 0.24, 1.1, 16), "#e8622c", [0, 0, 0]), P(new THREE.TorusGeometry(0.85, 0.07, 6, 24), "#f2b632", [0, 0.55, 0], [HP, 0, 0]), P(ball(0.6, 1), "#1b1b20", [0, 0.5, 0], [0, 0, 0], [1.2, 0.5, 1.2])]); hopper.position.set(0, 4.0, 0); S.add(hopper);
    const rr = rng(8), grains = Array.from({ length: 130 }, () => { const m = mesh(P(ball(0.05 + rr() * 0.05, 0), "#1b1b20"), { shadow: false }); S.add(m); return { m, o: rr(), x: (rr() - 0.5), z: (rr() - 0.5) }; });
    // magnified view: rubber chains with fine carbon grains clinging to them
    const micro = new THREE.Group(); micro.position.set(20, 1.6, 0); S.add(micro);
    const soot: { m: THREE.Mesh; p: V3; from: V3 }[] = [];
    for (let k = 0; k < 6; k++) { const y = -2 + k * 0.8, pts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(-2.4 + i * 0.6, y + Math.sin(i * 1.7 + k * 2) * 0.33, Math.cos(i * 1.3 + k) * 0.35)), curve = new THREE.CatmullRomCurve3(pts); micro.add(mesh(P(new THREE.TubeGeometry(curve, 60, 0.07, 6, false), "#fff3d0"), { shadow: false }));
      for (let i = 0; i < 9; i++) { const v = curve.getPoint((i + 0.5) / 9), m = mesh([P(ball(0.17, 0), "#1b1b20"), P(ball(0.11, 0), "#2c2c34", [0.13, 0.08, 0.05]), P(ball(0.1, 0), "#1b1b20", [-0.11, -0.07, 0.06])], { shadow: false }); micro.add(m); soot.push({ m, p: [v.x, v.y, v.z + 0.05], from: [v.x + (rr() - 0.5) * 3, v.y + (rr() - 0.5) * 3 + 1.5, v.z + rr() * 2] }); } }
    return { stage: S, M, lumps, dough, hopper, grains, soot };
  },
  test: () => {
    const S = sky("#123a78", "#3f86c8", "#cfeaf6");
    S.add(mesh([P(box(80, 0.4, 60), "#d8d2c2", [0, -0.2, 0]), ...Array.from({ length: 17 }, (_, i) => P(box(0.05, 0.02, 40), "#bdb6a4", [-16 + i * 2, 0.01, 0]))]));
    const white = tyre(true), black = tyre(); S.add(white.group, black.group);
    const belt = mesh([P(box(6, 0.3, 1.6), "#4a4f5c", [0, 0, 0])]), stripes = Array.from({ length: 9 }, () => mesh(P(box(0.18, 0.04, 1.6), "#f2b632"), { shadow: false })); S.add(belt, ...stripes);
    const dust = puffs(18, "#fbf4e2", { spread: 0.9, rise: 1.2, size: 0.28, life: 0.9, drift: [2, 0, 0], opacity: 0.9 }); S.add(dust.group);
    const block = (c: string) => mesh([P(box(1.1, 0.27, 0.8), c), P(box(1.14, 0.05, 0.84), "#ffffff", [0, 0.13, 0])]);
    const one = block("#ff7a2a"), ten = Array.from({ length: 10 }, () => block("#ffc62a")); S.add(one, ...ten);
    const sun = new THREE.Mesh(ball(0.8, 2), glow("#ffd93a")); S.add(sun);
    const rays = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(box(0.08, 1, 0.08), glow("#b45cff")); S.add(m); return m; });
    return { stage: S, white, black, belt, stripes, dust, one, ten, sun, rays };
  },
};

const hideTest = (w: any) => { w.belt.visible = false; w.stripes.forEach((m: THREE.Mesh) => (m.visible = false)); w.dust.group.visible = false; w.one.visible = false; w.ten.forEach((m: THREE.Mesh) => (m.visible = false)); w.sun.visible = false; w.rays.forEach((m: THREE.Mesh) => (m.visible = false)); };

/** The first picture: one big black tyre on a sunny road, a car behind it. */
const hero = (w: any, T: number) => { place(w.big, [0, 1.19, 0], 1.08, -0.35); w.big.spin(-T * 0.9); w.white.group.visible = false; w.joint.position.set(0, 0, -60); w.mud.visible = false; put(w.car, [1.7, 0.1, -9], -0.25); w.stage.follow([0, 0, 0]); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "road", draw: (w, s, p, T) => {
    hero(w, T); w.stage.look(mix3([-1.7, 1.9, 7.2], [-0.4, 1.7, 6.2], smooth(p)), [0, 1.55, 0], 0, 46);
  } },
  { name: "mud", from: a(5), to: a(11), world: "road", draw: (w, s, p, T) => {
    hero(w, T); const f = T * 30, clean = ramp(f, a(10), a(10) + 6); w.big.spin(-a(5) * 0.03); w.mud.visible = true; w.mud.position.set(0, 1.19, 0); w.mud.rotation.y = -0.35;
    w.blobs.forEach((b: any) => { const k = ramp(f, a(5) + b.o * 26, a(5) + b.o * 26 + 7); b.m.position.set(b.x * 1.08 * lerp(2.6, 1, k) + clean * b.x * 3, b.y * 1.08 * lerp(2.2, 1, k) - clean * (1 + b.o * 2), lerp(3, 0.42, k) + clean); b.m.scale.set(1, 1, 0.45); b.m.visible = k > 0.02 && clean < 0.98; });
    w.stage.look(mix3([1.6, 2.0, 6.6], [0.3, 1.7, 6.0], smooth(p)), [0, 1.5, 0], 0, 46);
  } },
  { name: "latex", from: a(11), to: a(20), world: "grove", draw: (w, s, p, T) => {
    w.milk.position.set(-0.42, lerp(0.66, 0.88, p), 1.15); w.drops.forEach((m: THREE.Mesh, i: number) => { const k = (T * 1.5 + i / 6) % 1; m.position.set(-0.42, lerp(1.72, 0.9, k * k), 1.02 + k * 0.1); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.3, 2.6, 7.2], [0.5, 1.9, 5.6], smooth(p)), mix3([-0.2, 1.8, 0], [-0.3, 1.5, 0.6], p), 0, 46);
    return [{ text: "Rubber ka doodh", at: [0.45, 1.3, 1.2], show: ramp(s, 0.6, 0.9), size: 60, color: "#ffe08a" }];
  } },
  { name: "wear", from: a(20), to: a(27), world: "test", draw: (w, s, p, T) => {
    hideTest(w); w.black.group.visible = false; place(w.white, [0, 1.55, 0], 1.15); w.white.spin(-T * 7); w.white.crack(0);
    const k = ramp(p, 0.15, 0.9); w.white.blocks.scale.set(lerp(1, 0.91, k), lerp(1, 0.91, k), 1);
    w.belt.visible = true; w.belt.position.set(0, 0.2, 0); w.stripes.forEach((m: THREE.Mesh, i: number) => { m.visible = true; m.position.set(((i * 0.67 + T * 7) % 6) - 3, 0.37, 0); });
    w.dust.group.visible = true; w.dust.group.position.set(0.35, 0.4, 0.4); w.dust.tick(T, 1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 2.6, 7.4], [0.6, 2.0, 6.4], smooth(p)), [0, 1.45, 0], 0, 46);
  } },
  { name: "pour", from: a(27), to: a(33), world: "mix", draw: (w, s, p, T) => {
    const k = ramp(p, 0.15, 0.95); w.M.color.set("#fbf4e2").lerp(new THREE.Color("#26262d"), k);
    w.hopper.rotation.z = Math.sin(T * 14) * 0.03; w.grains.forEach((g: any) => { const q = (T * 1.4 + g.o) % 1; g.m.visible = true; g.m.position.set(g.x * (0.3 + q * 0.7), lerp(3.45, 1.45, q * q), g.z * (0.3 + q * 0.7)); });
    w.lumps.forEach((m: THREE.Mesh, i: number) => { m.position.y = 1.42 + Math.sin(T * 5 + i) * 0.07; });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-3.4, 4.4, 8.6], [1.4, 4.2, 8.0], smooth(p)), [0, 2.0, 0], 0, 46);
  } },
  { name: "micro", from: a(33), to: a(36), world: "mix", draw: (w, s, p, T) => {
    w.soot.forEach((q: any, i: number) => { const k = ramp(p, (i % 9) * 0.02, 0.55 + (i % 9) * 0.02); q.m.position.set(...mix3(q.from, q.p, k)); q.m.rotation.set(T + i, T * 0.7, 0); });
    w.stage.follow([20, 0, 0]); w.stage.look(mix3([21.6, 2.2, 10.2], [19.4, 1.8, 8.6], p), [20, 2.0, 0], 0, 46);
  } },
  { name: "ten", from: a(36), to: a(46), world: "test", draw: (w, s, p, T) => {
    hideTest(w); w.white.blocks.scale.set(1, 1, 1); w.white.crack(0); place(w.white, [-1.05, 0.8, 0.5], 0.72); w.white.spin(0); place(w.black, [1.05, 0.8, 0.5], 0.72); w.black.spin(0); w.black.crack(0);
    w.one.visible = true; w.one.position.set(-1.05, 1.72, 0.3);
    const f = T * 30; w.ten.forEach((m: THREE.Mesh, i: number) => { const at = a(37) + i * ((a(41) - a(37)) / 10), k = ramp(f, at, at + 6); m.visible = k > 0.01; m.position.set(1.05, 1.72 + i * 0.31 + (1 - k) * 0.35, 0.3); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 3.4, 11.8], [1.0, 3.2, 11.2], smooth(p)), [0, 2.35, 0], 0, 46);
    return [{ text: "Saada: 1", at: [-1.05, 0.8, 1.3], show: ramp(s, 0.3, 0.6), size: 58 }, { text: "Carbon: 10", at: [1.05, 0.8, 1.3],show: ramp(f, a(41), a(41) + 6), size: 58, color: "#ffd21f" }];
  } },
  { name: "uv", from: a(46), to: a(57), world: "test", draw: (w, s, p, T) => {
    hideTest(w); w.white.blocks.scale.set(1, 1, 1); place(w.white, [-1.12, 1.05, 0]); place(w.black, [1.12, 1.05, 0]); w.white.spin(0); w.black.spin(0); w.white.crack(ramp(p, 0.25, 0.85)); w.black.crack(0);
    w.sun.visible = true; w.sun.position.set(0, 5.2, -1.5); w.sun.scale.setScalar(1 + Math.sin(T * 5) * 0.06);
    w.rays.forEach((m: THREE.Mesh, i: number) => { const x = (i < 4 ? -1.12 : 1.12) + ((i % 4) - 1.5) * 0.4, from = new THREE.Vector3(x * 0.25, 4.5, -1), to = new THREE.Vector3(x, 2.0, 0.2), k = (T * 1.6 + i * 0.27) % 1; m.visible = true; m.position.copy(from).lerp(to, k); m.scale.set(1, 0.55, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.9, 2.6, 11.4], [-0.5, 2.3, 10.2], smooth(p)), [0, 2.15, 0], 0, 46);
    return [{ text: "UV kirnein", at: [0, 3.55, 0], show: ramp(s, 0.4, 0.7), size: 54, color: "#e2b8ff" }, { text: "Daraarein", at: [-1.12, 2.45, 0.3], show: ramp(p, 0.45, 0.55), size: 56 }, { text: "Kaala", at: [1.12, 2.45, 0.3],show: ramp(p, 0.45, 0.55), size: 56, color: "#ffd21f" }];
  } },
  { name: "ask", from: a(57), to: a(64), world: "road", draw: (w, s, p, T) => {
    hero(w, T); put(w.car, [2.4, 0.1, -14], -0.25); place(w.white, [-1.12, 1.1, 0]); place(w.big, [1.12, 1.1, 0]); w.white.spin(T * 0.8); w.big.spin(-T * 0.8);
    w.stage.look(mix3([-1.6, 2.6, 10.6], [1.4, 2.2, 9.8], smooth(p)), [0, 1.5, 0], 0, 46);
  } },
  { name: "next", from: a(64), to: END, world: "road", draw: (w, s, p, T) => {
    hero(w, T); w.joint.position.set(0, 0, 1.7); put(w.car, [1.7, 0.1, lerp(-4, -9, p)], -0.25 * p);
    const k = ramp(p, 0.55, 1); w.stage.look(mix3(mix3([3.4, 5.2, 8.6], [1.2, 3.8, 8], smooth(p)), [-1.7, 1.9, 7.2], k), mix3([0, 0.7, 0.8], [0, 1.55, 0], k), 0, 46);
    return [{ text: "Gap", at: [-0.7, 0.15, 2.5], show: ramp(s, 0.2, 0.5) * (1 - k), size: 60, color: "#ffd21f" }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c47-tyre-kaale/vo.wav" worlds={worlds} shots={shots} flashes={[a(10)]} keywords={["kaale", "Nahi!", "safed", "carbon", "black", "kaalikh", "das", "guna", "UV", "gap"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(5)} /><Sfx name="boom" at={a(10)} volume={0.45} /><Sfx name="whoosh" at={a(11)} /><Sfx name="whoosh" at={a(20)} /><Sfx name="riser" at={a(27)} volume={0.3} /><Sfx name="whoosh" at={a(33)} /><Sfx name="dhol" at={a(36)} volume={0.35} /><Sfx name="clang" at={a(41)} volume={0.35} /><Sfx name="whoosh" at={a(46)} /><Sfx name="whoosh" at={a(57)} /><Sfx name="whoosh" at={a(64)} />
    </>}>
    <Big from={0} to={a(5)} text="Tyre *kaale*|hi kyun?" size={116} />
    <Big from={a(5)} to={a(10)} text="Gandagi|*chhupane?*" size={112} />
    <Big from={a(10)} to={a(11)} text="*Nahi!*" size={150} color="#ff6a4a" />
    <Big from={a(11)} to={a(20)} text="Rubber asal mein|*safed!*" size={96} />
    <Big from={a(20)} to={a(27)} text="Saada rubber|*jaldi ghista*" size={100} />
    <Big from={a(27)} to={a(33)} text="Milao|*carbon black*" size={104} />
    <Big from={a(33)} to={a(36)} text="Baareek *kaalikh*" size={96} />
    <Big from={a(36)} to={a(46)} text="Ghisaav sehna|*10 guna*" size={100} />
    <Big from={a(46)} to={a(57)} text="Dhoop se bhi|*bachaav*" size={100} />
    <Big from={a(57)} to={a(64)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(64)} to={END} text="Kal: pul mein|*gap kyun?*" size={100} />
  </WorldReel>
);
