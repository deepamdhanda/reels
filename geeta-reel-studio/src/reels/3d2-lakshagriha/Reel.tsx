// 3D story reel: the house of lac and the tunnel that saved the Pandavas. No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, crowd, cyl, fire, flag, ground, lerp, mat, mesh, mix3, P, palmGeo, person, puffs, ramp, rng, rockGeo, smooth, stage, THREE, torus, treeGeo, water, type Look, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d2-lakshagriha/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.38);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;

const YUD: Look = { cloth: "#f4ead2", armour: "#e8dcc0", trim: "#d9a02b", crown: true, beard: "#2a1a12" };
const BHIM: Look = { skin: "#cf9060", cloth: "#8c2f22", bare: true, trim: "#d9a02b", crown: true, torch: true, hair: "#1d120c" };
const FAM: Look[] = [{ ...BHIM }, YUD, { woman: true, cloth: "#f1e4c8", top: "#d9b26a" }, { cloth: "#f3c04a", armour: "#d98a1f", crown: true }, { cloth: "#4b8f5a", armour: "#6fb27c", crown: true }, { cloth: "#3f6fb5", armour: "#6a97d6", crown: true }];

const palace = () => {
  const L = "#a5402a", D = "#7f2d20", G = "#e3aa3a", parts: THREE.BufferGeometry[] = [];
  parts.push(P(box(17, 0.8, 11.5), "#c49a6a", [0, 0.4, 0]), P(box(18, 0.3, 12.5), "#a87f52", [0, 0.15, 0]));
  parts.push(P(box(14, 4, 8), L, [0, 2.8, -0.6]), P(box(15.6, 0.45, 10.4), G, [0, 5.0, 0]), P(box(15, 0.3, 9.8), D, [0, 5.35, 0]));
  for (let i = 0; i < 7; i++) parts.push(P(cyl(0.26, 0.32, 4, 8), "#d9693f", [-6.9 + i * 2.3, 2.8, 4.4]), P(box(0.8, 0.3, 0.8), G, [-6.9 + i * 2.3, 4.75, 4.4]), P(box(0.8, 0.3, 0.8), G, [-6.9 + i * 2.3, 0.95, 4.4]));
  parts.push(P(box(8.6, 3.2, 5.6), L, [0, 7.0, -0.6]), P(box(9.8, 0.4, 6.8), G, [0, 8.75, -0.6]));
  for (let i = 0; i < 4; i++) parts.push(P(cyl(0.2, 0.24, 3.1, 8), "#d9693f", [-3.9 + i * 2.6, 7.0, 2.6]));
  const dome = (x: number, y: number, z: number, r: number) => parts.push(P(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), D, [x, y + r * 0.2, z], [0, 0, 0], [1, 1.15, 1]), P(cyl(r * 1.08, r * 1.08, 0.2, 10), G, [x, y, z]), P(new THREE.ConeGeometry(r * 0.13, r * 0.9, 6), "#ffd35c", [x, y + r * 1.7, z]), P(ball(r * 0.14, 1), "#ffd35c", [x, y + r * 1.35, z]));
  dome(0, 9.0, -0.6, 2.1); dome(-6.2, 5.6, 2.6, 1.15); dome(6.2, 5.6, 2.6, 1.15); dome(-6.2, 5.6, -3.4, 1.15); dome(6.2, 5.6, -3.4, 1.15);
  const g = new THREE.Group(); g.add(mesh(parts));
  const win = new THREE.MeshBasicMaterial({ color: "#ffcf6b" });
  for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) g.add(put(new THREE.Mesh(box(0.95, 1.6, 0.1), win), [-5.75 + i * 2.3, 2.9, 3.44]));
  for (let i = 0; i < 3; i++) g.add(put(new THREE.Mesh(box(0.85, 1.4, 0.1), win), [-2.6 + i * 2.6, 7.1, 2.24]));
  g.add(put(new THREE.Mesh(box(2.0, 2.9, 0.1), new THREE.MeshBasicMaterial({ color: "#5a1d10" })), [0, 2.25, 3.44]));
  return { g, win };
};

