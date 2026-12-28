// 3D quiz reel: why did Arjuna shoot an arrow into the earth beside Bhishma? (Bhishma Parva CXXIII)
// Only human characters are shown. Faces, clothes, pots, sky and camera views are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, crowd, cyl, flag, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q29-zameen-mein-teer/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;

const SKIN = "#b9804f", WHITE = "#f4f2ee";
const ARJUN = { cloth: "#fff3d6", armour: "#e8a21f", trim: "#f2b632", crown: true, skin: "#a96c43", bow: true } as const;
/** where the arrow enters the earth: south of Bhishma (+z, with the head taken to point east) */
const SPOT: V3 = [0.75, 0, 1.15];
const MOUTH: V3 = [0.64, 1.24, 0.2];

/** An arrow standing on its point, feathers up. */
const arrowParts = (len = 1.0, feather = "#d2463b", fy = len - 0.2, shaft = "#5a3a24", r = 0.022) => [
  P(cyl(r, r, len, 6), shaft, [0, len / 2, 0]),
  P(new THREE.ConeGeometry(0.05, 0.16, 4), "#e8eef4", [0, 0.04, 0], [PI, 0, 0]),
  P(box(0.15, 0.22, 0.012), "#f4ecd6", [0, fy, 0]), P(box(0.012, 0.22, 0.15), feather, [0, fy, 0]),
];

/** Bhishma lying along x, face up, head towards +x. */
const lyingBhishma = () => {
  const g = new THREE.Group();
  const flat: V3 = [0, 0, PI / 2];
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
    P(cyl(0.055, 0.048, 0.52, 6), SKIN, [0.14, 1.07, -0.29], flat), P(ball(0.055, 0), SKIN, [-0.14, 1.07, -0.29]),
  ]));
  const arm = new THREE.Group(); arm.position.set(0.3, 1.1, 0.27); g.add(arm);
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

