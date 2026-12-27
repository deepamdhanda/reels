// 3D quiz reel: why did Bhishma refuse soft pillows and accept Arjuna's three arrows? (Bhishma Parva CXXI, CXXII)
// Only human characters are shown. Armies, clothes, colours, pillows and camera views are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, crowd, cyl, flag, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q28-teeron-ka-takiya/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;

const SKIN = "#b9804f", WHITE = "#f4f2ee";
const ARJUN = { cloth: "#fff3d6", armour: "#e8a21f", trim: "#f2b632", crown: true, skin: "#a96c43", bow: true } as const;

/** An arrow standing on its point, feathers up. */
const arrowParts = (len = 1.0, feather = "#d2463b", fy = len - 0.2, shaft = "#5a3a24", r = 0.022) => [
  P(cyl(r, r, len, 6), shaft, [0, len / 2, 0]),
  P(new THREE.ConeGeometry(0.05, 0.16, 4), "#e8eef4", [0, 0.04, 0], [PI, 0, 0]),
  P(box(0.15, 0.22, 0.012), "#f4ecd6", [0, fy, 0]), P(box(0.012, 0.22, 0.15), feather, [0, fy, 0]),
];

/** Bhishma lying along x, face up, head towards +x. The head is its own group so it can hang. */
const lyingBhishma = () => {
  const g = new THREE.Group();
  const flat: [number, number, number] = [0, 0, PI / 2];
  g.add(mesh([
    P(cyl(0.2, 0.16, 0.62, 10), "#c9d3dc", [0.17, 1.05, 0], flat, [0.8, 1, 1.15]),
    P(cyl(0.19, 0.19, 0.09, 10), "#f2b632", [-0.15, 1.05, 0], flat, [0.8, 1, 1.05]),
    P(box(0.18, 0.03, 0.16), "#f2b632", [0.26, 1.21, 0]),
    ...[-0.11, 0.11].flatMap((z) => [
      P(cyl(0.1, 0.095, 0.46, 8), WHITE, [-0.4, 1.03, z], flat),
      P(cyl(0.06, 0.048, 0.42, 7), SKIN, [-0.82, 1.02, z], flat),
      P(box(0.07, 0.2, 0.09), "#5a3420", [-1.05, 1.06, z]),
    ]),
    P(cyl(0.065, 0.075, 0.14, 7), SKIN, [0.52, 1.06, 0], flat),
    // the far arm rests by the side
    P(cyl(0.055, 0.048, 0.52, 6), SKIN, [0.14, 1.07, 0.29], flat), P(ball(0.055, 0), SKIN, [-0.14, 1.07, 0.29]),
  ]));
  const arm = new THREE.Group(); arm.position.set(0.3, 1.1, -0.27); g.add(arm);
  arm.add(mesh([P(cyl(0.055, 0.048, 0.5, 6), SKIN, [-0.25, 0, 0], flat), P(cyl(0.058, 0.058, 0.07, 6), "#f2b632", [-0.42, 0, 0], flat), P(ball(0.062, 1), SKIN, [-0.53, 0, 0])]));
  const head = new THREE.Group(); head.position.set(0.55, 1.07, 0); g.add(head);
  head.scale.setScalar(1.3);
  const crown: THREE.BufferGeometry[] = [P(cyl(0.165, 0.15, 0.1, 10), "#f2b632", [0.33, 0, 0], [0, 0, -PI / 2])];
  for (let i = 0; i < 7; i++) { const q = (i / 7) * PI * 2; crown.push(P(new THREE.ConeGeometry(0.035, 0.12, 4), "#ffd35c", [0.43, Math.cos(q) * 0.14, Math.sin(q) * 0.14], [0, 0, -PI / 2])); }
  head.add(mesh([
    P(ball(0.17, 2), SKIN, [0.17, 0, 0], [0, 0, 0], [1.08, 0.95, 0.92]),
    P(ball(0.028, 0), "#1d120c", [0.195, 0.158, -0.062]), P(ball(0.028, 0), "#1d120c", [0.195, 0.158, 0.062]),
    P(box(0.016, 0.02, 0.07), WHITE, [0.235, 0.155, -0.062]), P(box(0.016, 0.02, 0.07), WHITE, [0.235, 0.155, 0.062]),
    P(new THREE.ConeGeometry(0.032, 0.07, 5), SKIN, [0.15, 0.17, 0]),
    P(ball(0.09, 1), WHITE, [0.02, 0.1, 0], [0, 0, 0], [1.35, 0.75, 1]), P(box(0.02, 0.025, 0.14), WHITE, [0.11, 0.17, 0]),
    P(ball(0.15, 1), "#cfcac2", [0.25, -0.07, 0]),
    ...crown,
  ]));
  return { group: g, head, arm };
};

