// 3D explainer: why chip packets hold gas (mostly nitrogen: keeps oxygen and moisture out, and cushions the chips).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c49-chips-hawa/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const HP = Math.PI / 2;

const look = (w: any, from: V3, to: V3, p: number, aim: V3) => { w.stage.follow([0, 0, 0]); w.stage.look(mix3(from, to, smooth(p)), aim, 0, 46); };

/** Pillow-shaped packet, 2.8 wide and 3.6 tall, centred on its middle. */
const pillow = () => {
  const body = new THREE.BoxGeometry(2.8, 3.6, 1.2, 14, 18, 2), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), fat = (1 - Math.pow(Math.abs(x / 1.4), 4)) * (1 - Math.pow(Math.abs(y / 1.8), 4));
    p.setZ(i, p.getZ(i) * (0.06 + fat * 1.1)); p.setX(i, x * (0.93 + 0.07 * Math.pow(Math.abs(y / 1.8), 2)));
  }
  body.computeVertexNormals();
  return body;
};
const seals = () => [P(box(2.84, 0.3, 0.1), "#c9ccd2", [0, 1.9, 0]), P(box(2.84, 0.3, 0.1), "#c9ccd2", [0, -1.9, 0])];
const packet = () => {
  const g = new THREE.Group();
  g.add(mesh([P(pillow(), "#d8322c"), ...seals(), P(cyl(0.82, 0.82, 0.08, 28), "#ffd21f", [0, 0.1, 0.71], [HP, 0, 0])]));
  return g;
};
/** See-through packet (an x-ray view). */
const clear = () => {
  const g = new THREE.Group();
  const film = new THREE.Mesh(pillow(), new THREE.MeshLambertMaterial({ color: "#ffd0cc", transparent: true, opacity: 0.2, depthWrite: false }));
  film.renderOrder = 2;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(pillow(), 25), new THREE.LineBasicMaterial({ color: "#ffffff" }));
  g.add(film, edge, mesh(seals()));
  return g;
};
const chip = (color = "#f2b93a", r = 0.34) => {
  const g = new THREE.CylinderGeometry(r, r, 0.07, 14, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.pow(p.getX(i) / r, 2) * r * 0.35);
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, flatShading: true }));
};
const pile = (n: number, seed: number) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const m = chip(i % 2 ? "#f6c64c" : "#e9a92e");
    const row = Math.floor(i / 4);
    m.position.set(((i % 4) - 1.5) * 0.5 + (r() - 0.5) * 0.2, -1.45 + row * 0.2 + r() * 0.08, (r() - 0.5) * 0.25);
    m.rotation.set((r() - 0.5) * 0.7 + 0.35, r() * 6, (r() - 0.5) * 0.7);
    return m;
  });
};
/** A two-atom molecule. */
const molecule = (color: string, r = 0.13) => mesh([P(ball(r, 1), color, [-r * 0.8, 0, 0]), P(ball(r, 1), color, [r * 0.8, 0, 0])], { shadow: false });
const N2 = "#3f8cff", O2 = "#ff3b30";

const floaters = (n: number, color: string, seed: number, sx: number, sy: number, sz: number, y0: number) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => ({ m: molecule(color), x: (((i % 5) + 0.2 + r() * 0.6) / 5 - 0.5) * sx, y: y0 + ((Math.floor(i / 5) + 0.2 + r() * 0.6) / Math.ceil(n / 5)) * sy, z: (r() - 0.5) * sz, o: r() * 9 }));
};
const drift = (list: any[], T: number) => list.forEach((f) => { f.m.position.set(f.x + Math.sin(T * 2.1 + f.o) * 0.09, f.y + Math.cos(T * 1.7 + f.o * 2) * 0.09, f.z); f.m.rotation.set(T + f.o, T * 0.7 + f.o, f.o); });

const sky = (top: string, mid: string, low: string) => stage({ sky: [top, mid, low], fog: [low, 30, 90], sun: [-6, 12, 10], sunColor: "#fff3d6", sunPower: 2.4, ambient: "#eef5ff", groundLight: "#9a7a5a", ambientPower: 1.6, shadow: 10 });
const table = (S: any, color: string) => S.add(mesh([P(box(60, 0.4, 50), color, [0, -0.2, 0])]));

