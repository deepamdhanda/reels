// Quiz reel: on whom did Karna use the dart kept for Arjuna? (Drona Parva, Ganguli: Ghatotkacha.)
// Looks of people, the giant's size, the dart, torches and army are an artist's drawing. No deity, no blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, crowd, cyl, fire, flag, glow, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, rockGeo, smooth, soldierGeo, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q21-karna-ki-shakti/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.55);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;

const KARNA = { cloth: "#8a2436", armour: "#f0b429", trim: "#c8371f", crown: true, skin: "#c08552" } as const;
const GHATO = { cloth: "#d96a1f", armour: "#8c4a2a", trim: "#ffd35c", skin: "#a5684a", hair: "#a5684a" } as const;
const KAU = { cloth: "#6e2430", armour: "#b0453a", turban: "#e0a13a", trim: "#f2c14a", shield: "#7a2a30" } as const;

/** The dart: a bright spear that points along +y. */
const dart = () => {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(cyl(0.045, 0.045, 2.1, 6), glow("#ffd35c"));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.6, 4), glow("#fffbe0")); tip.position.y = 1.3;
  const halo = [0.3, 0.5].map((r, i) => { const m = new THREE.Mesh(ball(r, 1), glow("#ffc83a", 0.32 - i * 0.14)); m.position.y = 1.25; g.add(m); return m; });
  const light = new THREE.PointLight("#ffc24a", 14, 14, 1.6); light.position.y = 1.2;
  g.add(shaft, tip, light);
  return { group: g, tick(T: number) { halo.forEach((m, i) => m.scale.setScalar(1 + Math.sin(T * (7 + i * 3)) * 0.14)); } };
};

/** A torch on a post. */
const torch = (seed: number) => {
  const g = new THREE.Group();
  g.add(mesh([P(cyl(0.07, 0.1, 2.2, 6), "#6b4423", [0, 1.1, 0]), P(cyl(0.2, 0.1, 0.25, 8), "#3a2a20", [0, 2.25, 0])]));
  const f = fire(9, 0.25, 0.25, 0.8, seed); f.group.position.y = 2.3; g.add(f.group);
  return { group: g, tick: (T: number) => f.tick(T) };
};

const earrings = (p: ReturnType<typeof person>) => p.group.add(mesh([P(ball(0.04, 0), "#ffd35c", [-0.17, 1.54, 0.03]), P(ball(0.04, 0), "#ffd35c", [0.17, 1.54, 0.03])]));

const nightSky = (o: { shadow: number }) => stage({ sky: ["#151a52", "#4a3788", "#e0728a"], fog: ["#8a4f80", 40, 140], sun: [-10, 20, 16], sunColor: "#ffd9b0", sunPower: 2.5, ambient: "#cfd0ff", groundLight: "#a0603a", ambientPower: 1.7, shadow: o.shadow });

