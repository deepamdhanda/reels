// 3D quiz reel: Bhishma's 58 nights on the bed of arrows (Anushasana Parva). No deity is shown.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, crowd, cyl, flag, glow, ground, lerp, mesh, miniSoldier, mix3, P, person, puffs, ramp, rng, smooth, stage, THREE, torus, treeGeo, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q15-bhishma-58-raatein/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.53);
export const durationInFrames = t.duration(2.1, 28);
const END = durationInFrames;

/** n oil lamps: a clay bowl with a flame. light(i, x, y, z, on) places one; on = 0..1 is the flame. */
const lamps = (n: number) => {
  const bowls = crowd(mesh([P(cyl(0.1, 0.055, 0.07, 8), "#b5542a", [0, 0.035, 0]), P(cyl(0.085, 0.085, 0.02, 8), "#f2b632", [0, 0.075, 0])]).geometry, n, false);
  const cone = new THREE.ConeGeometry(0.055, 0.2, 6); cone.translate(0, 0.19, 0);
  const flames = new THREE.InstancedMesh(cone, glow("#ffd24a"), n); flames.frustumCulled = false;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const light = (i: number, x: number, y: number, z: number, on: number, T: number) => {
    bowls.set(i, x, y, z);
    const k = on * (0.88 + 0.2 * Math.sin(T * 9 + i * 2.1));
    flames.setMatrixAt(i, M.compose(v.set(x, y, z), q, s.set(Math.max(1e-4, on), Math.max(1e-4, k), Math.max(1e-4, on)))); flames.instanceMatrix.needsUpdate = true;
  };
  return { parts: [bowls.mesh, flames] as THREE.Object3D[], light };
};

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#24397a", "#7d63a8", "#ffae62"], fog: ["#d99a6e", 30, 120], sun: [-10, 16, 12], sunColor: "#ffdcae", sunPower: 2.5, ambient: "#ffe6cc", groundLight: "#8a5a45", ambientPower: 1.55, shadow: 12 });
    S.add(ground(260, 260, 80, ["#b98e58", "#b08552", "#c2975f", "#a87e4e"], { bump: 0.05 }));
    const r = rng(5);
    for (let i = 0; i < 46; i++) { const an = r() * 6.28, d = 28 + r() * 50; S.add(put(mesh(treeGeo(i, "#4d6b3a"), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1 + r())); }
    for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 3.4 + r() * 1.5, z = -17 - r() * 9; S.add(put(mesh([P(new THREE.ConeGeometry(1.2, 1.8, 7), i % 2 ? "#e9d5ab" : "#c2452d", [0, 0.9, 0]), P(ball(0.12, 0), "#f2b632", [0, 1.85, 0])], { shadow: false }), [x, 0, z])); }
    const flags = [[-3.6, -3.5, "#ff8a1f"], [3.4, -4.5, "#d2263b"], [-5.5, -9, "#4aa3ff"], [5.6, -10, "#f2b632"]].map(([x, z, c]) => { const f = flag(1.6, 1, c as string, 4.4); f.group.position.set(x as number, 0, z as number); S.add(f.group); return f; });

    // the bed of arrows: shafts standing in the ground, feathers near the ground, under the body
    const bed = new THREE.Group(), arrows: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 19; i++) for (let k = 0; k < 6; k++) {
      const x = -1.08 + i * 0.12 + (r() - 0.5) * 0.06, z = -0.36 + k * 0.144 + (r() - 0.5) * 0.06, h = 0.82 + r() * 0.06, lx = (z * 0.35) + (r() - 0.5) * 0.08, lz = -x * 0.14 + (r() - 0.5) * 0.08;
      const one = [P(cyl(0.014, 0.014, h, 4), "#6b4423", [0, h / 2, 0]), P(box(0.11, 0.2, 0.008), (i + k) % 2 ? "#f4ead2" : "#c2452d", [0, 0.17, 0]), P(box(0.008, 0.2, 0.11), (i + k) % 2 ? "#f4ead2" : "#c2452d", [0, 0.17, 0])];
      const m = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(lx, 0, lz)));
      one.forEach((g) => arrows.push(g.applyMatrix4(m)));
    }
    bed.add(mesh(arrows)); S.add(bed);
    const bhishma = person({ cloth: "#f4ead2", armour: "#aeb8c4", turban: "#f7f3e8", beard: "#f4f2ec", hair: "#e4e2dc" });
    const lie = new THREE.Group(), body = new THREE.Group(); body.add(bhishma.group); lie.add(body); S.add(lie);
    /** q = 0 standing, 1 resting on the arrows */
    const pose = (q: number, T: number) => {
      lie.position.set(lerp(0.9, 0, q), lerp(0.9, 1.0, q) + Math.sin(q * Math.PI) * 0.35, lerp(-1.0, 0, q)); lie.rotation.y = Math.PI / 2;
      body.rotation.x = (-Math.PI / 2) * q; body.position.set(0, 0, 0.88 * q);
      bhishma.group.position.set(0, -0.88 * (1 - q), 0); bhishma.idle(T);
      bhishma.armL.rotation.x = 0; bhishma.armR.rotation.x = -0.5 * q; bhishma.armR.rotation.z = -0.25 * q;
    };

    // 58 lamps in an oval around the bed
    const ring = lamps(58); S.add(...ring.parts);
    const light = (n: number, T: number) => { for (let i = 0; i < 58; i++) { const an = Math.PI + (i / 58) * Math.PI * 2; ring.light(i, Math.sin(an) * 1.75, 0.02, Math.cos(an) * 1.45, clamp(n - i), T); } };

    const army = [["#c2452d", -1], ["#2f63b5", 1]].map(([c, side]) => { const m = crowd(miniSoldier(c as string), 96, false); S.add(m.mesh); return { m, side: side as number }; });
    const fight = (show: boolean, T: number) => army.forEach(({ m, side }) => { m.mesh.visible = show; for (let i = 0; i < 96; i++) { const col = i % 8, row = Math.floor(i / 8); m.set(i, side * (0.6 + row * 0.55) + Math.sin(T * 4 + row) * 0.25 * -side, Math.abs(Math.sin(T * 7 + i)) * 0.08, -5.2 - col * 0.7, -side * Math.PI / 2, 1); } });
    const dust = puffs(20, "#e8c690", { spread: 3, rise: 2, size: 0.8, life: 1.6, opacity: 0.45 }); S.add(dust.group);

    const sun = new THREE.Mesh(ball(1.5, 2), new THREE.MeshBasicMaterial({ color: "#ffe27a", fog: false })); S.add(sun);
    const halo = new THREE.Mesh(ball(2.3, 2), new THREE.MeshBasicMaterial({ color: "#ffc24a", fog: false, transparent: true, opacity: 0.3, depthWrite: false })); S.add(halo);
    const sunAt = (x: number, y: number, z = -40) => { sun.position.set(x, y, z); halo.position.set(x, y, z); };
    const trail = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(ball(0.3, 1), new THREE.MeshBasicMaterial({ color: "#ffe27a", fog: false })); S.add(m); return m; });

    /** set everything that any shot changes */
    const reset = (T: number) => { pose(1, T); light(58, T); fight(false, T); dust.group.visible = false; sunAt(-6, 9); trail.forEach((m) => (m.visible = false)); flags.forEach((f, i) => f.tick(T + i)); };
    return { stage: S, pose, light, fight, dust, sunAt, trail, reset };
  },
  palace: () => {
    const S = stage({ sky: ["#101c4a", "#34468c", "#8a6fae"], fog: ["#4a4a86", 30, 90], sun: [-8, 18, 14], sunColor: "#cfd8ff", sunPower: 1.9, ambient: "#d8dcff", groundLight: "#8a6a5a", ambientPower: 1.7, shadow: 12 });
    S.add(ground(120, 120, 40, ["#a8876a", "#9f7f63", "#b29072"], { bump: 0.02 }));
    const wall: THREE.BufferGeometry[] = [P(box(16, 5.5, 1), "#d9a86c", [0, 2.75, -7])];
    for (let i = 0; i < 7; i++) { const x = -6 + i * 2; wall.push(P(box(1.1, 2.6, 0.2), "#3a2450", [x, 2.6, -6.45]), P(ball(0.55, 1), "#3a2450", [x, 3.9, -6.45], [0, 0, 0], [1, 1, 0.2]), P(cyl(0.18, 0.22, 4.6, 8), "#f0cf94", [x + 1, 2.3, -6.3])); }
    for (let i = 0; i < 5; i++) { const x = -6 + i * 3; wall.push(P(ball(0.95, 1), "#e0a52c", [x, 5.8, -7], [0, 0, 0], [1, 1.1, 1]), P(new THREE.ConeGeometry(0.16, 0.8, 6), "#ffd35c", [x, 7.1, -7])); }
    wall.push(P(box(16.4, 0.3, 1.3), "#a83224", [0, 5.55, -7]));
    S.add(mesh(wall));
    const moon = new THREE.Mesh(ball(1.1, 2), new THREE.MeshBasicMaterial({ color: "#fff6d8", fog: false })); moon.position.set(3.5, 11.5, -20); S.add(moon);
    const king = person({ cloth: "#f4ead2", top: "#a83224", crown: true }); S.add(king.group);
    // 5 steps of 10 lamps
    const steps: THREE.BufferGeometry[] = []; for (let k = 0; k < 5; k++) steps.push(P(box(4.6, 0.3 * (k + 1), 0.62), k % 2 ? "#7a4a6a" : "#8c5878", [0, 0.15 * (k + 1), 1.4 - k * 0.62]));
    const stair = mesh(steps); S.add(stair);
    const grid = lamps(50); S.add(...grid.parts);
    const light = (n: number, T: number) => { for (let i = 0; i < 50; i++) { const k = Math.floor(i / 10); grid.light(i, -1.8 + (i % 10) * 0.4, 0.3 * (k + 1), 1.4 - k * 0.62, clamp(n - i), T); } };

    // the three options, one above the other: crown, peacock feather, axe
    const opt = new THREE.Group(); S.add(opt);
    const stand = (x: number, h: number, z: number, parts: THREE.BufferGeometry[]) => { const g = new THREE.Group(); g.add(mesh([P(cyl(0.34, 0.44, h, 10), "#8c5878", [0, h / 2, 0]), P(cyl(0.48, 0.48, 0.1, 10), "#f2b632", [0, h, 0])])); const item = mesh(parts); item.position.y = h + 0.06; g.add(item); g.position.set(x, 0, z); opt.add(g); return item; };
    const crown = [P(cyl(0.3, 0.27, 0.22, 12), "#f2b632", [0, 0.2, 0]), P(new THREE.ConeGeometry(0.1, 0.42, 6), "#ffd35c", [0, 0.5, 0]), P(ball(0.06, 0), "#d2263b", [0, 0.2, 0.3]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => P(new THREE.ConeGeometry(0.06, 0.22, 4), "#ffd35c", [Math.sin((i / 8) * 6.283) * 0.26, 0.4, Math.cos((i / 8) * 6.283) * 0.26]))];
    const feather = [P(cyl(0.015, 0.02, 0.9, 5), "#d9c89a", [0, 0.45, 0]), P(ball(0.3, 2), "#2f8f4e", [0, 0.8, 0], [0, 0, 0], [0.9, 1.3, 0.14]), P(ball(0.19, 2), "#e0a52c", [0, 0.79, 0.04], [0, 0, 0], [0.95, 1.2, 0.14]), P(ball(0.13, 2), "#1f9ec9", [0, 0.77, 0.07], [0, 0, 0], [1, 1.15, 0.14]), P(ball(0.07, 2), "#1b2a6b", [0, 0.75, 0.095], [0, 0, 0], [1, 1.1, 0.2])];
    const axe = [P(cyl(0.035, 0.045, 1.0, 7), "#8a5a35", [-0.05, 0.52, 0]), P(box(0.22, 0.14, 0.09), "#aeb8c4", [0.05, 0.86, 0]), P(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 14, 1, false, 0, Math.PI), "#dfe5ea", [0.14, 0.86, 0], [Math.PI / 2, 0, 0]), P(torus(0.05, 0.02, 8, 5), "#f2b632", [-0.05, 0.86, 0], [Math.PI / 2, 0, 0])];
    const items = [stand(-0.65, 2.7, -0.5, crown), stand(0.65, 1.75, 0.2, feather), stand(-0.45, 0.8, 0.9, axe)];
    items.forEach((m) => m.scale.setScalar(1.3));
    return { stage: S, king, stair, grid, light, opt, items };
  },
  river: () => {
    const S = stage({ sky: ["#2a7fc4", "#8cc8ee", "#ffe6b8"], fog: ["#d6e4d0", 30, 110], sun: [-10, 20, 10], shadow: 12 });
    const w = water(90, 90, 80, "#2a93b7", { amp: 0.12 }); S.add(w.mesh);
    const r = rng(9);
    for (let i = 0; i < 50; i++) { const x = (i % 2 ? 1 : -1) * (6 + r() * 9), z = 4 - r() * 40; S.add(mesh([P(ball(2, 1), "#b39462", [x, -0.6, z], [0, 0, 0], [1, 0.6, 1.4])], { shadow: false }), put(mesh(treeGeo(i), { shadow: false }), [x * 1.05, 0.4, z], r() * 6, 1.1 + r())); }
    const croc = new THREE.Group(); croc.add(mesh([
      P(ball(0.45, 1), "#4c7a34", [0, 0, -0.1], [0, 0, 0], [2, 0.75, 1]), P(box(0.95, 0.2, 0.42), "#5d8c3c", [1.25, 0.02, 0]), P(box(0.9, 0.1, 0.36), "#c9c27a", [1.2, -0.14, 0]),
      P(new THREE.ConeGeometry(0.3, 1.4, 5), "#4c7a34", [-1.5, -0.02, -0.1], [0, 0, Math.PI / 2]),
      P(ball(0.12, 1), "#ffe066", [0.72, 0.3, 0.18]), P(ball(0.12, 1), "#ffe066", [0.72, 0.3, -0.18]), P(ball(0.05, 0), "#111", [0.78, 0.32, 0.27]), P(ball(0.05, 0), "#111", [0.78, 0.32, -0.27]),
      ...[0, 1, 2, 3, 4].map((i) => P(new THREE.ConeGeometry(0.09, 0.22, 4), "#2f5222", [-0.8 + i * 0.3, 0.36, -0.1])),
    ])); S.add(croc);
    return { stage: S, w, croc };
  },
};

