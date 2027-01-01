// 3D quiz reel: how did Yudhishthira get away from Drona? (Drona Parva, Sections XVII and XXI)
// Only human characters. Faces, clothes, colours, distances, numbers of soldiers and arrows are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, chariotGeo, crowd, cyl, flag, glow, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q35-yudhishthir-kaise-bache/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.43);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
const PI = Math.PI;
const sec = (n: number) => a(n) / 30;

const YUDHI = { cloth: "#f3e3bd", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const DRONA = { cloth: "#f7f2e4", armour: "#b3342c", trim: "#f2b632", beard: "#f4f1ea", hair: "#f4f1ea", bow: true, skin: "#b97a4c" } as const;
const SATYA = { cloth: "#f3e3bd", armour: "#2f8f5b", trim: "#ffd35c", turban: "#e07b1f", bow: true, skin: "#a96b42" } as const;
const ARJUN = { cloth: "#fff1d0", armour: "#e07b1f", trim: "#ffd35c", crown: true, bow: true, skin: "#a96b42" } as const;
const KARNA = { cloth: "#f3e3bd", armour: "#e0a52c", trim: "#b3342c", crown: true, bow: true, skin: "#a96b42" } as const;
const DURYO = { cloth: "#4a2150", armour: "#7a2f86", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;

/** A chariot (horses toward +z) with a rider who can move. */
const chariot = (body: string, pennant: string, look: any, horses: string) => {
  const group = new THREE.Group();
  group.add(mesh(chariotGeo(body, pennant, undefined, horses)));
  const rider = person(look); rider.group.position.set(0, 0.84, 0.05); group.add(rider.group);
  return { group, rider };
};

const arrowMesh = () => {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(cyl(0.03, 0.03, 1.1, 5), glow("#fff2c0")); shaft.rotation.x = PI / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 5), glow("#ffb42c")); tip.rotation.x = PI / 2; tip.position.z = 0.66;
  g.add(shaft, tip); return g; // points toward +z
};

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#1f4f99", "#78b4e4", "#ffd690"], fog: ["#eccb94", 34, 110], sun: [-10, 16, 11], sunColor: "#fff0cc", sunPower: 2.7, ambient: "#fff4e4", groundLight: "#b07a42", ambientPower: 1.55, shadow: 18 });
    S.add(ground(260, 260, 80, ["#d2a366", "#c89a5e", "#dcae72"], { bump: 0.03 }));
    const banners: ReturnType<typeof flag>[] = [];
    const r = rng(35);
    // two armies standing far off on both sides, the lane in the middle is clear
    const army = (armour: string, turban: string, side: number) => {
      const c = crowd(soldierGeo({ cloth: "#efe3c6", armour, turban, shield: "#7a3b22" }), 120, false);
      for (let i = 0; i < 120; i++) c.set(i, side * (5.5 + (i % 6) * 1.1 + r() * 0.3), 0, -26 + Math.floor(i / 6) * 2.4 + r() * 0.4, -side * PI / 2, 1);
      S.add(c.mesh);
      for (let i = 0; i < 6; i++) { const f = flag(1.2, 0.75, armour, 4.2); f.group.position.set(side * (7 + (i % 2) * 2), 0, -24 + i * 8); S.add(f.group); banners.push(f); }
    };
    army("#2f6fd0", "#e07b1f", -1); army("#7a2f86", "#3b1220", 1);

    const drona = chariot("#b3342c", "#d2263b", DRONA, "#c8553a");
    const satya = chariot("#2f8f5b", "#ffc53a", SATYA, "#8a5a35");
    const yudhiCar = chariot("#2f6fd0", "#fff1a8", YUDHI, "#f6f2e8");
    const yudhi = person(YUDHI), arjun = person(ARJUN), satyaFoot = person(SATYA), karna = person(KARNA), duryo = person(DURYO);
    const banner = flag(2.0, 1.25, "#ffc53a", 5.2);
    const arrows = Array.from({ length: 10 }, arrowMesh);
    const bows = Array.from({ length: 3 }, () => {
      const g = new THREE.Group();
      for (const side of [-1, 1]) g.add(mesh([P(new THREE.TorusGeometry(0.5, 0.035, 5, 10, PI * 0.42), "#c98a2c", [0, 0, 0], [0, 0, side > 0 ? 0.04 : PI - 0.04 - PI * 0.42])]));
      return g;
    });
    const dust = puffs(34, "#f3d6a4", { spread: 2.4, rise: 1.8, size: 0.6, life: 1.4, opacity: 0.55 });
    const objs = [drona.group, satya.group, yudhiCar.group, yudhi.group, arjun.group, satyaFoot.group, karna.group, duryo.group, banner.group, ...arrows, ...bows, dust.group];
    for (const o of objs) S.add(o);

    /** hide and reset everything; each shot then shows what it needs */
    const reset = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      for (const o of objs) { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }
      for (const p of [drona.rider, satya.rider, yudhiCar.rider, yudhi, arjun, satyaFoot, karna, duryo]) {
        for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
      }
      drona.rider.group.visible = satya.rider.group.visible = yudhiCar.rider.group.visible = true;
    };
    const show = (o: THREE.Group, x: number, y: number, z: number, ry = 0, s = 1) => { o.visible = true; put(o, [x, y, z], ry, s); };
    const aim = (p: ReturnType<typeof person>) => { p.armL.rotation.x = -1.5; p.armR.rotation.x = -1.25; };
    return { stage: S, drona, satya, yudhiCar, yudhi, arjun, satyaFoot, karna, duryo, banner, arrows, bows, dust, reset, show, aim };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 52) => ({ text, at, show, color, size });
