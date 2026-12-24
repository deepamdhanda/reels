// Quiz reel: four brothers fall at a lake and Yudhishthira may get one back. (Vana Parva, Sections 310-312, Ganguli.)
// The lake, people and light are an artist's drawing. The Yaksha (Dharma) is never shown: a light on the water stands for the voice.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, cyl, elephantGeo, flag, glow, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, rockGeo, smooth, stage, THREE, torus, treeGeo, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q22-yaksh-ka-sawaal/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.55);
export const durationInFrames = t.duration(0.9, 30);
const END = durationInFrames;

const YUDH = { cloth: "#efe3c6", top: "#e8912d", trim: "#ffd35c", crown: true, beard: "#2a1a12", skin: "#c08552" } as const;
const BHEEM = { cloth: "#2f6fb0", armour: "#d08a2c", trim: "#ffd35c", beard: "#1d120c", skin: "#b9774a" } as const;
const ARJUN = { cloth: "#c2452d", armour: "#f0b429", trim: "#c8371f", skin: "#a5684a", bow: true } as const;
const NAKUL = { cloth: "#2f8a55", top: "#8fd18a", turban: "#f2c14a", trim: "#ffd35c", skin: "#c99066" } as const;
const SAHA = { cloth: "#7a3f9a", top: "#c79be0", turban: "#e8e0c8", trim: "#ffd35c", skin: "#b9774a" } as const;

const mace = () => mesh([P(cyl(0.035, 0.035, 0.8, 6), "#7a4d28", [0, 0.2, 0]), P(ball(0.19, 1), "#f2b632", [0, 0.68, 0])]);
const brother = (i: number) => { const p = person([BHEEM, ARJUN, NAKUL, SAHA][i]); if (i === 0) p.hold.add(mace()); return p; };
const SIZE = [1.4, 1.3, 1.3, 1.25];
const BX = [-1.5, -0.55, 0.55, 1.5];
const SHORE = -2.4;
/** Once down, the brothers lie this much nearer the camera, leaving room for Yudhishthira behind them. */
const DOWN = 1.0;

