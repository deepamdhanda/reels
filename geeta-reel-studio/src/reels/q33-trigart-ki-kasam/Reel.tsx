// 3D quiz reel: who swore to draw Arjuna away? (Drona Parva, Section XVII)
// Only human characters are shown. Faces, clothes, camps, fire placing, compass arrow and camera views are our own drawing. No blood, no deity.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, crowd, cyl, fire, flag, ground, lerp, mesh, miniChariot, mix3, P, path3, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q33-trigart-ki-kasam/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;
const sec = (n: number) => a(n) / 30;

const ARJUN = { cloth: "#fff1d0", armour: "#e07b1f", trim: "#ffd35c", crown: true, bow: true, skin: "#a96b42" } as const;
const YUDHI = { cloth: "#f3e3bd", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const SATYA = { cloth: "#e9f0e0", armour: "#2f8f5b", trim: "#f2b632", turban: "#1f6b45", bow: true, skin: "#b97a4c" } as const;
const VOW = { cloth: "#b9a44e", top: "#c8b35a", trim: "#7d6a24", skin: "#b97a4c" } as const;

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};

/** A vower: a person in a robe of kusha grass (blades hang from the waist and shoulders). */
const vower = (king: boolean) => {
  const p = person(king ? { ...VOW, crown: true, beard: "#2a1a12" } : { ...VOW, turban: "#8a2f22" });
  const blades: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 22; i++) {
    const q = (i / 22) * PI * 2;
    blades.push(P(new THREE.ConeGeometry(0.035, 0.6, 3), i % 2 ? "#d8c56a" : "#a8953c", [Math.sin(q) * 0.2, 0.62, Math.cos(q) * 0.17], [Math.cos(q) * -0.18, 0, Math.sin(q) * 0.18]));
  }
  p.group.add(mesh(blades));
  return p;
};

/** Where Susharma (first) and the five brothers stand, and each one's fire. */
const SPOTS: [number, number][] = [[0, 0.3], [-0.85, -0.55], [0.85, -0.55], [-1.6, -1.5], [1.6, -1.5], [0, -1.75]];