const worlds: Worlds = {
  field: () => {
    const S = nightSky({ shadow: 22 });
    S.add(ground(240, 240, 70, ["#9a7058", "#8f6650", "#a67a5c"], { bump: 0.14 }));
    const moon = new THREE.Mesh(ball(4, 2), new THREE.MeshBasicMaterial({ color: "#fff3cf", fog: false })); moon.position.set(-25, 17, -90); S.add(moon);
    const r = rng(9);
    for (let i = 0; i < 36; i++) { const m = mesh(rockGeo(i, "#6a4a6a"), { shadow: false }); const x = (r() - 0.5) * 120; put(m, [x, 0, -55 - r() * 30], r() * 6, 3 + r() * 6); S.add(m); }
    const karna = person(KARNA); earrings; S.add(karna.group);
    const giant = person(GHATO); earrings(giant); S.add(giant.group);
    const n = 230, army = crowd(soldierGeo(KAU), n); S.add(army.mesh);
    const home: [number, number, number][] = [];
    while (home.length < n) {
      const x = (r() - 0.5) * 22, z = -11 + r() * 17;
      if (Math.abs(x) < 1.9 && z > -0.5) continue; // room around Karna
      home.push([x, z, r()]);
    }
    const torches = [[-4.6, 1.5], [4.6, 0.5], [-6, -7], [6.2, -8], [-3.4, 6.5]].map(([x, z], i) => { const q = torch(i + 2); put(q.group, [x, 0, z]); S.add(q.group); return q; });
    const banner = flag(2, 1.2, "#ffb22e", 5); banner.group.position.set(-4, 0, -2); S.add(banner.group);
    const weapon = dart(); S.add(weapon.group);
    const dust = puffs(46, "#d9a878", { spread: 4.6, rise: 2.6, size: 1.25, life: 2.2, opacity: 0.7 }); S.add(dust.group);
    return { stage: S, karna, giant, army, home, torches, banner, weapon, dust };
  },
  lineup: () => {
    const S = nightSky({ shadow: 8 });
    S.add(ground(120, 120, 46, ["#9a7058", "#8f6650", "#a67a5c"], { bump: 0.06 }));
    const r = rng(12);
    for (let i = 0; i < 18; i++) { const m = mesh(rockGeo(i + 3, "#6a4a6a"), { shadow: false }); put(m, [(r() - 0.5) * 60, 0, -28 - r() * 14], r() * 6, 2 + r() * 4); S.add(m); }
    const torches = [[-2.9, -2], [2.9, -2], [-4.5, -7], [4.5, -7]].map(([x, z], i) => { const q = torch(i + 11); put(q.group, [x, 0, z]); S.add(q.group); return q; });
    const bheem = person({ cloth: "#2f6fb0", armour: "#d08a2c", trim: "#ffd35c", beard: "#1d120c", skin: "#b9774a" });
    bheem.hold.add(mesh([P(cyl(0.035, 0.035, 0.8, 6), "#7a4d28", [0, 0.2, 0]), P(ball(0.19, 1), "#f2b632", [0, 0.68, 0])]));
    const ghato = person(GHATO); earrings(ghato);
    const satyaki = person({ cloth: "#2f8a55", armour: "#c9cdd4", turban: "#e8e0c8", trim: "#ffd35c", bow: true });
    const men = [bheem, ghato, satyaki];
    const women = [["#c2452d", "#b9774a"], ["#1f8a8a", "#c08552"], ["#8a3fa0", "#c99066"]].map(([cloth, skin]) => person({ woman: true, cloth, skin }));
    const cook = person({ cloth: "#e8e0c8", turban: "#d9822b", trim: "#a83224", beard: "#1d120c" });
    cook.hold.add(mesh([P(cyl(0.028, 0.028, 0.9, 6), "#8a5a35", [0, -0.1, 0.25], [1.1, 0, 0])]));
    const hearth = new THREE.Group();
    hearth.add(mesh([P(ball(0.55, 1), "#4a3a34", [0, 0.72, 0], [0, 0, 0], [1, 0.75, 1]), P(torus(0.43, 0.07, 14, 6), "#c98a2c", [0, 1.05, 0], [Math.PI / 2, 0, 0]), ...[-0.5, 0.5].map((x) => P(box(0.22, 0.4, 0.6), "#a0522d", [x, 0.2, 0]))]));
    const flames = fire(14, 0.7, 0.5, 0.55, 31); hearth.add(flames.group);
    const steam = puffs(9, "#f5efe4", { spread: 0.35, rise: 1.1, size: 0.2, life: 1.8, opacity: 0.55 }); steam.group.position.y = 1.1; hearth.add(steam.group);
    [...men, ...women, cook].forEach((p) => S.add(p.group)); S.add(hearth);
    return { stage: S, torches, men, women, cook, hearth, flames, steam };
  },
};

const V = new THREE.Vector3();
/** Sets everything in the battlefield. walk = how far the giant has come, fall 0..1, fly 0..1 is the thrown dart. */
const field = (w: any, T: number, o: { walk?: number; fall?: number; recoil?: number; raise?: number; fly?: number; cheer?: number; gone?: boolean; turn?: number } = {}) => {
  const walk = o.walk ?? 0, fall = o.fall ?? 0, fly = o.fly ?? 0, raise = o.raise ?? 1;
  const gz = -10 + walk * 2;
  w.giant.group.userData.y = 0; put(w.giant.group, [0, 0, gz], 0, 4.3);
  w.giant.walk(T * 3.2, walk > 0 && walk < 1 ? 0.35 : 0.04);
  w.giant.group.rotation.x = fall * 1.46;
  w.giant.armL.rotation.z = -0.35; w.giant.armR.rotation.z = 0.35;
  put(w.karna.group, [0, 0, 3], Math.PI * (o.turn ?? 0.58), 1.35);
  w.karna.idle(T); w.karna.armR.rotation.x = -2.6 * raise;
  w.home.forEach(([x, z, k]: [number, number, number], i: number) => {
    const back = (o.recoil ?? 0) * (z < 1 ? 1.6 : 0.6);
    const crushed = fall > 0.62 && Math.abs(x) < 3.3 && z > gz + 0.5 && z < gz + 8.6;
    const hop = (o.cheer ?? 0) * Math.abs(Math.sin(T * 7 + k * 6)) * 0.28;
    w.army.set(i, x + Math.sign(x) * back * k, hop, z + back, Math.atan2(-x, gz - z), crushed ? 0 : 1);
  });
  w.torches.forEach((q: any) => q.tick(T)); w.banner.tick(T);
  w.weapon.tick(T);
  w.weapon.group.visible = !o.gone;
  w.karna.group.updateMatrixWorld(true);
  w.karna.hold.getWorldPosition(V);
  const from: V3 = [V.x, V.y - 0.25, V.z], to: V3 = [0, 4.9, gz + 2.1];
  const p: V3 = mix3(from, to, fly); p[1] += Math.sin(fly * Math.PI) * 1.6;
  w.weapon.group.position.set(...p);
  w.weapon.group.rotation.set(fly > 0 ? -1.25 * clamp(fly * 4) : -0.12, 0, fly > 0 ? 0 : -0.12);
  w.dust.group.visible = fall > 0.6;
  w.dust.group.position.set(0, 0, gz + 5);
  w.dust.tick(T, ramp(fall, 0.6, 0.95));
  w.stage.follow([0, 0, -2]);
};