const worlds: Worlds = {
  shelf: () => {
    const S = sky("#0f6a6a", "#3fc0b0", "#ffe9b0"); table(S, "#d9a86a");
    const pack = packet(); S.add(pack);
    const r = rng(17);
    for (let i = 0; i < 14; i++) { const m = chip(i % 2 ? "#f6c64c" : "#e9a92e"); m.position.set((r() - 0.5) * 4.6, 0.08, 1.0 + r() * 1.8); m.rotation.set(r() * 0.3, r() * 6, r() * 0.3); S.add(m); }
    return { stage: S, pack };
  },
  xray: () => {
    const S = sky("#14233f", "#2f5a8a", "#9fd0e8"); table(S, "#42607c");
    const bag = clear(); bag.position.set(0, 2.25, 0); S.add(bag);
    const chips = pile(20, 5); chips.forEach((m) => bag.add(m));
    const gas = floaters(25, N2, 8, 2.0, 2.3, 0.4, -0.65); gas.forEach((f) => bag.add(f.m));
    const out = floaters(10, O2, 31, 5.4, 4.6, 0.4, -2.2); out.forEach((f, i) => { f.x = (i % 2 ? 1 : -1) * (1.85 + (i % 3) * 0.2); f.y = -1.5 + i * 0.36; bag.add(f.m); });
    const drops = Array.from({ length: 8 }, (_, i) => { const m = mesh([P(ball(0.14, 1), "#7fe3ff", [0, 0, 0]), P(new THREE.ConeGeometry(0.12, 0.22, 8), "#7fe3ff", [0, 0.17, 0])], { shadow: false }); bag.add(m); return m; });
    return { stage: S, bag, chips, gas, out, drops };
  },
  air: () => {
    const S = sky("#3a2468", "#8a62c0", "#ffc9a0"); table(S, "#c9a27a");
    const big = chip("#f6c64c", 1.7); S.add(big);
    const oil = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(ball(0.09, 1), glow("#fff2a0")); const q = i * 2.4, d = 0.3 + (i % 4) * 0.33; m.position.set(Math.cos(q) * d, 0.1 + Math.pow(d / 1.7, 2) * 0.6, Math.sin(q) * d); big.add(m); return m; });
    const r = rng(44);
    const air = Array.from({ length: 24 }, (_, i) => { const m = molecule(i % 5 === 0 ? O2 : N2, 0.17); S.add(m); return { m, o2: i % 5 === 0, x: ((i % 6) - 2.5) * 0.72 + (r() - 0.5) * 0.3, y: 2.7 + Math.floor(i / 6) * 0.42 + r() * 0.2, z: (r() - 0.5) * 1.6, o: r() * 9 }; });
    const drops = Array.from({ length: 14 }, () => { const m = mesh([P(ball(0.13, 1), "#7fe3ff", [0, 0, 0]), P(new THREE.ConeGeometry(0.11, 0.2, 8), "#7fe3ff", [0, 0.16, 0])], { shadow: false }); S.add(m); return { m, x: (r() - 0.5) * 3, z: (r() - 0.5) * 2, o: r() }; });
    return { stage: S, big, oil, air, drops };
  },
  crate: () => {
    const S = sky("#5a1f2e", "#c65a48", "#ffd9a0"); table(S, "#8a6a4a");
    const puffed = clear(); S.add(puffed);
    const inside = pile(16, 9); inside.forEach((m) => puffed.add(m));
    const gas = floaters(20, N2, 12, 2.0, 2.1, 0.4, -0.5); gas.forEach((f) => puffed.add(f.m));
    const r = rng(6);
    const crumbs = Array.from({ length: 46 }, (_, i) => { const m = mesh(P(box(0.1 + r() * 0.16, 0.06, 0.1 + r() * 0.14), i % 2 ? "#f6c64c" : "#d99a26"), { shadow: false }); m.position.set((r() - 0.5) * 2.0, 0.06 + r() * 0.3, (r() - 0.5) * 0.9); m.rotation.set(r(), r() * 6, r()); S.add(m); return m; });
    const flat = mesh([P(box(2.5, 0.07, 1.3), "#d8322c", [0, 0, 0])]); S.add(flat);
    const crates = [0, 1].map(() => { const c = mesh([P(box(2.3, 1.1, 1.4), "#a8702f"), ...[-1.05, 0, 1.05].map((x) => P(box(0.14, 1.14, 1.44), "#6f4a22", [x, 0, 0]))]); S.add(c); return c; });
    return { stage: S, puffed, gas, crumbs, flat, crates };
  },
  soda: () => {
    const S = sky("#0d3b2a", "#1f8a63", "#d8f5b0"); table(S, "#2f5f4a");
    const bottle = new THREE.Group(); S.add(bottle);
    const green = "#37b96b";
    // body, shoulder, neck, cap and the five-footed base
    bottle.add(mesh([
      P(cyl(1.0, 1.0, 2.6, 30), green, [0, 0.3, 0]),
      P(cyl(0.38, 1.0, 1.1, 30), green, [0, 2.15, 0]),
      P(cyl(0.36, 0.36, 0.5, 20), green, [0, 2.9, 0]),
      P(cyl(0.44, 0.44, 0.34, 20), "#f4f4f4", [0, 3.25, 0]),
      P(cyl(1.03, 1.03, 0.9, 30), "#e0362c", [0, 0.5, 0]),
      P(cyl(1.0, 0.75, 0.25, 30), green, [0, -1.12, 0]),
      ...Array.from({ length: 5 }, (_, i) => { const q = (i / 5) * Math.PI * 2; return P(ball(0.4, 2), "#6ff0a0", [Math.sin(q) * 0.56, -1.22, Math.cos(q) * 0.56], [0, q, 0], [0.8, 0.7, 1.15]); }),
      P(cyl(0.22, 0.22, 0.06, 20), "#1f7a46", [0, -1.27, 0]),
      ...Array.from({ length: 5 }, (_, i) => { const q = ((i + 0.5) / 5) * Math.PI * 2; return P(box(0.1, 0.05, 0.75), "#1f7a46", [Math.sin(q) * 0.55, -1.27, Math.cos(q) * 0.55], [0, q, 0]); }),
    ]));
    return { stage: S, bottle };
  },
};

