// Quiz reel: how many arrows were set for the mark at Draupadi's swayamvara? (Adi Parva, Ganguli: five.)
// The arena, the device, clothes and houses are an artist's drawing. No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, clamp, crowd, cyl, flag, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q19-paanch-teer/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;

const HOLE_Y = 4.4, MARK_Y = 5.4;
const START: V3 = [0, 1.6, 1.8], MARK: V3 = [0, MARK_Y, 0];
const UP = new THREE.Vector3(0, 1, 0);

/** An arrow standing along +y, its middle at 0. */
const arrowGeo = () => [
  P(cyl(0.035, 0.035, 1.3, 6), "#7a4a22"), P(new THREE.ConeGeometry(0.1, 0.28, 4), "#e8eef4", [0, 0.78, 0]),
  P(box(0.22, 0.3, 0.02), "#e2462f", [0, -0.55, 0]), P(box(0.02, 0.3, 0.22), "#fff3d0", [0, -0.55, 0]),
];

const worlds: Worlds = {
  arena: () => {
    const S = stage({ sky: ["#2d6fc0", "#8cc4ee", "#ffe3ae"], fog: ["#f0d2a0", 35, 110], sun: [-10, 20, 16], sunColor: "#fff0cc", sunPower: 2.6, ambient: "#fff1d8", groundLight: "#a8744a", ambientPower: 1.55, shadow: 16 });
    S.add(ground(220, 220, 60, ["#dcae6a", "#d6a662", "#e2b674"], { bump: 0.08 }));
    // ring of stands with onlookers behind the device
    const looks = ["#f4efe2", "#c2452d", "#2f63b5", "#e9a13a", "#3f8a5a", "#8a3b6a"].map((c, i) => soldierGeo({ cloth: c, top: c, turban: i % 2 ? "#a83224" : "#f2e6c4", spear: false }));
    looks.forEach((g, k) => {
      const c = crowd(g, 26, false); S.add(c.mesh);
      for (let i = 0; i < 26; i++) { const n = i * 6 + k, row = n % 3, an = Math.PI * 0.55 + ((Math.floor(n / 3) + 0.5) / 52) * Math.PI * 0.9, R = 10 + row * 1.5; c.set(i, Math.sin(an) * R, row * 0.75, Math.cos(an) * R, an + Math.PI, 1); }
    });
    for (let row = 0; row < 3; row++) { const m = mesh(Array.from({ length: 24 }, (_, i) => { const an = Math.PI * 0.55 + ((i + 0.5) / 24) * Math.PI * 0.9, R = 10 + row * 1.5; return P(box((R * Math.PI * 0.9) / 24 + 0.1, row * 0.75 + 0.02, 1.4), row % 2 ? "#a85a34" : "#bd6a3c", [Math.sin(an) * R, (row * 0.75) / 2, Math.cos(an) * R], [0, an, 0]); }), { shadow: false }); S.add(m); }
    const flags = [-9, -5.5, 5.5, 9].map((x, i) => { const f = flag(1.6, 1, i % 2 ? "#ff8a1f" : "#c2261e", 7); f.group.position.set(x, 0, -12); S.add(f.group); return f; });
    // the device: two tall posts, a wheel with a hole, and the mark hung above it
    S.add(mesh([
      ...[-1.9, 1.9].flatMap((x) => [P(cyl(0.14, 0.2, 6.3, 8), "#8a4f26", [x, 3.15, 0]), P(ball(0.24, 1), "#ffd35c", [x, 6.4, 0])]),
      P(box(3.8, 0.14, 0.14), "#8a4f26", [0, 6.15, 0]), P(box(1.1, 0.12, 0.16), "#8a4f26", [-1.4, HOLE_Y, 0]), P(box(1.1, 0.12, 0.16), "#8a4f26", [1.4, HOLE_Y, 0]),
    ]));
    const wheel = mesh([P(torus(0.95, 0.13, 24, 6), "#b9712f", [0, 0, 0], [Math.PI / 2, 0, 0]), P(torus(0.5, 0.08, 20, 6), "#f2b632", [0, 0, 0], [Math.PI / 2, 0, 0]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => P(box(0.4, 0.07, 0.11), "#b9712f", [Math.sin((i / 8) * Math.PI * 2) * 0.72, 0, Math.cos((i / 8) * Math.PI * 2) * 0.72], [0, (i / 8) * Math.PI * 2 + Math.PI / 2, 0]))]);
    wheel.position.set(0, HOLE_Y, 0); S.add(wheel);
    const string = mesh([P(cyl(0.015, 0.015, 6.15 - MARK_Y, 4), "#fff3d0", [0, (6.15 + MARK_Y) / 2, 0])], { shadow: false }); S.add(string);
    const mark = mesh([P(cyl(0.42, 0.42, 0.12, 20), "#ffd35c", [0, 0, 0], [Math.PI / 2, 0, 0]), P(cyl(0.27, 0.27, 0.15, 20), "#c8281f", [0, 0, 0], [Math.PI / 2, 0, 0]), P(cyl(0.11, 0.11, 0.18, 14), "#fff3d0", [0, 0, 0], [Math.PI / 2, 0, 0])]); S.add(mark);
    // three choices on a low table
    const table = new THREE.Group(); S.add(table);
    table.add(mesh([P(box(3.7, 0.16, 0.7), "#8d2b2b", [0, 0.95, 0]), P(box(3.75, 0.06, 0.75), "#f2b632", [0, 1.05, 0]), ...[-1.7, 1.7].map((x) => P(box(0.14, 0.95, 0.5), "#7a4a22", [x, 0.47, 0]))]));
    const boards = [-1.25, 0, 1.25].map((x) => { const m = mesh([P(box(1.12, 1.85, 0.06), "#f2b632", [0, 0, 0]), P(box(1.02, 1.75, 0.08), "#3a1c3e", [0, 0, 0.01])]); m.position.set(x, 1.98, -0.2); table.add(m); return m; });
    const bundles = [1, 3, 5].map((n, i) => { const g = new THREE.Group(); g.position.set((i - 1) * 1.25, 1.9, 0); for (let k = 0; k < n; k++) { const m = mesh(arrowGeo()); const d = k - (n - 1) / 2; m.position.set(d * 0.17, -Math.abs(d) * 0.04, (k % 2) * 0.05); m.rotation.z = -d * 0.09; g.add(m); } table.add(g); return g; });
    // the stiff bow on a stand, and the king
    const stand = new THREE.Group(); S.add(stand);
    stand.add(mesh([P(box(2.2, 0.5, 1.1), "#8d2b2b", [0, 0.25, 0]), P(box(2.3, 0.1, 1.2), "#f2b632", [0, 0.53, 0]), P(cyl(0.07, 0.09, 0.5, 6), "#d9a02b", [-0.45, 0.8, 0]), P(cyl(0.07, 0.09, 0.5, 6), "#d9a02b", [0.45, 0.8, 0]),
      P(new THREE.TorusGeometry(1.25, 0.09, 6, 28, Math.PI * 0.8), "#a8581c", [0, 0.55, 0], [0, 0, Math.PI * 0.1]), P(cyl(0.012, 0.012, 2.38, 4), "#fff6df", [0, 0.94, 0], [0, 0, Math.PI / 2]),
      P(cyl(0.12, 0.12, 0.3, 8), "#f2b632", [0, 1.8, 0], [0, 0, Math.PI / 2])]));
    const king = person({ cloth: "#f4efe2", armour: "#7a2a6a", crown: true, beard: "#8d8a86", trim: "#f2b632" }); S.add(king.group);
    const hero = person({ cloth: "#f4efe2", top: "#e9872b", bow: true }); S.add(hero.group);
    const arrows = [0, 1, 2, 3, 4].map(() => { const m = mesh(arrowGeo()); S.add(m); return m; });
    const dust = puffs(18, "#f0d29a", { spread: 1.6, rise: 0.9, size: 0.45, life: 1.1, opacity: 0.7 }); S.add(dust.group);
    const burst = puffs(16, "#ffe27a", { spread: 1.4, rise: 0.4, size: 0.2, life: 0.8, opacity: 0.9, basic: true }); S.add(burst.group);
    const reset = (T: number) => {
      flags.forEach((f, i) => f.tick(T + i));
      for (const o of [table, stand, king.group, hero.group, dust.group, burst.group, ...arrows]) o.visible = false;
      mark.position.set(...MARK); mark.rotation.set(0, Math.sin(T * 1.3) * 0.2, 0); mark.scale.setScalar(1); mark.visible = string.visible = true;
    };
    /** Put arrow i at fraction q of the way from the bow to the mark. */
    const fly = (i: number, q: number) => {
      const m = arrows[i], from = new THREE.Vector3(...START), to = new THREE.Vector3(MARK[0] + (i - 2) * 0.11, MARK[1] - 0.45, MARK[2] + 0.1), d = to.clone().sub(from).normalize();
      m.visible = q > 0; m.position.copy(from).lerp(to, clamp(q)); m.quaternion.setFromUnitVectors(UP, d);
    };
    return { stage: S, reset, boards, table, bundles, stand, king, hero, fly, mark, string, dust, burst };
  },
  road: () => {
    const S = stage({ sky: ["#5a3f8f", "#e0788a", "#ffd08a"], fog: ["#e9a27e", 30, 100], sun: [12, 16, 14], sunColor: "#ffd9a0", sunPower: 2.7, ambient: "#ffe6d0", groundLight: "#8a5a42", ambientPower: 1.5, shadow: 14 });
    S.add(ground(220, 220, 60, ["#c99059", "#c18852", "#d09a62"], { bump: 0.08 }));
    const r = rng(8);
    for (let i = 0; i < 34; i++) { const x = (r() < 0.5 ? -1 : 1) * (6 + r() * 30), z = -40 + r() * 52; S.add(put(mesh(treeGeo(i, "#6f8a3a")), [x, 0, z], r() * 6, 0.9 + r() * 0.7)); }
    const car = new THREE.Group(); S.add(car);
    car.add(mesh(chariotGeo("#a53a24", "#ff8a1f", undefined, "#f3efe6")));
    const shalya = person({ cloth: "#f4efe2", armour: "#2f63b5", turban: "#f2e6c4", beard: "#6b5a4a" }); shalya.group.position.set(0.1, 0.84, 0.48); car.add(shalya.group);
    const karna = person({ cloth: "#f4efe2", armour: "#e0a526", crown: true, bow: true }); karna.group.position.set(-0.1, 1.15, -0.45); car.add(karna.group);
    const dust = puffs(20, "#e8bf8a", { spread: 1.8, rise: 1.2, size: 0.5, life: 1.3, opacity: 0.5 }); S.add(dust.group);
    return { stage: S, car, shalya, karna, dust };
  },
  village: () => {
    const S = stage({ sky: ["#1f5fae", "#7fbdea", "#ffe8bc"], fog: ["#ecd8ae", 35, 110], sun: [-12, 20, 16], sunPower: 2.6, ambientPower: 1.55, shadow: 16 });
    S.add(ground(220, 220, 60, ["#d2a868", "#cba062", "#d9b275"], { bump: 0.08 }));
    const r = rng(12);
    for (let i = 0; i < 36; i++) { const an = Math.PI * 0.5 + r() * Math.PI, d = 13 + r() * 30; S.add(put(mesh(treeGeo(i)), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 0.9 + r() * 0.8)); }
    const hut = (wall: string, roof: string) => [P(box(2.2, 1.5, 1.8), wall, [0, 0.75, 0]), P(new THREE.ConeGeometry(1.85, 1.1, 4), roof, [0, 2.05, 0], [0, Math.PI / 4, 0]), P(box(0.6, 1.0, 0.08), "#4a2c18", [0, 0.5, 0.92])];
    const pot = (x: number, z: number, s: number, c = "#b8552c") => [P(ball(0.3 * s, 1), c, [x, 0.27 * s, z], [0, 0, 0], [1, 0.9, 1]), P(cyl(0.13 * s, 0.11 * s, 0.14 * s, 8), c, [x, 0.56 * s, z])];
    // A: potter
    const A = new THREE.Group(); A.position.set(-1.45, 0, 2.6); S.add(A);
    A.add(mesh([...hut("#e8cfa0", "#9a6a2e").map((g) => g.scale(0.85, 0.85, 0.85)), ...pot(-0.8, 1.35, 1), ...pot(-0.2, 1.55, 1.25), ...pot(0.45, 1.3, 0.9), ...pot(0.95, 1.55, 1), P(cyl(0.45, 0.5, 0.18, 14), "#7a4a22", [0.55, 0.35, 2.2]), ...pot(0.55, 2.2, 0.01)]));
    const spin = mesh(pot(0, 0, 0.9)); spin.position.set(0.55, 0.44, 2.2); A.add(spin);
    const potter = person({ cloth: "#f4efe2", bare: true, turban: "#c2452d" }); put(potter.group, [-0.35, 0, 2.2], 0.5); A.add(potter.group);
    // B: king's palace
    const B = new THREE.Group(); B.position.set(0.1, 0, -3.6); S.add(B);
    B.add(mesh([P(box(4.2, 0.5, 2.6), "#c9a46a", [0, 0.25, 0]), P(box(3.6, 2.0, 2), "#f6ead0", [0, 1.5, 0]), P(box(3.9, 0.25, 2.3), "#f2b632", [0, 2.6, 0]), P(cyl(0.75, 0.85, 0.5, 10), "#f6ead0", [0, 2.95, 0]), P(ball(0.8, 2), "#f2b632", [0, 3.3, 0]), P(cyl(0.03, 0.03, 0.6, 5), "#ffd35c", [0, 4.3, 0]),
      ...[-1.55, 1.55].flatMap((x) => [P(cyl(0.45, 0.45, 0.9, 8), "#f6ead0", [x, 3.1, 0]), P(ball(0.5, 1), "#f2b632", [x, 3.65, 0])]), ...[-1.2, -0.45, 0.45, 1.2].map((x) => P(cyl(0.09, 0.11, 1.9, 8), "#d9823a", [x, 1.45, 1.12])), P(box(0.7, 1.3, 0.1), "#6a2a1a", [0, 1.15, 1.0])]));
    // C: farmer
    const C = new THREE.Group(); C.position.set(1.65, 0, 2.6); S.add(C);
    C.add(mesh([...hut("#d8b27a", "#c59a3a").map((g) => g.scale(0.75, 0.75, 0.75)), ...Array.from({ length: 30 }, (_, i) => P(new THREE.ConeGeometry(0.1, 0.55 + (i % 3) * 0.08, 5), i % 2 ? "#e0b63a" : "#8fae3a", [-0.85 + (i % 6) * 0.34, 0.28, 1.2 + Math.floor(i / 6) * 0.33]))]));
    const farmer = person({ cloth: "#e9e2d0", top: "#3f8a5a", turban: "#f2e6c4" }); put(farmer.group, [-0.2, 0, 3.1], -0.3); C.add(farmer.group);
    return { stage: S, A, B, C, spin, potter, farmer };
  },
};

