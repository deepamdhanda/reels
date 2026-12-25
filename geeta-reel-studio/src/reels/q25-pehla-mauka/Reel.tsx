// 3D quiz reel: Duryodhana reached Krishna first, so why did Arjuna choose first? (Udyoga Parva VII)
// No deity is shown: Krishna is an empty bed or seat with light and a peacock feather.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, crowd, cyl, flag, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, torus, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q25-pehla-mauka/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.1, 29);
const END = durationInFrames;

const ARJ = { cloth: "#fff3d6", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const DUR = { cloth: "#4a1620", armour: "#a3232b", trim: "#e0a93a", crown: true, beard: "#1b110d", skin: "#c08552" } as const;

/** A peacock feather standing up: the symbol used for Krishna. */
const feather = (s = 1) => {
  const g = new THREE.Group();
  g.add(mesh([
    P(cyl(0.014, 0.02, 0.9, 5), "#d9c27a", [0, 0.45, 0]),
    P(ball(0.24, 2), "#2f9e54", [0, 1.0, 0], [0, 0, 0], [0.85, 1.25, 0.12]),
    P(ball(0.16, 2), "#e0a93a", [0, 0.98, 0.025], [0, 0, 0], [0.9, 1.15, 0.12]),
    P(ball(0.115, 2), "#19b5c9", [0, 0.97, 0.042], [0, 0, 0], [0.9, 1.1, 0.14]),
    P(ball(0.062, 2), "#1b2a86", [0, 0.95, 0.06], [0, 0, 0], [1, 1.1, 0.2]),
  ]));
  g.scale.setScalar(s);
  return g;
};
const beam = (r: number, h: number, opacity: number) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r, h, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe9a0", transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
  m.position.y = h / 2;
  return m;
};
const motes = (n: number, r: number, h: number) => {
  const g = new THREE.Group(), rn = rng(11);
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(ball(0.025, 0), glow("#fff0b0")); g.add(m); return { m, an: rn() * 6.28, d: rn() * r, o: rn() * h, v: 0.1 + rn() * 0.25 }; });
  return { group: g, tick(T: number) { for (const q of list) q.m.position.set(Math.cos(q.an + T * 0.3) * q.d, (q.o + T * q.v) % h, Math.sin(q.an + T * 0.3) * q.d); } };
};
/** Hands joined in front of the chest. */
const namaste = (p: ReturnType<typeof person>) => { p.armL.rotation.set(-0.95, 0, 0); p.armR.rotation.set(-0.95, 0, 0); p.armL.rotation.z = 0.5; p.armR.rotation.z = -0.5; };
const stand = (p: ReturnType<typeof person>, x: number, y: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = y; put(p.group, [x, y, z], ry, s);
  p.legL.rotation.set(0, 0, 0); p.legR.rotation.set(0, 0, 0); p.armL.rotation.set(0, 0, 0); p.armR.rotation.set(0, 0, 0);
};