type X = { T: number; open?: number; chips?: boolean };
const xray = (w: any, { T }: X) => {
  w.bag.scale.setScalar(1); w.bag.position.set(0, 2.25, 0); w.bag.rotation.y = Math.sin(T * 0.9) * 0.12;
  w.gas.forEach((f: any) => (f.m.visible = false)); w.out.forEach((f: any) => (f.m.visible = false)); w.drops.forEach((m: THREE.Mesh) => (m.visible = false));
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "shelf", draw: (w, s, p, T) => {
    const puff = 1 + Math.sin(T * 5) * 0.02;
    w.pack.position.set(0, 2.15, 0); w.pack.rotation.y = lerp(-0.35, 0.15, p); w.pack.scale.set(puff, 1, puff);
    look(w, [1.4, 3.6, 10.4], [0.2, 3.1, 8.8], p, [0, 2.3, 0]);
    return [{ text: "Hawa?", at: [0, 2.25, 0.9], show: 1, size: 78, color: "#ffd21f" }];
  } },
  { name: "kam", from: a(6), to: a(11), world: "xray", draw: (w, s, p, T) => {
    xray(w, { T });
    look(w, [-2.0, 3.4, 10.2], [-0.6, 2.8, 9.2], p, [0, 2.2, 0]);
    return [{ text: "Khaali?", at: [0, 3.0, 0.6], show: ramp(s, 0.2, 0.45), size: 64 }, { text: "Bas itne chips?", at: [0, 1.95, 0.9], show: ramp(s, 0.6, 0.9), size: 60, color: "#ffd21f" }];
  } },
  { name: "nitrogen", from: a(11), to: a(19), world: "xray", draw: (w, s, p, T) => {
    xray(w, { T }); const k = ramp(p, 0.1, 0.65);
    w.gas.forEach((f: any, i: number) => (f.m.visible = k * 25 > i)); drift(w.gas, T);
    look(w, [1.6, 2.9, 9.4], [0.2, 2.7, 8.4], p, [0, 2.3, 0]);
    return [{ text: "Nitrogen", at: [0, 2.9, 0.7], show: ramp(s, 1.6, 1.95), size: 78, color: "#8fc2ff" }];
  } },
  { name: "oxygen", from: a(19), to: a(29), world: "air", draw: (w, s, p, T) => {
    w.big.position.set(0, 1.3, 0); w.big.rotation.set(0.45, T * 0.25, 0); w.big.material.color.set("#f6c64c");
    w.drops.forEach((d: any) => (d.m.visible = false));
    let k = 0;
    w.air.forEach((f: any) => {
      f.m.visible = true;
      const go = f.o2 ? ramp(p, 0.3 + (k++ % 5) * 0.07, 0.65 + (k % 5) * 0.07) : 0;
      f.m.position.set(lerp(f.x + Math.sin(T * 2 + f.o) * 0.1, f.x * 0.45, go), lerp(f.y + Math.cos(T * 1.6 + f.o) * 0.1, 1.65, go), lerp(f.z, f.z * 0.5, go));
      f.m.rotation.set(T + f.o, f.o, T * 0.5);
    });
    look(w, [1.6, 5.4, 11.2], [0.4, 4.8, 10.0], p, [0, 2.75, 0]);
    return [{ text: "Laal = oxygen", at: [0, 2.6, 1.2], show: ramp(s, 0.5, 0.8), size: 58, color: "#ff8a7a" }, { text: "Chip ka tel", at: [0, 1.75, 1.8], show: ramp(s, 1.2, 1.5), size: 58, color: "#ffd21f" }];
  } },
  { name: "baasi", from: a(29), to: a(35), world: "air", draw: (w, s, p, T) => {
    const k = ramp(p, 0.1, 0.75);
    w.big.position.set(0, 1.5, 0); w.big.rotation.set(0.6, T * 0.25, 0); w.big.material.color.set("#f6c64c").lerp(new THREE.Color("#7d7a34"), k);
    w.drops.forEach((d: any) => (d.m.visible = false));
    w.air.forEach((f: any, i: number) => { f.m.visible = f.o2 && i < 20; const q = i * 1.7 + T * 0.8; f.m.position.set(Math.cos(q) * 1.2, 2.05 + Math.sin(T * 3 + i) * 0.12, Math.sin(q) * 1.0); f.m.rotation.set(T, i, 0); });
    look(w, [0.8, 5.4, 7.4], [-0.6, 4.8, 6.6], p, [0, 1.8, 0]);
    return [{ text: "Baasi!", at: [0, 3.2, 0], show: ramp(s, 0.5, 0.8), size: 80, color: "#d6e06a" }];
  } },
  { name: "nami", from: a(35), to: a(43), world: "air", draw: (w, s, p, T) => {
    const soft = ramp(p, 0.3, 0.85);
    w.big.position.set(0, 1.5, 0); w.big.rotation.set(0.35, 0.4, Math.sin(T * 2) * 0.05 * soft); w.big.material.color.set("#f6c64c").lerp(new THREE.Color("#c9a56a"), soft);
    w.big.scale.set(1, lerp(1, -0.8, soft), 1); // the chip goes limp: its edges droop
    w.air.forEach((f: any) => (f.m.visible = false));
    w.drops.forEach((d: any) => { d.m.visible = true; const q = (T * 0.7 + d.o) % 1; d.m.position.set(d.x * 0.8, lerp(4.6, 1.6, q), d.z * 0.7); });
    look(w, [4.6, 3.0, 7.6], [3.2, 2.6, 6.8], p, [0, 1.9, 0]);
    return [{ text: "Kurkure nahi, naram", at: [0, 3.15, 0], show: ramp(s, 1.2, 1.5), size: 60, color: "#a9e4ff" }];
  } },
  { name: "door", from: a(43), to: a(50), world: "xray", draw: (w, s, p, T) => {
    xray(w, { T });
    w.gas.forEach((f: any) => (f.m.visible = true)); drift(w.gas, T);
    w.out.forEach((f: any, i: number) => { f.m.visible = true; const b = Math.abs(Math.sin(T * 2.6 + f.o)); f.m.position.set(f.x + Math.sign(f.x) * b * 0.25, f.y, 0.3); f.m.visible = i < 8; });
    w.drops.forEach((m: THREE.Mesh, i: number) => { m.visible = true; const x = (i % 2 ? 1 : -1) * (1.75 + (i % 3) * 0.18), q = (T * 0.6 + i / 8) % 1; m.position.set(x, lerp(2.0, -1.8, q), 0.5); });
    look(w, [0.6, 2.9, 11.4], [-0.6, 2.9, 10.6], p, [0, 2.45, 0]);
    return [{ text: "Oxygen bahar", at: [-1.4, 2.75, 0.8], show: ramp(s, 0.4, 0.7), size: 50, color: "#ff8a7a" }, { text: "Nami bahar", at: [1.4, 1.8, 0.8], show: ramp(s, 0.8, 1.1), size: 50, color: "#a9e4ff" }];
  } },
  { name: "gadda", from: a(50), to: a(57), world: "crate", draw: (w, s, p, T) => {
    const drop = ramp(p, 0.2, 0.48), bounce = Math.sin(ramp(p, 0.48, 0.85) * Math.PI);
    w.puffed.visible = true; w.flat.visible = false; w.crumbs.forEach((m: THREE.Mesh) => (m.visible = false));
    const squash = bounce * 0.1;
    w.puffed.position.set(0, 1.9 * (1 - squash), 0); w.puffed.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash);
    w.gas.forEach((f: any) => (f.m.visible = true)); drift(w.gas, T);
    w.crates[0].position.set(0, lerp(6.8, 4.45 - squash * 3.6, drop) + ramp(p, 0.65, 0.9) * 0.25, 0); w.crates[1].visible = false;
    look(w, [3.0, 5.0, 13.6], [1.6, 4.4, 12.6], p, [0, 3.1, 0]);
    return [{ text: "Gas ka gadda", at: [0, 1.75, 1.2], show: ramp(s, 0.5, 0.8), size: 62, color: "#8fc2ff" }];
  } },
  { name: "toot", from: a(57), to: a(62), world: "crate", draw: (w, s, p, T) => {
    const drop = ramp(p, 0.05, 0.35);
    w.puffed.visible = false; w.crates[1].visible = false;
    w.flat.visible = true; w.flat.position.set(0, lerp(0.75, 0.12, drop), 0);
    w.crumbs.forEach((m: THREE.Mesh) => (m.visible = drop > 0.5));
    w.flat.visible = drop < 0.5;
    w.crates[0].position.set(0, lerp(2.6, 0.95, drop) + ramp(p, 0.45, 0.75) * 0.8, 0);
    look(w, [1.4, 4.6, 8.4], [0.4, 4.0, 7.6], p, [0, 1.1, 0]);
    return [{ text: "Bina gas: choora", at: [0, 2.0, 0.8], show: ramp(s, 0.5, 0.75), size: 60, color: "#ffd21f" }];
  } },
  { name: "ask", from: a(62), to: a(69), world: "shelf", draw: (w, s, p, T) => {
    w.pack.position.set(0, 2.15, 0); w.pack.rotation.y = Math.sin(T * 1.2) * 0.3; w.pack.scale.setScalar(1);
    look(w, [-2.8, 4.6, 11.0], [-1.0, 3.8, 9.8], p, [0, 2.2, 0]);
  } },
  { name: "next", from: a(69), to: END, world: "soda", draw: (w, s, p, T) => {
    const turn = ramp(p, 0.05, 0.6);
    w.bottle.position.set(0, 2.5, 0); w.bottle.scale.setScalar(0.88); w.bottle.rotation.set(lerp(-0.15, -1.15, turn), T * 0.5, 0, "XYZ");
    look(w, [0.4, 2.2, 11.6], [0, 1.5, 10.4], p, [0, 2.75, 0]);
    return [{ text: "5 ubhaar kyun?", at: [0, 1.35, 1.2], show: ramp(s, 1.0, 1.3), size: 70, color: "#ffd21f" }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c49-chips-hawa/vo.wav" worlds={worlds} shots={shots} flashes={[a(11)]} keywords={["hawa", "nitrogen", "oxygen", "baasi", "nami", "kurkurapan", "door", "gadde", "tootne", "pendha"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(6)} /><Sfx name="boom" at={a(11)} volume={0.45} /><Sfx name="whoosh" at={a(19)} /><Sfx name="riser" at={a(29)} volume={0.3} /><Sfx name="whoosh" at={a(35)} /><Sfx name="whoosh" at={a(43)} /><Sfx name="dhol" at={a(52)} volume={0.35} /><Sfx name="clang" at={a(58)} volume={0.3} /><Sfx name="whoosh" at={a(62)} /><Sfx name="whoosh" at={a(69)} />
    </>}>
    <Big from={0} to={a(6)} text="Chips mein|*hawa kyun?*" size={116} />
    <Big from={a(6)} to={a(11)} text="Kam chips|*dene ko?*" size={112} />
    <Big from={a(11)} to={a(19)} text="Aam hawa|*nahi!*" size={124} />
    <Big from={a(19)} to={a(29)} text="Aam hawa mein|*oxygen*" size={100} />
    <Big from={a(29)} to={a(35)} text="Tel ho jaata|*baasi*" size={108} />
    <Big from={a(35)} to={a(43)} text="Aur *nami*|se naram" size={112} />
    <Big from={a(43)} to={a(50)} text="Nitrogen:|*dono door*" size={108} />
    <Big from={a(50)} to={a(57)} text="Saath mein|*gadda*" size={116} />
    <Big from={a(57)} to={a(62)} text="Chips *tootne*|se bachte" size={104} />
    <Big from={a(62)} to={a(66)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(66)} to={a(69)} text="Roz ka|*Kyun?*" size={120} />
    <Big from={a(69)} to={END} text="Kal: soda bottle|ka *pendha*" size={96} />
  </WorldReel>
);