const F = "field";

/** Drona's chariot bearing down on Yudhishthira. */
const faceOff = (w: any, T: number, near: number) => {
  w.reset(T);
  w.show(w.drona.group, 0.55, Math.abs(Math.sin(T * 9)) * 0.04, lerp(-6, -3.6, near), 0, 1.25); w.aim(w.drona.rider);
  w.show(w.yudhi.group, -0.9, 0, 0.5, PI - 0.25, 1.15);
  w.show(w.dust.group, 0.7, 0, lerp(-7.6, -5.2, near)); w.dust.tick(T);
  w.stage.follow([0, 0, -1]);
};

const hookTags = (near: number) => [
  tag("Drona", [2.1, 1.6, lerp(-6, -3.6, near)], 1, "#ff9a8a", 60),
  tag("Yudhishthir", [-1.9, 2.0, 0.5], 1, "#9cd0ff", 52),
];

/** Arrows flying between the two cars. dir = -1: Satyajit to Drona, 1: back. */
const volley = (w: any, T: number, dir: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const q = (T * 1.7 + i / n) % 1;
    const z = dir < 0 ? lerp(2.8, -3.2, q) : lerp(-2.8, 3.2, q);
    w.show(w.arrows[i], ((i % 3) - 1) * 0.35, 2.3 + Math.sin(q * PI) * (0.5 + (i % 2) * 0.4), z, dir < 0 ? PI : 0);
  }
};

const duel = (w: any, T: number) => {
  w.reset(T);
  w.show(w.satya.group, 0, 0, 4.4, PI);
  w.show(w.drona.group, 0, 0, -4.4, 0);
  w.aim(w.satya.rider); w.aim(w.drona.rider);
};

const escape = (w: any, T: number, z: number) => {
  w.show(w.yudhiCar.group, 0, Math.abs(Math.sin(T * 13)) * 0.09, z, 0);
  w.show(w.dust.group, 0, 0, z - 1.3); w.dust.tick(T);
};