const F = "field", H = "palace";
/** The hook picture: also the last frame, so the reel loops. */
const hook = (w: any, p: number, T: number) => { w.reset(T); w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.7, 3.7, 6.0], [0.8, 3.3, 5.7], smooth(p)), [0, 1.05, 0], 0, 46); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: F, draw: (w, s, p, T) => { hook(w, p, T); } },
  { name: "fall", from: a(8), to: a(14), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.light(0, T); const q = ramp(T * 30, a(11), a(13) + 4); w.pose(q, T); w.dust.group.visible = q > 0.7; w.dust.tick(T, 0.6); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-3.6, 2.2, 5.4], [-2.2, 3.0, 5.8], p), [0.2, 1.15, 0], 0, 46);
  } },
  { name: "war", from: a(14), to: a(21), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.light(0, T); w.fight(true, T); w.dust.group.visible = true; w.dust.group.position.set(0, 0, -7); w.dust.tick(T, 1.2);
    // one pass of the sun for each of the eight days
    const day = ramp(T * 30, a(15) - 4, a(19)) * 8, f = day % 1; w.sunAt(lerp(-6, 6, f), 3 + Math.sin(f * Math.PI) * 9);
    w.stage.follow([0, 0, -3]); w.stage.look(mix3([0.4, 4.6, 7.4], [-0.6, 5.6, 8.6], smooth(p)), [0, 1.1, -2.4], 0, 50);
    return [{ text: `Din ${Math.min(18, 10 + Math.floor(day))}`, at: [0, 3.3, -3], show: 1, color: "#ffe08a", size: 66 }];
  } },
  { name: "palace", from: a(21), to: a(27), world: H, draw: (w, s, p, T) => {
    const n = ramp(T * 30, a(22) - 6, a(26)) * 50; w.opt.visible = false; w.stair.visible = true; w.light(n, T);
    put(w.king.group, [0, 1.5, -1.08]); w.king.idle(T); w.king.group.visible = true; w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([1.5, 4.4, 9.4], [-0.6, 5.0, 8.8], smooth(p)), [0, 1.65, 0], 0, 46);
  } },
  { name: "still", from: a(27), to: a(30), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.light(0, T); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-3.4, 2.1, 2.6], [-2.5, 1.9, 2.2], p), [-0.35, 1.15, 0], 0, 46);
  } },
  { name: "north", from: a(30), to: a(34), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.light(0, T); const q = ramp(p, 0.0, 0.7);
    // the sun's path turning north (an artist's drawing; north is to the right)
    const path = (k: number): [number, number] => [lerp(-7, 7, k), 5 + Math.sin(k * Math.PI * 0.8) * 4.5];
    w.sunAt(...path(q)); w.trail.forEach((m: any, i: number) => { const k = i / 14, [x, y] = path(k); m.visible = k < q - 0.08; m.position.set(x, y, -40); });
    w.stage.follow([0, 0, 0]); w.stage.look([0, 2.0, 9.5], [0, 3.2, -6], 0, 52);
    return [{ text: "Dakshin", at: [-5.5, 3.2, -40], show: 1, color: "#fff", size: 50 }, { text: "Uttar →", at: [5.5, 3.2, -40], show: ramp(p, 0.15, 0.3), color: "#ffe08a", size: 64 }];
  } },
  { name: "says", from: a(34), to: a(40), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.light(ramp(T * 30, a(36), a(39)) * 58, T); w.stage.follow([0, 0, 0]); const q = ramp(T * 30, a(36) - 6, a(38) + 8);
    w.stage.look(mix3([-2.7, 2.3, 2.8], [0.4, 7.0, 6.2], q), mix3([-0.6, 1.15, 0], [0, 0.6, 0], q), 0, 46);
  } },
  { name: "croc", from: a(40), to: a(44), world: "river", draw: (w, s, p, T) => {
    w.w.tick(T); const up = ramp(T * 30, a(43) - 10, a(43) + 6); put(w.croc, [lerp(-0.7, -0.15, ramp(p, 0, 0.8)), lerp(-0.15, 0.3, up), 0], -0.55, 1.15); w.croc.rotation.z = Math.sin(T * 3) * 0.02 + 0.08 * up;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([3.2, 4.4, 9.2], [2.3, 3.6, 7.8], smooth(p)), [0.1, 0.35, 0], 0, 46);
  } },
  { name: "who", from: a(44), to: a(52), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.stage.follow([0, 0, 0]); w.stage.orbit([0, 0.9, 0], lerp(8.4, 7.4, p), lerp(-0.7, -0.15, p), 0.55, 46);
  } },
  { name: "options", from: a(52), to: END - 21, world: H, draw: (w, s, p, T) => {
    w.opt.visible = true; w.stair.visible = false; w.light(0, T); w.grid.parts.forEach((m: any) => (m.visible = false)); w.king.group.visible = false;
    w.items.forEach((m: any, i: number) => { m.rotation.y = Math.sin(T * 1.6 + i) * 0.35; });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 4.0, 9.0], [0.15, 3.8, 8.3], smooth(p)), [0, 1.55, 0], 0, 46);
    const f = T * 30, tag = (text: string, at: V3, n: number): Pin => ({ text, at, show: ramp(f, a(n) - 4, a(n) + 4), color: "#ffe08a", size: 60 });
    return [tag("A: Shantanu", [-0.65, 2.5, 0], 52), tag("B: Shri Krishna", [0.65, 1.55, 0.7], 54), tag("C: Parshuram", [-0.45, 1.15, 1.4], 55)];
  } },
  { name: "loop", from: END - 21, to: END, world: F, draw: (w, s, p, T) => { hook(w, 1 - p, T); } },
];