const worlds: Worlds = {
  hall: () => {
    const S = stage({ sky: ["#3e6fb8", "#f4a96a", "#ffe0a3"], fog: ["#f6c58a", 30, 90], sun: [-7, 14, 9], sunColor: "#ffe4b5", sunPower: 2.6, ambient: "#fff0da", groundLight: "#b0764a", ambientPower: 1.55, shadow: 12 });
    const floor: THREE.BufferGeometry[] = [];
    for (let i = -8; i <= 8; i++) for (let k = -9; k <= 10; k++) floor.push(P(box(0.98, 0.1, 0.98), (i + k) % 2 ? "#e8c38c" : "#d9a66a", [i, -0.05, k]));
    S.add(mesh(floor));
    const sea = water(120, 60, 60, "#2f8fb5", { amp: 0.12 }); sea.mesh.position.set(0, -0.5, -40); S.add(sea.mesh);
    const arch: THREE.BufferGeometry[] = [];
    for (const x of [-7, -4.2, 4.2, 7]) for (const z of [-7, -2, 3]) arch.push(P(cyl(0.28, 0.34, 4.6, 10), "#f3e0b8", [x, 2.3, z]), P(box(0.85, 0.25, 0.85), "#d99a2b", [x, 4.7, z]), P(box(0.8, 0.3, 0.8), "#d99a2b", [x, 0.15, z]));
    for (const x of [-2.6, 0, 2.6]) arch.push(P(torus(1.25, 0.16, 24, 6), "#d99a2b", [x, 3.0, -9]), P(cyl(0.18, 0.22, 3.0, 8), "#f3e0b8", [x - 1.3, 1.5, -9]), P(cyl(0.18, 0.22, 3.0, 8), "#f3e0b8", [x + 1.3, 1.5, -9]));
    arch.push(P(box(9.6, 0.5, 0.35), "#b9512f", [0, 4.6, -9]), P(box(16, 0.7, 0.4), "#e9cf9a", [0, 0.35, -9.4]));
    S.add(mesh(arch));
    // the bed: head at -z, foot at +z
    const bed = new THREE.Group();
    bed.add(mesh([
      P(box(1.7, 0.32, 3.0), "#b0701f", [0, 0.36, 0]), P(box(1.56, 0.2, 2.86), "#f7efe0", [0, 0.62, 0]), P(box(1.6, 0.06, 1.5), "#1f8f8a", [0, 0.74, 0.55]), P(box(1.62, 0.07, 0.14), "#f2b632", [0, 0.75, -0.2]),
      P(cyl(0.2, 0.2, 1.15, 12), "#e8b23a", [0, 0.87, -1.12], [0, 0, Math.PI / 2]), P(box(1.8, 0.95, 0.12), "#d99a2b", [0, 0.8, -1.55]), P(ball(0.14, 1), "#ffd35c", [-0.85, 1.36, -1.55]), P(ball(0.14, 1), "#ffd35c", [0.85, 1.36, -1.55]),
      ...[-0.75, 0.75].flatMap((x) => [-1.4, 1.4].map((z) => P(cyl(0.09, 0.13, 0.36, 8), "#f2b632", [x, 0.12, z]))),
    ]));
    S.add(bed);
    const f = feather(0.85); f.position.set(0, 0.98, -1.05); f.rotation.x = -0.15; S.add(f);
    const light = beam(1.3, 5, 0.17); light.position.z = -0.3; S.add(light);
    const sparkle = motes(36, 1.0, 2.6); sparkle.group.position.set(0, 0.8, -0.4); S.add(sparkle.group);
    const seat = mesh([P(box(0.8, 0.12, 0.7), "#7d2430", [0, 0.56, 0]), P(box(0.8, 1.2, 0.1), "#d99a2b", [0, 1.1, -0.38]), ...[-0.32, 0.32].flatMap((x) => [-0.27, 0.27].map((z) => P(cyl(0.05, 0.06, 0.52, 6), "#d99a2b", [x, 0.26, z])))]);
    seat.position.set(0, 0, -2.25); S.add(seat);
    const lamps = [-1.5, 1.5].map((x) => { const l = mesh([P(cyl(0.05, 0.16, 1.0, 8), "#c98a2c", [0, 0.5, 0]), P(cyl(0.2, 0.1, 0.12, 10), "#e8b23a", [0, 1.04, 0])]); l.position.set(x, 0, -1.7); S.add(l); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 8), glow("#ffb52e")); fl.position.set(x, 1.24, -1.7); S.add(fl); return fl; });
    const arj = person(ARJ), dur = person(DUR); S.add(arj.group, dur.group);
    const tick = (T: number) => { sea.tick(T); sparkle.group.visible = true; sparkle.tick(T); lamps.forEach((l, i) => l.scale.set(1, 1 + Math.sin(T * 11 + i * 2) * 0.18, 1)); seat.visible = true; };
    const sit = () => { stand(dur, 0, -0.18, -2.2, 0); dur.legL.rotation.x = -1.4; dur.legR.rotation.x = -1.4; dur.armL.rotation.x = -0.5; dur.armR.rotation.x = -0.5; };
    const foot = () => { stand(arj, 0, 0, 2.2, Math.PI); namaste(arj); };
    return { stage: S, arj, dur, tick, sit, foot, seat, sparkle };
  },
  field: () => {
    const S = stage({ sky: ["#4f8fd0", "#f7c98a", "#ffe4ae"], fog: ["#f1cd94", 45, 120], sun: [-12, 22, 16], sunColor: "#ffe6b8", sunPower: 2.8, ambient: "#fff0d8", groundLight: "#a9744a", ambientPower: 1.5, shadow: 22 });
    S.add(ground(220, 220, 60, ["#d8a765", "#d29f5c", "#dcae6e"], { bump: 0.1 }));
    const g1 = soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" });
    const army = crowd(g1, 720); S.add(army.mesh);
    const banners = Array.from({ length: 7 }, (_, i) => { const f = flag(1.5, 0.9, i % 2 ? "#a3232b" : "#5b1f2b", 4.2); S.add(f.group); return { f, x: (i - 3) * 3.4, z: -9 - (i % 3) * 4 }; });
    const seat = new THREE.Group();
    seat.add(mesh([P(cyl(1.05, 1.2, 0.3, 16), "#e9cf9a", [0, 0.15, 0]), P(cyl(0.8, 0.9, 0.22, 16), "#d99a2b", [0, 0.41, 0]), P(box(0.95, 0.22, 0.8), "#1f8f8a", [0, 0.63, 0]), P(box(1.05, 1.15, 0.12), "#d99a2b", [0, 1.15, -0.45]), P(ball(0.12, 1), "#ffd35c", [-0.52, 1.75, -0.45]), P(ball(0.12, 1), "#ffd35c", [0.52, 1.75, -0.45])]));
    const f = feather(1.1); f.position.set(0, 0.72, -0.1); seat.add(f);
    seat.add(beam(1.05, 4.6, 0.2));
    const sparkle = motes(30, 0.8, 2.4); sparkle.group.position.y = 0.6; seat.add(sparkle.group);
    S.add(seat);
    const arj = person(ARJ), dur = person(DUR); S.add(arj.group, dur.group);
    const yud = person({ cloth: "#fff6e0", top: "#e9d7ae", trim: "#d99a2b", crown: true, skin: "#b97a4c" }); S.add(yud.group);
    const armour = mesh([
      P(cyl(0.36, 0.28, 0.8, 10), "#e8b23a", [0, 0.24, 0], [0, 0, Math.PI / 2], [0.75, 1, 1]), P(box(0.34, 0.06, 0.3), "#fff0b0", [0, 0.46, 0]),
      P(cyl(0.34, 0.34, 0.08, 14), "#a3232b", [-0.85, 0.08, 0.25]), P(ball(0.09, 1), "#ffd35c", [-0.85, 0.15, 0.25]),
      P(new THREE.TorusGeometry(0.72, 0.035, 6, 22, Math.PI * 0.86), "#c98a2c", [0.1, 0.06, 0.45], [Math.PI / 2, 0, 0.22]),
      P(cyl(0.025, 0.025, 1.6, 5), "#6b4423", [0.75, 0.06, 0.1], [Math.PI / 2, 0, 0.5]), P(new THREE.ConeGeometry(0.07, 0.25, 4), "#dfe5ea", [0.35, 0.06, 0.8], [Math.PI / 2, 0, 0.5]),
    ]);
    armour.position.set(0.15, 0, 1.7); S.add(armour);
    const rn = rng(5), jitter = Array.from({ length: 720 }, () => [rn() - 0.5, rn() - 0.5, rn()]);
    /** go = how far the army has marched off to the side */
    const tick = (T: number, go = 0) => {
      for (let i = 0; i < 720; i++) { const c = i % 24, r = Math.floor(i / 24), j = jitter[i]; army.set(i, (c - 11.5) * 0.85 + j[0] * 0.2 + go, Math.abs(Math.sin(T * 5 + j[2] * 9)) * 0.05, -4.2 - r * 0.95 + j[1] * 0.2, go > 0.05 ? 1.2 : 0, 1); }
      banners.forEach((b, i) => { b.f.group.position.set(b.x + go, 0, b.z); b.f.tick(T + i); });
      sparkle.tick(T); yud.group.visible = false; armour.visible = false;
    };
    return { stage: S, arj, dur, yud, armour, tick, seat };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 48) => ({ text, at, show, color, size });

