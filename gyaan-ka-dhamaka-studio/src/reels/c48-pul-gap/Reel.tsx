// 3D explainer: why bridge roads have gaps (expansion joints give the deck room to grow and shrink with temperature).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { carGeo } from "../../world3d/city";
import { at as put, ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c48-pul-gap/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;
const L = 16; // drawn length of each deck span

/** One deck span with its half of the toothed joint. dir = +1 runs toward the camera (+z), -1 away. */
const span = (dir: 1 | -1) => {
  const g = new THREE.Group();
  const teeth = Array.from({ length: 10 }, (_, i) => -3.15 + i * 0.7 + (dir < 0 ? 0.35 : 0)).filter((x) => x < 3.2);
  g.add(mesh([
    P(box(7, 0.5, L), "#b9b3a6", [0, -0.3, (dir * L) / 2]),
    P(box(6.3, 0.06, L - 0.5), "#3b3f4a", [0, -0.02, dir * (L / 2 + 0.25)]),
    P(box(6.8, 0.1, 0.24), "#dfe5ec", [0, -0.01, dir * 0.12]),
    ...teeth.map((x) => P(box(0.23, 0.09, 0.66), "#dfe5ec", [x, 0.0, -dir * 0.32])),
    ...Array.from({ length: 6 }, (_, i) => P(box(0.16, 0.02, 1.3), "#f6f2e4", [0, 0.02, dir * (1.8 + i * 2.5)])),
    ...[-3.35, 3.35].flatMap((x) => [
      P(box(0.3, 0.22, L), "#f2b632", [x, 0.06, (dir * L) / 2]),
      P(box(0.14, 0.12, L - 0.2), "#d8452f", [x, 0.95, (dir * L) / 2]),
      ...Array.from({ length: 11 }, (_, i) => P(box(0.12, 0.85, 0.12), "#d8452f", [x, 0.52, dir * (0.25 + i * 1.5)])),
    ]),
    ...[-2.3, 2.3].map((x) => P(box(0.55, 0.7, L - 0.4), "#6d7787", [x, -0.85, dir * (L / 2 + 0.2)])),
  ]));
  const cr = rng(dir > 0 ? 3 : 4);
  const cracks = Array.from({ length: 5 }, (_, i) => {
    const x = -2.4 + i * 1.2 + (cr() - 0.5) * 0.4;
    const m = mesh(Array.from({ length: 5 }, (_, k) => P(box(0.09, 0.04, 0.55), "#08080a", [x + (k % 2 ? 0.14 : -0.14), 0.05, dir * (0.55 + k * 0.38)], [0, k % 2 ? 0.6 : -0.6, 0])), { shadow: false });
    g.add(m); return m;
  });
  return { g, cracks };
};

const arrow = (color: string) => mesh([P(box(0.28, 0.28, 1.2), color, [0, 0, -0.3]), P(new THREE.ConeGeometry(0.42, 0.7, 10), color, [0, 0, 0.6], [HP, 0, 0])], { shadow: false });

const sky = (top: string, mid: string, low: string) => stage({ sky: [top, mid, low], fog: [low, 30, 90], sun: [-7, 13, 9], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#eef5ff", groundLight: "#9a7a5a", ambientPower: 1.6, shadow: 12 });

const worlds: Worlds = {
  bridge: () => {
    const S = sky("#1b5fb0", "#6ab6ee", "#ffe2b0");
    const river = water(150, 150, 60, "#1f93b5", { amp: 0.16 }); river.mesh.position.y = -6; S.add(river.mesh);
    S.add(mesh([-L, 0, L].flatMap((z) => [P(box(7.4, 0.6, 1.8), "#d9d2c0", [0, -1.55, z]), P(cyl(0.9, 1.2, 5, 10), "#c9c1ae", [0, -4.2, z])])));
    const near = span(1), far = span(-1); S.add(near.g, far.g);
    const cars = [mesh(carGeo("#e0452f")), mesh(carGeo("#2f6fd0"))]; S.add(...cars);
    const push = [arrow("#ff4a32"), arrow("#ff4a32")]; push[0].rotation.y = PI; S.add(...push);
    const sun = new THREE.Mesh(ball(1.1, 2), glow("#ffd21f")); S.add(sun);
    const r = rng(21), snow = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(ball(0.07, 0), glow("#ffffff")); S.add(m); return { m, x: (r() - 0.5) * 9, z: (r() - 0.5) * 12, o: r() }; });
    return { stage: S, river, near, far, cars, push, sun, snow };
  },
  lab: () => {
    const S = sky("#3a2468", "#8a62c0", "#ffc9a0");
    S.add(mesh([P(box(80, 0.4, 60), "#c9a27a", [0, -3.2, 0])]));
    S.add(mesh([-4, 3].flatMap((x) => [P(box(1.1, 2.6, 2), "#d9d2c0", [x, -1.7, 0]), P(box(1.4, 0.3, 2.3), "#f4ead8", [x, -0.45, 0])])));
    const M = new THREE.MeshLambertMaterial({ color: "#8d9aab", flatShading: true });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 1.6), M); beam.castShadow = true; S.add(beam);
    const cap = mesh([P(box(0.16, 0.76, 1.76), "#f2b632")]); S.add(cap);
    // ruler and the mark where the end was before heating
    const ruler = mesh([P(box(2.2, 0.3, 0.12), "#fff6cf", [0.75, -0.72, 0.95]), ...Array.from({ length: 6 }, (_, i) => P(box(0.04, 0.22, 0.04), "#2a2a30", [i * 0.3, -0.68, 1.03])), P(box(0.05, 1.5, 0.05), "#ff4a32", [0, -0.05, 0.95])]); ruler.position.x = 3.4; S.add(ruler);
    const thermo = new THREE.Group(); thermo.add(mesh([P(cyl(0.22, 0.22, 2.6, 12), "#eef4fa", [0, 1.45, 0]), P(ball(0.45, 2), "#e8322c", [0, 0, 0.05]), ...Array.from({ length: 8 }, (_, i) => P(box(0.22, 0.04, 0.04), "#2a2a30", [0.36, 0.55 + i * 0.28, 0]))]));
    const liquid = mesh(P(box(0.18, 1, 0.1), "#e8322c", [0, 0.5, 0]), { shadow: false }); liquid.position.set(0, 0.2, 0.22); thermo.add(liquid); S.add(thermo);
    return { stage: S, M, beam, cap, ruler, thermo, liquid };
  },
  chips: () => {
    const S = sky("#0f6a6a", "#3fc0b0", "#ffe9b0");
    S.add(mesh([P(box(60, 0.4, 50), "#e9d7b4", [0, -0.2, 0])]));
    const pack = new THREE.Group(); S.add(pack);
    const body = new THREE.BoxGeometry(2.8, 3.6, 1.2, 14, 18, 2), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), fat = (1 - Math.pow(Math.abs(x / 1.4), 4)) * (1 - Math.pow(Math.abs(y / 1.8), 4)); p.setZ(i, p.getZ(i) * (0.06 + fat * 1.1)); p.setX(i, x * (0.93 + 0.07 * Math.pow(Math.abs(y / 1.8), 2))); }
    body.computeVertexNormals();
    pack.add(mesh([P(body, "#d8322c"), P(box(2.84, 0.3, 0.1), "#c9ccd2", [0, 1.9, 0]), P(box(2.84, 0.3, 0.1), "#c9ccd2", [0, -1.9, 0]), P(cyl(0.82, 0.82, 0.08, 28), "#ffd21f", [0, 0.1, 0.71], [HP, 0, 0])]));
    const r = rng(17), chips = Array.from({ length: 16 }, (_, i) => { const m = mesh(P(cyl(0.34, 0.34, 0.07, 10), i % 2 ? "#f2c14a" : "#e9a92e", [0, 0, 0], [0, 0, 0], [1.2, 1, 0.9])); m.position.set((r() - 0.5) * 4.4, 0.1 + r() * 0.15, 0.4 + r() * 1.8); m.rotation.set(r() * 0.5, r() * 6, r() * 0.5); S.add(m); return m; });
    return { stage: S, pack, chips };
  },
};