const F = "arena";
const choices = (w: any, T: number) => { w.table.visible = true; w.boards.forEach((m: any) => (m.visible = true)); put(w.table, [0, 0, 1.0]); w.bundles.forEach((b: any, i: number) => { b.visible = true; b.position.set((i - 1) * 1.25, 1.9 + Math.sin(T * 3 + i * 2) * 0.05, 0); b.rotation.y = Math.sin(T * 1.2 + i) * 0.3; b.scale.setScalar(1); }); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(15), world: F, draw: (w, s, p, T) => {
    w.reset(T); choices(w, T); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([0.9, 3.2, 12.6], [-0.3, 3.2, 11.9], smooth(p)), [0, 3.7, 0], 0, 48);
    const tag = (n: number, label: string, x: number) => ({ text: label, at: [x, 3.0, 1.0] as V3, show: 1, color: n ? "#ffe08a" : "#ffffff", size: 66 });
    return [tag(11, "A · 1", -1.25), tag(12, "B · 3", 0), tag(14, "C · 5", 1.25)];
  } },
  { name: "bow", from: a(15), to: a(23), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.stand.visible = true; put(w.stand, [0, 0, 3.4]); w.king.group.visible = true; put(w.king.group, [1.15, 0, 4.5], -0.35); w.king.idle(T); w.king.armR.rotation.x = -1.0 * ramp(s, 0.2, 0.9); w.stage.follow([0, 0, 3]);
    w.stage.look(mix3([-2.0, 4.0, 12.0], [0.2, 3.6, 11.0], smooth(p)), [0.1, 1.15, 3.6], 0, 44);
    return [{ text: "Raja Drupad", at: [1.15, 2.4, 4.5], show: ramp(s, 0.7, 1.0), color: "#ffe08a", size: 52 }];
  } },
  { name: "device", from: a(23), to: a(30), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([3.5, 1.6, 10], [1.2, 3.4, 8.2], smooth(p)), [0, lerp(3.8, 4.7, smooth(p)), 0], 0, 48);
    return [{ text: "Nishana", at: [0.55, MARK_Y, 0], show: ramp(T, a(29) / 30 - 0.1, a(29) / 30 + 0.2), color: "#ffe08a", size: 50 }, { text: "Yantra", at: [-1.0, HOLE_Y - 0.45, 0.4], show: ramp(T, a(25) / 30 - 0.1, a(25) / 30 + 0.2), color: "#ffffff", size: 50 }];
  } },
  { name: "hole", from: a(30), to: a(39), world: F, draw: (w, s, p, T) => {
    w.reset(T); const q = smooth(p); w.stage.follow([0, 0, 0]);
    // from below: the mark is seen through the hole
    w.stage.look(mix3([2.6, 1.0, 4.6], [0.05, 0.7, 1.7], q), mix3([0, 3.9, 0], [0, 4.6, 0], q), 0, 52);
    return [{ text: "Chhed", at: [-0.45, HOLE_Y, 0.2], show: ramp(T, a(33) / 30 - 0.1, a(33) / 30 + 0.2), color: "#ffffff", size: 52 }];
  } },
  { name: "rise", from: a(39), to: a(46), world: F, draw: (w, s, p, T) => {
    w.reset(T); const walk = ramp(p, 0, 0.5); w.hero.group.visible = true; put(w.hero.group, [lerp(0.9, 0, walk), 0, lerp(4.0, 1.8, walk)], lerp(Math.PI * 1.22, Math.PI, ramp(p, 0.4, 0.65)));
    w.hero.group.userData.y = 0; w.hero.walk(walk * 16, walk < 0.98 ? 0.5 : 0); w.hero.armL.rotation.x = -1.6 * ramp(p, 0.55, 0.85); w.hero.armR.rotation.x = -1.2 * ramp(p, 0.65, 0.95); w.stage.follow([0, 0, 2]);
    w.stage.look(mix3([-1.0, 2.8, 8.6], [-0.3, 2.4, 7.0], smooth(p)), [0, 1.35, 1.0], 0, 48);
    return [{ text: "Arjun", at: [w.hero.group.position.x, 2.4, w.hero.group.position.z], show: ramp(s, 0.2, 0.5), color: "#ffe08a", size: 56 }];
  } },
  { name: "shoot", from: a(46), to: a(54), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.hero.group.visible = true; put(w.hero.group, [0, 0, 1.8], Math.PI); w.hero.armL.rotation.x = -2.1; w.hero.armR.rotation.x = -1.7 + Math.sin(s * 14) * 0.15 * (1 - ramp(p, 0.6, 0.7)); w.stage.follow([0, 0, 0]);
    const hit = a(51) / 30;
    for (let i = 0; i < 5; i++) w.fly(i, ramp(T, a(46) / 30 + 0.2 + i * 0.22, a(46) / 30 + 0.75 + i * 0.22) * (T < hit ? 1 : 0));
    const fall = clamp((T - hit) / 1.0);
    if (T >= hit) { w.string.visible = false; w.mark.position.set(0, lerp(MARK_Y, 0.2, fall * fall), lerp(0, 0.15, fall)); w.mark.rotation.set(-fall * Math.PI / 2, fall * 3, 0); w.burst.group.visible = fall < 0.8; w.burst.group.position.set(...MARK); w.burst.tick(s * 1.3); }
    w.dust.group.visible = fall >= 1; w.dust.group.position.set(0, 0.1, 0.15); w.dust.tick(s);
    w.stage.look(mix3([7.0, 2.4, 5.0], [6.0, 3.0, 6.0], smooth(p)), [0, lerp(3.4, 2.8, ramp(T, hit, hit + 0.9)), 0.8], 0, 47);
    return [{ text: "5 teer", at: [0.2, 2.9, 1.4], show: ramp(s, 0.3, 0.6) * (1 - ramp(T, hit - 0.2, hit)), color: "#ffe08a", size: 58 }];
  } },
  { name: "answer", from: a(54), to: a(56), world: F, draw: (w, s, p, T) => {
    w.reset(T); choices(w, T); w.mark.visible = w.string.visible = false; w.boards[0].visible = w.boards[1].visible = w.boards[2].visible = false; const q = ramp(s, 0.1, 0.6); w.bundles[0].visible = w.bundles[1].visible = false; w.bundles[2].position.x = lerp(1.25, 0, q); w.bundles[2].scale.setScalar(1 + q * 0.8); w.bundles[2].position.y = 1.9 + q * 0.55; w.bundles[2].rotation.y = 0; w.stage.follow([0, 0, 0]);
    w.burst.group.visible = true; w.burst.group.position.set(0, 2.6, 0.8); w.burst.tick(s);
    w.stage.look(mix3([0, 3.0, 9.4], [0, 2.9, 8.4], p), [0, 2.9, 0], 0, 46);
    return [{ text: "C · 5 teer", at: [0, 4.15, 1.0], show: ramp(s, 0.3, 0.55), color: "#8dff9a", size: 72 }];
  } },
  { name: "yesterday", from: a(56), to: a(64), world: "road", draw: (w, s, p, T) => {
    const z = lerp(-2.5, 0.5, p); w.car.position.set(0, Math.abs(Math.sin(T * 11)) * 0.04, z); w.karna.idle(T); w.shalya.idle(T); w.karna.armL.rotation.x = -1.4; w.shalya.armL.rotation.x = -1.35; w.shalya.armR.rotation.x = -1.35 + Math.sin(T * 8) * 0.08;
    w.dust.group.position.set(0, 0, z - 1); w.dust.tick(T); w.stage.follow([0, 0, z]);
    w.stage.look(mix3([10.4, 3.2, z + 4.0], [9.6, 3.4, z + 4.8], smooth(p)), [0, 1.9, z + 1.4], 0, 47);
    return [{ text: "Karna", at: [-0.1, 3.7, z - 0.7], show: ramp(T, a(60) / 30 - 0.1, a(60) / 30 + 0.2), color: "#ffe08a", size: 52 }, { text: "Saarathi: Shalya", at: [0.3, 0.1, z + 1.0], show: ramp(T, a(59) / 30 - 0.1, a(59) / 30 + 0.2), color: "#9cd0ff", size: 50 }];
  } },
  { name: "ask", from: a(64), to: END, world: "village", draw: (w, s, p, T) => {
    const near = T >= a(73) / 30 - 0.2, q = near ? ramp(T, a(73) / 30 - 0.2, END / 30) : ramp(T, a(64) / 30, a(73) / 30);
    w.spin.rotation.y = T * 5; w.potter.idle(T); w.potter.armL.rotation.x = w.potter.armR.rotation.x = -0.9 + Math.sin(T * 6) * 0.1; w.farmer.idle(T); w.farmer.armR.rotation.x = -0.5; w.stage.follow([0, 0, 0]);
    // two angles: from the left while the question is asked, from the right while the choices are named
    w.stage.look(near ? mix3([2.4, 10.2, 15.6], [1.0, 9.8, 15.2], q) : mix3([-3.0, 10.0, 16.2], [-1.6, 9.9, 15.9], q), [0.1, 1.1, 0.6], 0, 46);
    const tag = (n: number, text: string, at: V3) => ({ text, at, show: ramp(T, a(n) / 30 - 0.15, a(n) / 30 + 0.15), color: "#ffe08a", size: 60 });
    return [tag(73, "A · Kumhaar", [-1.45, 0.7, 4.4]), tag(74, "B · Raja", [0.1, 1.0, -2.0]), tag(76, "C · Kisaan", [1.6, 0.7, 4.4])];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q19-paanch-teer/vo.wav" worlds={worlds} shots={shots} flashes={[a(51), a(55)]} keywords={["teer", "teer?", "paanch!", "paanch?", "nishana", "nishana.", "yantra", "chhed", "Arjun", "paanchon", "Karna", "Shalya"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="dhol" at={a(11)} /><Sfx name="dhol" at={a(12)} /><Sfx name="dhol" at={a(14)} /><Sfx name="whoosh" at={a(15)} /><Sfx name="clang" at={a(20)} volume={0.35} /><Sfx name="whoosh" at={a(23)} /><Sfx name="riser" at={a(34)} volume={0.4} /><Sfx name="whoosh" at={a(39)} /><Sfx name="whoosh" at={a(46) + 8} /><Sfx name="whoosh" at={a(46) + 21} volume={0.5} /><Sfx name="clang" at={a(51)} /><Sfx name="boom" at={a(55)} volume={0.6} /><Sfx name="whoosh" at={a(56)} /><Sfx name="shankh" at={a(64)} volume={0.3} />
    </>}>
    <Big from={0} to={a(15)} text="Nishane ke liye|*kitne teer?*" size={106} />
    <Big from={a(17)} to={a(23)} text="Bahut *kada*|dhanush" size={100} />
    <Big from={a(30)} to={a(39)} text="Shart: *chhed*|ke paar" size={100} />
    <Big from={a(39)} to={a(46)} text="*Arjun* uthe" size={110} />
    <Big from={a(51)} to={a(54)} text="Nishana *neeche!*" size={100} />
    <Big from={a(54)} to={a(56)} text="Jawab:|*PAANCH!*" size={130} />
    <Big from={a(56)} to={a(64)} text="*Kal* ka jawab" size={96} />
    <Big from={a(64)} to={END} text="Pandav kiske|*ghar* thehre?" size={100} />
  </WorldReel>
);