const pillowParts = (c: string) => [
  P(ball(0.24, 2), c, [0, 0, 0], [0, 0, 0], [1.35, 0.55, 0.9]),
  P(torus(0.21, 0.022, 20, 6), "#ffd35c", [0, 0, 0], [PI / 2, 0, 0], [1.5, 1, 1]),
  ...[-0.34, 0.34].map((x) => P(ball(0.05, 1), "#ffd35c", [x, 0, 0])),
];

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = 0; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};
const hold = (p: Person, q = 1) => { p.armL.rotation.x = -1.3 * q; p.armR.rotation.x = -1.3 * q; };

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#35407f", "#e0766a", "#ffd08a"], fog: ["#e8a074", 22, 70], sun: [-7, 12, 11], sunColor: "#ffd29a", sunPower: 2.6, ambient: "#ffe6d2", groundLight: "#a9744a", ambientPower: 1.6, shadow: 8 });
    S.add(ground(160, 160, 60, ["#b88450", "#ae7b4b", "#c08d58"], { bump: 0.05 }));
    const rn = rng(28);
    const rows = (geo: THREE.BufferGeometry, x0: number) => {
      const c = crowd(geo, 60, false); S.add(c.mesh);
      for (let i = 0; i < 60; i++) c.set(i, x0 + (i % 12) * 0.85 + rn() * 0.3, 0, -8 - Math.floor(i / 12) * 1.2 - rn() * 0.4, -x0 * 0.03, 1);
    };
    rows(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), -10.2);
    rows(soldierGeo({ cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" }), 0.6);
    const banners = Array.from({ length: 10 }, (_, i) => { const f = flag(1.4, 0.85, i < 5 ? "#a3232b" : "#f29a2e", 4.0); f.group.position.set((i - 4.5) * 2.2, 0, -13 - (i % 2) * 2); S.add(f.group); return f; });
    // the bed of arrows under the body; nothing under the head
    const bed: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) for (const z of [-0.17, 0.17]) {
      const x = -0.95 + i * 0.155;
      const g = mesh(arrowParts(0.93, i % 2 ? "#d2463b" : "#f4ecd6", 0.3 + (i % 3) * 0.07)).geometry;
      g.rotateZ((rn() - 0.5) * 0.24); g.rotateX((rn() - 0.5) * 0.3); g.translate(x, 0, z + (rn() - 0.5) * 0.06); bed.push(g);
    }
    for (let i = 0; i < 40; i++) {
      const g = mesh(arrowParts(0.75)).geometry; g.rotateZ((rn() - 0.5) * 0.9); g.rotateX((rn() - 0.5) * 0.9);
      const q = rn() * PI * 2, d = 1.6 + rn() * 4; g.translate(Math.cos(q) * d, -0.1, -Math.abs(Math.sin(q) * d) - 0.3); bed.push(g);
    }
    bed.forEach((g) => S.add(new THREE.Mesh(g, mesh([P(box(0.001, 0.001, 0.001), "#000")]).material)));
    const bhishma = lyingBhishma(); S.add(bhishma.group);
    const three = [[0.66, 0.1], [0.82, -0.13], [0.9, 0.16]].map(([x, z], i) => { const m = mesh(arrowParts(0.93, "#ff2d1a", 0.34, "#ffd21f", 0.04)); S.add(m); return { m, x, z, i }; });
    const kings = ["#a3232b", "#2f6fd0", "#2f8f5b"].map((c, i) => { const p = person({ cloth: ["#fff1d0", "#f3e3bd", "#e9d3a2"][i], armour: c, trim: "#f2b632", crown: true, skin: "#b97a4c" }); S.add(p.group); return p; });
    const pillows = ["#d2263b", "#2f8fd0", "#7a3fb0"].map((c) => { const m = mesh(pillowParts(c)); S.add(m); return m; });
    const arjun = person(ARJUN); S.add(arjun.group);
    const nocked = mesh(arrowParts(1.25, "#ffd21f")); S.add(nocked);
    const target = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 30), new THREE.MeshBasicMaterial({ color: "#ffe45c" })); target.rotation.x = PI / 2; S.add(target);
    const lamp = new THREE.PointLight("#ffd9a0", 5, 6); lamp.position.set(0.6, 2.2, 1.6); S.add(lamp);

    /** reset every movable thing; `lift` 0 = head hangs, 1 = head rests */
    const tick = (T: number, lift = 0) => {
      banners.forEach((f, i) => f.tick(T + i));
      kings.forEach((k) => (k.group.visible = false)); pillows.forEach((m) => (m.visible = false));
      arjun.group.visible = false; nocked.visible = false; target.visible = false;
      bhishma.head.rotation.set(0.95, 0, lerp(-0.82 + Math.sin(T * 1.8) * 0.035, 0, lift));
      bhishma.arm.rotation.set(0, 0, 0);
      three.forEach((q) => { q.m.visible = lift > 0.99; q.m.position.set(q.x, 0, q.z); });
    };
    /** a king standing behind, holding a pillow out */
    const bring = (i: number, x: number, z: number, ry: number, T: number) => {
      const k = kings[i]; stand(k, x, z, ry); hold(k); k.idle(T);
      const m = pillows[i]; m.visible = true; m.position.set(x + Math.sin(ry) * 0.5, 1.2 + Math.sin(T * 2 + i) * 0.015, z + Math.cos(ry) * 0.5); m.rotation.set(0.45, ry, 0);
    };
    /** the pillows nobody used, left on the ground */
    const dropped = () => pillows.forEach((m, i) => { m.visible = true; m.position.set([-0.75, 0.15, 1.05][i], 0.14, [0.85, 1.15, 0.75][i]); m.rotation.set(0, i * 1.1 - 0.8, 0); });
    return { stage: S, bhishma, three, kings, pillows, arjun, nocked, target, tick, bring, dropped };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 52) => ({ text, at, show, color, size });