const worlds: Worlds = {
  lake: () => {
    const S = stage({ sky: ["#24408f", "#9a6fae", "#ffc98a"], fog: ["#c98f94", 30, 95], sun: [-8, 18, 14], sunColor: "#ffe0b0", sunPower: 2.6, ambient: "#e4dcff", groundLight: "#a0764a", ambientPower: 1.6, shadow: 12 });
    S.add(ground(160, 160, 60, ["#c9a46a", "#bd9a60", "#d2b078"], { bump: 0.07 }));
    const pool = water(44, 26, 60, "#1f8fb0", { amp: 0.07 }); pool.mesh.position.set(0, 0.14, -15.6); S.add(pool.mesh);
    const r = rng(21);
    for (let i = 0; i < 54; i++) { const x = (r() - 0.5) * 60, z = -30 - r() * 14; S.add(put(mesh(treeGeo(i, "#3f7a46"), { shadow: false }), [x, 0, z], r() * 6, 1.3 + r() * 1.4)); }
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; S.add(put(mesh(treeGeo(i + 60, "#4b8f3c")), [side * (6 + r() * 8), 0, -2 - r() * 24], r() * 6, 1 + r())); }
    for (let i = 0; i < 22; i++) { const m = mesh(rockGeo(i, "#8a7a86")); put(m, [(i % 2 ? 1 : -1) * (2.9 + r() * 5), 0.1, -3 + r() * 9], r() * 6, 0.25 + r() * 0.5); S.add(m); }
    // lotus pads and flowers on the water
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 16, z = -4.5 - r() * 14; const g = mesh([P(cyl(0.34, 0.34, 0.03, 9), "#4f9a4a"), ...(i % 3 === 0 ? [P(new THREE.ConeGeometry(0.16, 0.26, 7), "#ff9ec4", [0, 0.15, 0])] : [])], { shadow: false }); put(g, [x, 0.24, z], r() * 6); S.add(g); }
    const yudh = person(YUDH); S.add(yudh.group);
    const bros = [0, 1, 2, 3].map((i) => { const p = brother(i); p.group.rotation.order = "YXZ"; S.add(p.group); return p; });
    const light = new THREE.Group();
    const core = new THREE.Mesh(ball(0.55, 2), glow("#fff6c8"));
    const halo = [1.0, 1.6, 2.3].map((rr, i) => new THREE.Mesh(ball(rr, 2), glow("#ffe08a", 0.26 - i * 0.07)));
    const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(torus(1, 0.035, 40, 5), glow("#ffe9a0", 0.8)); m.rotation.x = Math.PI / 2; return m; });
    const lamp = new THREE.PointLight("#ffd98a", 30, 22, 1.5);
    light.add(core, ...halo, lamp); S.add(light, ...rings);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 9, 18, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe9a0", transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); S.add(beam);
    const motes = puffs(30, "#fff0b0", { spread: 2.4, rise: 3, size: 0.07, life: 2.6, opacity: 0.95, basic: true }); S.add(motes.group);
    return { stage: S, pool, yudh, bros, light, halo, rings, lamp, beam, motes };
  },
  people: () => {
    const S = stage({ sky: ["#1c5a9a", "#73b6d8", "#ffe2ac"], fog: ["#e3c9a0", 30, 90], sun: [-8, 18, 16], sunColor: "#fff0cf", sunPower: 2.5, ambientPower: 1.6, shadow: 8 });
    S.add(ground(120, 120, 46, ["#93ab5c", "#89a254", "#9db565"], { bump: 0.07 }));
    const r = rng(33);
    for (let i = 0; i < 44; i++) S.add(put(mesh(treeGeo(i + 5), { shadow: false }), [(r() - 0.5) * 50, 0, -13 - r() * 20], r() * 6, 1 + r() * 1.2));
    const men = [0, 1, 2].map((i) => { const p = brother(i); S.add(p.group); return p; });
    const yudh = person(YUDH), nakul = person(NAKUL);
    const kunti = person({ woman: true, cloth: "#c2452d", skin: "#c08552" }), madri = person({ woman: true, cloth: "#1f8a8a", skin: "#c99066" });
    const hidimba = person({ woman: true, cloth: "#6f8a2f", skin: "#a5684a" });
    const ghato = person({ cloth: "#d96a1f", armour: "#8c4a2a", trim: "#ffd35c", skin: "#a5684a", hair: "#a5684a" });
    const mother = person({ woman: true, cloth: "#b8327a", skin: "#c08552" }), child = person({ cloth: "#f2b632", top: "#fff0cf", skin: "#c99066" });
    const hill = mesh([P(new THREE.ConeGeometry(0.66, 1.9, 7), "#7d7a8e", [0, 0.95, 0]), P(new THREE.ConeGeometry(0.29, 0.62, 7), "#f5f7ff", [0, 1.6, 0], [0, 0, 0], 0.98), P(new THREE.ConeGeometry(0.4, 1.0, 6), "#6c687c", [0.34, 0.5, 0.2])]);
    const elephant = mesh(elephantGeo("#c2452d"));
    const banner = flag(1.2, 0.8, "#ff8a1f", 3.4); banner.group.position.set(-3, 0, -3);
    S.add(yudh.group, nakul.group, kunti.group, madri.group, hidimba.group, ghato.group, mother.group, child.group, hill, elephant, banner.group);
    return { stage: S, men, yudh, nakul, kunti, madri, hidimba, ghato, mother, child, hill, elephant, banner };
  },
};

/**
 * The lake. drink 0..1 = the brothers bend to drink, fall = how far each has fallen, rise = how far each has got up,
 * yz/face = where Yudhishthira stands and looks, voice 0..1 = the light on the water, beam = which brother the light picks.
 */