/** Night counter, in step with the lamps being lit. */
const Nights: React.FC = () => { const f = useCurrentFrame(); if (f < a(23) || f >= a(27)) return null; return <Big from={a(23)} to={a(27)} text={`Raat *${Math.round(ramp(f, a(22) - 6, a(26)) * 50)}*`} size={128} />; };

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q15-bhishma-58-raatein/vo.wav" worlds={worlds} shots={shots} flashes={[a(38)]} keywords={["58", "8", "50", "wahin", "Uttarayan", "magarmachh", "Shantanu", "Shri-Krishna", "Parshuram"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="dhol" at={a(7)} /><Sfx name="whoosh" at={a(8)} /><Sfx name="clang" at={a(13)} volume={0.3} /><Sfx name="dhol" at={a(15)} /><Sfx name="whoosh" at={a(21)} /><Sfx name="tick" at={a(22)} /><Sfx name="dhol" at={a(28)} /><Sfx name="riser" at={a(29)} /><Sfx name="whoosh" at={a(34)} /><Sfx name="boom" at={a(38)} /><Sfx name="whoosh" at={a(40)} /><Sfx name="dhol" at={a(43)} /><Sfx name="whoosh" at={a(44)} />{[52, 54, 56].map((n) => <Sfx key={n} name="tick" at={a(n)} />)}<Sfx name="shankh" at={a(57)} volume={0.25} />
    </>}>
    <Big from={0} to={a(4)} text="*58* raatein|teeron par?" size={112} />
    <Big from={a(4)} to={a(8)} text="Jhooth? *Gino!*" size={104} />
    <Big from={a(8)} to={a(14)} text="Din *10*:|Bheeshm gire" size={104} />
    <Big from={a(14)} to={a(21)} text="Yuddh *8 din*|aur chala" size={104} />
    <Big from={a(21)} to={a(23)} text="Phir|Hastinapur mein" size={96} />
    <Nights />
    <Big from={a(27)} to={a(29)} text="Bheeshm *wahin!*" size={104} />
    <Big from={a(29)} to={a(30)} text="*Kyon?*" size={150} />
    <Big from={a(30)} to={a(34)} text="*Uttarayan* ka|intezaar" size={104} />
    <Big from={a(34)} to={a(38)} text="Bheeshm khud|kehte hain" size={96} />
    <Big from={a(38)} to={a(40)} text="*58 raatein!*" size={132} />
    <Big from={a(40)} to={a(43)} text="Kal ka jawab:" size={96} />
    <Big from={a(43)} to={a(44)} text="*Magarmachh!*" size={120} />
    <Big from={a(44)} to={a(52)} text="Ichha mrityu ka|*vardaan* kisne diya?" size={84} />
    <Big from={a(52)} to={END - 21} text="Kisne *diya?*" size={104} />
    <Big from={END - 21} to={END} text="*58* raatein|teeron par?" size={112} />
  </WorldReel>
);