/** The two visitors side by side: the first and the last picture, so the reel loops. */
const pair = (w: any, T: number, dist: number, yaw: number) => {
  w.tick(T); w.seat.visible = false;
  stand(w.dur, -0.52, 0, 3.0, 0.14); stand(w.arj, 0.52, 0, 3.0, -0.14); namaste(w.arj);
  w.dur.armR.rotation.x = -0.35 + Math.sin(T * 2) * 0.08;
  w.stage.follow([0, 0, 2]); w.stage.orbit([0, 1.66, 3.0], dist, yaw, 0.07, 40);
};

const H = "hall", F = "field";
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: H, draw: (w, s, p, T) => {
    pair(w, T, lerp(5.5, 4.9, smooth(p)), lerp(-0.09, 0.07, p));
    return [tag("Pehle aaya", [-0.52, 2.34, 3.0], 1, "#ff9a86", 40), tag("Pehle chuna", [0.52, 2.34, 3.0], ramp(T, a(3) / 30, a(4) / 30), "#9fd0ff", 40)];
  } },
  { name: "come", from: a(9), to: a(13), world: H, draw: (w, s, p, T) => {
    w.tick(T); const z = lerp(6.2, 3.8, p);
    stand(w.dur, -0.6, 0, z - 0.5, Math.PI); stand(w.arj, 0.6, 0, z + 0.3, Math.PI);
    w.dur.walk(T * 8); w.arj.walk(T * 8 + 1.5);
    w.stage.follow([0, 0, 2]); w.stage.look(mix3([0.9, 3.5, 11.4], [0.4, 3.0, 9.6], smooth(p)), [0, 1.1, 1.0], 0, 44);
    return [tag("Duryodhan", [-0.6, 2.35, z - 0.5], 1, "#ff9a86", 44), tag("Arjun", [0.7, 2.35, z + 0.3], 1, "#9fd0ff", 44)];
  } },
  { name: "sleep", from: a(13), to: a(17), world: H, draw: (w, s, p, T) => {
    w.tick(T); w.arj.group.visible = false; w.dur.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([3.6, 4.6, 5.8], [2.2, 3.0, 3.7], smooth(p)), [0, 0.95, -0.5], 0, 44);
    return [tag("Krishna ki shaiya", [0, 2.3, -0.6], ramp(s, 0.15, 0.45))];
  } },
  { name: "head", from: a(17), to: a(20), world: H, draw: (w, s, p, T) => {
    w.tick(T); w.sit(); w.arj.group.visible = false;
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([4.8, 4.6, 0.6], [4.2, 4.0, -0.3], smooth(p)), [0.1, 0.9, -1.8], 0, 44);
    return [tag("Sirhane", [0, 0.3, -1.6], ramp(s, 0.1, 0.4), "#ff9a86")];
  } },
  { name: "feet", from: a(20), to: a(24), world: H, draw: (w, s, p, T) => {
    w.tick(T); w.sit(); w.foot();
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([5.6, 2.8, 4.6], [4.3, 2.3, 4.0], smooth(p)), [0, 1.05, 1.5], 0, 44);
    return [tag("Pairon ki taraf", [0, 0.2, 2.5], ramp(s, 0.1, 0.4), "#9fd0ff")];
  } },
  { name: "think", from: a(24), to: a(25), world: H, draw: (w, s, p, T) => {
    w.tick(T); w.sit(); w.foot();
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([3.4, 10.5, 9.0], [3.9, 10.5, 6.0], smooth(p)), [0, 0.3, 0], 0, 42);
    return [tag("Duryodhan", [0, 2.35, -2.2], 1, "#ff9a86", 44), tag("Arjun", [0, 2.35, 2.2], 1, "#9fd0ff", 44)];
  } },
  { name: "eyes", from: a(25), to: a(30), world: H, draw: (w, s, p, T) => {
    w.tick(T); w.sit(); w.dur.group.visible = false; w.seat.visible = false; w.sparkle.group.visible = false; w.foot();
    // seen from the pillow: the eyes open on whoever stands at the foot
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([0.25, 1.75, -0.75], [0.05, 1.62, -0.2], smooth(p)), [0, 1.42, 2.2], 0, lerp(52, 46, p));
    
  } },
  { name: "young", from: a(30), to: a(37), world: H, draw: (w, s, p, T) => {
    pair(w, T, lerp(5.6, 5.0, smooth(p)), lerp(0.22, 0.04, p));
    return [tag("Umar mein bade", [-0.56, 2.34, 3.0], 1, "#ff9a86", 38), tag("Chhote", [0.56, 2.34, 3.0], ramp(s, 0.1, 0.35), "#9fd0ff", 44)];
  } },
  { name: "choose", from: a(37), to: a(43), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.arj.group.visible = false; w.dur.group.visible = false; put(w.seat, [0, 0, 1.2], 0, 1);
    const q = ramp(T, a(40) / 30 - 0.35, a(41) / 30 + 0.1);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([1.6, 9.5, 8.5], [0.5, 3.0, 9.0], q), mix3([0, 0.5, -10], [0, 1.25, 1.2], q), 0, 46);
    return [tag("10 crore yoddha", [0, 3.6, -9], ramp(s, 0.2, 0.5) * (1 - q), "#ff9a86", 58), tag("Akele, nihatthe", [0, 2.55, 1.2], ramp(q, 0.6, 1), "#ffe08a", 54)];
  } },
  { name: "chose", from: a(43), to: a(48), world: F, draw: (w, s, p, T) => {
    const go = ramp(p, 0.25, 1) * 5;
    w.tick(T, go); put(w.seat, [0, 0, 1.2], 0, 1);
    const z = lerp(4.6, 2.9, ramp(p, 0, 0.6));
    stand(w.arj, -0.45, 0, z, Math.PI);
    if (p < 0.6) w.arj.walk(T * 8); else namaste(w.arj);
    stand(w.dur, 1.4 + go * 0.25, 0, -2.6, 1.2 * ramp(p, 0.2, 0.4)); if (p > 0.25) w.dur.walk(T * 7);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 3.4, 9.8], [-1.4, 2.8, 8.6], smooth(p)), [0, 1.2, 0.6], 0, 46);
    return [tag("Arjun", [-0.45, 0.35, z + 0.2], 1, "#9fd0ff", 44), tag("Sena: Duryodhan", [1.6 + go * 0.25, 2.8, -3], ramp(p, 0.3, 0.55), "#ff9a86", 44)];
  } },
  { name: "ask", from: a(48), to: a(55), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.arj.group.visible = false; w.dur.group.visible = false; put(w.seat, [0, 0, 1.2], 0, 1);
    w.stage.follow([0, 0, -3]); w.stage.look(mix3([-2.2, 5.0, 11.5], [2.2, 4.4, 10.5], smooth(p)), [0, 1.2, -1.5], 0, 46);
    return [tag("A: Sena", [0, 2.7, -6], ramp(s, 0.05, 0.3), "#ff9a86", 64), tag("B: Saathi", [0, 2.6, 1.2], ramp(s, 0.25, 0.5), "#ffe08a", 64)];
  } },
  { name: "next", from: a(55), to: a(64), world: F, draw: (w, s, p, T) => {
    // tomorrow: armour and bow are left on the ground, and Yudhishthira walks on without them
    w.tick(T); w.seat.visible = false; w.arj.group.visible = false; w.dur.group.visible = false; w.armour.visible = true;
    const z = lerp(0.2, -2.6, p);
    stand(w.yud, -0.15, 0, z, Math.PI); w.yud.walk(T * 6);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.9, 3.8, 8.8], [1.0, 3.3, 7.8], smooth(p)), [0, 0.5, 0.2], 0, 46);
  } },
  { name: "loop", from: a(64), to: END, world: H, draw: (w, s, p, T) => {
    pair(w, T, lerp(6.2, 5.5, smooth(clamp(p))), lerp(0.12, -0.09, p));
  } },
];