const F = "field";
const sec = (n: number) => a(n) / 30;

/** Frame 0: a pillow is offered, Bhishma raises a hand, the head hangs. */
const offer = (w: any, T: number) => {
  w.tick(T);
  w.bring(0, 0.95, -0.9, -0.15, T); w.bring(1, -0.45, -1.15, 0.2, T);
  w.bhishma.arm.rotation.z = -0.8 + Math.sin(T * 3) * 0.08;
  w.stage.follow([0, 0, 0]);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: F, draw: (w, s, p, T) => {
    offer(w, T);
    w.stage.look(mix3([2.5, 2.35, 4.9], [1.8, 2.1, 4.3], smooth(p)), [0.05, 1.12, -0.2], 0, 44);
  } },
  { name: "fall", from: a(8), to: a(14), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.bhishma.head.rotation.z = lerp(0, -0.82, ramp(T, sec(11) - 0.15, sec(13)));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 2.3, 5.8], [1.1, 1.6, 3.9], smooth(p)), mix3([-0.1, 1.0, 0], [0.4, 1.0, 0], smooth(p)), 0, 44);
    return [tag("Sir latak gaya", [0.75, 0.55, 0.2], ramp(T, sec(12), sec(12) + 0.3))];
  } },
  { name: "ask", from: a(14), to: a(16), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.bhishma.arm.rotation.z = -1.5 * ramp(s, 0, 0.35);
    [-1.25, 0.1, 1.35].forEach((x, i) => { stand(w.kings[i], x, -1.3, -x * 0.25); w.kings[i].idle(T); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.5, 3.1, 5.8], [0.8, 2.8, 5.0], smooth(p)), [0.1, 1.1, -0.4], 0, 44);
    return [tag("Takiya do!", [0.3, 1.75, 0.2], ramp(s, 0.1, 0.35), "#ffffff", 60)];
  } },
  { name: "bring", from: a(16), to: a(20), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(p, 0, 0.85));
    [-0.95, 0.15, 1.2].forEach((x, i) => { const z = lerp(-3.2, -0.95 - (i === 1 ? 0.35 : 0), q); w.bring(i, x, z, -x * 0.2, T); if (q < 0.98) w.kings[i].legL.rotation.x = Math.sin(T * 7 + i) * 0.45; w.kings[i].legR.rotation.x = -w.kings[i].legL.rotation.x; });
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([1.0, 2.8, 5.4], [0.4, 2.5, 4.7], smooth(p)), [0.1, 1.15, -0.8], 0, 46);
  } },
  { name: "refuse", from: a(20), to: a(25), world: F, draw: (w, s, p, T) => {
    w.tick(T); const back = smooth(ramp(T, sec(22) - 0.1, sec(24) + 0.2));
    [-0.55, 0.95].forEach((x, i) => w.bring(i, x, -0.95 - back * 1.3, -x * 0.2, T));
    w.bhishma.arm.rotation.z = -1.05; w.bhishma.arm.rotation.x = Math.sin(T * 9) * 0.3 * ramp(T, sec(22), sec(22) + 0.2);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 2.4, 4.6], [-0.9, 2.2, 4.1], smooth(p)), [0.15, 1.2, -0.4], 0, 44);
    return [tag("Nahi!", [0.0, 1.95, 0.3], ramp(T, sec(22), sec(22) + 0.2), "#ff8f7a", 72)];
  } },
  { name: "think", from: a(25), to: a(27), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.dropped();
    [-1.15, 0.0, 1.2].forEach((x, i) => { stand(w.kings[i], x, -1.15, -x * 0.3); w.kings[i].idle(T); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 4.9, 5.0], [0.2, 4.2, 4.2], smooth(p)), [0, 1.65, 0], 0, 46);
  } },
  { name: "veer", from: a(27), to: a(35), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.dropped(); w.bhishma.arm.rotation.z = -0.7 - Math.sin(s * 2.4) * 0.25;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([3.4, 1.7, 2.9], [2.7, 1.6, 2.5], smooth(p)), [0.25, 0.95, 0.15], 0, 46);
    return [tag("Veer ki shayya", [-0.55, 0.45, 0.4], ramp(T, sec(29), sec(29) + 0.3))];
  } },
  { name: "look", from: a(35), to: a(39), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(T, sec(35), sec(36) + 0.4));
    w.bhishma.head.rotation.x = lerp(0.95, -0.1, q);
    stand(w.arjun, 0.75, -1.15, -0.1); w.arjun.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.9, 2.7, 4.3], [2.3, 2.5, 3.7], smooth(p)), [0.55, 1.2, -0.5], 0, 44);
    return [tag("Arjun", [0.75, 0.45, -0.9], ramp(T, sec(36), sec(36) + 0.3), "#ffb15c", 56)];
  } },
  { name: "gandiv", from: a(39), to: a(43), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(T, sec(41) - 0.2, sec(42) + 0.2));
    stand(w.arjun, 3.4, 0.6, 0.25); w.arjun.armL.rotation.x = -1.6 * q; w.arjun.armR.rotation.x = -1.2 * q; w.arjun.armR.rotation.z = -0.5 * q;
    w.stage.follow([3.4, 0, 0.6]); w.stage.look(mix3([4.9, 1.0, 4.9], [4.4, 1.25, 4.1], smooth(p)), [3.35, 1.4, 0.6], 0, 44);
    return [tag("Gandiv", [2.75, 1.0, 0.8], q, "#ffe08a", 56)];
  } },
  { name: "three", from: a(43), to: a(49), world: F, draw: (w, s, p, T) => {
    const up = smooth(ramp(T, sec(46), sec(47) + 0.15));
    w.tick(T, up);
    w.three.forEach((q: { m: THREE.Mesh; x: number; z: number }, i: number) => {
      const t0 = sec(43) + i * 0.32, f = ramp(T, t0, t0 + 0.28);
      q.m.visible = f > 0.01; q.m.position.set(q.x + (1 - f) * 0.5, (1 - f) * 2.4, q.z);
    });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([3.2, 1.7, 3.0], [2.7, 1.45, 2.5], smooth(p)), [0.55, 0.9, 0], 0, 44);
    return [tag("Teen teer", [0.1, 0.45, 0.6], ramp(T, sec(43), sec(43) + 0.3), "#ffe45c", 68)];
  } },
  { name: "praise", from: a(49), to: a(58), world: F, draw: (w, s, p, T) => {
    w.tick(T, 1); stand(w.arjun, 1.15, -1.0, -0.45); w.arjun.armL.rotation.x = -1.25; w.arjun.armR.rotation.x = -1.25; w.arjun.armL.rotation.z = 0.4; w.arjun.armR.rotation.z = -0.4;
    w.bhishma.arm.rotation.z = -1.0 * ramp(T, sec(51), sec(52));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.6, 2.2, 5.2], [0.5, 2.0, 4.4], smooth(p)), [0.25, 1.15, -0.2], 0, 44);
    return [tag("Bhishma", [-0.55, 1.6, 0], ramp(s, 0.2, 0.5), "#ffe08a", 48), tag("Arjun", [1.2, 0.35, -0.8], 1, "#ffb15c", 48)];
  } },
  { name: "debate", from: a(58), to: a(63), world: F, draw: (w, s, p, T) => {
    w.tick(T, 1); w.dropped();
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.9, 2.9, 4.9], [1.2, 2.6, 4.4], smooth(p)), [0.1, 0.75, 0.3], 0, 46);
    return [tag("Naram takiya", [-0.55, 0.14, 1.1], ramp(T, sec(59), sec(59) + 0.3), "#ff9a86", 52), tag("Teeron ka takiya", [0.6, 0.35, 0.3], ramp(T, sec(61), sec(61) + 0.3), "#ffe45c", 52)];
  } },
  { name: "next", from: a(63), to: a(75), world: F, draw: (w, s, p, T) => {
    w.tick(T, 1); const q = smooth(ramp(T, sec(68), sec(70)));
    stand(w.arjun, 3.4, 2.2, PI / 2); w.arjun.armL.rotation.x = -1.5 + 0.75 * q; w.arjun.armR.rotation.x = -1.2 + 0.55 * q;
    w.nocked.visible = q > 0.05; w.nocked.position.set(lerp(3.55, 4.05, q), lerp(1.3, 0.35, q), 2.2); w.nocked.rotation.set(0, 0, 0.7);
    w.target.visible = q > 0.5; w.target.position.set(4.3, 0.05, 2.2); w.target.scale.setScalar(1 + Math.sin(T * 8) * 0.12);
    w.stage.follow([3.8, 0, 2.2]); w.stage.look(mix3([5.2, 2.4, 7.4], [4.4, 2.1, 6.5], smooth(p)), [3.8, 1.05, 2.2], 0, 44);
    return [tag("Kyun?", [4.0, 0.75, 2.2], ramp(T, sec(73), sec(73) + 0.25), "#ffffff", 72)];
  } },
  { name: "loop", from: a(75), to: END, world: F, draw: (w, s, p, T) => {
    offer(w, T);
    w.stage.look(mix3([3.0, 2.6, 5.6], [2.5, 2.35, 4.9], smooth(p)), [0.05, 1.12, -0.2], 0, 44);
  } },
];