const worlds: Worlds = {
  oath: () => {
    const S = stage({ sky: ["#1b1f55", "#8a3f86", "#ff9a55"], fog: ["#b86a68", 22, 70], sun: [-7, 9, 10], sunColor: "#ffd2a0", sunPower: 2.4, ambient: "#f4e6ff", groundLight: "#b06a3a", ambientPower: 1.75, shadow: 10 });
    S.add(ground(180, 160, 80, ["#b98152", "#ad7648", "#c48d5c"], { bump: 0.04 }));
    const banners: ReturnType<typeof flag>[] = [];
    for (let i = 0; i < 9; i++) { const f = flag(1.2, 0.75, i % 2 ? "#7a2f86" : "#d9472b", 4.2); f.group.position.set((i - 4) * 1.9, 0, -9 - (i % 2)); S.add(f.group); banners.push(f); }
    const rn = rng(33);
    const army = crowd(soldierGeo({ cloth: "#4a2150", armour: "#7a2f86", turban: "#3b1220", shield: "#e0a93a" }), 90, false); S.add(army.mesh);
    for (let i = 0; i < 90; i++) army.set(i, (i % 18 - 8.5) * 0.8 + rn() * 0.2, 0, -6.8 - Math.floor(i / 18) * 1.1, 0, 1);
    const cars = crowd(miniChariot("#7a2f86"), 30, false); S.add(cars.mesh);
    for (let i = 0; i < 30; i++) cars.set(i, (i % 10 - 4.5) * 2.4, 0, -13 - Math.floor(i / 10) * 4, 0, 1);
    const men = SPOTS.map((_, i) => vower(i === 0));
    for (const p of men) S.add(p.group);
    const fires = SPOTS.map(([x, z], i) => {
      const fx = x * 1.12, fz = z + 0.85;
      S.add(put(mesh([P(box(0.56, 0.18, 0.56), "#a4542f", [0, 0.09, 0]), P(box(0.4, 0.1, 0.4), "#3a1d10", [0, 0.23, 0])]), [fx, 0, fz]));
      const f = fire(14, 0.34, 0.3, 0.62, 5 + i); f.group.position.set(fx, 0.25, fz); S.add(f.group); return f;
    });
    const smoke = puffs(22, "#d9b7c9", { spread: 3, rise: 4, size: 0.34, life: 3, opacity: 0.32 }); smoke.group.position.set(0, 1.4, -2.4); S.add(smoke.group);
    const tick = (T: number, power = 1, arms = 0) => {
      banners.forEach((f, i) => f.tick(T + i));
      fires.forEach((f, i) => f.tick(T + i * 0.7, Array.isArray(power) ? power[i] : power));
      smoke.tick(T);
      men.forEach((p, i) => {
        stand(p, SPOTS[i][0], SPOTS[i][1], -SPOTS[i][0] * 0.12, i === 0 ? 1.14 : 1);
        p.idle(T + i);
        p.armR.rotation.x = -2.75 * arms;
      });
    };
    return { stage: S, men, fires, tick };
  },
  field: () => {
    const S = stage({ sky: ["#2b6fc2", "#8fd0e8", "#ffe3a3"], fog: ["#ecd6a2", 28, 85], sun: [-8, 14, 10], sunColor: "#ffeac0", sunPower: 2.6, ambient: "#fff6e4", groundLight: "#b08050", ambientPower: 1.55, shadow: 12 });
    S.add(ground(180, 170, 80, ["#d8ab6c", "#cfa062", "#e0b577"], { bump: 0.04 }));
    const rn = rng(17);
    const banners: ReturnType<typeof flag>[] = [];
    for (let i = 0; i < 8; i++) { const f = flag(1.3, 0.8, i % 2 ? "#7a2f86" : "#d9472b", 4.4); f.group.position.set((i - 3.5) * 2.1, 0, -19 - (i % 2)); S.add(f.group); banners.push(f); }
    const foe = crowd(soldierGeo({ cloth: "#4a2150", armour: "#7a2f86", turban: "#3b1220", shield: "#e0a93a" }), 110, false); S.add(foe.mesh);
    for (let i = 0; i < 110; i++) foe.set(i, (i % 22 - 10.5) * 0.75 + rn() * 0.2, 0, -13 - Math.floor(i / 22) * 1.2, 0, 1);
    const own = crowd(soldierGeo({ cloth: "#e9f0ff", armour: "#2f6fd0", turban: "#1d3f7a", shield: "#f2b632" }), 60, false); S.add(own.mesh);
    for (let i = 0; i < 60; i++) own.set(i, (i % 20 - 9.5) * 0.85, 0, 11 + Math.floor(i / 20) * 1.2, PI, 1);
    const arjun = person(ARJUN), yudhi = person(YUDHI), satya = person(SATYA);
    const many = Array.from({ length: 15 }, () => person(ARJUN));
    for (const p of [arjun, yudhi, satya, ...many]) S.add(p.group);
    const car = new THREE.Group(); car.add(mesh(chariotGeo("#e07b1f", "#ffd35c", ARJUN))); S.add(car);
    const arrow = path3([[0, 0.12, 0.6], [0.5, 0.12, -3.5], [-0.3, 0.12, -7.5], [0, 0.12, -11]], "#ff3d2e", 0.14); S.add(arrow.group);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 48), new THREE.MeshBasicMaterial({ color: "#ffe45c" })); ring.rotation.x = PI / 2; S.add(ring);
    const dust = puffs(16, "#f0d3a0", { spread: 1.6, rise: 1.1, size: 0.45, life: 1.4, opacity: 0.55 }); S.add(dust.group);
    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      for (const o of [arjun.group, yudhi.group, satya.group, car, arrow.group, ring, dust.group, ...many.map((p) => p.group)]) o.visible = false;
    };
    return { stage: S, arjun, yudhi, satya, many, car, arrow, ring, dust, tick };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 56) => ({ text, at, show, color, size });
const O = "oath", F = "field";

/** Frame 0: six warriors with raised arms behind their sacred fires. */
const hookShot = (w: any, T: number) => { w.tick(T, 1, 1); w.stage.follow([0, 0, 0]); };