const n0 = a(7) - 90;

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: F, draw: (w, s, p, T) => {
    faceOff(w, T, smooth(p));
    w.stage.look(mix3([-1.9, 3.5, 6.4], [-1.6, 3.3, 5.8], smooth(p)), [0.1, 2.35, -2], 0, 46);
    return hookTags(smooth(p));
  } },
  { name: "guess", from: a(6), to: a(7), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.show(w.yudhi.group, 0.75, 0, 0, lerp(-0.35, 0.05, p), 1.3); w.yudhi.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0, 2.5, 6.4], [0, 2.3, 5.9], smooth(p)), [0, 1.75, 0], 0, 46);
    const x = -0.75;
    return [
      tag("A) Bhim ne bachaya", [x, 2.05, 0.3], ramp(s, 0.05, 0.25), "#ff9a8a", 62),
      tag("B) Tez ghode", [x, 1.5, 0.3], ramp(s, 0.3, 0.5), "#ffe08a", 62),
      tag("C) Divya astra", [x, 0.95, 0.3], ramp(s, 0.55, 0.75), "#a8e4ff", 62),
    ];
  } },
  { name: "answer", from: a(7), to: a(10), world: F, draw: (w, s, p, T) => {
    w.reset(T); const z = s * 6 - 2; escape(w, T, z);
    w.stage.follow([0, 0, z]); w.stage.look([lerp(5.4, 4.8, p), 2.7, z + 5.6], [0, 1.7, z + 1.1], 0, 50);
  } },
  { name: "advice", from: a(10), to: a(19), world: F, draw: (w, s, p, T) => {
    w.reset(T);
    w.show(w.arjun.group, -1.15, 0, 0.5, 0.75, 1.15); w.arjun.armR.rotation.x = -1.1 - Math.sin(T * 4) * 0.12;
    w.show(w.yudhi.group, 0.15, 0, 1.25, -0.85, 1.15); w.yudhi.idle(T);
    w.show(w.satyaFoot.group, 1.15, 0, -0.5, -0.15, 1.15); w.satyaFoot.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.8, 2.7, 7.2], [0.5, 2.4, 6.2], smooth(p)), [0, 1.5, 0.2], 0, 46);
    return [
      tag("Arjun", [-1.2, 2.4, 0.5], 1, "#ffb060", 46),
      tag("Yudhishthir", [0.15, 2.4, 1.25], 1, "#9cd0ff", 44),
      tag("Satyajit", [1.2, 2.5, -0.5],ramp(T, sec(15) - 0.1, sec(15) + 0.15), "#8ff0b8", 56),
    ];
  } },
  { name: "rule", from: a(19), to: a(27), world: F, draw: (w, s, p, T) => {
    w.reset(T);
    w.show(w.satyaFoot.group, -0.55, 0, 0.8, 0.2, 1.25); w.aim(w.satyaFoot);
    w.show(w.yudhiCar.group, 0.9, 0, -2.6, 0); w.yudhiCar.rider.idle(T);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([-2.8, 2.9, 6.0], [-1.6, 3.2, 6.8], smooth(p)), [0.2, 1.9, -0.8], 0, 48);
    return [tag("Satyajit", [-1.9, 2.1, 0.8], 1, "#8ff0b8", 56), tag("Yudhishthir", [0.95, 3.45, -2.6], 1, "#9cd0ff", 48)];
  } },
  { name: "attack", from: a(27), to: a(34), world: F, draw: (w, s, p, T) => {
    duel(w, T); volley(w, T, -1, 9);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-4.4, 5.0, 10.4], [-3.0, 4.4, 9.4], smooth(p)), [0, 1.9, 0], 0, 48);
    return [tag("Satyajit", [1.2, 2.0, 4.4], 1, "#8ff0b8", 52),tag("Drona", [1.4, 1.2, -4.4], 1, "#ff9a8a", 56)];
  } },
  { name: "bows", from: a(34), to: a(41), world: F, draw: (w, s, p, T) => {
    duel(w, T); volley(w, T, 1, 6);
    // twice Satyajit's bow breaks in two and falls, and he takes up another
    [0.35, 1.35].forEach((t0, i) => {
      const q = ramp(s, t0, t0 + 0.8);
      if (q > 0 && q < 1) w.show(w.bows[i], i ? 1.2 : -1.2, 3.0 - q * q * 2.6, 3.4, 0, 1.8), w.bows[i].rotation.set(0, PI / 2, q * 3);
    });
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([3.8, 4.2, -2.2], [3.2, 3.8, -1.4], smooth(p)), [0, 2.0, 3.6], 0, 50);
  } },
  { name: "fall", from: a(41), to: a(47), world: F, draw: (w, s, p, T) => {
    w.reset(T);
    w.show(w.satya.group, 0.5, 0, -0.6, 0.35); w.satya.rider.group.visible = false;
    const down = smooth(ramp(s, 0.25, 2.1));
    w.show(w.banner.group, -1.7, -down * 2.7, -1.4, 0, 0.85); w.banner.group.rotation.z = down * 0.12; w.banner.tick(T * (1 - down * 0.7));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 3.4, 8.4], [-0.9, 2.9, 7.4], smooth(p)), [0, 2.2, 0], 0, 48);
  } },
  { name: "escape", from: a(47), to: a(54), world: F, draw: (w, s, p, T) => {
    w.reset(T); const z = -6 + s * 7.5; escape(w, T, z);
    w.show(w.drona.group, 0.6, 0, -13, 0);
    w.stage.follow([0, 0, z]); w.stage.look(mix3([-3.8, 3.4, z + 7.2], [-2.6, 4.2, z + 7.8], smooth(p)), [0, 1.6, z - 0.4], 0, 50);
    return [tag("Drona", [0.6, 0, -13], 1, "#ff9a8a", 52)];
  } },
  { name: "debate", from: a(54), to: a(60), world: F, draw: (w, s, p, T) => {
    w.reset(T); w.show(w.yudhi.group, 0, 0, 0.6, lerp(-0.3, 0.3, p), 1.3); w.yudhi.idle(T);
    w.show(w.yudhiCar.group, 1.6, 0, -2.6, -0.35); w.yudhiCar.rider.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.2, 2.6, 6.6], [0.4, 2.4, 5.8], smooth(p)), [0, 1.75, 0], 0, 46);
  } },
  { name: "series", from: a(60), to: a(64), world: F, draw: (w, s, p, T) => {
    duel(w, T); w.show(w.yudhi.group, -1.9, 0, 0.5, 0.4, 1.2);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-4.6, 6.2, 11], [-3.4, 5.4, 11], smooth(p)), [0, 1.6, 0], 0, 48);
  } },
  { name: "next", from: a(64), to: a(72), world: F, draw: (w, s, p, T) => {
    w.reset(T);
    w.show(w.karna.group, -0.7, 0, 0.5, 0.65, 1.25); w.karna.armR.rotation.x = -1.2 - Math.sin(T * 5) * 0.15;
    w.show(w.duryo.group, 0.75, 0, 0.1, -0.65, 1.25); w.duryo.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.5, 2.6, 6.6], [-0.4, 2.3, 5.6], smooth(p)), [0, 1.65, 0.2], 0, 46);
    return [tag("Karna", [-0.8, 2.7, 0.5], 1, "#ffd35c", 52), tag("Duryodhan", [0.8, 2.7, 0.1], 1, "#e9b8ff", 48)];
  } },
  { name: "loop", from: a(72), to: END, world: F, draw: (w, s, p, T) => {
    faceOff(w, T, 0);
    w.stage.look(mix3([-2.1, 3.7, 7.4], [-1.9, 3.5, 7.0], smooth(p)), [0.1, 2.2, -2], 0, 48);
    return hookTags(0);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q35-yudhishthir-kaise-bache/vo.wav" worlds={worlds} shots={shots} flashes={[a(7), a(47)]} keywords={["Drona", "Yudhishthir", "ghodon", "ghode", "Satyajit", "veergati", "samajhdaari", "kamzori", "Karna", "chetavni", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.3} /><Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + 30} /><Sfx name="tick" at={n0 + 60} />
      <Sfx name="boom" at={a(7)} volume={0.35} /><Sfx name="whoosh" at={a(10)} /><Sfx name="dhol" at={a(19)} volume={0.3} />
      <Sfx name="riser" at={a(25)} volume={0.2} /><Sfx name="whoosh" at={a(27)} /><Sfx name="clang" at={a(34) + 10} volume={0.25} />
      <Sfx name="dhol" at={a(47)} volume={0.35} /><Sfx name="whoosh" at={a(54)} /><Sfx name="whoosh" at={a(64)} />
    </>}>
    <Big from={0} to={a(6)} text="Drona saamne!|*Bache kaise?*" size={108} />
    <Big from={a(6)} to={n0} text="*Socho!*" size={120} />
    <Big from={n0} to={n0 + 30} text="Kaise bache?|*3*" size={108} />
    <Big from={n0 + 30} to={n0 + 60} text="Kaise bache?|*2*" size={108} />
    <Big from={n0 + 60} to={a(7)} text="Kaise bache?|*1*" size={108} />
    <Big from={a(7)} to={a(10)} text="*Tez ghode!*" size={132} />
    <Big from={a(10)} to={a(19)} text="Arjun ki|*salaah*" size={116} />
    <Big from={a(19)} to={a(27)} text="Satyajit gire|*toh ruko mat*" size={100} />
    <Big from={a(27)} to={a(34)} text="Satyajit ke|*teekhe baan*" size={104} />
    <Big from={a(34)} to={a(41)} text="Baar baar|*dhanush kata*" size={104} />
    <Big from={a(41)} to={a(47)} text="Satyajit ko|*veergati*" size={112} />
    <Big from={a(47)} to={a(54)} text="Ghode|*door le gaye*" size={112} />
    <Big from={a(54)} to={a(60)} text="Samajhdaari|*ya kamzori?*" size={104} />
    <Big from={a(60)} to={a(64)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(64)} to={a(72)} text="Kal: Karna ki|*chetavni*" size={104} />
    <Big from={a(72)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