const n0 = a(26) + 14;
const step = Math.floor((a(27) - n0) / 3);

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q28-teeron-ka-takiya/vo.wav" worlds={worlds} shots={shots} flashes={[a(43)]} keywords={["Bhishma", "takiya", "takiye", "sir", "veer", "shayya", "Arjun", "Gandiv", "Teen", "teer", "teeron", "zid", "shaan", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(8)} /><Sfx name="dhol" at={a(14)} volume={0.4} /><Sfx name="whoosh" at={a(16)} /><Sfx name="clang" at={a(22)} volume={0.35} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(27)} volume={0.35} /><Sfx name="whoosh" at={a(35)} /><Sfx name="riser" at={a(39)} volume={0.35} />
      <Sfx name="clang" at={a(43)} volume={0.35} /><Sfx name="dhol" at={a(43) + 10} volume={0.4} /><Sfx name="dhol" at={a(43) + 20} volume={0.4} /><Sfx name="boom" at={a(47)} volume={0.35} />
      <Sfx name="whoosh" at={a(58)} /><Sfx name="shankh" at={a(63)} volume={0.25} /><Sfx name="whoosh" at={a(75)} />
    </>}>
    <Big from={0} to={a(8)} text="Bhishma ne takiya|*kyun thukraya?*" size={90} />
    <Big from={a(8)} to={a(14)} text="Bhishma gire,|*sir latak gaya*" size={90} />
    <Big from={a(14)} to={a(16)} text="*Takiya maanga*" size={100} />
    <Big from={a(16)} to={a(20)} text="Raja laaye|*naram takiye*" size={94} />
    <Big from={a(20)} to={a(25)} text="Bhishma ne|*mana kar diya!*" size={96} color="#ff8f7a" />
    <Big from={a(25)} to={n0} text="Socho,|*kyun?*" size={112} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(27)} text="Socho!|*1*" size={130} />
    <Big from={a(27)} to={a(35)} text="Veer ke laayak|*nahi the!*" size={96} />
    <Big from={a(35)} to={a(39)} text="Phir dekha|*Arjun ko*" size={100} />
    <Big from={a(39)} to={a(43)} text="Arjun ne|*Gandiv uthaya*" size={94} />
    <Big from={a(43)} to={a(49)} text="*3 teer*|sir tik gaya!" size={108} />
    <Big from={a(49)} to={a(58)} text="Mere bistar ke|*laayak takiya!*" size={94} />
    <Big from={a(58)} to={a(63)} text="Zid thi,|*ya shaan?*" size={112} />
    <Big from={a(63)} to={a(67)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(67)} to={a(75)} text="Kal: Arjun ne|*zameen mein teer*|kyun maara?" size={82} />
    <Big from={a(75)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