/** A copper water pot, its base at y = 0. */
const potParts = () => [
  P(ball(0.2, 2), "#c4692f", [0, 0.18, 0], [0, 0, 0], [1, 0.95, 1]),
  P(cyl(0.09, 0.11, 0.1, 10), "#c4692f", [0, 0.39, 0]),
  P(torus(0.1, 0.022, 14, 5), "#f2b632", [0, 0.44, 0], [PI / 2, 0, 0]),
  P(cyl(0.085, 0.085, 0.02, 10), "#8fe3ff", [0, 0.44, 0]),
  P(torus(0.19, 0.016, 18, 5), "#f2b632", [0, 0.2, 0], [PI / 2, 0, 0]),
];

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = 0; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#35407f", "#e0766a", "#ffd08a"], fog: ["#e8a074", 22, 70], sun: [7, 12, 11], sunColor: "#ffd29a", sunPower: 2.6, ambient: "#ffe6d2", groundLight: "#a9744a", ambientPower: 1.6, shadow: 8 });
    S.add(ground(160, 160, 60, ["#b88450", "#ae7b4b", "#c08d58"], { bump: 0.04 }));
    const rn = rng(29);
    const rows = (geo: THREE.BufferGeometry, x0: number) => {
      const c = crowd(geo, 60, false); S.add(c.mesh);
      for (let i = 0; i < 60; i++) c.set(i, x0 + (i % 12) * 0.85 + rn() * 0.3, 0, -8 - Math.floor(i / 12) * 1.2 - rn() * 0.4, -x0 * 0.03, 1);
    };
    rows(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), -10.2);
    rows(soldierGeo({ cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" }), 0.6);
    const banners = Array.from({ length: 10 }, (_, i) => { const f = flag(1.4, 0.85, i < 5 ? "#a3232b" : "#f29a2e", 4.0); f.group.position.set((i - 4.5) * 2.2, 0, -13 - (i % 2) * 2); S.add(f.group); return f; });
    const bedMat = (mesh([P(box(0.001, 0.001, 0.001), "#000")]).material as THREE.Material);
    const bed: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 10; i++) for (const z of [-0.17, 0.17]) {
      const g = mesh(arrowParts(0.93, i % 2 ? "#d2463b" : "#f4ecd6", 0.3 + (i % 3) * 0.07)).geometry;
      g.rotateZ((rn() - 0.5) * 0.24); g.rotateX((rn() - 0.5) * 0.3); g.translate(-0.95 + i * 0.155, 0, z + (rn() - 0.5) * 0.06); bed.push(g);
    }
    for (const [x, z] of [[0.66, 0.1], [0.82, -0.13], [0.9, 0.14]]) { const g = mesh(arrowParts(0.93, "#ff2d1a", 0.34, "#ffd21f", 0.035)).geometry; g.translate(x, 0, z); bed.push(g); }
    bed.forEach((g) => S.add(new THREE.Mesh(g, bedMat)));
    const bhishma = lyingBhishma(); S.add(bhishma.group);
    const kings = ["#a3232b", "#2f6fd0", "#2f8f5b"].map((c, i) => { const p = person({ cloth: ["#fff1d0", "#f3e3bd", "#e9d3a2"][i], armour: c, trim: "#f2b632", crown: true, skin: "#b97a4c" }); S.add(p.group); return p; });
    const pots = [0, 1, 2].map(() => { const m = mesh(potParts()); S.add(m); return m; });
    const arjun = person(ARJUN); S.add(arjun.group);
    const karna = person({ cloth: "#f08a24", armour: "#ffcb3d", trim: "#c2383a", crown: true, skin: "#b97a4c", bow: true }); S.add(karna.group);
    const arrow = mesh(arrowParts(1.2, "#ffd21f", 1.0, "#ffb31f", 0.035)); S.add(arrow);
    const halo = new THREE.Mesh(ball(0.12, 1), glow("#ffdd55", 0.8)); S.add(halo);
    const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 36), glow("#aef2ff", 0.9)); m.rotation.x = PI / 2; S.add(m); return m; });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), new THREE.MeshLambertMaterial({ color: "#35b6e6", emissive: "#0b4d6e" })); pool.rotation.x = -PI / 2; pool.position.set(SPOT[0], 0.06, SPOT[2]); S.add(pool);
    const dropGeo = ball(0.05, 1), water = glow("#9deaff"), deep = glow("#3fc4f2");
    const drops = Array.from({ length: 170 }, (_, i) => { const m = new THREE.Mesh(dropGeo, i % 3 ? water : deep); S.add(m); return { m, o: rn(), dx: rn() - 0.5, dz: rn() - 0.5, s: 0.6 + rn() * 0.8 }; });
    const lamp = new THREE.PointLight("#ffd9a0", 4, 6); lamp.position.set(0.4, 2.2, 1.8); S.add(lamp);

    /** reset every movable thing */
    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      kings.forEach((k) => (k.group.visible = false)); pots.forEach((m) => (m.visible = false));
      arjun.group.visible = false; karna.group.visible = false; arrow.visible = false; halo.visible = false; pool.visible = false;
      rings.forEach((m) => (m.visible = false)); drops.forEach((d) => (d.m.visible = false));
      bhishma.head.rotation.set(0.95, 0, Math.sin(T * 1.8) * 0.02);
      bhishma.arm.rotation.set(0, 0, 0);
    };
    /** a king holding a pot */
    const bring = (i: number, x: number, z: number, ry: number, T: number) => {
      const k = kings[i]; stand(k, x, z, ry); k.armL.rotation.x = -1.2; k.armR.rotation.x = -1.2; k.idle(T);
      const m = pots[i]; m.visible = true; m.position.set(x + Math.sin(ry) * 0.48, 0.82, z + Math.cos(ry) * 0.48);
    };
    /** the pots nobody used, on the ground */
    const left = () => pots.forEach((m, i) => { m.visible = true; m.position.set([-0.75, -0.3, 0.15][i], 0, [0.95, 1.35, 0.9][i]); });
    /** Arjuna beside the spot; q = how far the bow is aimed down */
    const archer = (x: number, z: number, q: number) => {
      stand(arjun, x, z, Math.atan2(SPOT[0] - x, SPOT[2] - z)); arjun.armL.rotation.x = -1.25 * q; arjun.armR.rotation.x = -1.05 * q;
    };
    /** the glowing arrow: tip position and lean */
    const shaft = (tip: V3, lean: number, T: number) => {
      arrow.visible = true; arrow.position.set(...tip); arrow.rotation.set(0, 0, -lean);
      halo.visible = true; halo.position.set(...tip); halo.scale.setScalar(1 + Math.sin(T * 11) * 0.25);
    };
    /** water: rise 0..1 of the jet, then pour 0..1 of the arc to the mouth */
    const spring = (T: number, rise: number, pour: number) => {
      if (rise <= 0.01) return;
      pool.visible = true; pool.scale.setScalar(Math.min(1, rise * 1.4));
      rings.forEach((m, i) => { const p = (T * 0.9 + i * 0.5) % 1; m.visible = true; m.position.set(SPOT[0], 0.08, SPOT[2]); m.scale.setScalar(0.6 + p * 2); });
      const top = 2.0 * rise;
      drops.forEach((d, i) => {
        const f = (d.o + T * 0.9) % 1; d.m.visible = true; d.m.scale.setScalar(d.s);
        if (i < 110 || pour <= 0.01) {
          const spread = 0.07 + f * f * 0.12;
          d.m.position.set(SPOT[0] + d.dx * spread, f * top, SPOT[2] + d.dz * spread);
        } else {
          const q = f * pour, u = 1 - q, c: V3 = [SPOT[0], top + 0.45, (SPOT[2] + MOUTH[2]) / 2 + 0.2], from: V3 = [SPOT[0], top, SPOT[2]];
          d.m.position.set(u * u * from[0] + 2 * u * q * c[0] + q * q * MOUTH[0] + d.dx * 0.04, u * u * from[1] + 2 * u * q * c[1] + q * q * MOUTH[1], u * u * from[2] + 2 * u * q * c[2] + q * q * MOUTH[2] + d.dz * 0.04);
        }
      });
    };
    return { stage: S, bhishma, kings, pots, arjun, karna, tick, bring, left, archer, shaft, spring };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 52) => ({ text, at, show, color, size });