type Deck = { gap?: number; lift?: number; cars?: boolean; T: number };
/** Puts every piece of the bridge world in a known state for this frame. */
const deck = (w: any, { gap = 0.75, lift = 0, cars = true, T }: Deck) => {
  const th = Math.asin(lift / L);
  w.near.g.position.set(0, lift, gap / 2); w.far.g.position.set(0, lift, -gap / 2);
  w.near.g.rotation.x = th; w.far.g.rotation.x = -th;
  [...w.near.cracks, ...w.far.cracks].forEach((m: THREE.Mesh) => (m.visible = false));
  w.cars[0].visible = cars; w.cars[1].visible = cars;
  put(w.cars[0], [-1.6, 0.02, ((T * 6) % 30) - 16], 0); put(w.cars[1], [1.6, 0.02, -4 - ((T * 2) % 8)], PI);
  w.push.forEach((m: THREE.Mesh) => (m.visible = false));
  w.sun.visible = false; w.snow.forEach((f: any) => (f.m.visible = false));
  w.river.tick(T);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: 1.05, cars: true, T }); put(w.cars[0], [-1.6, 0.02, lerp(8.5, 3, p)], PI);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.2, 7.6, 10.4], [0.7, 6.4, 8.6], smooth(p)), [0, 0.2, -0.2], 0, 46);
    return [{ text: "Gap!", at: [2.0, 0.5, 0], show: ramp(s, 0.15, 0.4), size: 68, color: "#ffd21f" }];
  } },
  { name: "toot", from: a(6), to: a(11), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: 1.05, T });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([17, 1.6, 9], [14, 0.6, 5], smooth(p)), [0, -1.4, 0], 0, 46);
    return [{ text: "Toota hua?", at: [3.5, 1.4, 0], show: ramp(s, 0.2, 0.5), size: 60 }];
  } },
  { name: "nahi", from: a(11), to: a(18), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: 1.0, cars: false, T });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 6.4, 6.0], [0.6, 6.8, 4.4], smooth(p)), [0, 0, 0], 0, 46);
    return [{ text: "Jaan-boojhkar", at: [0, 0.2, -1.25], show: ramp(s, 0.7, 1.0), size: 62, color: "#ffd21f" }];
  } },
  { name: "garmi", from: a(18), to: a(24), world: "bridge", draw: (w, s, p, T) => {
    const gap = lerp(1.3, 0.68, ramp(p, 0.1, 0.9)); deck(w, { gap, cars: false, T });
    w.sun.visible = true; w.sun.position.set(-2.2, 1.6, -5.5); w.sun.scale.setScalar(1 + Math.sin(T * 5) * 0.08);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.6, 6.6, 8.4], [1.4, 6.2, 7.6], p), [0, 0.3, -0.6], 0, 46);
    return [{ text: "Pul lamba: gap chhota", at: [0, 0.4, -2.6], show: ramp(s, 0.4, 0.7), size: 58, color: "#ffd21f" }];
  } },
  { name: "sardi", from: a(24), to: a(28), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: lerp(0.68, 1.4, ramp(p, 0.05, 0.85)), cars: false, T });
    w.snow.forEach((f: any) => { f.m.visible = true; const q = (T * 0.35 + f.o) % 1; f.m.position.set(f.x + Math.sin(T * 2 + f.o * 9) * 0.2, lerp(6, 0.1, q), f.z); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 6.4, 8.0], [-1.2, 6.0, 7.2], p), [0, 0.3, -0.4], 0, 46);
    return [{ text: "Pul chhota: gap bada", at: [0, 0.4, -2.6], show: ramp(s, 0.2, 0.45), size: 58, color: "#a9e4ff" }];
  } },
  { name: "sau", from: a(28), to: a(37), world: "lab", draw: (w, s, p, T) => {
    const hot = ramp(p, 0.45, 1);
    w.M.color.set("#8d9aab").lerp(new THREE.Color("#ff7a3a"), hot);
    w.beam.scale.set(7.9, 1, 1); w.beam.position.set(-0.55, 0, 0); w.cap.position.set(3.4, 0, 0); w.ruler.visible = false;
    w.thermo.visible = true; put(w.thermo, [-0.4, 1.2, -0.6], 0, 0.95); w.liquid.scale.y = lerp(0.5, 2.1, hot);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([11.5, 4.6, 12.5], [8.5, 3.8, 13], smooth(p)), [-0.3, 0.7, 0], 0, 46);
    return [{ text: "Steel pul: 100 m", at: [-0.4, -0.9, 1], show: ramp(s, 0.5, 0.8), size: 58 }, { text: "+40°C", at: [1.4, 2.5, -0.6], show: ramp(p, 0.55, 0.65), size: 62, color: "#ff9a5a" }];
  } },
  { name: "cm", from: a(37), to: a(43), world: "lab", draw: (w, s, p, T) => {
    const k = ramp(p, 0.15, 0.7), end = 3.4 + 1.5 * k;
    w.M.color.set("#ff7a3a"); w.thermo.visible = false;
    w.beam.scale.set(end + 4.5, 1, 1); w.beam.position.set((end - 4.5) / 2, 0, 0); w.cap.position.set(end, 0, 0); w.ruler.visible = true;
    w.stage.follow([3, 0, 0]); w.stage.look(mix3([3.2, 1.4, 9.4], [4.4, 0.9, 8.2], smooth(p)), [3.9, -0.1, 0], 0, 46);
    return [{ text: "Pehle", at: [3.4, 1.15, 0.95], show: 1, size: 54, color: "#ff9a8a" }, { text: "+ lagbhag 5 cm", at: [4.2, -1.25, 0.95], show: ramp(p, 0.6, 0.72), size: 66, color: "#ffd21f" }];
  } },
  { name: "crush", from: a(43), to: a(54), world: "bridge", draw: (w, s, p, T) => {
    const close = ramp(p, 0, 0.3), buckle = ramp(p, 0.3, 0.65);
    deck(w, { gap: lerp(1.0, 0, close), lift: buckle * 0.75, cars: false, T });
    const shake = buckle > 0 && buckle < 1 ? Math.sin(T * 60) * 0.06 : 0;
    w.near.g.position.x = shake; w.far.g.position.x = -shake;
    w.push.forEach((m: THREE.Mesh, i: number) => { m.visible = true; const d = i ? -1 : 1; m.position.set(0, 1.4 + buckle * 0.6, d * (2.6 - Math.abs(Math.sin(T * 7)) * 0.4)); });
    const k = ramp(p, 0.45, 0.9); [...w.near.cracks, ...w.far.cracks].forEach((m: THREE.Mesh, i: number) => (m.visible = k * 10 > (i * 3) % 10));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([7.4, 5.4, 6.6], [5.6, 6.2, 6.2], smooth(p)), [0, 0.6, 0], 0, 46);
    return [{ text: "Jagah nahi!", at: [0, 2.7, 0], show: ramp(s, 0.4, 0.7) * (1 - ramp(p, 0.55, 0.62)), size: 60 }, { text: "Daraarein", at: [0, 2.7, 0], show: ramp(p, 0.66, 0.74), size: 66, color: "#ff8a6a" }];
  } },
  { name: "jod", from: a(54), to: a(62), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: 1.0 + Math.sin(s * 3.2) * 0.32, cars: true, T }); put(w.cars[0], [-1.6, 0.02, lerp(-6, 6, p)], 0); w.cars[1].visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([4.2, 4.6, 6.4], [2.0, 5.6, 6.2], smooth(p)), [0, 0.3, 0], 0, 46);
    return [{ text: "Expansion joint", at: [0, 0.4, -2.6], show: ramp(s, 0.3, 0.6), size: 64, color: "#ffd21f" }];
  } },
  { name: "ask", from: a(62), to: a(69), world: "bridge", draw: (w, s, p, T) => {
    deck(w, { gap: 1.05, T });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-5.5, 7.4, 12.5], [-2.2, 6.6, 10.4], smooth(p)), [0, 0.2, -0.4], 0, 46);
  } },
  { name: "next", from: a(69), to: END, world: "chips", draw: (w, s, p, T) => {
    const puff = 1 + Math.sin(T * 5) * 0.025;
    w.pack.position.set(0, 2.25, -0.4); w.pack.rotation.y = Math.sin(T * 1.3) * 0.25; w.pack.scale.set(puff, 1, puff);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.8, 4.0, 11.6], [-0.6, 3.4, 10.0], smooth(p)), [0, 2.2, 0], 0, 46);
    return [{ text: "Hawa?", at: [0, 2.35, 0.9], show: ramp(s, 0.2, 0.5), size: 72, color: "#ffd21f" }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c48-pul-gap/vo.wav" worlds={worlds} shots={shots} flashes={[a(11)]} keywords={["gap", "Nahi!", "jaan-boojhkar", "lamba", "sikudta", "paanch", "centimeter", "daraarein", "jod", "chips"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(6)} /><Sfx name="boom" at={a(11)} volume={0.45} /><Sfx name="whoosh" at={a(18)} /><Sfx name="whoosh" at={a(24)} /><Sfx name="riser" at={a(28)} volume={0.3} /><Sfx name="clang" at={a(39)} volume={0.35} /><Sfx name="dhol" at={a(46)} volume={0.35} /><Sfx name="boom" at={a(50)} volume={0.4} /><Sfx name="whoosh" at={a(54)} /><Sfx name="whoosh" at={a(62)} /><Sfx name="whoosh" at={a(69)} />
    </>}>
    <Big from={0} to={a(6)} text="Pul mein|*gap kyun?*" size={124} />
    <Big from={a(6)} to={a(11)} text="Pul *toot*|raha hai?" size={112} />
    <Big from={a(11)} to={a(12)} text="*Nahi!*" size={150} color="#ff6a4a" />
    <Big from={a(12)} to={a(18)} text="Ye gap|*zaroori hai*" size={108} />
    <Big from={a(18)} to={a(24)} text="Garmi:|pul *lamba*" size={112} />
    <Big from={a(24)} to={a(28)} text="Sardi:|pul *sikuda*" size={112} />
    <Big from={a(28)} to={a(37)} text="100 m pul,|*40°C garam*" size={100} />
    <Big from={a(37)} to={a(43)} text="Lagbhag|*5 cm lamba*" size={108} />
    <Big from={a(43)} to={a(54)} text="Gap na ho|*toh?*" size={112} />
    <Big from={a(54)} to={a(62)} text="Daanton wala|*jod*" size={104} />
    <Big from={a(62)} to={a(66)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(66)} to={a(69)} text="Roz ka|*Kyun?*" size={120} />
    <Big from={a(69)} to={END} text="Kal: chips mein|*hawa kyun?*" size={96} />
  </WorldReel>
);