const lake = (w: any, T: number, o: { drink?: number; fall?: number[]; rise?: number[]; voice?: number; face?: number; yz?: number; yx?: number; beam?: number } = {}) => {
  const drink = o.drink ?? 0, fall = o.fall ?? [1, 1, 1, 1], rise = o.rise ?? [0, 0, 0, 0], voice = o.voice ?? 0;
  w.pool.tick(T);
  w.bros.forEach((p: any, i: number) => {
    const down = fall[i] * (1 - rise[i]);
    p.group.position.set(BX[i], 0.04 + 0.2 * down, SHORE + (i % 2) * 0.25 + DOWN * fall[i]);
    p.group.scale.setScalar(SIZE[i]);
    p.group.rotation.set(lerp(drink * 0.65, -Math.PI / 2, down), lerp(Math.PI, 0.12 * (1.5 - i), rise[i]), 0);
    p.idle(T + i);
    const reach = drink * (1 - fall[i]);
    p.armL.rotation.x = -1.3 * reach; p.armR.rotation.x = -1.6 * reach;
    p.armL.rotation.z = -0.35 * down; p.armR.rotation.z = 0.35 * down;
  });
  w.yudh.group.visible = (o.yz ?? -2.0) < 20;
  w.yudh.group.position.set(o.yx ?? 0, 0, o.yz ?? -2.0); w.yudh.group.rotation.y = o.face ?? 0; w.yudh.group.scale.setScalar(1.35); w.yudh.idle(T);
  const pulse = 1 + Math.sin(T * 5) * 0.08;
  w.light.visible = voice > 0.01; w.light.position.set(0, 2.4 + Math.sin(T * 1.6) * 0.15, -8.5); w.light.scale.setScalar(Math.max(0.001, voice));
  w.halo.forEach((h: any, i: number) => h.scale.setScalar(1 + Math.sin(T * (4 + i)) * 0.09));
  w.rings.forEach((m: any, i: number) => { const p = (T * 0.55 + i / 3) % 1; m.visible = voice > 0.01; m.position.set(0, 0.32, -8.5); m.scale.setScalar(0.3 + p * 4.5 * pulse); m.material.opacity = (1 - p) * 0.85 * voice; });
  const beam = o.beam ?? -1;
  w.beam.visible = w.motes.group.visible = beam >= -0.5;
  const bx = beam === 9 ? 0 : BX[Math.max(0, beam)] ?? 0;
  w.beam.position.set(bx, 4.4, SHORE + 0.9 + DOWN); w.beam.scale.set(1, 1, 1); w.beam.visible = beam >= 0 && beam !== 9;
  w.motes.group.position.set(bx, 0.2, SHORE + 0.9 + DOWN); w.motes.group.scale.set(beam === 9 ? 1.6 : 0.6, 1, 0.7); w.motes.tick(T);
  w.stage.follow([0, 0, -1]);
};

type Who = "men" | "mothers" | "hidimba" | "ask";
/** The line-up world: shows one set of figures and hides the rest. */
const people = (w: any, T: number, who: Who) => {
  const set = (p: any, on: boolean, x: number, z: number, s: number, ry = 0) => { p.group.visible = on; put(p.group, [x, 0, z], ry, s); p.idle(T + x); };
  w.men.forEach((p: any, i: number) => set(p, who === "men", (i - 1) * 1.3, i === 1 ? -0.4 : 0, i === 0 ? 1.45 : 1.3, (1 - i) * 0.18));
  const m = who === "mothers";
  set(w.kunti, m, -1.5, -0.3, 1.25, 0.2); set(w.yudh, m, -0.68, 0.15, 1.3, 0.1);
  set(w.nakul, m, 0.68, 0.15, 1.3, -0.1); set(w.madri, m, 1.5, -0.3, 1.25, -0.2);
  set(w.hidimba, who === "hidimba", -0.8, 0.2, 1.4, 0.3); set(w.ghato, who === "hidimba", 0.75, -0.5, 1.9, -0.25);
  const q = who === "ask";
  set(w.mother, q, -1.55, 0.1, 1.35, 0.25); set(w.child, q, -1.05, 0.45, 0.75, -0.2); w.mother.armR.rotation.x = -0.5;
  w.hill.visible = w.elephant.visible = q;
  put(w.hill, [0.05, 0, -0.5], 0.3, 1.15);
  put(w.elephant, [1.45, 0, 0], -0.45 + Math.sin(T * 0.9) * 0.05, 0.54);
  w.banner.tick(T);
  w.stage.follow([0, 0, 0]);
};

const tag = (T: number, n: number, text: string, at: V3, size = 60, color?: string) => ({ text, at, size, color, show: ramp(T, a(n) / 30, a(n) / 30 + 0.25) });
const ALL = [1, 1, 1, 1];

