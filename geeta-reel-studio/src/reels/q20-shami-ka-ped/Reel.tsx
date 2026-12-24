// Quiz reel: on which tree did the Pandavas hide their weapons? (Virata Parva, Ganguli: a Shami tree.)
// The trees, gate, houses, clothes and bundle are an artist's drawing. No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, cyl, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q20-shami-ka-ped/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 29);
const END = durationInFrames;

type G = THREE.BufferGeometry;
/** A branch from one point to another. */
const limb = (from: V3, to: V3, r0: number, r1: number, c: string) => {
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), d = B.clone().sub(A), g = cyl(r1, r0, d.length(), 7);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = A.add(B).multiplyScalar(0.5);
  return P(g, c, [m.x, m.y, m.z]);
};
const leaves = (seed: number, centre: V3, spread: V3, n: number, size: number, cols: string[]) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => P(ball(size * (0.7 + r() * 0.6), 0), cols[i % cols.length], [centre[0] + (r() - 0.5) * spread[0], centre[1] + (r() - 0.5) * spread[1], centre[2] + (r() - 0.5) * spread[2]], [r(), r() * 3, r()], [1, 0.6, 1]));
};
const BARK = "#7a5236";
/** Shami: rough trunk, spreading limbs, fine feathery crown. About 7 high. */
const shami = () => {
  const out: G[] = [limb([0, 0, 0], [0.1, 2.4, 0], 0.55, 0.38, BARK), limb([0.1, 2.4, 0], [0, 4.6, 0], 0.38, 0.2, BARK)];
  const tips: V3[] = [[-2.6, 4.6, 0.2], [2.5, 4.3, 0.5], [-1.6, 6, -0.6], [1.7, 6.1, -0.3], [0, 6.6, 0], [0.4, 5.4, -1.8]];
  tips.forEach((p, i) => { out.push(limb([0.08, 2.4 + (i % 3) * 0.6, 0], p, 0.22, 0.07, BARK), ...leaves(20 + i, [p[0], p[1] + 0.35, p[2]], [2.2, 1.0, 1.8], 34, 0.3, ["#6f9a4a", "#85ad55", "#9bbf66", "#5f8a42"])); });
  return out;
};
/** Banyan: very wide crown with roots hanging to the ground. */
const banyan = () => {
  const out: G[] = [limb([0, 0, 0], [0, 2.4, 0], 0.55, 0.4, "#8a6a4c")];
  [-1.5, -1.0, 1.0, 1.45].forEach((x, i) => out.push(limb([x, 0, 0.3 - i * 0.12], [x * 0.95, 3.2, 0.2], 0.07, 0.05, "#9a7a58")));
  out.push(...leaves(3, [0, 3.7, 0], [3.6, 1.2, 2.2], 80, 0.5, ["#2f6b32", "#3d7d3a", "#4b8a3e"]));
  return out;
};
/** Peepal: tall, round, light green, with pointed leaf tips. */
const peepal = () => {
  const out: G[] = [limb([0, 0, 0], [0, 3, 0], 0.42, 0.25, "#a9927a")];
  out.push(...leaves(9, [0, 4.3, 0], [2.8, 2.4, 2.0], 75, 0.45, ["#6cc04a", "#84d05a", "#58a83e"]));
  const r = rng(10); for (let i = 0; i < 40; i++) out.push(P(new THREE.ConeGeometry(0.2, 0.55, 4), "#8fd862", [(r() - 0.5) * 3.2, 3.2 + r() * 2.4, 0.6 + r() * 0.5], [Math.PI, r() * 3, 0], [1, 1, 0.25]));
  return out;
};
const bowG = (R: number, c = "#b9661f"): G[] => [P(new THREE.TorusGeometry(R, R * 0.065, 6, 26, Math.PI * 0.8), c, [0, 0, 0], [0, 0, -Math.PI * 0.4]), P(torus(R * 0.075, R * 0.04, 8, 5), "#ffd35c", [R, 0, 0], [Math.PI / 2, 0, 0])];
const sword = (x: number, y: number, z: number, ry: number): G[] => [P(box(0.11, 0.04, 1.2), "#dfe7ee", [x, y, z], [0, ry, 0]), P(box(0.34, 0.07, 0.08), "#f2b632", [x - Math.sin(ry) * 0.62, y, z - Math.cos(ry) * 0.62], [0, ry, 0]), P(box(0.09, 0.07, 0.3), "#6a2a1a", [x - Math.sin(ry) * 0.8, y, z - Math.cos(ry) * 0.8], [0, ry, 0])];
const quiver = (x: number, z: number, ry: number): G[] => [P(cyl(0.17, 0.13, 0.9, 9), "#a8321f", [x, 0.17, z], [Math.PI / 2, ry, 0]), ...[-0.07, 0, 0.07].map((k) => P(new THREE.ConeGeometry(0.06, 0.2, 4), "#e8eef4", [x + Math.sin(ry) * 0.55 + k, 0.2, z + Math.cos(ry) * 0.55], [Math.PI / 2, ry, 0]))];
const pile = (): G[] => [
  P(box(2.3, 0.08, 1.7), "#e9872b", [0, 0.04, 0]),
  ...bowG(0.9).map((g) => g.rotateX(-Math.PI / 2).translate(-0.9, 0.16, 0)), P(cyl(0.012, 0.012, 1.71, 4), "#fff6df", [-0.62, 0.16, 0], [Math.PI / 2, 0, 0]),
  ...sword(0.05, 0.12, 0.05, 0.3), ...sword(0.35, 0.14, -0.05, -0.25), ...quiver(0.75, 0, 0.15), ...quiver(1.0, 0.05, -0.2),
];
/** The weapons rolled in cloth and tied with rope. Lies along x. */
const bundleG = (): G[] => [
  P(cyl(0.3, 0.3, 2.0, 10), "#e9872b", [0, 0, 0], [0, 0, Math.PI / 2]),
  ...[-0.7, 0, 0.7].map((x) => P(torus(0.31, 0.045, 14, 5), "#f7e7b4", [x, 0, 0], [0, Math.PI / 2, 0])),
  ...[-1, 1].flatMap((s) => [P(cyl(0.035, 0.05, 0.6, 6), "#b9661f", [s * 1.25, 0.08, 0], [0, 0, -s * 1.25]), P(box(0.1, 0.1, 0.1), "#ffd35c", [s * 1.52, 0.17, 0])]),
  P(box(0.3, 0.07, 0.07), "#dfe7ee", [1.12, -0.12, 0.1]),
];
const hut = (): G[] => [P(box(2.6, 1.7, 2), "#e8cfa0", [0, 0.85, 0]), P(new THREE.ConeGeometry(2.15, 1.3, 4), "#9a6a2e", [0, 2.35, 0], [0, Math.PI / 4, 0]), P(box(0.7, 1.15, 0.08), "#4a2c18", [0, 0.57, 1.03])];
const pot = (x: number, z: number, s: number, c = "#b8552c"): G[] => [P(ball(0.3 * s, 1), c, [x, 0.27 * s, z], [0, 0, 0], [1, 0.9, 1]), P(cyl(0.13 * s, 0.11 * s, 0.14 * s, 8), c, [x, 0.56 * s, z])];
const palace = (): G[] => [P(box(6.4, 0.5, 3), "#c9a46a", [0, 0.25, 0]), P(box(5.6, 2.8, 2.2), "#f6ead0", [0, 1.9, 0]), P(box(6, 0.3, 2.5), "#f2b632", [0, 3.4, 0]), P(ball(1.0, 2), "#f2b632", [0, 3.9, 0]), P(cyl(0.04, 0.04, 0.8, 5), "#ffd35c", [0, 5.2, 0]),
  ...[-2.4, 2.4].flatMap((x) => [P(cyl(0.6, 0.6, 1.2, 8), "#f6ead0", [x, 4.1, 0]), P(ball(0.65, 1), "#f2b632", [x, 4.8, 0])]), ...[-2, -0.8, 0.8, 2].map((x) => P(cyl(0.13, 0.16, 2.7, 8), "#d9823a", [x, 1.85, 1.25])), P(box(1.1, 2, 0.1), "#6a2a1a", [0, 1.5, 1.12])];
