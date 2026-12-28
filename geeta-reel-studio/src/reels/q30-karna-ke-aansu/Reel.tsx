// 3D quiz reel: why did Karna come to Bhishma on the bed of arrows? (Bhishma Parva, Section CXXIV)
// Only human characters are shown. Faces, clothes, lamps, sky and camera views are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, crowd, cyl, flag, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q30-karna-ke-aansu/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;

const SKIN = "#b9804f", WHITE = "#f4f2ee";
const KARNA = { cloth: "#c23a2b", armour: "#ffb52e", trim: "#fff0b0", crown: true, skin: "#b97a4c" } as const;

/** An arrow standing on its point, feathers up. */
const arrowParts = (len: number, feather: string, fy: number) => [
  P(cyl(0.022, 0.022, len, 6), "#5a3a24", [0, len / 2, 0]),
  P(box(0.15, 0.22, 0.012), "#f4ecd6", [0, fy, 0]), P(box(0.012, 0.22, 0.15), feather, [0, fy, 0]),
];

/** Bhishma lying along x, face up, head towards +x. The near arm can move. */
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
  const arm = new THREE.Group(); arm.position.set(0.3, 1.14, 0.27); g.add(arm);
  arm.add(mesh([P(cyl(0.06, 0.052, 0.56, 6), SKIN, [-0.28, 0, 0], flat), P(cyl(0.064, 0.064, 0.07, 6), "#f2b632", [-0.46, 0, 0], flat), P(ball(0.072, 1), SKIN, [-0.6, 0, 0])]));
  const head = new THREE.Group(); head.position.set(0.55, 1.07, 0); head.scale.setScalar(1.3); g.add(head);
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

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = 0; p.group.rotation.order = "YXZ"; p.group.rotation.x = 0; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) { l.rotation.set(0, 0, 0); l.scale.set(1, 1, 1); }
};
/** q = 0 standing, 1 kneeling with folded hands */
const kneel = (p: Person, q: number) => {
  p.group.position.y = -0.66 * q; p.legL.scale.y = p.legR.scale.y = 1 - 0.45 * q; p.group.rotation.x = 0.22 * q;
  p.legL.rotation.x = 1.4 * q; p.legR.rotation.x = 1.4 * q;
  p.armL.rotation.set(-1.15 * q, 0, 0.3 * q); p.armR.rotation.set(-1.15 * q, 0, -0.3 * q);
};
const walking = (p: Person, phase: number) => { p.walk(phase); };

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#1c2566", "#7a4f9e", "#ff9a5c"], fog: ["#b06a78", 24, 70], sun: [6, 11, 10], sunColor: "#ffd2a0", sunPower: 2.6, ambient: "#e6dcff", groundLight: "#a9744a", ambientPower: 1.7, shadow: 9 });
    S.add(ground(160, 160, 60, ["#a8784e", "#9e7049", "#b28256"], { bump: 0.04 }));
    const rn = rng(30);
    const rows = (geo: THREE.BufferGeometry, x0: number) => {
      const c = crowd(geo, 48, false); S.add(c.mesh);
      for (let i = 0; i < 48; i++) c.set(i, x0 + (i % 12) * 0.8 + rn() * 0.3, 0, -10 - Math.floor(i / 12) * 1.3 - rn() * 0.4, -x0 * 0.03, 1);
    };
    rows(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), -10.2);
    rows(soldierGeo({ cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" }), 1.4);
    const banners = Array.from({ length: 8 }, (_, i) => { const f = flag(1.3, 0.8, i < 4 ? "#a3232b" : "#f29a2e", 3.6); f.group.position.set((i - 3.5) * 2.4, 0, -14 - (i % 2) * 2); S.add(f.group); return f; });
    // bed of arrows
    const bedMat = mesh([P(box(0.001, 0.001, 0.001), "#000")]).material as THREE.Material;
    for (let i = 0; i < 12; i++) for (const z of [-0.18, 0, 0.18]) {
      const g = mesh(arrowParts(0.93, i % 2 ? "#d2463b" : "#f4ecd6", 0.24 + rn() * 0.26)).geometry;
      g.rotateZ((rn() - 0.5) * 0.24); g.rotateX((rn() - 0.5) * 0.3); g.translate(-0.98 + i * 0.165, 0, z + (rn() - 0.5) * 0.06);
      S.add(new THREE.Mesh(g, bedMat));
    }
    // oil lamps on stands, around the bed
    const flames = ([[-2.0, -0.9], [1.45, -0.8], [-2.35, 1.3], [1.5, 0.9]] as const).map(([x, z]) => {
      S.add(put(mesh([P(cyl(0.03, 0.09, 0.7, 6), "#b8862b", [0, 0.35, 0]), P(cyl(0.14, 0.06, 0.09, 10), "#f2b632", [0, 0.73, 0])]), [x, 0, z]));
      const f = new THREE.Mesh(ball(0.075, 1), glow("#ffd34d")); f.position.set(x, 0.86, z); S.add(f);
      const h = new THREE.Mesh(ball(0.17, 1), glow("#ff9a2a", 0.28)); h.position.set(x, 0.86, z); S.add(h);
      return { f, h };
    });
    const lamp = new THREE.PointLight("#ffc27a", 5, 7); lamp.position.set(-0.6, 2.0, 1.5); S.add(lamp);
    const bhishma = lyingBhishma(); S.add(bhishma.group);
    const karna = person(KARNA); S.add(karna.group);
    const kings = ["#a3232b", "#2f6fd0", "#2f8f5b"].map((c, i) => { const p = person({ cloth: ["#fff1d0", "#f3e3bd", "#e9d3a2"][i], armour: c, trim: "#f2b632", crown: true, skin: "#b97a4c" }); S.add(p.group); return p; });
    const guards = [0, 1].map(() => { const p = person({ cloth: "#e8d9b4", armour: "#7d6a55", turban: "#3f5f8a", spear: true }); S.add(p.group); return p; });
    const drona = person({ cloth: "#fbf7ee", top: "#fbf7ee", trim: "#d9772b", beard: "#f4f2ee", hair: "#e9e6e0", bow: true, skin: "#b97a4c" }); S.add(drona.group);
    // two sides Karna could stand on
    const side = [{ c: "#2f6fd0", f: "#ff9a1f", x: 1.75 }, { c: "#a3232b", f: "#d22f36", x: -1.75 }].map((o) => { const f = flag(1.0, 0.65, o.f, 3.1); f.group.position.set(o.x, 0, -1.4); S.add(f.group); return f; });
    const light = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.55, 2.3, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); S.add(light);

    /** reset every movable thing */
    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i)); side.forEach((f, i) => { f.tick(T + i * 2); f.group.visible = false; });
      flames.forEach((l, i) => { const k = 1 + Math.sin(T * 9 + i * 2) * 0.18; l.f.scale.set(1, k * 1.3, 1); l.h.scale.setScalar(k); });
      karna.group.visible = false; kings.forEach((k) => (k.group.visible = false)); guards.forEach((k) => (k.group.visible = false));
      drona.group.visible = false; light.visible = false;
      bhishma.head.rotation.set(0.9, 0, Math.sin(T * 1.8) * 0.02);
      bhishma.arm.rotation.set(0, 0, 0);
    };
    /** Karna at Bhishma's feet, q = how far he has knelt */
    const atFeet = (q: number, T: number) => { stand(karna, -1.0, 0.68, PI / 2 + 0.3); kneel(karna, q); if (q < 0.05) karna.idle(T); };
    const watch = (T: number) => guards.forEach((g, i) => { stand(g, [-2.1, 1.85][i], -1.0, [0.6, -0.6][i]); g.idle(T + i); });
    return { stage: S, bhishma, karna, kings, guards, drona, side, light, tick, atFeet, watch };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 54) => ({ text, at, show, color, size });