const hookShot = (w: any, T: number, p: number) => {
  lake(w, T);
  w.stage.look(mix3([0.9, 6.4, 9.4], [0.2, 5.6, 8.4], smooth(p)), [0, 1.0, -0.9], 0, 46);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "lake", draw: (w, s, p, T) => hookShot(w, T, p) },
  { name: "who", from: a(7), to: a(11), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { face: -0.35, yz: 1.7 });
    w.stage.look(mix3([-2.6, 2.5, 6.6], [-1.2, 2.3, 6], smooth(p)), [0, 2.05, 0], 0, 44);
    return [{ text: "Yudhishthir", at: [0, 2.85, 1.7], color: "#ffe08a", size: 52 }];
  } },
  { name: "options", from: a(11), to: a(15), world: "people", draw: (w, s, p, T) => {
    people(w, T, "men");
    w.stage.look(mix3([-0.6, 2.3, 9.4], [0.3, 2.0, 8.6], smooth(p)), [0, 1.75, 0], 0, 42);
    return [
      tag(T, 11, "A) Bheem", [-1.3, 2.85, 0]),
      tag(T, 12, "B) Arjun", [0, 3.3, -0.4]),
      tag(T, 13, "C) Nakul", [1.3, 2.65, 0]),
    ];
  } },
  { name: "voice", from: a(15), to: a(19), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { fall: [0, 0, 0, 0], drink: ramp(p, 0.3, 1), voice: ramp(p, 0, 0.3), yz: 30 });
    w.stage.look(mix3([-3.6, 3.6, 6], [-1.6, 3.2, 5.2], smooth(p)), [0, 2.0, -5], 0, 50);
  } },
  { name: "drink", from: a(19), to: a(24), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { drink: 1, fall: [0, 1, 2, 3].map((i) => ramp(p, 0.32 + i * 0.11, 0.62 + i * 0.11)), voice: 1 - ramp(p, 0.6, 1) * 0.5, yz: 30 });
    w.stage.look(mix3([5.6, 3.6, 3.6], [4.8, 4.4, 5], smooth(p)), [-0.2, 1.0, -2], 0, 50);
  } },
  { name: "answers", from: a(24), to: a(28), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { voice: 1, yz: 2.0, face: Math.PI });
    w.stage.look(mix3([3.0, 3.4, 8.4], [1.7, 3.2, 7.6], smooth(p)), [0, 1.9, -3], 0, 48);
  } },
  { name: "choose", from: a(28), to: a(32), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { voice: 1, yz: -2.0, face: 0 });
    w.stage.look(mix3([-0.6, 8.6, 6.4], [0.4, 7.8, 5.6], smooth(p)), [0, 0.3, -1.1], 0, 48);
  } },
  { name: "answer", from: a(32), to: a(34), world: "lake", draw: (w, s, p, T) => {
    lake(w, T, { voice: 0.8, yz: 30, beam: 2, rise: [0, 0, ramp(T, a(33) / 30 - 0.3, a(33) / 30 + 0.7), 0] });
    w.stage.look(mix3([2.4, 4.6, 6.6], [1.6, 3.4, 5.6], smooth(p)), [0.4, 1.5, -1.7], 0, 46);
    return [{ text: "Nakul", at: [0.55, 3.1, SHORE + 0.4], color: "#ffe08a", size: 60, show: ramp(T, a(33) / 30, a(33) / 30 + 0.25) }];
  } },
  { name: "why", from: a(34), to: a(41), world: "people", draw: (w, s, p, T) => {
    people(w, T, "mothers");
    w.stage.look(mix3([0.7, 2.4, 10], [-0.5, 2.1, 9.2], smooth(p)), [0, 1.65, 0], 0, 43);
    return [
      tag(T, 37, "Kunti ka beta", [-1.05, 2.8, 0], 46, "#ffd9a8"),
      tag(T, 35, "Maadri ka beta", [1.05, 2.8, 0], 46, "#a8f0e0"),
    ];
  } },
  { name: "revive", from: a(41), to: a(47), world: "lake", draw: (w, s, p, T) => {
    const up = [0, 1, 2, 3].map((i) => (i === 2 ? 1 : ramp(p, 0.18 + i * 0.1, 0.55 + i * 0.1)));
    lake(w, T, { voice: 1, yz: 2.0, yx: 0, face: Math.PI, rise: up, beam: 9 });
    w.stage.look(mix3([-1.4, 3.0, 8.6], [0.8, 3.6, 9.6], smooth(p)), [0, 1.8, -2.4], 0, 48);
  } },
  { name: "yesterday", from: a(47), to: a(51), world: "people", draw: (w, s, p, T) => {
    people(w, T, "hidimba");
    w.stage.look(mix3([1.6, 2.8, 10.4], [0.4, 2.5, 9.4], smooth(p)), [0, 2.1, 0], 0, 44);
    return [
      { text: "Hidimba", at: [-0.9, 2.85, 0.2], size: 52, color: "#ffe08a" },
      { text: "Ghatotkach", at: [0.75, 3.75, -0.5], size: 52 },
    ];
  } },
  { name: "ask", from: a(51), to: END - 24, world: "people", draw: (w, s, p, T) => {
    people(w, T, "ask");
    w.stage.look(mix3([0.6, 2.4, 10], [-0.3, 2.0, 9], smooth(p)), [0, 1.55, 0], 0, 43);
    return [
      tag(T, 55, "A) Maa", [-1.4, 2.75, 0]),
      tag(T, 56, "B) Parvat", [0.05, 3.25, -0.5]),
      tag(T, 57, "C) Haathi", [1.4, 2.45, 0]),
    ];
  } },
  { name: "loop", from: END - 24, to: END, world: "lake", draw: (w, s, p, T) => hookShot(w, T, clamp(p * 0.1)) },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q22-yaksh-ka-sawaal/vo.wav" worlds={worlds} shots={shots} flashes={[]}
    keywords={["Yudhishthir", "Bheem", "Arjun", "Nakul?", "Yaksh", "Nakul!", "Maadri", "Hidimba.", "bhaari", "Maa,", "parvat,", "haathi?"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(7)} volume={0.5} />
      <Sfx name="tick" at={a(11)} />
      <Sfx name="tick" at={a(12)} />
      <Sfx name="tick" at={a(13)} />
      <Sfx name="shankh" at={a(15)} volume={0.25} />
      <Sfx name="dhol" at={a(19)} volume={0.4} />
      <Sfx name="whoosh" at={a(24)} volume={0.5} />
      <Sfx name="riser" at={a(28)} volume={0.45} />
      <Sfx name="boom" at={a(33)} volume={0.55} />
      <Sfx name="whoosh" at={a(34)} volume={0.45} />
      <Sfx name="clang" at={a(41)} volume={0.3} />
      <Sfx name="whoosh" at={a(47)} volume={0.45} />
      <Sfx name="tick" at={a(55)} />
      <Sfx name="tick" at={a(56)} />
      <Sfx name="tick" at={a(57)} />
    </>}>
    <Big from={0} to={a(7)} text="4 bhai gire.|*1 wapas!*" size={116} />
    <Big from={a(7)} to={a(11)} text="Kise *chuna?*" size={116} />
    <Big from={a(15)} to={a(19)} text="Pehle *sawaal*" size={112} />
    <Big from={a(19)} to={a(24)} text="Bina jawab|*paani piya*" size={108} />
    <Big from={a(24)} to={a(28)} text="Sahi *jawab*" size={116} />
    <Big from={a(28)} to={a(32)} text="Sirf *ek* chuno" size={112} />
    <Big from={a(32)} to={a(33)} text="*Jawab?*" size={124} />
    <Big from={a(33)} to={a(34)} text="C) *Nakul!*" size={124} />
    <Big from={a(34)} to={a(41)} text="Dono maa ka|*ek beta*" size={108} />
    <Big from={a(41)} to={a(47)} text="Chaaron|*zinda!*" size={120} />
    <Big from={a(47)} to={a(51)} text="Kal ka jawab:|*Hidimba*" size={100} />
    <Big from={a(51)} to={END - 24} text="Dharti se|*bhaari kaun?*" size={108} />
    <Big from={END - 24} to={END} text="4 bhai gire.|*1 wapas!*" size={116} />
  </WorldReel>
);
