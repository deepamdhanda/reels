// 3D quiz reel: how did one Arjuna seem to become thousands? (Drona Parva, Section XIX)
// Only human characters are shown. The text's forms of Krishna are spoken, never drawn.
// Faces, clothes, numbers, placing, light rings and the glowing arrow are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, chariotGeo, crowd, cyl, flag, glow, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q34-hazaaron-roop/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;
const sec = (n: number) => a(n) / 30;

const ARJUN = { cloth: "#fff1d0", armour: "#e07b1f", trim: "#ffd35c", crown: true, bow: true, skin: "#a96b42" } as const;
const YUDHI = { cloth: "#f3e3bd", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const DRONA = { cloth: "#f7f2e4", armour: "#b3342c", trim: "#f2b632", beard: "#f4f1ea", hair: "#f4f1ea", bow: true, skin: "#b97a4c" } as const;
const FOE = { cloth: "#4a2150", armour: "#7a2f86", turban: "#3b1220", shield: "#e0a93a" } as const;

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = s > 0.01; put(p.group, [x, 0, z], ry, Math.max(s, 0.001));
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};

// enemy grid: 9 across, 10 deep
const COLS = 9, ROWS = 10, N = COLS * ROWS;
const rn = rng(34);
const GRID = Array.from({ length: N }, (_, i) => ({
  x: (i % COLS - 4) * 1.15 + (rn() - 0.5) * 0.3,
  z: -4.5 - Math.floor(i / COLS) * 1.35 + (rn() - 0.5) * 0.25,
  turn: (rn() - 0.5) * 2,
  order: rn(),
}));
/** Grid places where a copy of Arjuna shows up. */
const COPY_AT = [4, 11, 15, 19, 23, 30, 34, 38, 42, 48, 53, 56, 61, 66, 70, 76, 79, 85];

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#24408f", "#d9668a", "#ffc46b"], fog: ["#e3936f", 26, 75], sun: [-7, 11, 10], sunColor: "#ffe0b0", sunPower: 2.6, ambient: "#fff0e6", groundLight: "#b06a3a", ambientPower: 1.65, shadow: 14 });
    S.add(ground(180, 170, 80, ["#d19a62", "#c78f59", "#dba76d"], { bump: 0.04 }));
    const banners: ReturnType<typeof flag>[] = [];
    for (let i = 0; i < 9; i++) { const f = flag(1.3, 0.8, i % 2 ? "#7a2f86" : "#d9472b", 4.6); f.group.position.set((i - 4) * 2.0, 0, -19 - (i % 2)); S.add(f.group); banners.push(f); }
    const foe = crowd(soldierGeo(FOE), N, true); S.add(foe.mesh);
    const hero = person(ARJUN), yudhi = person(YUDHI), drona = person(DRONA);
    const back = Array.from({ length: 24 }, () => person(ARJUN));
    const among = COPY_AT.map(() => person(ARJUN));
    const fighters = Array.from({ length: 6 }, () => person({ ...FOE, spear: true }));
    const ghosts = Array.from({ length: 3 }, () => person(ARJUN));
    for (const p of [hero, yudhi, drona, ...back, ...among, ...fighters, ...ghosts]) S.add(p.group);
    // the conch Devadatta, held at the mouth
    const conch = mesh([
      P(new THREE.ConeGeometry(0.1, 0.3, 8), "#fff8e8", [0.1, 0, 0], [0, 0, -PI / 2]),
      P(ball(0.11, 1), "#fff8e8", [-0.07, 0, 0], [0, 0, 0], [1.1, 1, 1]),
      P(torus(0.085, 0.02, 10, 5), "#f2b632", [-0.03, 0, 0], [0, PI / 2, 0]),
    ]);
    S.add(conch);
    const rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48), glow("#fff1a8", 0.9)); S.add(m); return m; });
    const astra = new THREE.Group();
    const shaft = new THREE.Mesh(cyl(0.035, 0.035, 1.4, 6), glow("#fff6c0")); shaft.rotation.x = PI / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 6), glow("#ffd23c")); tip.rotation.x = -PI / 2; tip.position.z = -0.8;
    const halo = new THREE.Mesh(ball(0.32, 1), glow("#ffdd66", 0.35)); halo.position.z = -0.7;
    astra.add(shaft, tip, halo); S.add(astra);
    const car = new THREE.Group(); car.add(mesh(chariotGeo("#b3342c", "#ffd35c", DRONA))); S.add(car);
    const sparks = puffs(30, "#ffe27a", { spread: 7, rise: 5, size: 0.14, life: 1.8, basic: true, opacity: 0.95 }); S.add(sparks.group);
    const dust = puffs(24, "#f0cfa0", { spread: 4, rise: 1.4, size: 0.55, life: 1.6, opacity: 0.45 }); S.add(dust.group);
    const extras = [hero, yudhi, drona, ...back, ...among, ...fighters, ...ghosts].map((p) => p.group);

    /** enemy(mode): 0 hidden, 1 facing Arjuna, 2 turned every way. hide = grid places left empty. */
    const enemy = (T: number, mode: number, mix = 0, hide: number[] = []) => {
      foe.mesh.visible = mode > 0;
      GRID.forEach((g, i) => {
        const sway = Math.sin(T * 7 + i) * mix;
        foe.set(i, g.x + sway * 0.12, Math.abs(Math.sin(T * 6 + i * 2)) * 0.07 * mix, g.z, g.turn * PI * 0.8 * mix + sway * 0.25, hide.includes(i) ? 0 : 1);
      });
    };
    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      for (const o of [...extras, conch, astra, car, sparks.group, dust.group, ...rings]) o.visible = false;
    };
    /** one Arjuna in front, many behind */
    const many = (T: number, on: number) => {
      stand(hero, 0, 0, 0, 1.2); hero.idle(T); hero.armL.rotation.x = -0.5;
      back.forEach((m, i) => {
        const row = Math.floor(i / 6), col = i % 6;
        const x = (col - 2.5) * 0.92 + (row % 2 ? 0.23 : -0.23);
        stand(m, x, -1.5 - row * 1.5, 0, 1.08 * on); m.armL.rotation.x = -0.5; m.idle(T + i);
      });
    };
    return { stage: S, hero, yudhi, drona, back, among, fighters, ghosts, conch, rings, astra, car, sparks, dust, enemy, tick, many };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 56) => ({ text, at, show, color, size });