const n = (k: number) => Math.round(a(24) + 14 + k * ((a(25) - a(24) - 14) / 3));

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q25-pehla-mauka/vo.wav" worlds={worlds} shots={shots} flashes={[a(25)]} keywords={["Duryodhan", "Arjun", "Krishna", "mauka", "saamne", "chhote", "crore", "nihatthe", "kavach", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(9)} /><Sfx name="whoosh" at={a(13)} /><Sfx name="dhol" at={a(17)} volume={0.5} /><Sfx name="dhol" at={a(20)} volume={0.5} />
      <Sfx name="tick" at={n(0)} /><Sfx name="tick" at={n(1)} /><Sfx name="tick" at={n(2)} /><Sfx name="boom" at={a(25)} volume={0.6} /><Sfx name="whoosh" at={a(30)} />
      <Sfx name="dhol" at={a(37)} /><Sfx name="clang" at={a(41)} volume={0.35} /><Sfx name="boom" at={a(45)} volume={0.5} /><Sfx name="whoosh" at={a(48)} /><Sfx name="whoosh" at={a(55)} /><Sfx name="whoosh" at={a(64)} />
    </>}>
    <Big from={0} to={a(9)} text="Duryodhan pehle…|*mauka Arjun ko?*" size={88} />
    <Big from={a(9)} to={a(13)} text="Dono *Dwaraka* pahunche" size={84} />
    <Big from={a(24)} to={n(0)} text="Socho: *kyun?*" size={112} />
    <Big from={n(0)} to={n(1)} text="*3*" size={150} />
    <Big from={n(1)} to={n(2)} text="*2*" size={150} />
    <Big from={n(2)} to={a(25)} text="*1*" size={150} />
    <Big from={a(25)} to={a(30)} text="Pehli nazar:|*Arjun par!*" size={100} />
    <Big from={a(30)} to={a(37)} text="Chhote ka|*pehla haq*" size={104} />
    <Big from={a(37)} to={a(43)} text="*Sena* ya *Saathi?*" size={96} />
    <Big from={a(43)} to={a(48)} text="Arjun ne chuna:|*Krishna*" size={100} />
    <Big from={a(48)} to={a(51)} text="Tum kya|*chunte?*" size={120} />
    <Big from={a(51)} to={a(55)} text="Roz ek|*Mahabharat rahasya*" size={88} />
    <Big from={a(55)} to={a(64)} text="Kal: Yudhishthir ne|*kavach kyun utaara?*" size={84} />
    <Big from={a(64)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