const F = "field";
const sec = (n: number) => a(n) / 30;

/** Frame 0: a warrior on their knees at the feet of the elder on the arrows. */
const hookPicture = (w: any, T: number) => {
  w.tick(T); w.atFeet(1, T); w.stage.follow([-0.2, 0, 0]);
  w.bhishma.head.rotation.x = 0.55;
};

const n0 = a(26) + 12;
const step = Math.floor((a(27) - n0) / 3);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(11), world: F, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.4, 2.6, 6.4], [0.1, 2.2, 5.6], smooth(p)), [-0.2, 1.1, 0.2], 0, 44);
    return [tag("Karna", [-1.0, 1.55, 0.7], ramp(T, sec(8), sec(8) + 0.3), "#ffcf5c"), tag("Bhishma", [0.7, 1.75, 0], ramp(T, sec(4), sec(4) + 0.3), "#cfe6ff")];
  } },
  { name: "kings", from: a(11), to: a(14), world: F, draw: (w, s, p, T) => {
    w.tick(T);
    w.kings.forEach((k: Person, i: number) => { stand(k, [-0.9, 0.2, 1.2][i], -1.3 - s * 1.3 - (i % 2) * 0.4, PI); walking(k, T * 8 + i); });
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([0.6, 2.9, 5.2], [0.3, 3.2, 5.9], p), [0.1, 1.1, -1.2], 0, 46);
  } },
  { name: "lies", from: a(14), to: a(20), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.watch(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.9, 4.3, 4.4], [1.0, 3.5, 3.8], smooth(p)), [0, 1.05, 0], 0, 46);
  } },
  { name: "comes", from: a(20), to: a(25), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.watch(T);
    const q = smooth(ramp(p, 0, 0.92)), x = lerp(-1.6, -1.0, q), z = lerp(1.7, 0.75, q);
    stand(w.karna, x, z, 2.05); if (q < 0.97) walking(w.karna, T * 7); w.karna.group.rotation.x = 0.1;
    w.stage.follow([-1, 0, 0]); w.stage.look(mix3([0.7, 1.9, 6.3], [0.3, 1.9, 5.4], smooth(p)), [-0.6, 1.2, 0.3], 0, 46);
    return [tag("Karna", [x, 2.25, z], ramp(T, sec(21), sec(21) + 0.3), "#ffcf5c", 60)];
  } },
  { name: "guess", from: a(25), to: a(27), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.watch(T); stand(w.karna, -1.0, 0.68, PI / 2 + 0.3); w.karna.idle(T); w.karna.group.rotation.x = 0.14;
    w.stage.follow([-0.5, 0, 0]); w.stage.look(mix3([0.9, 2.5, 6.2], [-0.1, 2.1, 5.0], p), [-0.35, 1.2, 0.2], 0, 45);
  } },
  { name: "answer", from: a(27), to: a(34), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.watch(T); w.atFeet(smooth(ramp(s, 0, 0.8)), T);
    w.stage.follow([-0.8, 0, 0]); w.stage.look(mix3([0.2, 1.7, 5.4], [-0.2, 1.7, 4.6], smooth(p)), [-0.35, 1.0, 0.3], 0, 46);
    return [tag("Maafi", [-1.05, 1.6, 0.7], ramp(T, sec(27), sec(27) + 0.3), "#aef2ff", 60), tag("Aagya", [-0.45, 1.75, 0], ramp(T, sec(30), sec(30) + 0.3), "#ffe45c", 60)];
  } },
  { name: "guards", from: a(34), to: a(39), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.atFeet(1, T);
    w.guards.forEach((g: Person, i: number) => { const d = i ? 1 : -1, m = Math.max(0, s - 0.3) * 1.1; stand(g, d * (1.6 + m), -0.9 - m * 0.5, d * 1.9); walking(g, T * 8 + i); });
    w.bhishma.arm.rotation.z = -0.8 * ramp(s, 0, 0.5);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.5, 3.4, 6.6], [0.1, 3.1, 6.0], smooth(p)), [-0.3, 1.1, -0.3], 0, 46);
  } },
  { name: "embrace", from: a(39), to: a(43), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(s, 0, 0.8));
    stand(w.karna, lerp(-0.5, 0.05, q), -0.55, 0.15); w.karna.group.position.y = -0.22 * q; w.karna.group.rotation.x = 0.28 * q;
    w.karna.armL.rotation.x = -1.0 * q; w.karna.armR.rotation.x = -1.0 * q;
    w.bhishma.arm.rotation.set(0, -1.75 * q, -0.35 * q);
    w.stage.follow([0.2, 0, 0]); w.stage.look(mix3([-1.3, 2.7, 3.8], [-0.7, 2.4, 3.3], smooth(p)), [0.1, 1.25, -0.15], 0, 46);
  } },
  { name: "secret", from: a(43), to: a(52), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.karna, -0.35, -0.6, 0.3); w.karna.idle(T);
    w.light.visible = true; w.light.position.set(-0.35, 1.15, -0.6);
    w.bhishma.arm.rotation.set(0, -1.0, -0.7 - Math.sin(s * 2) * 0.1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.6, 2.2, 4.9], [-0.7, 1.95, 4.1], smooth(p)), [0.0, 1.3, -0.2], 0, 46);
    return [tag("Radha", [-1.0, 2.25, -0.6], ramp(T, sec(45), sec(45) + 0.3) * (1 - ramp(T, sec(48), sec(48) + 0.2)), "#d8d2e8"), tag("Kunti ke putra", [-0.35, 2.3, -0.6], ramp(T, sec(48), sec(48) + 0.3), "#ffe45c", 60)];
  } },
  { name: "peace", from: a(52), to: a(56), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.side[0].group.visible = true; stand(w.karna, -0.5, 1.05, 0.9); w.karna.idle(T);
    w.bhishma.arm.rotation.set(0, -2.4, -0.7);
    w.stage.follow([0.5, 0, -0.5]); w.stage.look(mix3([-0.9, 2.6, 7.0], [-0.3, 2.5, 6.4], smooth(p)), [0.25, 1.55, 0], 0, 46);
    return [tag("Pandav", [1.55, 3.0, -1.4], ramp(s, 0.1, 0.4), "#ffb45c", 60)];
  } },
  { name: "knew", from: a(56), to: a(67), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.side.forEach((f: ReturnType<typeof flag>) => (f.group.visible = true));
    const q = smooth(ramp(T, sec(61), sec(66)));
    stand(w.karna, lerp(0.2, -0.75, q), 1.0, lerp(0.9, -1.4, smooth(ramp(T, sec(61) - 0.4, sec(61) + 0.3))));
    if (q > 0.02 && q < 0.97) walking(w.karna, T * 6); else w.karna.idle(T);
    w.stage.follow([0, 0, -0.5]); w.stage.look(mix3([0.4, 2.8, 7.6], [-0.3, 2.6, 6.8], smooth(p)), [-0.05, 1.45, 0], 0, 46);
    return [tag("Pandav", [1.45, 3.0, -1.4], 1, "#ffb45c"), tag("Duryodhan", [-1.45, 3.0, -1.4], ramp(T, sec(63), sec(63) + 0.3), "#ff8f7a", 60)];
  } },
  { name: "leave", from: a(67), to: a(75), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.atFeet(1 - smooth(ramp(T, sec(74), sec(75) + 0.2)) * 0.5, T);
    w.bhishma.arm.rotation.set(0, 0, -1.5 * smooth(ramp(T, sec(70) - 0.3, sec(72))));
    w.bhishma.head.rotation.x = 0.5;
    w.stage.follow([-0.5, 0, 0]); w.stage.look(mix3([0.9, 2.0, 5.6], [0.3, 1.9, 5.0], smooth(p)), [-0.2, 1.15, 0.2], 0, 46);
    return [tag("Aagya", [-0.2, 2.15, 0.2], ramp(T, sec(72), sec(72) + 0.3), "#ffe45c", 62)];
  } },
  { name: "debate", from: a(75), to: a(84), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.side.forEach((f: ReturnType<typeof flag>) => (f.group.visible = true)); w.watch(T);
    stand(w.karna, -0.85, 0.85, 0.3); w.karna.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 2.9, 7.6], [-0.3, 2.7, 6.8], smooth(p)), [-0.15, 1.35, 0], 0, 47);
    return [tag("Karna ka faisla", [-0.85, 2.25, 0.85], ramp(T, sec(75), sec(75) + 0.3), "#ffcf5c"), tag("Bhishma ki salah", [0.6, 1.7, 0], ramp(T, sec(81), sec(81) + 0.3), "#aef2ff")];
  } },
  { name: "next", from: a(84), to: a(96), world: F, draw: (w, s, p, T) => {
    w.tick(T); const q = smooth(ramp(T, sec(88) - 0.5, sec(93)));
    stand(w.drona, lerp(2.3, 0.45, q), 1.3, -0.45); if (q > 0.02 && q < 0.97) walking(w.drona, T * 6); else w.drona.idle(T);
    stand(w.karna, -0.75, 1.3, 0.55); w.karna.idle(T);
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([0.3, 2.3, 7.4], [0.0, 2.1, 6.6], smooth(p)), [-0.05, 1.3, 1.2], 0, 46);
    return [tag("Karna", [-0.75, 2.2, 1.3], 1, "#ffcf5c"), tag("Drona", [lerp(2.3, 0.45, q), 2.2, 1.3], ramp(T, sec(91), sec(91) + 0.3), "#ffffff", 62)];
  } },
  { name: "loop", from: a(96), to: END, world: F, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.6, 2.8, 6.9], [0.4, 2.6, 6.4], smooth(p)), [-0.2, 1.1, 0.2], 0, 44);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q30-karna-ke-aansu/vo.wav" worlds={worlds} shots={shots} flashes={[a(27)]} keywords={["Bhishma", "Karna", "Maafi", "aagya", "Radha", "Kunti", "Pandavon", "Duryodhan", "faisla", "salah", "Drona", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(11)} /><Sfx name="whoosh" at={a(20)} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(27)} volume={0.35} /><Sfx name="whoosh" at={a(34)} /><Sfx name="riser" at={a(43)} volume={0.25} />
      <Sfx name="dhol" at={a(48)} volume={0.3} /><Sfx name="whoosh" at={a(56)} /><Sfx name="whoosh" at={a(67)} />
      <Sfx name="whoosh" at={a(75)} /><Sfx name="shankh" at={a(84)} volume={0.2} /><Sfx name="whoosh" at={a(96)} />
    </>}>
    <Big from={0} to={a(11)} text="Jinse jhagda, unke|*pairon mein kyun?*" size={90} />
    <Big from={a(11)} to={a(14)} text="Raja|*laut gaye*" size={96} />
    <Big from={a(14)} to={a(20)} text="Teeron par|*chup Bhishma*" size={96} />
    <Big from={a(20)} to={a(25)} text="Rote hue|*aaye Karna*" size={100} />
    <Big from={a(25)} to={n0} text="Socho,|*kyun?*" size={112} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(27)} text="Socho!|*1*" size={130} />
    <Big from={a(27)} to={a(34)} text="Maafi aur|*yuddh ki aagya*" size={94} />
    <Big from={a(34)} to={a(39)} text="Pehredaar|*hataaye gaye*" size={94} />
    <Big from={a(39)} to={a(43)} text="Karna ko|*gale lagaya*" size={96} />
    <Big from={a(43)} to={a(52)} text="Radha ke nahi,|*Kunti ke putra!*" size={90} />
    <Big from={a(52)} to={a(56)} text="Pandavon se|*mil jao*" size={96} />
    <Big from={a(56)} to={a(61)} text="Karna ko|*ye pata tha*" size={96} />
    <Big from={a(61)} to={a(67)} text="Phir bhi|*Duryodhan ke saath*" size={88} />
    <Big from={a(67)} to={a(75)} text="Bhishma ne di|*ladne ki aagya*" size={90} />
    <Big from={a(75)} to={a(84)} text="Karna sahi,|*ya Bhishma?*" size={100} />
    <Big from={a(84)} to={a(88)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(88)} to={a(96)} text="Kal: Drona ko|*senapati kyun*|chunwaaya?" size={86} />
    <Big from={a(96)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