const F = "field";

const hookShot = (w: any, T: number) => { w.tick(T); w.enemy(T, 0); w.many(T, 1); w.stage.follow([0, 0, -2]); };

/** Arjuna turned to the enemy, seen from behind and to one side. */
const archer = (w: any, T: number, draw = 1) => {
  stand(w.hero, 0, 0, PI, 1.2); w.hero.idle(T);
  w.hero.armL.rotation.x = -1.55 * draw; w.hero.armR.rotation.x = -1.3 * draw;
};

const n0 = a(9) - 90;

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: F, draw: (w, s, p, T) => {
    hookShot(w, T);
    w.stage.look(mix3([0, 3.5, 6.6], [0, 3.9, 7.4], smooth(p)), [0, 1.55, -1.8], 0, 46);
  } },
  { name: "guess", from: a(8), to: a(9), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 0); stand(w.hero, 0, 0, lerp(-0.25, 0.25, p), 1.2); w.hero.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0, 2.4, 6.4], [0, 2.2, 5.8], smooth(p)), [0, 1.75, 0], 0, 46);
    const x = -1.05;
    return [
      tag("A) Agni astra", [x, 1.6, 0.5], ramp(s, 0.05, 0.25), "#ff9a6a", 60),
      tag("B) Tvashta astra", [x, 1.15, 0.5], ramp(s, 0.3, 0.5), "#ffe08a", 60),
      tag("C) Vayavya astra", [x, 0.7, 0.5], ramp(s, 0.55, 0.75), "#a8e4ff", 60),
    ];
  } },
  { name: "answer", from: a(9), to: a(14), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 1); archer(w, T, smooth(ramp(s, 0, 0.5)));
    w.astra.visible = true; w.astra.position.set(-0.25, 1.62, -0.9); w.astra.scale.setScalar(0.9 + ramp(s, 0.3, 1.6) * 0.5 + Math.sin(T * 14) * 0.04);
    w.sparks.group.visible = true; w.sparks.group.position.set(-0.2, 0.6, -0.8); w.sparks.group.scale.setScalar(0.3); w.sparks.tick(T);
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([-4.6, 2.6, 1.8], [-3.6, 2.3, 2.4], smooth(p)), [-0.1, 1.55, -0.7], 0, 48);
    return [tag("Arjun", [0.1, 0.55, 0], 1, "#ffb060", 56)];
  } },
  { name: "army", from: a(14), to: a(19), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 1); archer(w, T, 0);
    w.stage.follow([0, 0, -5]); w.stage.look(mix3([2.4, 5.6, 7.2], [1.0, 4.4, 5.6], smooth(p)), [0, 0.8, -5], 0, 50);
    return [tag("Sanshaptak", [0, 1.7, -6], ramp(s, 0.15, 0.4), "#e9b8ff", 64), tag("Arjun", [1.0, 1.8, 0], 1, "#ffb060", 56)];
  } },
  { name: "conch", from: a(19), to: a(24), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 0); stand(w.hero, 0, 0, 0, 1.2); w.hero.idle(T);
    w.hero.armR.rotation.x = -2.0; w.hero.armR.rotation.z = -0.5;
    w.conch.visible = true; w.conch.position.set(0.05, 1.83, 0.3); w.conch.rotation.set(0, -0.35, 0.1); w.conch.scale.setScalar(1.05);
    w.rings.forEach((r: THREE.Mesh, i: number) => {
      const q = (T * 1.3 + i / 4) % 1;
      r.visible = T > sec(22) - 0.2; r.position.set(0.3, 1.83, 0.4 + q * 0.6); r.rotation.set(0, 0, 0); r.scale.setScalar(0.18 + q * 1.1);
    });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.6, 1.9, 4.6], [0.6, 1.9, 4.0], smooth(p)), [0.1, 1.72, 0], 0, 45);
    return [tag("Devdatt", [-0.6, 1.3, 0.4], ramp(T, sec(21), sec(21) + 0.2), "#fff1d0", 58)];
  } },
  { name: "release", from: a(24), to: a(28), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 1); archer(w, T, 1);
    const fly = smooth(ramp(T, sec(26) - 0.1, sec(28)));
    w.astra.visible = true; w.astra.position.set(-0.2, 1.65 + Math.sin(fly * PI) * 1.6, -0.9 - fly * 9); w.astra.scale.setScalar(1.3);
    w.stage.follow([0, 0, -4]); w.stage.look(mix3([-1.8, 3.0, 4.6], [-1.2, 4.0, 3.6], smooth(p)), [0, 1.6, -4 - fly * 3], 0, 48);
  } },
  { name: "copies", from: a(28), to: a(39), world: F, draw: (w, s, p, T) => {
    const hide = COPY_AT.filter((_, i) => T > sec(30) - 0.3 + i * 0.16);
    w.tick(T); w.enemy(T, 1, ramp(T, sec(34), sec(37)) * 0.5, hide); archer(w, T, 0.3);
    w.among.forEach((m: Person, i: number) => {
      const g = GRID[COPY_AT[i]], t0 = sec(30) - 0.3 + i * 0.16;
      if (T <= t0) return;
      stand(m, g.x, g.z, g.turn * 0.5, 1.15 * ramp(T, t0, t0 + 0.25)); m.armL.rotation.x = -1.4; m.idle(T + i);
    });
    w.rings.forEach((r: THREE.Mesh, i: number) => {
      const q = (T * 0.7 + i / 4) % 1;
      r.visible = true; r.position.set(0, 0.15, -9); r.rotation.set(PI / 2, 0, 0); r.scale.setScalar(0.5 + q * 8);
    });
    w.sparks.group.visible = true; w.sparks.group.position.set(0, 0.5, -8); w.sparks.group.scale.setScalar(1); w.sparks.tick(T);
    w.stage.follow([0, 0, -7]); w.stage.look(mix3([0.6, 4.0, 1.2], [-0.6, 9.5, 4.0], smooth(p)), mix3([0, 1.0, -7], [0, 0, -8], smooth(p)), 0, 50);
  } },
  { name: "chaos", from: a(39), to: a(46), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 2, 1, COPY_AT);
    w.among.forEach((m: Person, i: number) => {
      const g = GRID[COPY_AT[i]];
      stand(m, g.x, g.z, g.turn, 1.15); m.armL.rotation.x = -1.4; m.idle(T + i);
    });
    w.dust.group.visible = true; w.dust.group.position.set(0, 0, -8); w.dust.tick(T);
    w.stage.follow([0, 0, -7]); w.stage.look(mix3([4.5, 6.5, 0.5], [2.6, 5.4, -0.6], smooth(p)), [0, 0.6, -8], 0, 50);
  } },
  { name: "mistake", from: a(46), to: a(52), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 0);
    // three pairs of companions; to one man the other keeps looking like Arjuna
    const spots: [number, number][] = [[0, 0], [-0.55, -2.6], [0.6, -5.2]];
    const flick = Math.floor(T * 2.6) % 2 === 0;
    spots.forEach(([x, z], i) => {
      const me = w.fighters[i * 2], other = w.fighters[i * 2 + 1], ghost = w.ghosts[i];
      const lunge = Math.max(0, Math.sin(T * 6 + i)) * 0.14;
      stand(me, x - 0.65 + lunge, z, PI / 2, 1.15); me.armR.rotation.x = -1.3 - lunge * 3; me.legL.rotation.x = -0.4; me.legR.rotation.x = 0.4;
      stand(other, x + 0.65, z, -PI / 2, 1.15); other.armR.rotation.x = -1.0;
      stand(ghost, x + 0.65, z, -PI / 2, 1.15); ghost.armL.rotation.x = -1.2;
      const asArjun = i === 1 ? !flick : flick;
      other.group.visible = !asArjun; ghost.group.visible = asArjun;
    });
    w.dust.group.visible = true; w.dust.group.position.set(0, 0, -2.5); w.dust.tick(T);
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([-0.9, 3.0, 6.2], [0.3, 2.6, 5.4], smooth(p)), [0, 1.3, -1.2], 0, 46);
    return [tag("Arjun?", [0.65, 2.45, 0], 1, "#ffb060", 60)];
  } },
  { name: "debate", from: a(52), to: a(61), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 2, 0.6, COPY_AT); archer(w, T, 0.2); stand(w.hero, 0, 0, lerp(0.3, -0.1, p), 1.25); w.hero.idle(T);
    w.among.forEach((m: Person, i: number) => { const g = GRID[COPY_AT[i]]; stand(m, g.x, g.z, g.turn, 1.15); });
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([-1.8, 2.9, 5.8], [0.4, 2.6, 5.0], smooth(p)), [0, 1.6, -0.5], 0, 46);
    return [tag("Arjun", [0.9, 0.7, 0.2], 1, "#ffb060", 56)];
  } },
  { name: "series", from: a(61), to: a(65), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 0); w.many(T, 1); w.stage.follow([0, 0, -2]);
    w.stage.look(mix3([-4.6, 4.4, 5.4], [-2.6, 3.8, 6.2], smooth(p)), [0, 1.2, -2], 0, 46);
  } },
  { name: "next", from: a(65), to: a(73), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.enemy(T, 0);
    stand(w.yudhi, -0.7, 0.2, PI - 0.3, 1.15); w.yudhi.idle(T);
    const z = lerp(-9, -3.6, smooth(p));
    w.car.visible = true; w.car.position.set(0.55, Math.abs(Math.sin(T * 9)) * 0.04, z - 0.6); w.car.rotation.y = 0;
    w.dust.group.visible = true; w.dust.group.position.set(0.55, 0, z - 2); w.dust.tick(T);
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([-1.4, 3.9, 6.4], [-1.0, 3.4, 5.6], smooth(p)), [0, 2.0, -1.8], 0, 48);
    return [tag("Yudhishthir", [-1.7, 1.5, 0.2], 1, "#9cd0ff", 52), tag("Drona", [2.0, 1.4, z - 0.6], ramp(T, sec(67), sec(67) + 0.2), "#ff9a8a", 60)];
  } },
  { name: "loop", from: a(73), to: END, world: F, draw: (w, s, p, T) => {
    hookShot(w, T);
    w.stage.look(mix3([0, 3.2, 6.0], [0, 3.5, 6.6], smooth(p)), [0, 1.55, -1.8], 0, 46);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q34-hazaaron-roop/vo.wav" worlds={worlds} shots={shots} flashes={[a(9), a(28)]} keywords={["Arjun", "hazaaron", "Tvashta", "astra", "Devdatt", "Krishna", "Bhram", "chhal", "Yudhishthir", "Drona", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.3} /><Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + 30} /><Sfx name="tick" at={n0 + 60} />
      <Sfx name="boom" at={a(9)} volume={0.35} /><Sfx name="whoosh" at={a(14)} /><Sfx name="shankh" at={a(22)} volume={0.3} />
      <Sfx name="riser" at={a(24)} volume={0.25} /><Sfx name="dhol" at={a(28)} volume={0.35} /><Sfx name="whoosh" at={a(39)} />
      <Sfx name="clang" at={a(46)} volume={0.25} /><Sfx name="whoosh" at={a(52)} /><Sfx name="whoosh" at={a(65)} />
    </>}>
    <Big from={0} to={a(8)} text="Ek Arjun|*hazaaron kaise?*" size={100} />
    <Big from={a(8)} to={n0} text="*Kaunsa astra?*" size={108} />
    <Big from={n0} to={n0 + 30} text="Kaunsa astra?|*3*" size={108} />
    <Big from={n0 + 30} to={n0 + 60} text="Kaunsa astra?|*2*" size={108} />
    <Big from={n0 + 60} to={a(9)} text="Kaunsa astra?|*1*" size={108} />
    <Big from={a(9)} to={a(14)} text="*Tvashta*|astra!" size={132} />
    <Big from={a(14)} to={a(19)} text="Saamne|*badi sena*" size={116} />
    <Big from={a(19)} to={a(24)} text="Devdatt|*shankh*" size={120} />
    <Big from={a(24)} to={a(28)} text="Astra|*chhoda!*" size={120} />
    <Big from={a(28)} to={a(39)} text="Har taraf|*Arjun!*" size={124} />
    <Big from={a(39)} to={a(46)} text="Sena mein|*bhram!*" size={120} />
    <Big from={a(46)} to={a(52)} text="Saathi hi|*Arjun dikha*" size={104} />
    <Big from={a(52)} to={a(61)} text="Chaturai|*ya chhal?*" size={116} />
    <Big from={a(61)} to={a(65)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(65)} to={a(73)} text="Kal: Yudhishthir|*kaise bache?*" size={92} />
    <Big from={a(73)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