const BHIM = { cloth: "#f4efe2", bare: true, turban: "#c2452d", beard: "#2a1a12", trim: "#f2b632" };

const base = (sky: [string, string, string], fogC: string, sun: V3, sunColor: string, cols: string[], shadow = 14) => {
  const S = stage({ sky, fog: [fogC, 35, 110], sun, sunColor, sunPower: 2.7, ambient: "#fff0da", groundLight: "#8a6a44", ambientPower: 1.55, shadow });
  S.add(ground(220, 220, 60, cols, { bump: 0.08 }));
  return S;
};
const ringTrees = (S: ReturnType<typeof stage>, seed: number, n: number, min: number) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const an = Math.PI * 0.45 + r() * Math.PI * 1.1, d = min + r() * 30; S.add(put(mesh(treeGeo(seed + i, i % 2 ? "#4b8f3c" : "#3d7a36"), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1 + r())); }
};

const worlds: Worlds = {
  choice: () => {
    const S = base(["#2d6fc0", "#8cc4ee", "#ffe3ae"], "#f0d8a8", [-10, 20, 16], "#fff0cc", ["#a9b45c", "#a1ac55", "#b4bd68"]);
    ringTrees(S, 4, 30, 18);
    const A = mesh(banyan()), B = mesh(peepal()), C = mesh(shami());
    put(A, [-2.45, 0, 0.2], 0, 0.78); put(B, [0, 0, -5], 0, 1.3); put(C, [2.55, 0, 0.2], 0, 0.62); S.add(A, B, C);
    const w = mesh(pile()); put(w, [0, 0.02, 1.7], 0, 1.2); S.add(w);
    return { stage: S };
  },
  road: () => {
    const S = base(["#2a62b0", "#8fc4ea", "#ffdca0"], "#efd3a0", [-12, 18, 14], "#ffecc0", ["#c9a562", "#c19d5a", "#d0ae6c"]);
    ringTrees(S, 30, 46, 9);
    const looks = [
      { cloth: "#f4efe2", top: "#d9822b", turban: "#a83224", bow: true }, { cloth: "#f4efe2", top: "#8a3b20", turban: "#f2e6c4", beard: "#2a1a12" }, { cloth: "#f4efe2", top: "#e9872b", turban: "#2f63b5", bow: true },
      { woman: true, cloth: "#b8324f" }, { cloth: "#f4efe2", top: "#3f8a5a", turban: "#f2e6c4" }, { cloth: "#f4efe2", top: "#2f63b5", turban: "#c2452d" },
    ];
    const group = looks.map((l) => { const p = person(l); S.add(p.group); return p; });
    // the city gate and its guard
    const gate = new THREE.Group(); S.add(gate);
    gate.add(mesh([...[-2.9, 2.9].flatMap((x) => [P(box(1.8, 4.6, 1.6), "#d9a06a", [x, 2.3, 0]), P(box(2.1, 0.3, 1.9), "#f2b632", [x, 4.7, 0]), P(ball(0.7, 1), "#f2b632", [x, 5.3, 0])]), P(box(4.2, 0.8, 1.2), "#c98a55", [0, 4, 0]), P(box(8, 2.6, 0.6), "#c98a55", [-7.6, 1.3, 0]), P(box(8, 2.6, 0.6), "#c98a55", [7.6, 1.3, 0])]));
    const guard = person({ cloth: "#f4efe2", armour: "#7a2a6a", helmet: "#c9a24a", spear: true }); S.add(guard.group);
    const dust = puffs(18, "#ead09a", { spread: 2, rise: 0.9, size: 0.4, life: 1.3, opacity: 0.45 }); S.add(dust.group);
    return { stage: S, group, gate, guard, dust };
  },
  forest: () => {
    const S = base(["#3b2f78", "#c4607c", "#ffc27a"], "#d98a74", [10, 16, 16], "#ffd09a", ["#8d8a52", "#85824b", "#97935c"]);
    ringTrees(S, 60, 34, 14);
    const tree = mesh(shami()); S.add(tree);
    // a quiet cremation ground: stone platforms and thin smoke, nothing else
    S.add(mesh([[-4.6, -2.4], [-6.2, 0.6], [-6.8, -4.6], [-3.6, -6]].flatMap(([x, z]) => [P(box(1.6, 0.35, 0.9), "#8d867c", [x, 0.17, z], [0, 0.4, 0]), P(box(1.1, 0.25, 0.6), "#a39c90", [x, 0.45, z], [0, 0.4, 0])])));
    const smoke = [[-4.6, -2.4], [-6.8, -4.6]].map(([x, z]) => { const s = puffs(10, "#d8d0d4", { spread: 0.6, rise: 2.8, size: 0.35, life: 3, opacity: 0.45 }); s.group.position.set(x, 0.5, z); S.add(s.group); return s; });
    const arjun = person({ cloth: "#f4efe2", top: "#e9872b", turban: "#2f63b5" }); S.add(arjun.group);
    const nakul = person({ cloth: "#f4efe2", top: "#3f8a5a", turban: "#f2e6c4" }); S.add(nakul.group);
    const others = [{ cloth: "#f4efe2", top: "#d9822b", turban: "#a83224" }, { cloth: "#f4efe2", top: "#8a3b20", turban: "#f2e6c4", beard: "#2a1a12" }, { cloth: "#f4efe2", top: "#2f63b5", turban: "#c2452d" }, { woman: true, cloth: "#b8324f" }].map((l) => { const p = person(l); S.add(p.group); return p; });
    const bow = new THREE.Group(); bow.add(mesh(bowG(1.1, "#d98a1f"))); S.add(bow);
    const string = mesh([P(cyl(0.016, 0.016, 2.09, 5), "#fff6df", [0.34, 0, 0])], { shadow: false }); bow.add(string);
    const loose = mesh([limb([0.34, 1.045, 0], [0.55, 0.2, 0.1], 0.016, 0.016, "#fff6df"), limb([0.55, 0.2, 0.1], [0.25, -0.45, 0.15], 0.016, 0.016, "#fff6df")], { shadow: false }); bow.add(loose);
    const bundle = mesh(bundleG()); S.add(bundle);
    const spark = puffs(22, "#ffe27a", { spread: 3.6, rise: 1.6, size: 0.16, life: 1.6, opacity: 0.95, basic: true }); S.add(spark.group);
    const reset = (T: number) => {
      smoke.forEach((s) => s.tick(T));
      for (const o of [arjun.group, nakul.group, bow, bundle, spark.group, ...others.map((p) => p.group)]) o.visible = false;
    };
    const family = (T: number) => { const spots: V3[] = [[-2.4, 0, 3.0], [-3.2, 0, 2.0], [2.6, 0, 2.2], [3.3, 0, 3.2]]; others.forEach((p, i) => { p.group.visible = true; put(p.group, spots[i], Math.atan2(-spots[i][0], -spots[i][2])); p.idle(T + i); }); };
    return { stage: S, reset, family, arjun, nakul, bow, string, loose, bundle, spark };
  },
  village: () => {
    const S = base(["#1f5fae", "#7fbdea", "#ffe8bc"], "#ecd8ae", [-12, 20, 16], "#fff0cf", ["#d2a868", "#cba062", "#d9b275"]);
    ringTrees(S, 90, 30, 12);
    S.add(mesh([...hut().map((g) => g.translate(-0.7, 0, -1.2)), ...pot(-1.3, 1.0, 1), ...pot(-0.6, 1.3, 1.3), ...pot(0.2, 0.9, 0.9), ...pot(1.9, 0.4, 1.1), P(cyl(0.45, 0.5, 0.18, 14), "#7a4a22", [1.1, 0.35, 1.7])]));
    const spin = mesh(pot(0, 0, 0.9)); spin.position.set(1.1, 0.44, 1.7); S.add(spin);
    const potter = person({ cloth: "#f4efe2", bare: true, turban: "#c2452d" }); put(potter.group, [0.2, 0, 1.7], 1.1); S.add(potter.group);
    return { stage: S, spin, potter };
  },
  court: () => {
    const S = base(["#2457a8", "#84bbe8", "#ffdfa8"], "#efd2a4", [-10, 20, 16], "#fff0cc", ["#d9b786", "#d2b07e", "#e0c092"]);
    ringTrees(S, 120, 24, 20);
    const hall = mesh(palace()); put(hall, [0, 0, -9]); S.add(hall);
    const bhim = person(BHIM); S.add(bhim.group);
    // the three choices: the same man in three jobs
    const roles = new THREE.Group(); S.add(roles);
    const men = [person(BHIM), person(BHIM), person(BHIM)];
    const spots: V3[] = [[-1.45, 0, 2.2], [0, 0, -2.2], [1.5, 0, 2.2]];
    men.forEach((m, i) => { put(m.group, spots[i], 0, 1.15); roles.add(m.group); });
    // A cook: hearth, big pot, ladle
    roles.add(mesh([P(box(1.15, 0.3, 0.8), "#8a4a30", [-1.45, 0.15, 3.0]), P(ball(0.5, 1), "#b8552c", [-1.45, 0.68, 3.0], [0, 0, 0], [1, 0.8, 1]), P(torus(0.34, 0.06, 14, 6), "#f2b632", [-1.45, 1.05, 3.0], [Math.PI / 2, 0, 0])]));
    const ladle = mesh([P(cyl(0.03, 0.03, 0.85, 6), "#6b4423", [0, 0.4, 0]), P(ball(0.1, 0), "#6b4423")]); ladle.position.set(-1.45, 1.0, 3.0); roles.add(ladle);
    // B doorkeeper: a door and a long staff
    roles.add(mesh([P(box(0.25, 3, 0.3), "#f2b632", [-0.85, 1.5, -2.7]), P(box(0.25, 3, 0.3), "#f2b632", [0.85, 1.5, -2.7]), P(box(2, 0.3, 0.35), "#f2b632", [0, 3.1, -2.7]), P(box(1.5, 2.9, 0.12), "#7a2a1a", [0, 1.45, -2.85]), P(cyl(0.05, 0.05, 2.6, 7), "#6b4423", [0.55, 1.3, -1.95]), P(ball(0.12, 1), "#ffd35c", [0.55, 2.65, -1.95])]));
    // C charioteer: a small chariot beside him
    const car = mesh(chariotGeo("#2f63b5", "#ff8a1f", undefined, "#f3efe6")); put(car, [2.3, 0, 0.2], -0.55, 0.7); roles.add(car);
    return { stage: S, bhim, roles, men, ladle };
  },
};