const worlds: Worlds = {
  land: () => {
    const S = stage({ sky: ["#1b1740", "#6b3a6e", "#f08a4b"], fog: ["#8a4d63", 70, 210], sun: [-18, 22, 26], sunColor: "#ffcf9a", sunPower: 2.3, ambient: "#c9b4ff", groundLight: "#6a4a3a", ambientPower: 1.35, shadow: 26 });
    const soil = ["#8a5a3a", "#7c4f33", "#94633f", "#845538"], r = rng(8);
    // the earth is cut open at the front, with the tunnel showing
    const soilBox = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) => P(box(x1 - x0, y1 - y0, z1 - z0), c, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    const E: THREE.BufferGeometry[] = [soilBox(-32, 60, -26, -0.02, -14, 6.4, "#4a2d20")];
    const strata: [number, number, string][] = [[-0.5, 0, "#6d8a3c"], [-1.7, -0.5, soil[0]], [-3.6, -1.7, soil[1]], [-6, -3.6, soil[2]], [-9, -6, soil[1]], [-13, -9, "#6f4630"], [-26, -13, "#5d3a28"]];
    for (const [y0, y1, c] of strata) { if (y0 >= -3.6) E.push(soilBox(-32, -1.2, y0, y1, 6.4, 9, c)); if (y1 <= -6) E.push(soilBox(-32, 1.2, y0, y1, 6.4, 9, c)); E.push(soilBox(1.2, 60, y0, y1, 6.4, 9, c)); }
    S.add(mesh(E));
    const cover = mesh(strata.map(([y0, y1, c]) => soilBox(-32, 1.4, y0, y1, 8.9, 9.02, c))); S.add(cover);
    for (let i = 0; i < 70; i++) { const x = -31 + r() * 70, y = -1 - r() * 13; if (x < 2 && y > -6.6 && y < -3) continue; const s = 0.12 + r() * 0.34; const m = mesh(rockGeo(i, i % 2 ? "#a98467" : "#5e3d2c")); m.position.set(x, y, 8.95); m.scale.set(s, s, 0.12); S.add(m); }
    S.add(put(ground(92, 24, 34, ["#6f8f3e", "#7b9a45", "#688639"], { bump: 0.12 }), [14, 0.02, -3]));
    S.add(put(ground(320, 180, 40, ["#5d7a3b", "#66833f", "#54713a"], { bump: 0.5 }), [128, -0.6, -104]));
    const far = put(ground(150, 200, 26, ["#5b7a42", "#6a8747"], { bump: 1.2 }), [-150, -3.5, -40]); S.add(far);
    const river = water(46, 150, 26, "#2f7fae", { amp: 0.16 }); river.mesh.position.set(-55, -5.9, -20); S.add(river.mesh);
    for (let i = 0; i < 26; i++) { const x = (r() < 0.5 ? -29 + r() * 17 : 13 + r() * 40), z = -13 + r() * 14; S.add(put(mesh(i % 3 ? treeGeo(i, "#3f7a3a") : palmGeo(i)), [x, 0, z], r() * 6, 0.9 + r() * 0.8)); }
    for (let i = 0; i < 40; i++) S.add(put(mesh(treeGeo(i + 50, "#355f38"), { shadow: false }), [-25 + r() * 130, -0.5, -22 - r() * 60], r() * 6, 1.6 + r() * 1.6));
    const pal = palace(); pal.g.position.set(0, 0, 0.4); S.add(pal.g);
    const flagA = flag(2.2, 1.2, "#ff8a1f", 4); flagA.group.position.set(0, 11.6, -0.2); S.add(flagA.group);
    const burnt = new THREE.Group(); { const b: THREE.BufferGeometry[] = [P(box(17, 0.8, 11.5), "#3b302b", [0, 0.4, 0])]; for (let i = 0; i < 16; i++) b.push(P(box(0.45, 1 + r() * 4, 0.45), i % 2 ? "#1f1815" : "#2c211c", [-7.5 + r() * 15, 1.4 + r(), -4 + r() * 8], [(r() - 0.5) * 0.7, r(), (r() - 0.5) * 0.7])); for (let i = 0; i < 18; i++) b.push(P(ball(0.6 + r() * 0.7, 0), i % 3 ? "#2a211d" : "#473a33", [-7.5 + r() * 15, 0.9, -4 + r() * 8.5])); burnt.add(mesh(b)); } S.add(burnt);
    const fires = ([[-5, 1, 4.8, 3.2, 3.6], [0, 1, 5.0, 3.4, 4.4], [5, 1, 4.8, 3.2, 3.6], [-6, 5.3, 2.6, 3, 4.6], [6, 5.3, 2.6, 3, 4.6], [0, 8.7, 1.0, 5.5, 6.5], [-3, 5.2, 3.6, 3.4, 4.6], [3, 5.2, 3.6, 3.4, 4.6]] as const).map(([x, y, z, w, h], i) => { const f = fire(16, w, 1.4, h, i + 3); f.group.position.set(x, y, z); S.add(f.group); return f; });
    const smoke = puffs(26, "#3a3038", { spread: 7, rise: 15, size: 2.6, life: 4, opacity: 0.6, drift: [5, 0, -3] }); smoke.group.position.set(0, 9, 0); S.add(smoke.group);
    const glowL = new THREE.PointLight("#ff7a2a", 0, 22, 1.2); glowL.position.set(0, 9, 9); S.add(glowL);
    const setFire = (T: number, k: number) => { fires.forEach((f, i) => f.tick(T, ramp(k * 8 - i * 0.7, 0, 1.6))); smoke.group.visible = k > 0.05; smoke.tick(T, k); glowL.intensity = k * (420 + 90 * Math.sin(T * 13) + 60 * Math.sin(T * 21)); };
    // loose earth that the miner removes
    const N = 330, plug = crowd(rockGeo(3, "#7c4f33"), N); S.add(plug.mesh); const pr = Array.from({ length: N }, () => [r(), r(), r(), r()]);
    const dig = (x: number) => pr.forEach(([q, y, z, s], i) => { const px = 1 - q * 33; plug.set(i, px, -5.7 + y * 2.1, 7 + z * 1.6, s * 6, px < x - 0.4 ? 0.62 + s * 0.25 : 0.0001); });
    const miner = person({ bare: true, cloth: "#c9b48a", turban: "#b3472f", pick: true, skin: "#8d5a36" }); miner.group.scale.setScalar(1.12); S.add(miner.group);
    const chips = puffs(12, "#b98a5e", { spread: 1.4, rise: 0.9, size: 0.3, life: 0.7, opacity: 0.8 }); S.add(chips.group);
    const lamps = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(ball(0.13, 1), new THREE.MeshBasicMaterial({ color: "#ffd873" })); m.position.set(-2 - i * 3.3, -4.0, 6.7); S.add(m); return m; });
    const lampL = new THREE.PointLight("#ffb45a", 0, 16, 1.3); S.add(lampL);
    const fam = FAM.map((l, i) => { const f = person(i === 0 ? { ...l } : l); f.group.scale.setScalar(i === 0 ? 1.3 : 1.12); S.add(f.group); return f; });
    const torch = fire(7, 0.12, 0.12, 0.5, 21); fam[0].hold.add(torch.group); torch.group.position.set(0, 0.48, 0);
    const boat = new THREE.Group(); boat.add(mesh([P(box(5.4, 0.5, 1.7), "#6d4526", [0, 0.25, 0]), P(new THREE.ConeGeometry(0.85, 1.7, 4), "#6d4526", [3.4, 0.35, 0], [0, 0, -Math.PI / 2]), P(new THREE.ConeGeometry(0.85, 1.7, 4), "#6d4526", [-3.4, 0.35, 0], [0, 0, Math.PI / 2]), P(box(5.6, 0.14, 1.9), "#8d5c33", [0, 0.52, 0])])); S.add(boat);
    const sun = new THREE.Mesh(ball(3, 2), new THREE.MeshBasicMaterial({ color: "#ffd36b", fog: false })), moon = new THREE.Mesh(ball(2.3, 2), new THREE.MeshBasicMaterial({ color: "#eef0ff", fog: false })); S.add(sun, moon);
    const dury = person({ cloth: "#4a1626", armour: "#8d2b2b", crown: true, beard: "#17100d", trim: "#f2b632" }); dury.group.scale.setScalar(1.3); S.add(dury.group);
    const reset = (T: number) => { cover.visible = false; river.tick(T); flagA.tick(T); setFire(T, 0); dig(-99); miner.group.visible = false; chips.group.visible = false; fam.forEach((f) => { f.group.visible = false; f.group.rotation.set(0, 0, 0); }); torch.tick(T, 1); boat.visible = false; sun.visible = moon.visible = false; dury.group.visible = false; pal.g.visible = flagA.group.visible = true; burnt.visible = false; pal.win.color.set("#ffcf6b"); lampL.intensity = 0; lamps.forEach((l) => (l.visible = true)); S.sun.intensity = 2.3; S.hemi.intensity = 1.35; S.follow([0, 0, 2]); };
    return { stage: S, cover, reset, setFire, dig, miner, chips, lampL, lamps, fam, boat, sun, moon, dury, pal, burnt, flagA };
  },
  table: () => {
    const S = stage({ sky: ["#1a1022", "#5a2a22"], sun: [-5, 10, 8], sunColor: "#ffd9a0", sunPower: 2.6, ambient: "#ffd9c0", groundLight: "#5a3020", ambientPower: 1.0, shadow: 8 });
    S.add(ground(40, 40, 24, ["#5c3a2c", "#654131", "#543427"], { bump: 0.03 }));
    const slots: V3[] = [[-1.15, 0, 1.0], [1.15, 0, 1.0], [-1.15, 0, -1.4], [1.15, 0, -1.4]];
    slots.forEach((p) => S.add(put(mesh([P(cyl(0.95, 1.05, 0.5, 10), "#b08a62", [0, 0.25, 0]), P(cyl(1.02, 1.02, 0.1, 10), "#d9a02b", [0, 0.52, 0])]), p)));
    const r = rng(5), straw: THREE.BufferGeometry[] = [], bam: THREE.BufferGeometry[] = [], lac: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 130; i++) straw.push(P(cyl(0.018, 0.018, 1.25, 3), ["#e6c65a", "#d6b145", "#f2d877"][i % 3], [(r() - 0.5) * 0.3 * 2, 0.6 + r() * 0.75, (r() - 0.5) * 0.65], [(r() - 0.5) * 0.35, 0, Math.PI / 2 + (r() - 0.5) * 0.3])); straw.push(P(torus(0.45, 0.035, 14, 4), "#8a5a2a", [-0.25, 0.98, 0], [0, Math.PI / 2, 0]), P(torus(0.45, 0.035, 14, 4), "#8a5a2a", [0.25, 0.98, 0], [0, Math.PI / 2, 0]));
    for (let i = 0; i < 11; i++) { const x = (r() - 0.5) * 0.75, z = (r() - 0.5) * 0.6; for (let k = 0; k < 4; k++) bam.push(P(cyl(0.085, 0.085, 0.47, 7), i % 2 ? "#8fae48" : "#a9c25a", [x, 0.8 + k * 0.5, z]), P(cyl(0.1, 0.1, 0.04, 7), "#6d8a34", [x, 1.04 + k * 0.5, z])); } bam.push(P(torus(0.5, 0.05, 14, 5), "#8a5a2a", [0, 1.5, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 9; i++) lac.push(P(ball(0.34 + r() * 0.16, 0), i % 2 ? "#a3271c" : "#c43a22", [(r() - 0.5) * 0.9, 0.85 + (i > 5 ? 0.45 : 0), (r() - 0.5) * 0.8], [r() * 3, r() * 3, 0]));
    const pot = [P(ball(0.62, 2), "#b5653a", [0, 1.1, 0], [0, 0, 0], [1, 0.85, 1]), P(cyl(0.4, 0.32, 0.25, 12), "#c4764a", [0, 1.66, 0]), P(cyl(0.44, 0.44, 0.07, 12), "#d98d5e", [0, 1.79, 0]), P(cyl(0.38, 0.38, 0.03, 12), "#ffd65a", [0, 1.83, 0]), P(torus(0.61, 0.035, 18, 4), "#f5e3b8", [0, 1.15, 0], [Math.PI / 2, 0, 0])];
    const items = [lac, pot, straw, bam].map((g, i) => { const m = mesh(g); m.position.set(...slots[i]); S.add(m); return m; });
    const fires = slots.map((p, i) => { const f = fire(14, 1.1, 0.9, 2.1, i + 9); f.group.position.set(p[0], 0.6, p[2]); S.add(f.group); return f; });
    const spark = new THREE.Mesh(ball(0.1, 1), new THREE.MeshBasicMaterial({ color: "#fff2a8" })); S.add(spark);
    const L = new THREE.PointLight("#ff8a2f", 0, 25, 1.2); L.position.set(0, 2.5, 3); S.add(L);
    return { stage: S, items, slots, fires, spark, L };
  },
  hall: () => {
    const S = stage({ sky: ["#241536", "#6a3a35"], fog: ["#4a2836", 12, 34], sun: [-5, 9, 8], sunColor: "#ffdca8", sunPower: 2.4, ambient: "#ffdcc4", groundLight: "#6a3d28", ambientPower: 1.25, shadow: 9 });
    const f: THREE.BufferGeometry[] = []; for (let x = -7; x < 7; x++) for (let z = -9; z < 5; z++) f.push(P(box(0.98, 0.1, 0.98), (x + z) % 2 ? "#a9714a" : "#925d3c", [x + 0.5, -0.05, z + 0.5]));
    for (const x of [-4.2, -1.6, 1.6, 4.2]) f.push(P(cyl(0.3, 0.36, 5.4, 10), "#b5533a", [x, 2.7, -4.4]), P(box(0.95, 0.35, 0.95), "#e3aa3a", [x, 5.3, -4.4]), P(box(0.95, 0.3, 0.95), "#e3aa3a", [x, 0.15, -4.4]));
    f.push(P(box(16, 6.5, 0.3), "#6d2f28", [0, 3.2, -6.4])); for (const x of [-2.9, 0, 2.9]) f.push(P(box(1.5, 2.8, 0.1), "#e59a3c", [x, 2.6, -6.2]), P(box(1.2, 2.5, 0.1), "#8a2c22", [x, 2.6, -6.14]));
    S.add(mesh(f));
    const vid = person({ cloth: "#f6efdf", top: "#f6efdf", beard: "#e9e6df", turban: "#f6efdf", trim: "#c9962e", hair: "#dcd8d0" }), yud = person(YUD), min = person({ bare: true, cloth: "#c9b48a", turban: "#b3472f", pick: true, skin: "#8d5a36" });
    S.add(vid.group, yud.group, min.group);
    const lamp = fire(6, 0.12, 0.12, 0.45, 4); S.add(put(mesh([P(cyl(0.05, 0.16, 1.3, 8), "#d9a02b", [0, 0.65, 0]), P(cyl(0.22, 0.1, 0.12, 10), "#f2b632", [0, 1.34, 0])]), [-1.9, 0, -1.2])); lamp.group.position.set(-1.9, 1.4, -1.2); S.add(lamp.group);
    return { stage: S, vid, yud, min, lamp };
  },
};