/** Shows one group in the line-up world and hides the others. */
const line = (w: any, T: number, who: "men" | "women" | "cook") => {
  w.torches.forEach((q: any) => q.tick(T));
  w.men.forEach((p: any, i: number) => { p.group.visible = who === "men"; p.group.userData.y = 0; put(p.group, [(i - 1) * 1.3, 0, i === 1 ? -0.7 : 0], (1 - i) * 0.18, i === 1 ? 1.45 : 1.15); p.idle(T + i); });
  w.women.forEach((p: any, i: number) => { p.group.visible = who === "women"; put(p.group, [(i - 1) * 1.3, 0, i === 1 ? -0.3 : 0.1], (1 - i) * 0.18, 1.3); p.idle(T + i * 2); });
  w.cook.group.visible = w.hearth.visible = who === "cook";
  put(w.cook.group, [-0.55, 0, -0.15], 0.35, 1.45); w.cook.idle(T); w.cook.armR.rotation.x = -0.75 + Math.sin(T * 5) * 0.18; w.cook.armR.rotation.z = Math.cos(T * 5) * 0.15;
  put(w.hearth, [0.65, 0, 0.45]); w.flames.tick(T); w.steam.tick(T);
  w.stage.follow([0, 0, 0]);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(10), world: "field", draw: (w, s, p, T) => {
    field(w, T);
    w.stage.look(mix3([2.4, 2.7, 12.4], [0.9, 2.5, 11], smooth(p)), [0, 3.5, -4], 0, 50);
    return [{ text: "Karna", at: [-1.2, 1.9, 3], color: "#ffe08a", size: 52 }];
  } },
  { name: "options", from: a(10), to: a(14), world: "lineup", draw: (w, s, p, T) => {
    line(w, T, "men");
    w.stage.look(mix3([-0.7, 2.2, 10.4], [0.4, 2.0, 9.4], smooth(p)), [0, 1.8, 0], 0, 42);
    return [
      { text: "A) Bheem", at: [-1.3, 2.5, 0], show: ramp(T, a(10) / 30, a(10) / 30 + 0.25), size: 60 },
      { text: "B) Ghatotkach", at: [0, 3.25, -0.7], show: ramp(T, a(11) / 30, a(11) / 30 + 0.25), size: 60 },
      { text: "C) Satyaki", at: [1.3, 2.5, 0], show: ramp(T, a(12) / 30, a(12) / 30 + 0.25), size: 60 },
    ];
  } },
  { name: "dart", from: a(14), to: a(22), world: "field", draw: (w, s, p, T) => {
    field(w, T);
    w.stage.look(mix3([-3.4, 2.6, 7.4], [1.6, 2.9, 7], smooth(p)), [0.1, 2.9, 2.8], 0, 48);
  } },
  { name: "fear", from: a(22), to: a(29) - 15, world: "field", draw: (w, s, p, T) => {
    field(w, T, { walk: smooth(p), recoil: ramp(p, 0.3, 0.9), raise: 0.15 });
    w.stage.look(mix3([9, 7, 9], [6, 5.5, 10], smooth(p)), [-0.4, 3.4, -6], 0, 50);
  } },
  { name: "throw", from: a(29) - 15, to: a(34), world: "field", draw: (w, s, p, T) => {
    const fly = ramp(p, 0.42, 1);
    field(w, T, { walk: 1, raise: lerp(0.5, 1, ramp(p, 0, 0.35)) - ramp(p, 0.42, 0.55) * 0.55, fly, cheer: 1 - ramp(p, 0.4, 0.7), turn: 0.75 });
    w.stage.look(mix3([3.6, 2.6, 10], [4.2, 3.6, 11], smooth(p)), mix3([0, 3, 0], [0, 4.2, -4], fly), 0, 52);
  } },
  { name: "answer", from: a(34), to: a(36), world: "field", draw: (w, s, p, T) => {
    field(w, T, { walk: 1, raise: 0.2, fly: 1 });
    w.stage.look(mix3([3.6, 5.2, 5], [2, 5.4, 3], smooth(p)), [0, 5.6, -8], 0, 46);
  } },
  { name: "fall", from: a(36), to: a(45), world: "field", draw: (w, s, p, T) => {
    const fall = Math.pow(ramp(p, 0.05, 0.62), 1.6);
    field(w, T, { walk: 1, fall, recoil: ramp(p, 0.1, 0.5), raise: 0.1, gone: true });
    w.stage.look(mix3([13, 7, 5], [10, 10, 6.5], smooth(p)), [0, 2.2, -3.5], 0, 50);
  } },
  { name: "yesterday", from: a(45), to: a(49), world: "lineup", draw: (w, s, p, T) => {
    line(w, T, "cook");
    w.stage.look(mix3([1.4, 2.4, 8], [0.4, 2.1, 7.2], smooth(p)), [0, 1.45, 0], 0, 42);
  } },
  { name: "ask", from: a(49), to: a(56) + 24, world: "lineup", draw: (w, s, p, T) => {
    line(w, T, "women");
    w.stage.look(mix3([0.8, 2.2, 10.6], [-0.4, 2.0, 9.6], smooth(p)), [0, 1.7, 0], 0, 42);
    return [
      { text: "A) Hidimba", at: [-1.3, 2.55, 0], show: ramp(T, a(53) / 30, a(53) / 30 + 0.25), size: 60 },
      { text: "B) Uloopi", at: [0, 3.15, -0.3], show: ramp(T, a(54) / 30, a(54) / 30 + 0.25), size: 60 },
      { text: "C) Subhadra", at: [1.3, 2.55, 0], show: ramp(T, a(55) / 30, a(55) / 30 + 0.25), size: 60 },
    ];
  } },
  { name: "loop", from: a(56) + 24, to: END, world: "field", draw: (w, s, p, T) => {
    field(w, T);
    w.stage.look(mix3([3, 2.8, 13], [2.4, 2.7, 12.4], smooth(p)), [0, 3.5, -4], 0, 50);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q21-karna-ki-shakti/vo.wav" worlds={worlds} shots={shots} flashes={[a(34)]}
    keywords={["Karna", "Arjun", "Indra", "shakti", "Ghatotkach", "Ghatotkach!", "akshauhini", "Rasoiya.", "Hidimba,", "Uloopi,", "Subhadra?"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(10)} volume={0.6} />
      <Sfx name="tick" at={a(11)} />
      <Sfx name="tick" at={a(12)} />
      <Sfx name="clang" at={a(14)} volume={0.35} />
      <Sfx name="dhol" at={a(22)} volume={0.5} />
      <Sfx name="riser" at={a(29)} volume={0.45} />
      <Sfx name="boom" at={a(34)} volume={0.55} />
      <Sfx name="boom" at={Math.round(a(36) + (a(45) - a(36)) * 0.6)} volume={0.55} />
      <Sfx name="whoosh" at={a(45)} volume={0.5} />
      <Sfx name="shankh" at={a(49)} volume={0.3} />
    </>}>
    <Big from={0} to={a(10)} text="Karna ka astra|*kis par?*" size={112} />
    <Big from={a(14)} to={a(22)} text="Sirf *1 baar*" size={120} />
    <Big from={a(22)} to={a(29)} text="Aadhi *raat*" size={112} />
    <Big from={a(29)} to={a(34)} text="Karna ne|*chala di!*" size={112} />
    <Big from={a(34)} to={a(36)} text="B) *Ghatotkach!*" size={104} />
    <Big from={a(36)} to={a(45)} text="1 poori|*akshauhini*" size={112} />
    <Big from={a(45)} to={a(49)} text="Kal ka jawab:|*Rasoiya*" size={100} />
    <Big from={a(49)} to={a(56) + 24} text="Ghatotkach ki|*maa kaun?*" size={104} />
    <Big from={a(56) + 24} to={END} text="Karna ka astra|*kis par?*" size={112} />
  </WorldReel>
);