const F = "field";
const sec = (n: number) => a(n) / 30;

/** Frame 0: water stands ready, yet Arjuna aims a blazing arrow at the earth. */
const hookPicture = (w: any, T: number) => {
  w.tick(T); w.left();
  w.archer(1.25, 0.55, 1); w.arjun.idle(T);
  w.shaft([0.9, 0.55, 1.05], 0.6, T);
  w.stage.follow([0.3, 0, 0.5]);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(11), world: F, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.9, 2.6, 7.0], [1.1, 2.3, 6.2], smooth(p)), [0.4, 1.3, 0.5], 0, 44);
  } },
  { name: "dry", from: a(11), to: a(17), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([1.9, 3.0, 4.6], [1.5, 2.6, 3.7], smooth(p)), [0.6, 1.2, 0.05], 0, 42);
    return [tag("Pyaas", [0.6, 1.85, 0.05], ramp(T, sec(14), sec(14) + 0.3), "#aef2ff", 68)];
  } },
  { name: "kings", from: a(17), to: a(20), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(p, 0, 0.9));
    [-0.95, 0.15, 1.2].forEach((x, i) => { w.bring(i, x, lerp(-3.0, i === 1 ? -1.25 : -0.9, q), -x * 0.2, T); if (q < 0.98) { w.kings[i].legL.rotation.x = Math.sin(T * 8 + i) * 0.45; w.kings[i].legR.rotation.x = -w.kings[i].legL.rotation.x; } });
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([0.9, 2.9, 5.6], [0.4, 2.6, 4.9], smooth(p)), [0.1, 1.15, -0.7], 0, 46);
    return [tag("Thanda paani", [0.1, 0.45, 0.6], ramp(s, 0.25, 0.55), "#aef2ff", 56)];
  } },
  { name: "no", from: a(20), to: a(25), world: F, draw: (w, s, p, T) => {
    w.tick(T); const back = smooth(ramp(T, sec(22), sec(24) + 0.4));
    [-0.9, 0.15, 1.15].forEach((x, i) => w.bring(i, x, (i === 1 ? -1.25 : -0.9) - back * 0.9, -x * 0.2, T));
    w.bhishma.arm.rotation.z = -1.15; w.bhishma.arm.rotation.x = Math.sin(T * 9) * 0.3 * ramp(T, sec(22), sec(22) + 0.2);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.5, 2.5, 4.6], [-1.0, 2.3, 4.1], smooth(p)), [0.15, 1.2, -0.3], 0, 44);
    return [tag("Nahi!", [0.05, 1.95, 0.35], ramp(T, sec(22), sec(22) + 0.2), "#ff8f7a", 72)];
  } },
  { name: "think", from: a(25), to: a(27), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left();
    [-1.15, 0.0, 1.2].forEach((x, i) => { stand(w.kings[i], x, -1.15, -x * 0.3); w.kings[i].idle(T); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 4.6, 5.2], [0.1, 3.9, 4.4], smooth(p)), [-0.1, 1.3, 0.2], 0, 46);
  } },
  { name: "bole", from: a(27), to: a(35), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); w.bhishma.arm.rotation.z = -0.6 - Math.sin(s * 2.4) * 0.2;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.3, 1.9, 3.7], [-0.6, 1.75, 3.0], smooth(p)), [0.3, 1.0, 0.25], 0, 46);
  } },
  { name: "call", from: a(35), to: a(39), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); const q = smooth(ramp(p, 0, 0.8));
    const x = lerp(2.9, 1.45, q), z = lerp(-0.9, -0.55, q);
    stand(w.arjun, x, z, -0.9); if (q < 0.98) w.arjun.walk(T * 7);
    w.bhishma.arm.rotation.z = -1.0 * ramp(s, 0, 0.3); w.bhishma.head.rotation.x = 0.4;
    w.stage.follow([0.5, 0, 0]); w.stage.look(mix3([0.2, 2.8, 5.6], [0.4, 2.5, 4.9], smooth(p)), [0.8, 1.15, -0.2], 0, 46);
  } },
  { name: "astra", from: a(39), to: a(44), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); const q = smooth(ramp(T, sec(41) - 0.3, sec(42)));
    w.archer(1.9, 0.9, q); w.arjun.idle(T);
    if (q > 0.6) w.shaft([1.3, lerp(1.25, 0.7, q), 1.05], 0.7, T);
    w.stage.follow([1.5, 0, 0.8]); w.stage.look(mix3([0.3, 1.1, 5.0], [0.6, 1.35, 4.2], smooth(p)), [1.55, 1.2, 0.9], 0, 44);
  } },
  { name: "shoot", from: a(44), to: a(50), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); w.archer(1.9, 0.9, 1);
    const f = ramp(T, sec(48) - 0.1, sec(49) + 0.1);
    w.shaft([lerp(1.3, SPOT[0], f), lerp(0.75, -0.12, f), lerp(1.05, SPOT[2], f)], lerp(0.7, 0.25, f), T);
    w.stage.follow([0.7, 0, 0.7]); w.stage.look(mix3([-0.3, 3.8, 6.8], [0.0, 3.3, 6.0], smooth(p)), [1.0, 0.95, 0.7], 0, 46);
    return [tag("Dakshin disha", [SPOT[0], 1.85, SPOT[2]], ramp(T, sec(46), sec(46) + 0.3), "#ffe45c", 52)];
  } },
  { name: "water", from: a(50), to: a(55), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); w.archer(1.9, 0.9, 1 - ramp(s, 0.4, 1.0));
    w.spring(T, smooth(ramp(s, 0, 0.55)), 0);
    w.stage.follow([0.7, 0, 0.7]); w.stage.look(mix3([0.2, 1.4, 5.6], [0.4, 2.1, 6.0], smooth(p)), [0.75, 1.3, 0.8], 0, 46);
  } },
  { name: "drink", from: a(55), to: a(59), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.left(); w.spring(T, 1, smooth(ramp(s, 0, 0.5)));
    w.bhishma.head.rotation.x = 0.8;
    w.stage.follow([0.3, 0, 0.4]); w.stage.look(mix3([-2.2, 2.3, 3.8], [-1.7, 2.1, 3.2], smooth(p)), [0.6, 1.35, 0.5], 0, 46);
  } },
  { name: "debate", from: a(59), to: a(68), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.spring(T, 1, 1); w.left();
    stand(w.arjun, 1.75, 0.3, -0.7); w.arjun.idle(T);
    w.stage.follow([0.3, 0, 0.4]); w.stage.look(mix3([0.1, 3.0, 7.0], [0.7, 2.7, 6.2], smooth(p)), [0.55, 1.1, 0.4], 0, 46);
    return [tag("Arjun ka hunar", [1.65, 2.3, 0.3], ramp(T, sec(61), sec(61) + 0.3), "#ffe45c", 54), tag("Bhishma ka bharosa", [-0.4, 1.75, 0], ramp(T, sec(65), sec(65) + 0.3), "#aef2ff", 54)];
  } },
  { name: "next", from: a(68), to: a(79), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(T, sec(72) - 0.6, sec(78) + 0.3));
    stand(w.karna, lerp(1.95, 1.3, q), lerp(1.0, 0.55, q), -1.85); if (q < 0.97) w.karna.walk(T * 5.5);
    w.stage.follow([1.2, 0, 0.6]); w.stage.look(mix3([-1.2, 2.6, 7.0], [-0.8, 2.4, 6.3], smooth(p)), [0.8, 1.25, 0.4], 0, 46);
    return [tag("Karna", [lerp(1.95, 1.3, q), 2.1, lerp(1.0, 0.55, q)], ramp(T, sec(73), sec(73) + 0.3), "#ffb15c", 60)];
  } },
  { name: "loop", from: a(79), to: END, world: F, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.6, 2.9, 7.8], [0.9, 2.6, 7.0], smooth(p)), [0.4, 1.3, 0.5], 0, 44);
  } },
];