const setMiner = (w: any, x: number, T: number) => { w.miner.group.visible = true; w.miner.group.position.set(x + 0.55, -6, 7.6); w.miner.group.rotation.y = -Math.PI / 2; const k = Math.sin(T * 9); w.miner.armR.rotation.x = -1.5 + k * 0.75; w.miner.armL.rotation.x = -1.2 + k * 0.6; w.miner.group.rotation.z = 0; w.chips.group.visible = true; w.chips.group.position.set(x - 0.6, -5.2, 7.8); w.chips.tick(T, 1); w.lampL.position.set(x + 1.2, -4.2, 9.2); w.lampL.intensity = 26; };
const family = (w: any, x0: number, T: number, dir = -1) => w.fam.forEach((f: any, i: number) => { f.group.visible = true; f.group.userData.y = -6; f.walk(T * 9 + i * 1.3, 0.6); f.group.position.x = x0 + i * 1.75; f.group.position.z = 7.7; f.group.rotation.y = (dir * Math.PI) / 2; });

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(13), world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.cover.visible = true; w.stage.look(mix3([-9, 2.2, 29], [6, 8.5, 25], smooth(p)), mix3([0, 4.6, 0], [0, 4.4, 0], p), 0, 46);
  } },
  { name: "stuff", from: a(13), to: a(24), world: "table", draw: (w, s, p, T) => {
    const on = [13, 14, 15, 18].map((n) => ramp(T, a(n) / 30 - 0.12, a(n) / 30 + 0.16)); w.items.forEach((m: any, i: number) => { m.visible = on[i] > 0; m.scale.setScalar(Math.max(0.001, on[i] * (1 + 0.25 * Math.sin(Math.PI * on[i])))); m.rotation.y = Math.sin(T + i) * 0.12; });
    const sp = ramp(T, a(19) / 30, a(20) / 30 + 0.35), burn = ramp(T, a(20) / 30 + 0.35, a(22) / 30 + 0.2); w.spark.visible = sp > 0 && burn < 0.3; w.spark.position.set(lerp(2.6, 0, sp), lerp(5, 1.2, sp * sp), lerp(3, 0, sp)); w.spark.scale.setScalar(1 + Math.sin(T * 40) * 0.4);
    w.fires.forEach((f: any, i: number) => f.tick(T, ramp(burn * 2.2 - i * 0.3, 0, 1))); w.L.intensity = burn * (70 + 12 * Math.sin(T * 17)); w.stage.follow([0, 0, 0]);
    w.stage.orbit([0, 1.35, 0.4], lerp(9.6, 8.2, p), lerp(-0.28, 0.22, p), 0.5, 46);
    const nm = ["Laakh", "Ghee", "Sookhi ghaas", "Baans"]; return nm.map((x, i) => ({ text: x, at: [w.slots[i][0], i === 3 ? 3.15 : 2.35, w.slots[i][2]] as V3, show: on[i] * (1 - burn), size: 44, color: "#ffe08a" }));
  } },
  { name: "vidur", from: a(24), to: a(32), world: "hall", draw: (w, s, p, T) => {
    w.lamp.tick(T, 1); w.min.group.visible = false; w.vid.group.position.set(-0.62, 0, 0); w.vid.group.rotation.y = 1.0; w.yud.group.position.set(0.62, 0, 0); w.yud.group.rotation.y = -0.95 + Math.sin(T) * 0.05; w.vid.idle(T); w.yud.idle(T); w.vid.armR.rotation.x = -1.1 + Math.sin(T * 4) * 0.18; w.vid.group.rotation.x = 0.06; w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-1.6, 1.8, 4.9], [0.9, 1.65, 3.7], smooth(p)), [0, 1.42, 0], 0, 42); return [{ text: "Vidur", at: [-0.62, 2.2, 0], show: ramp(p, 0.02, 0.1), color: "#ffe08a" }, { text: "Yudhishthir", at: [0.75, 2.35, 0], show: ramp(p, 0.12, 0.2), size: 40 }];
  } },
  { name: "miner", from: a(32), to: a(37), world: "hall", draw: (w, s, p, T) => {
    w.lamp.tick(T, 1); w.min.group.visible = true; w.vid.group.position.set(-0.95, 0, -0.9); w.vid.group.rotation.y = 0.5; w.vid.armR.rotation.x = -1.35; w.yud.group.position.set(0.95, 0, -1.1); w.yud.group.rotation.y = -0.4; w.min.group.userData.y = 0; const k = ramp(p, 0, 0.55); w.min.group.position.set(0, 0, lerp(-3.6, 0.6, k)); if (k < 1) w.min.walk(T * 9, 0.5); else { w.min.legL.rotation.x = w.min.legR.rotation.x = 0; } w.min.group.position.z = lerp(-3.6, 0.6, k); w.min.armR.rotation.x = -0.9; w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([0.5, 1.1, 5.2], [-0.4, 1.25, 4.2], p), [0, 1.35, 0], 0, 44); return [{ text: "Khanik", at: [0, 2.35, lerp(-3.6, 0.6, k)], show: ramp(p, 0.2, 0.35), color: "#ffe08a" }];
  } },
  { name: "dig", from: a(37), to: a(49), world: "land", draw: (w, s, p, T) => {
    w.reset(T); const q = ramp(p, 0.12, 0.94), x = lerp(-1.2, -31.2, q); w.dig(x); setMiner(w, x, T); w.lamps.forEach((l: any) => (l.visible = l.position.x > x + 1)); w.stage.follow([lerp(0, -22, q), 0, 6]);
    const z = ramp(p, 0, 0.18), end = ramp(p, 0.72, 1), cx = lerp(lerp(1, x + 1.2, z), -27, end); w.stage.look([cx + 2.5, lerp(lerp(3, -2.6, z), 0, end), lerp(lerp(34, 19.5, z), 34, end)], [cx, lerp(lerp(-1.5, -5.6, z), -5.6, end), 4], 0, 46);
    return [{ text: "Surang", at: [x + 3.6, -3.1, 9], show: ramp(p, 0.2, 0.3) * (1 - end), color: "#ffe08a" }, { text: "Ganga", at: [-36.5, -3.6, 4], show: end, color: "#9fe3ff" }];
  } },
  { name: "year", from: a(49), to: a(56), world: "land", draw: (w, s, p, T) => {
    w.reset(T); const an = p * Math.PI * 7; w.sun.visible = w.moon.visible = true; w.sun.position.set(Math.cos(an) * 34, Math.sin(an) * 34 - 1, -48); w.moon.position.set(-Math.cos(an) * 34, -Math.sin(an) * 34 - 1, -48); const day = 0.5 + 0.5 * Math.sin(an); w.stage.sun.intensity = 0.7 + 2.4 * day; w.stage.hemi.intensity = 0.8 + 1.0 * day;
    w.fam.forEach((f: any, i: number) => { f.group.visible = true; f.group.position.set((i - 2.5) * 1.5, 0, 7.7); f.idle(T * 1.5 + i); f.group.rotation.y = Math.sin(T * 1.3 + i) * 0.35; }); w.stage.look(mix3([-3, 2.6, 24], [3, 3.2, 22], p), [0, 3.6, 0], 0, 48);
    return [{ text: `Din ${Math.max(1, Math.round(365 * clamp(p * 1.12)))}`, at: [0, 5.1, 5.6], show: 1, size: 80, color: "#ffe08a" }];
  } },
  { name: "bheem", from: a(56), to: a(65), world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.stage.sun.intensity = 1.6; w.stage.hemi.intensity = 1.0; const b = w.fam[0], k = ramp(p, 0, 0.42), burn = ramp(T, a(62) / 30 - 0.1, a(64) / 30 + 0.5); b.group.visible = true; b.group.userData.y = 0; if (k < 0.98) b.walk(T * 8, 0.55); else b.legL.rotation.x = b.legR.rotation.x = 0; b.group.position.set(lerp(-7.5, -2.2, k), b.group.position.y, 8); b.group.rotation.y = lerp(Math.PI / 2 - 0.2, 2.6, ramp(k, 0.7, 1)); b.armR.rotation.x = lerp(-1.3, -1.9, k) + ramp(p, 0.55, 0.62) * 0.9 * (1 - burn);
    w.setFire(T, burn); const f = b.group.position; w.stage.follow([-2, 0, 4]); const z = ramp(p, 0.55, 0.95); w.stage.look(mix3([f.x + 2.8, 1.5, 14.2], [2.5, 4.4, 30], z), mix3([f.x, 1.7, 7], [0, 5, 0], z), 0, 46); return [{ text: "Bheem", at: [f.x, 2.95, 8], show: ramp(p, 0.1, 0.2) * (1 - z), color: "#ffb08a" }];
  } },
  { name: "escape", from: a(65), to: a(77), world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.stage.sun.intensity = 1.0; w.stage.hemi.intensity = 0.8; w.setFire(T, 1); const x = lerp(-4.5, -21, p); family(w, x, T); w.lampL.position.set(x + 3, -4.2, 10); w.lampL.intensity = 30;
    const z = ramp(T, a(69) / 30 - 0.1, a(71) / 30 + 0.2); w.stage.follow([x, -4, 6]); w.stage.look(mix3([2, 5, 36], [x + 5, -3.4, 20], z), mix3([-1, -0.6, 0], [x + 4, -5.4, 5], z), 0, 46); return [{ text: "Kunti + Pandav", at: [x + 4.2, -3.25, 9], show: ramp(z, 0.7, 1), color: "#ffe08a", size: 42 }];
  } },
  { name: "ruins", from: a(77), to: a(79), world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.pal.g.visible = w.flagA.group.visible = false; w.burnt.visible = true; w.setFire(T, 0.16); w.dury.group.visible = true; w.dury.group.position.set(1.15, 0, 8.9); w.dury.group.rotation.y = lerp(2.5, 0.5, ramp(p, 0.25, 0.6)); w.dury.armL.rotation.x = -0.3; w.dury.idle(T); w.stage.sun.intensity = 1.7;
    w.stage.look(mix3([-0.8, 2.0, 16.5], [0.4, 1.9, 14.6], p), [0.7, 1.9, 6], 0, 44); return [{ text: "Duryodhan", at: [0.95, 2.95, 8.9], show: ramp(p, 0.08, 0.2), color: "#ff8f7a" }];
  } },
  { name: "boat", from: a(79), to: a(81), world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.setFire(T, 0.9); w.stage.sun.intensity = 1.2; w.boat.visible = true; const x = lerp(-37, -45, p); w.boat.position.set(x, -5.95 + Math.sin(T * 2) * 0.08, 4); w.boat.rotation.y = Math.PI; w.fam.forEach((f: any, i: number) => { f.group.visible = true; f.group.position.set(x - 2.1 + i * 0.85, -5.45 + Math.sin(T * 2) * 0.08, 4); f.group.rotation.y = i % 2 ? 0.4 : -0.3; f.legL.rotation.x = f.legR.rotation.x = 0; f.idle(T + i); }); w.stage.follow([x, -5, 4]);
    w.stage.look(mix3([x - 7, -3.2, 17], [x - 9, -2.2, 21], p), [x + 2.5, -3.0, 0], 0, 48);
  } },
  { name: "ask", from: a(81), to: END, world: "land", draw: (w, s, p, T) => {
    w.reset(T); w.cover.visible = true; w.stage.look(mix3([6, 8.5, 25], [-9, 2.2, 29], smooth(p)), [0, 4.5, 0], 0, 46);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d2-lakshagriha/vo.wav" worlds={worlds} shots={shots} flashes={[a(22), a(63)]} keywords={["jalaane", "Laakh", "ghee", "ghaas", "baans", "raakh", "Vidur", "khanik", "surang", "saal", "Bheem", "aag", "Kunti", "Duryodhan"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="riser" at={a(6)} volume={0.3} />{[13, 14, 15, 18].map((n) => <Sfx key={n} name="dhol" at={a(n)} />)}<Sfx name="tick" at={a(19)} /><Sfx name="boom" at={a(22)} /><Sfx name="whoosh" at={a(24)} /><Sfx name="whoosh" at={a(32)} /><Sfx name="dhol" at={a(35)} />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={`d${i}`} name="clang" at={a(38) + i * 21} volume={0.16} />)}<Sfx name="whoosh" at={a(49)} />{[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={`y${i}`} name="tick" at={a(49) + i * 14} />)}<Sfx name="riser" at={a(57)} /><Sfx name="boom" at={a(63)} /><Sfx name="whoosh" at={a(69)} /><Sfx name="clang" at={a(77)} volume={0.35} /><Sfx name="whoosh" at={a(79)} /><Sfx name="shankh" at={a(81)} volume={0.25} />
    </>}>
    <Big from={0} to={a(13)} text="Mahal ya|*maut ka jaal?*" size={108} />
    <Big from={a(22)} to={a(24)} text="Sab *raakh!*" size={118} color="#ff7a3c" />
    <Big from={a(26)} to={a(32)} text="Chhupa *ishaara*" size={96} />
    <Big from={a(43)} to={a(49)} text="*Surang* Ganga tak" size={94} />
    <Big from={a(49)} to={a(56)} text="Poora *1 saal*" size={110} />
    <Big from={a(61)} to={a(65)} text="Khud *aag* laga di!" size={92} color="#ff7a3c" />
    <Big from={a(65)} to={a(77)} text="Upar *aag*…|neeche *raasta*" size={96} />
    <Big from={a(79)} to={a(81)} text="Sab *zinda!*" size={116} />
    <Big from={a(81)} to={END} text="Tum *1 saal*|reh paate?" size={108} />
  </WorldReel>
);