const walkers = (w: any, T: number, lead: number, sway = 1) => {
  const spots: V3[] = [[-0.55, 0, 0], [0.65, 0, -0.9], [-1.25, 0, -1.9], [0.25, 0, -2.4], [1.45, 0, -3.3], [-0.45, 0, -3.9]];
  w.group.forEach((p: any, i: number) => { const [x, y, z] = spots[i]; put(p.group, [x, y, z + lead]); p.group.userData.y = 0; p.walk(T * 7 + i * 1.3, 0.45 * sway); });
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(12), world: "choice", draw: (w, s, p, T) => {
    w.stage.follow([0, 0, 1]);
    w.stage.look(mix3([0.6, 6.8, 17.6], [-0.3, 6.4, 16.2], smooth(p)), [0, 2.0, 0], 0, 48);
    const tag = (n: number, text: string, at: V3) => ({ text, at, show: n ? ramp(T, a(n) / 30 - 0.2, a(n) / 30 + 0.1) : 1, color: "#ffe08a", size: 60 });
    return [tag(0, "A · Bargad", [-2.4, 1.0, 1.4]), tag(0, "B · Peepal", [0, 2.4, -3.8]), tag(0, "C · Shami", [2.4, 1.0, 1.4])];
  } },
  { name: "walk", from: a(12), to: a(23), world: "road", draw: (w, s, p, T) => {
    w.gate.visible = w.guard.group.visible = false; const lead = lerp(-1.5, 2.5, p); walkers(w, T, lead); w.dust.group.position.set(0, 0, lead - 3); w.dust.tick(T); w.stage.follow([0, 0, lead]);
    w.stage.look(mix3([4.6, 3.6, lead + 7.4], [2.0, 3.0, lead + 8.0], smooth(p)), [0, 1.35, lead - 1.6], 0, 46);
  } },
  { name: "gate", from: a(23), to: a(29), world: "road", draw: (w, s, p, T) => {
    w.gate.visible = w.guard.group.visible = true; put(w.gate, [0, 0, 7]); put(w.guard.group, [1.35, 0, 5.6], -2.3); w.guard.idle(T);
    const lead = lerp(1.6, 3.2, p); walkers(w, T, lead); w.dust.group.position.set(0, 0, lead - 3); w.dust.tick(T); w.stage.follow([0, 0, 4]);
    // from behind the travellers: the gate and its guard wait ahead
    w.stage.look(mix3([-1.8, 5.8, -6.8], [-0.8, 5.2, -5.8], smooth(p)), [0.2, 1.3, 3.6], 0, 55);
    return [{ text: "Pehredaar", at: [1.35, 2.5, 5.6], show: ramp(s, 0.5, 0.8), color: "#ff9a8a", size: 52 }];
  } },
  { name: "tree", from: a(29), to: a(38), world: "forest", draw: (w, s, p, T) => {
    w.reset(T); w.family(T); w.arjun.group.visible = true; put(w.arjun.group, [1.0, 0, 3.6], Math.PI * 1.12); w.arjun.idle(T); w.arjun.armR.rotation.x = -2.3 * ramp(s, 0.2, 0.8); w.stage.follow([0, 0, 0]);
    const q = smooth(p);
    w.stage.look(mix3([-3.2, 2.2, 13.5], [1.8, 4.4, 16.5], q), mix3([-1.2, 2.6, 0], [-0.4, 3.6, 0], q), 0, 48);
    return [{ text: "Shamshan", at: [-3.6, 1.3, -2.0], show: ramp(T, a(31) / 30 - 0.1, a(31) / 30 + 0.2), color: "#ffffff", size: 50 }];
  } },
  { name: "gandiv", from: a(38), to: a(43), world: "forest", draw: (w, s, p, T) => {
    w.reset(T); w.arjun.group.visible = true; put(w.arjun.group, [-0.45, 0, 4.4], 0); w.arjun.idle(T); w.arjun.armR.rotation.x = -1.35; w.arjun.armL.rotation.x = -1.2;
    const off = T >= a(41) / 30;
    w.bow.visible = true; w.bow.position.set(0.15, 1.2, 4.95); w.bow.scale.setScalar(0.82); w.bow.rotation.set(0, 0, 0.08); w.string.visible = !off; w.loose.visible = off;
    w.stage.follow([0, 0, 4]); w.stage.look(mix3([1.8, 2.1, 13.2], [0.7, 1.9, 12.0], smooth(p)), [0.05, 1.35, 4.6], 0, 40);
    return [{ text: "Gandiv", at: [0.45, 2.45, 4.95], show: ramp(s, 0.2, 0.45), color: "#ffe08a", size: 56 }];
  } },
  { name: "climb", from: a(43), to: a(52), world: "forest", draw: (w, s, p, T) => {
    w.reset(T); w.family(T); const up = ramp(p, 0.05, 0.62), tied = ramp(p, 0.55, 0.78);
    w.nakul.group.visible = true; put(w.nakul.group, [0.05, lerp(0, 2.6, up), 0.72], Math.PI); w.nakul.armL.rotation.x = -2.5 + Math.sin(up * 22) * 0.45 * (1 - tied); w.nakul.armR.rotation.x = -2.5 - Math.sin(up * 22) * 0.45 * (1 - tied); w.nakul.legL.rotation.x = -0.6 - Math.sin(up * 22) * 0.4; w.nakul.legR.rotation.x = -0.6 + Math.sin(up * 22) * 0.4;
    w.bundle.visible = true; w.bundle.position.set(lerp(0.5, 1.15, tied), lerp(1.0, 2.6, up) + lerp(0, 1.55, tied), lerp(1.05, 0.6, tied)); w.bundle.rotation.set(0, 0, lerp(0.7, 0.08, tied)); w.bundle.scale.setScalar(0.85);
    w.stage.follow([0, 0, 0]); const q = smooth(p);
    w.stage.look(mix3([4.2, 1.8, 9.4], [1.2, 3.6, 11.8], q), mix3([0.2, 2.2, 0], [0.3, 3.7, 0], q), 0, 46);
    return [{ text: "Nakul", at: [-0.8, lerp(0, 2.6, up) + 1.4, 0.9], show: ramp(T, a(44) / 30 - 0.1, a(44) / 30 + 0.2), color: "#ffe08a", size: 56 }];
  } },
  { name: "answer", from: a(52), to: a(54), world: "forest", draw: (w, s, p, T) => {
    w.reset(T); w.family(T); w.bundle.visible = true; w.bundle.position.set(1.15, 4.15, 0.75); w.bundle.rotation.set(0, 0, 0.08); w.bundle.scale.setScalar(1.15);
    w.arjun.group.visible = true; put(w.arjun.group, [-0.9, 0, 3.2], 0); w.arjun.idle(T); w.arjun.armR.rotation.x = -2.6;
    w.spark.group.visible = true; w.spark.group.position.set(0.3, 4.2, 1.2); w.spark.tick(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 3.0, 17], [0.2, 3.4, 15], smooth(p)), [0, 3.7, 0], 0, 46);
    return [{ text: "C · Shami ka ped", at: [0.2, 2.7, 1.5], show: ramp(s, 0.15, 0.4), color: "#8dff9a", size: 68 }];
  } },
  { name: "yesterday", from: a(54), to: a(60), world: "village", draw: (w, s, p, T) => {
    w.spin.rotation.y = T * 5; w.potter.idle(T); w.potter.armL.rotation.x = w.potter.armR.rotation.x = -0.9 + Math.sin(T * 6) * 0.1; w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([3.2, 3.2, 10.6], [1.6, 2.9, 9.4], smooth(p)), [0.1, 1.5, 0], 0, 48);
    return [{ text: "Kumhaar ka ghar", at: [-0.7, 3.4, -1.2], show: ramp(T, a(57) / 30 - 0.15, a(57) / 30 + 0.15), color: "#ffe08a", size: 58 }];
  } },
  { name: "challenge", from: a(60), to: a(70), world: "court", draw: (w, s, p, T) => {
    w.roles.visible = false; w.bhim.group.visible = true; put(w.bhim.group, [0, 0, 1], Math.sin(T * 1.2) * 0.25, 1.5); w.bhim.idle(T); w.bhim.armR.rotation.x = w.bhim.armL.rotation.x = -0.25; w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-3.4, 2.0, 11.6], [-0.8, 2.6, 9.2], smooth(p)), [0, 2.3, 0], 0, 48);
    return [{ text: "Bheem", at: [0, 3.5, 1.0], show: ramp(T, a(67) / 30 - 0.15, a(67) / 30 + 0.15), color: "#ffe08a", size: 64 }];
  } },
  { name: "ask", from: a(70), to: END, world: "court", draw: (w, s, p, T) => {
    w.bhim.group.visible = false; w.roles.visible = true; w.men.forEach((m: any, i: number) => m.idle(T + i));
    w.men[0].armR.rotation.x = -1.1 + Math.sin(T * 5) * 0.15; w.men[0].armL.rotation.x = -0.9; w.men[1].armR.rotation.x = -0.9; w.men[2].armL.rotation.x = w.men[2].armR.rotation.x = -1.2;
    w.ladle.rotation.set(0.5 + Math.sin(T * 4) * 0.15, 0, Math.cos(T * 4) * 0.25); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-1.0, 6.2, 13.4], [0.5, 5.8, 12.6], smooth(p)), [0.1, 1.5, 0], 0, 46);
    const tag = (n: number, text: string, at: V3) => ({ text, at, show: ramp(T, a(n) / 30 - 0.2, a(n) / 30 + 0.1), color: "#ffe08a", size: 60 });
    return [tag(70, "A · Rasoiya", [-1.45, 2.75, 2.2]), tag(71, "B · Darbaan", [0, 2.5, -2.4]), tag(73, "C · Saarthi", [1.5, 2.75, 2.2])];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q20-shami-ka-ped/vo.wav" worlds={worlds} shots={shots} flashes={[a(53)]} keywords={["hathiyar", "Shami", "Shami?", "Gandiv", "Nakul", "Arjun", "shamshan", "Kumhaar", "Bheem", "Rasoiya,", "darbaan,", "saarthi?"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="dhol" at={a(8)} /><Sfx name="dhol" at={a(9)} /><Sfx name="dhol" at={a(11)} /><Sfx name="whoosh" at={a(12)} /><Sfx name="whoosh" at={a(23)} /><Sfx name="clang" at={a(27)} volume={0.35} /><Sfx name="whoosh" at={a(29)} /><Sfx name="clang" at={a(41)} volume={0.35} /><Sfx name="whoosh" at={a(43)} /><Sfx name="riser" at={a(47)} volume={0.35} /><Sfx name="boom" at={a(53)} volume={0.6} /><Sfx name="whoosh" at={a(54)} /><Sfx name="shankh" at={a(60)} volume={0.3} /><Sfx name="whoosh" at={a(70)} />
    </>}>
    <Big from={0} to={a(12)} text="Hathiyar kis|*ped par?*" size={112} />
    <Big from={a(12)} to={a(23)} text="12 saal van,|1 saal *gupt*" size={100} />
    <Big from={a(23)} to={a(29)} text="Pehchaan ka|*khatra!*" size={104} />
    <Big from={a(29)} to={a(38)} text="Ek *bada ped*" size={104} />
    <Big from={a(38)} to={a(43)} text="*Dori* utri" size={108} />
    <Big from={a(43)} to={a(52)} text="Ped par|*baandhe*" size={108} />
    <Big from={a(52)} to={a(54)} text="Jawab:|*SHAMI!*" size={130} />
    <Big from={a(54)} to={a(60)} text="*Kal* ka jawab" size={96} />
    <Big from={a(60)} to={a(70)} text="Virat ke yahan|Bheem *kya bane?*" size={96} />
    <Big from={a(70)} to={END} text="Bina *Google*|batao!" size={108} />
  </WorldReel>
);