const n0 = a(26) + 16;
const step = Math.floor((a(27) - n0) / 3);

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q29-zameen-mein-teer/vo.wav" worlds={worlds} shots={shots} flashes={[a(50)]} keywords={["Paani", "teer", "Bhishma", "Arjun", "Parjanya", "astra", "dakshin", "dhara", "pyaas", "hunar", "bharosa", "Karna", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(11)} /><Sfx name="whoosh" at={a(17)} /><Sfx name="clang" at={a(22)} volume={0.35} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(27)} volume={0.3} /><Sfx name="whoosh" at={a(35)} /><Sfx name="riser" at={a(41)} volume={0.35} />
      <Sfx name="whoosh" at={a(48)} /><Sfx name="boom" at={a(50)} volume={0.45} /><Sfx name="dhol" at={a(55)} volume={0.35} />
      <Sfx name="whoosh" at={a(59)} /><Sfx name="shankh" at={a(68)} volume={0.25} /><Sfx name="whoosh" at={a(79)} />
    </>}>
    <Big from={0} to={a(11)} text="Paani tha, phir|*zameen mein teer?*" size={90} />
    <Big from={a(11)} to={a(17)} text="Bhishma ka|*gala sookha*" size={96} />
    <Big from={a(17)} to={a(20)} text="Raja laaye|*paani ke ghade*" size={90} />
    <Big from={a(20)} to={a(25)} text="Bhishma ne|*mana kar diya!*" size={96} color="#ff8f7a" />
    <Big from={a(25)} to={n0} text="Socho,|*kyun?*" size={112} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(27)} text="Socho!|*1*" size={130} />
    <Big from={a(27)} to={a(35)} text="Ab insaani|*bhog nahi!*" size={100} />
    <Big from={a(35)} to={a(39)} text="*Arjun,*|tum paani do" size={100} />
    <Big from={a(39)} to={a(44)} text="Gandiv par|*Parjanya astra*" size={90} />
    <Big from={a(44)} to={a(50)} text="Teer gaya|*zameen mein!*" size={96} />
    <Big from={a(50)} to={a(55)} text="Dharti se|*paani phoota!*" size={100} color="#8fe3ff" />
    <Big from={a(55)} to={a(59)} text="Bhishma ki|*pyaas bujhi*" size={100} color="#8fe3ff" />
    <Big from={a(59)} to={a(68)} text="Hunar tha,|*ya bharosa?*" size={106} />
    <Big from={a(68)} to={a(72)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(72)} to={a(79)} text="Kal: Karna|*Bhishma ke paas*|kyun aaya?" size={84} />
    <Big from={a(79)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