const n0 = a(13) - 96;
const step = 32;

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: O, draw: (w, s, p, T) => {
    hookShot(w, T);
    w.stage.look(mix3([0.7, 2.5, 6.9], [0.1, 2.2, 6.0], smooth(p)), [0, 1.3, -0.3], 0, 46);
  } },
  { name: "stake", from: a(7), to: a(12), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.arjun, 0, 0, 0, 1.3); w.arjun.idle(T); w.arjun.armL.rotation.x = -1.5 * smooth(ramp(s, 0, 0.6));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.2, 1.5, 6.0], [-0.3, 1.6, 5.0], smooth(p)), [0, 1.55, 0], 0, 45);
    return [tag("Arjun", [0.85, 1.0, 0.3], 1, "#ffb060", 60)];
  } },
  { name: "guess", from: a(12), to: a(13), world: O, draw: (w, s, p, T) => {
    w.tick(T, 1, 1); w.stage.follow([0, 0, 0]);
    const q = -0.4 + p * 0.8;
    w.stage.look([Math.sin(q) * 6.8, 3.3, Math.cos(q) * 6.8], [0, 1.15, -0.4], 0, 46);
    return [];
  } },
  { name: "susharma", from: a(13), to: a(21), world: O, draw: (w, s, p, T) => {
    w.tick(T, 1, 0);
    const up = smooth(ramp(T, sec(16), sec(16) + 0.4));
    w.men[0].armR.rotation.x = -2.75 * up;
    const q = smooth(ramp(T, sec(17), sec(19)));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 1.9, 4.6], [-0.3, 3.0, 7.0], q), mix3([0, 1.45, 0.2], [0, 1.1, -0.5], q), 0, 45);
    return [tag("Bhai", [-1.3, 0.5, -0.4], q), tag("Bhai", [1.3, 0.5, -0.4], q)];
  } },
  { name: "agni", from: a(21), to: a(27), world: O, draw: (w, s, p, T) => {
    w.tick(T, smooth(ramp(T, sec(21), sec(22) + 0.3)) * 1.15 + 0.02, 0);
    const down = smooth(ramp(T, sec(23), sec(24)));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 2.2, 5.2], [-0.6, 2.0, 4.9], smooth(p)), mix3([-0.3, 0.8, 0.2], [0, 1.05, 0], down), 0, 45);
    return [];
  } },
  { name: "vow", from: a(27), to: a(36), world: O, draw: (w, s, p, T) => {
    const up = smooth(ramp(T, sec(28), sec(29) + 0.3));
    w.tick(T, 1.2, up); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([0.2, 5.6, 8.6], [0, 1.4, 6.2], smooth(p)), mix3([0, 0.6, -1.5], [0, 1.6, -0.4], smooth(p)), 0, 46);
    return [];
  } },
  { name: "south", from: a(36), to: a(44), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.arrow.group.visible = true; w.arrow.tick(ramp(s, 0.15, 1.6));
    w.car.visible = true; w.car.position.set(0, 0, 3.2); w.car.rotation.y = PI;
    w.stage.follow([0, 0, -5]); w.stage.look(mix3([3.4, 8.0, 12.5], [1.4, 6.6, 11], smooth(p)), [0, 0.8, -3.5], 0, 48);
    return [tag("Arjun", [-1.6, 1.6, 3.2], 1, "#ffb060", 56), tag("Dakshin", [-1.5, 0.3, -9], ramp(T, sec(40), sec(40) + 0.2), "#ff9a8a", 72)];
  } },
  { name: "reply", from: a(44), to: a(54), world: F, draw: (w, s, p, T) => {
    w.tick(T);
    const turn = smooth(ramp(T, sec(46), sec(48)));
    stand(w.arjun, 0, 0, lerp(PI * 0.75, 0, turn), 1.3); w.arjun.idle(T);
    w.arjun.armL.rotation.x = -1.55 * smooth(ramp(T, sec(49), sec(50) + 0.2));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.7, 2.3, 5.8], [0.2, 1.9, 4.6], smooth(p)), [0, 1.6, 0], 0, 45);
    return [];
  } },
  { name: "guard", from: a(54), to: a(62), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.yudhi, -0.35, 0, 0.1, 1.15); w.yudhi.idle(T);
    const go = smooth(ramp(T, sec(57), sec(59)));
    stand(w.satya, lerp(2.4, 0.6, go), lerp(1.4, 0.55, go), lerp(-1.6, -0.15, go), 1.12);
    if (go > 0.01 && go < 0.99) w.satya.walk(T * 7); else w.satya.idle(T);
    w.ring.visible = true; w.ring.position.set(-0.35, 0.1, 0); w.ring.scale.setScalar(0.7 + Math.sin(T * 4) * 0.03);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.3, 3.0, 7.2], [-0.2, 2.7, 6.4], smooth(p)), [0.05, 1.65, 0], 0, 45);
    return [tag("Yudhishthir", [-0.6, 2.6, 0], 1, "#9cd0ff", 46), tag("Satyajit", [w.satya.group.position.x + 0.2, 2.3, w.satya.group.position.z], ramp(T, sec(58), sec(58) + 0.2), "#8ff0b0", 56)];
  } },
  { name: "debate", from: a(62), to: a(68), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.yudhi, -1.0, 2.4, PI - 0.25, 1.05); w.yudhi.idle(T); stand(w.satya, 0.05, 2.7, PI, 1.05); w.satya.idle(T);
    const z = lerp(0.2, -4.5, smooth(p));
    w.car.visible = true; w.car.position.set(0.7, Math.abs(Math.sin(T * 9)) * 0.04, z); w.car.rotation.y = PI;
    w.dust.group.visible = true; w.dust.group.position.set(0.7, 0, z + 1.0); w.dust.tick(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.6, 3.8, 8.4], [-0.3, 3.5, 7.6], smooth(p)), [0, 1.2, 0], 0, 47);
    return [tag("Arjun", [2.0, 1.2, z], 1, "#ffb060", 56)];
  } },
  { name: "series", from: a(68), to: a(72), world: O, draw: (w, s, p, T) => {
    w.tick(T, 1.1, 1); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-2.8, 3.4, 6.4], [-1.2, 3.0, 6.0], smooth(p)), [0, 1.1, -0.4], 0, 46);
  } },
  { name: "next", from: a(72), to: a(80), world: F, draw: (w, s, p, T) => {
    w.tick(T);
    stand(w.arjun, 0, 1.2, 0, 1.15); w.arjun.idle(T); w.arjun.armL.rotation.x = -1.5;
    // copies of Arjun appear one after another: the picture of tomorrow's question
    w.many.forEach((m: Person, i: number) => {
      const row = Math.floor(i / 5), col = i % 5;
      const on = ramp(T, sec(75) - 0.2 + i * 0.07, sec(75) + 0.05 + i * 0.07);
      if (on <= 0.01) return;
      stand(m, (col - 2) * 0.95 + (row % 2) * 0.4, -0.2 - row * 1.5, 0, 1.05 * on); m.armL.rotation.x = -1.5;
    });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.2, 2.6, 6.2], [0, 4.6, 8.4], smooth(ramp(T, sec(74), sec(78)))), [0, 1.0, -0.6], 0, 46);
    return [];
  } },
  { name: "loop", from: a(80), to: END, world: O, draw: (w, s, p, T) => {
    hookShot(w, T);
    w.stage.look(mix3([1.0, 2.6, 7.4], [0.7, 2.5, 6.9], smooth(p)), [0, 1.3, -0.3], 0, 46);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q33-trigart-ki-kasam/vo.wav" worlds={worlds} shots={shots} flashes={[a(13)]} keywords={["Arjun", "kasam", "Susharma", "Trigart", "Agni", "dakshin", "Satyajit", "Yudhishthir", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(7)} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(13)} volume={0.35} /><Sfx name="whoosh" at={a(21)} /><Sfx name="dhol" at={a(28)} volume={0.4} />
      <Sfx name="whoosh" at={a(36)} /><Sfx name="whoosh" at={a(44)} /><Sfx name="clang" at={a(50)} volume={0.25} />
      <Sfx name="whoosh" at={a(54)} /><Sfx name="whoosh" at={a(62)} /><Sfx name="whoosh" at={a(72)} /><Sfx name="riser" at={a(75)} volume={0.25} />
    </>}>
    <Big from={0} to={a(7)} text="Arjun ke khilaaf|*kisne li kasam?*" size={90} />
    <Big from={a(7)} to={a(12)} text="Arjun|*ya hum!*" size={120} />
    <Big from={a(12)} to={n0} text="*Socho!*" size={120} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(13)} text="Socho!|*1*" size={130} />
    <Big from={a(13)} to={a(21)} text="Trigart ke|*Susharma*" size={104} />
    <Big from={a(21)} to={a(27)} text="Saamne|*Agni*" size={120} />
    <Big from={a(27)} to={a(36)} text="Maare bina|*nahi lautenge*" size={92} />
    <Big from={a(36)} to={a(44)} text="Dakshin se|*lalkaar*" size={108} />
    <Big from={a(44)} to={a(54)} text="Peeche|*nahi hatta*" size={112} />
    <Big from={a(54)} to={a(62)} text="Raksha:|*Satyajit*" size={108} />
    <Big from={a(62)} to={a(68)} text="Arjun ko|*jaana tha?*" size={100} />
    <Big from={a(68)} to={a(72)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(72)} to={a(80)} text="Kal: Arjun ke|*hazaaron roop?*" size={88} />
    <Big from={a(80)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
