// 3D quiz reel: why did Duryodhana want Yudhishthira captured alive? (Drona Parva, Sections XII-XIII)
// Only human characters are shown. Faces, clothes, tents, dice board, forest and camera views are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, crowd, cyl, flag, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q32-zinda-pakadna/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;
const sec = (n: number) => a(n) / 30;

const DURYO = { cloth: "#4a1f63", armour: "#8d2b8a", trim: "#ffd35c", crown: true, skin: "#b97a4c" } as const;
const YUDHI = { cloth: "#f3e3bd", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const DRONA = { cloth: "#fbf7ee", top: "#fbf7ee", trim: "#d9772b", beard: "#f4f2ee", hair: "#e9e6e0", bow: true, skin: "#b97a4c" } as const;
const ARJUN = { cloth: "#fff1d0", armour: "#e07b1f", trim: "#ffd35c", crown: true, bow: true, skin: "#a96b42" } as const;

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.rotation.order = "YXZ"; p.group.rotation.x = 0; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};

/** One big die with dots on the three faces the camera can see. */
const dieGeo = () => {
  const dot = (x: number, y: number, z: number) => P(ball(0.055, 0), "#3a1d10", [x, y, z]);
  return [P(box(0.5, 0.5, 0.5), "#fff3d6"),
    dot(-0.13, 0.13, 0.25), dot(0, 0, 0.25), dot(0.13, -0.13, 0.25),
    dot(-0.12, 0.25, -0.12), dot(0.12, 0.25, 0.12),
    dot(0.25, 0.12, 0.12), dot(0.25, -0.12, -0.12), dot(0.25, 0.12, -0.12), dot(0.25, -0.12, 0.12)];
};

const worlds: Worlds = {
  camp: () => {
    const S = stage({ sky: ["#1f2f7a", "#d9638c", "#ffc06a"], fog: ["#e3977a", 26, 75], sun: [-6, 11, 11], sunColor: "#ffdcae", sunPower: 2.7, ambient: "#f1eaff", groundLight: "#a9744a", ambientPower: 1.7, shadow: 10 });
    S.add(ground(220, 160, 80, ["#c08c58", "#b5824f", "#c99661"], { bump: 0.04 }));
    const rn = rng(32);
    const banners: ReturnType<typeof flag>[] = [];
    for (const [cx, c1, c2] of [[0, "#a3232b", "#e8d3a6"], [40, "#2f6fd0", "#f4ecd6"], [-40, "#6b2f86", "#e8d3a6"]] as const) {
      for (let i = 0; i < 7; i++) {
        const x = cx + (i - 3) * 3.6 + rn(), z = -15 - (i % 2) * 3;
        S.add(put(mesh([P(cyl(1.5, 1.6, 1.2, 8), c2, [0, 0.6, 0]), P(new THREE.ConeGeometry(1.8, 1.7, 8), c1, [0, 2.05, 0]), P(ball(0.14, 0), "#ffd35c", [0, 2.95, 0])]), [x, 0, z], rn()));
      }
      for (let i = 0; i < 6; i++) { const f = flag(1.2, 0.75, i % 2 ? c1 : "#f29a2e", 4); f.group.position.set(cx + (i - 2.5) * 2.3, 0, -10.5); S.add(f.group); banners.push(f); }
      const c = crowd(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), 60, false); S.add(c.mesh);
      for (let i = 0; i < 60; i++) c.set(i, cx + (i % 20 - 9.5) * 0.8 + rn() * 0.2, 0, -6.5 - Math.floor(i / 20) * 1.2, 0, 1);
    }
    const duryo = person(DURYO), yudhi = person(YUDHI), drona = person(DRONA), arjun = person(ARJUN);
    const guards = Array.from({ length: 8 }, () => person({ cloth: "#5b1f2b", armour: "#a3232b", trim: "#e0a93a", spear: true, skin: "#b97a4c" }));
    for (const p of [duryo, yudhi, drona, arjun, ...guards]) S.add(p.group);
    const ring = new THREE.Mesh(torus(1, 0.06, 48, 6), new THREE.MeshBasicMaterial({ color: "#ffe45c" })); ring.rotation.x = PI / 2; S.add(ring);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.66, 3.0, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); S.add(beam);
    // dice board on a carpet, far to the left
    const cells: THREE.BufferGeometry[] = [P(box(3.4, 0.04, 2.6), "#8e1f3a", [0, 0.02, 0])];
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) cells.push(P(box(0.22, 0.03, 0.22), (i + j) % 2 ? "#ffd35c" : "#fff3d6", [i * 0.23, 0.06, j * 0.23]));
    for (let j = -4; j <= 4; j++) if (Math.abs(j) > 1) for (let i = -1; i <= 1; i++) cells.push(P(box(0.22, 0.03, 0.22), (i + j) % 2 ? "#ffd35c" : "#fff3d6", [i * 0.23, 0.06, j * 0.23]));
    S.add(put(mesh(cells), [-40, 0, 0]));
    const dice = [mesh(dieGeo()), mesh(dieGeo())]; for (const d of dice) S.add(d);

    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      [duryo, yudhi, drona, arjun, ...guards].forEach((p) => (p.group.visible = false));
      ring.visible = false; beam.visible = false; dice.forEach((d) => (d.visible = false));
    };
    const glow = (x: number, z: number, T: number, r = 0.78) => {
      ring.visible = true; ring.position.set(x, 0.1, z); ring.scale.setScalar(r + Math.sin(T * 4) * 0.04);
      beam.visible = true; beam.position.set(x, 1.5, z);
    };
    return { stage: S, duryo, yudhi, drona, arjun, guards, dice, tick, glow };
  },
  forest: () => {
    const S = stage({ sky: ["#17406b", "#3f9a8a", "#ffd58a"], fog: ["#8fbf94", 18, 55], sun: [6, 10, 9], sunColor: "#ffe2b0", sunPower: 2.6, ambient: "#eafff2", groundLight: "#5b7a3a", ambientPower: 1.6, shadow: 10 });
    S.add(ground(120, 100, 70, ["#6f9a45", "#7aa84c", "#668f3e"], { bump: 0.05 }));
    S.add(put(mesh([P(box(2.2, 0.02, 40), "#c99a62", [0, 0.06, -12])]), [0, 0, 0]));
    const rn = rng(9);
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1, x = side * (2.6 + rn() * 7), z = 1 - (i / 40) * 30;
      S.add(put(mesh([treeGeo(i + 3)], { shadow: z > -10 }), [x, 0, z], rn() * 6, 0.9 + rn() * 0.6));
    }
    const hut = (x: number, z: number) => S.add(put(mesh([P(cyl(0.9, 0.95, 1.1, 8), "#c9a066", [0, 0.55, 0]), P(new THREE.ConeGeometry(1.35, 1.1, 8), "#8a6a2e", [0, 1.65, 0]), P(box(0.45, 0.75, 0.06), "#4a2c14", [0, 0.4, 0.93])]), [x, 0, z]));
    hut(-2.2, -9); hut(2.4, -12);
    const five = ["#2f6fd0", "#e07b1f", "#b3541e", "#2f8f5b", "#7a4a9e"].map((c) => person({ cloth: "#d8b98a", top: c, trim: "#8a6a2e", skin: "#b97a4c", hair: "#2a1a12" }));
    for (const p of five) S.add(p.group);
    return { stage: S, five };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 56) => ({ text, at, show, color, size });
const C = "camp";

/** Frame 0: Yudhishthira stands in a gold ring; Duryodhana points at him. */
const hookPicture = (w: any, T: number) => {
  w.tick(T);
  stand(w.yudhi, 0.55, 0.15, -0.25, 1.15); w.yudhi.idle(T);
  stand(w.duryo, -0.75, 0.55, 0.85, 1.08); w.duryo.armL.rotation.x = -1.5 + Math.sin(T * 3) * 0.05;
  w.glow(0.55, 0.15, T, 0.62);
  w.stage.follow([0, 0, 0]);
};
const names = () => [tag("Duryodhan", [-0.75, 0.72, 0.95], 1, "#e7a6ff", 48), tag("Yudhishthir", [0.6, 0.72, 0.55], 1, "#9cd0ff", 48)];

/** Spear-holders in a circle around Yudhishthira. r = radius. */
const surround = (w: any, T: number, r: number) => w.guards.forEach((g: Person, i: number) => {
  const q = PI * 0.3 + (i / 7) * PI * 1.4 + PI * 0.0;
  if (i > 7) return;
  const x = Math.sin(q) * r, z = Math.cos(q) * r;
  stand(g, x, z, q + PI, 0.95); g.idle(T + i);
});

const n0 = a(22) + 14;
const step = Math.floor((a(23) - n0) / 3);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: C, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.6, 2.1, 6.4], [0, 1.8, 5.5], smooth(p)), [0, 1.4, 0], 0, 45);
    return names();
  } },
  { name: "boon", from: a(7), to: a(14), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.drona, -0.7, 0, 0.8, 1.1); w.drona.idle(T); stand(w.duryo, 0.75, 0, -0.8, 1.05); w.duryo.idle(T);
    w.drona.armL.rotation.x = -2.2 * ramp(T, sec(10), sec(12) + 0.3);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.1, 2.3, 6.2], [-0.2, 2.0, 5.4], smooth(p)), [0, 1.35, 0], 0, 45);
    return [tag("Drona", [-0.7, 2.55, 0], 1, "#ffffff"), tag("Duryodhan", [0.75, 2.5, 0], 1, "#e7a6ff")];
  } },
  { name: "ask", from: a(14), to: a(22), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.duryo, -0.85, 1.6, 2.6, 1.0); w.duryo.armL.rotation.x = -1.6 * ramp(s, 0.05, 0.4);
    stand(w.yudhi, 0.4, -1.2, -0.2, 1.15); w.yudhi.idle(T); w.glow(0.4, -1.2, T, 0.75);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 3.2, 7.0], [-0.6, 2.7, 6.0], smooth(p)), [0, 1.1, -0.2], 0, 46);
    return [tag("Yudhishthir", [0.4, -0.05, -0.7], 1, "#9cd0ff", 48)];
  } },
  { name: "guess", from: a(22), to: a(23), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.yudhi, 0, 0, 0, 1.2); w.yudhi.idle(T); w.glow(0, 0, T, 0.85);
    const q = -0.55 + p * 1.1;
    w.stage.follow([0, 0, 0]); w.stage.look([Math.sin(q) * 6.2, 2.4, Math.cos(q) * 6.2], [0, 1.35, 0], 0, 45);
    return [];
  } },
  { name: "revenge", from: a(23), to: a(30), world: C, draw: (w, s, p, T) => {
    w.tick(T); const m = smooth(ramp(s, 0.25, 0.9));
    stand(w.arjun, 40.35, -0.8 + m * 1.2, -0.2, 1.25); w.arjun.walk(T * 6 * (m > 0 && m < 1 ? 1 : 0));
    w.arjun.armL.rotation.x = -1.55; w.arjun.armR.rotation.x = -1.35;
    stand(w.duryo, 39.15 - m * 0.15, 0.7 + m * 0.35, 1.9, 0.95); w.duryo.armL.rotation.x = -0.7 * m; w.duryo.armR.rotation.x = -0.7 * m;
    w.stage.follow([40, 0, 0]); w.stage.look(mix3([41.4, 2.3, 7.0], [40.6, 2.0, 6.3], smooth(p)), [39.85, 1.35, 0], 0, 46);
    return [tag("Arjun", [40.4, 0.45, 1.0], 1, "#ffb060", 60)];
  } },
  { name: "alive", from: a(30), to: a(34),world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.yudhi, 0, 0, 0, 1.15); w.yudhi.idle(T);
    surround(w, T, lerp(3.0, 1.35, smooth(ramp(s, 0, 0.75))));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.2, 5.0, 6.4], [0.2, 4.4, 5.8], smooth(p)), [0, 0.9, 0], 0, 46);
    return [];
  } },
  { name: "dice", from: a(34), to: a(39), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.duryo, -41.25, -0.35, 1.15, 1.0); stand(w.yudhi, -38.75, -0.35, -1.15, 1.0);
    w.duryo.armL.rotation.x = -1.2 - Math.sin(T * 10) * 0.3; w.yudhi.idle(T);
    const q = smooth(ramp(s, 0, 0.7));
    w.dice.forEach((d: THREE.Mesh, i: number) => { d.visible = true; d.position.set(-40.33 + i * 0.66, lerp(1.35, 0.34, q) + Math.abs(Math.sin(q * PI * 2)) * 0.35, 0.35 + i * 0.15); d.rotation.set((1 - q) * 7 + i * 0.1, (1 - q) * 5 - 0.35 + i * 0.5, 0); });
    w.stage.follow([-40, 0, 0]); w.stage.look(mix3([-40.5, 3.4, 5.6], [-40, 2.9, 4.9], smooth(p)), [-40, 0.85, 0], 0, 46);
    return [];
  } },
  { name: "forest", from: a(39),to: a(45), world: "forest", draw: (w, s, p, T) => {
    const m = s * 3.2;
    w.five.forEach((q: Person, i: number) => {
      stand(q, [0, -0.6, 0.6, -0.3, 0.35][i], [0.4, -0.4, -0.5, -1.4, -1.6][i] - m, PI, 1.05);
      q.walk(T * 7 + i);
    });
    w.stage.follow([0, 0, -m]); w.stage.look(mix3([1.3, 2.8, 6.4], [0.4, 3.3, 6.8], smooth(p)), [0, 1.2, -1.5 - m], 0, 46);
    return [tag("Pandav", [0, 2.6, -0.6 - m], ramp(T, sec(41), sec(41) + 0.25), "#ffe45c", 64)];
  } },
  { name: "condition", from: a(45), to: a(54), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.drona, -0.75, 0.9, 0.55, 1.1); w.drona.idle(T);
    w.drona.armR.rotation.z = 1.4 * ramp(T, sec(50), sec(50) + 0.4);
    stand(w.yudhi, -0.35, -1.6, 0, 1.05); w.yudhi.idle(T); w.glow(-0.35, -1.6, T, 0.65);
    const go = smooth(ramp(T, sec(50), sec(53) + 0.2));
    stand(w.arjun, lerp(0.35, 1.5, go), lerp(-1.4, -0.2, go), lerp(0, 1.1, go), 1.08); if (go > 0.01 && go < 0.99) w.arjun.walk(T * 7); else w.arjun.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.4, 3.3, 8.0], [0.2, 3.0, 7.4], smooth(p)), [0.15, 1.1, -0.4], 0, 46);
    return [tag("Drona", [-0.9, 0.45, 1.4], 1, "#ffffff"), tag("Arjun", [lerp(0.35, 1.5, go), 2.6, lerp(-1.4, -0.2, go)], 1, "#ffb060")];
  } },
  { name: "debate", from: a(54), to: a(62), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.drona, 0, 0.2, 0, 1.2); w.drona.idle(T); w.drona.armR.rotation.x = -1.8 * ramp(T, sec(57), sec(59));
    stand(w.duryo, -1.0, -0.6, 0.6); w.duryo.idle(T); stand(w.yudhi, 1.0, -0.6, -0.6); w.yudhi.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.4, 2.2, 6.6], [0.3, 2.0, 5.8], smooth(p)), [0, 1.4, 0], 0, 45);
    return [];
  } },
  { name: "series", from: a(62), to: a(66), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.yudhi, 0, 0, 0, 1.15); w.yudhi.idle(T); w.glow(0, 0, T); surround(w, T, 1.9);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 4.4, 6.6], [-0.8, 4.0, 6.2], smooth(p)), [0, 0.9, 0], 0, 46);
  } },
  { name: "next", from: a(66), to: a(76), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.arjun, 40, -0.2, 0, 1.2); w.arjun.idle(T);
    const up = ramp(T, sec(72), sec(74));
    // unnamed warriors: the answer to tomorrow's question
    w.guards.slice(0, 4).forEach((g: Person, i: number) => {
      stand(g, 40 + [-1.05, 1.05, -0.6, 0.6][i], [1.2, 1.2, 2.1, 2.1][i], PI + [0.5, -0.5, 0.25, -0.25][i], 0.9);
      g.armL.rotation.x = -2.6 * up;
    });
    w.stage.follow([40, 0, 0.5]); w.stage.look(mix3([40.6, 3.8, 8.0], [40.1, 3.4, 7.2], smooth(p)), [40, 1.2, 0.5], 0, 46);
    return [tag("Arjun", [40, 0.35, 0.1], 1, "#ffb060", 56)];
  } },
  { name: "loop", from: a(76), to: END, world: C, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.8, 2.2, 6.8], [0.6, 2.1, 6.4], smooth(p)), [0, 1.4, 0], 0, 45);
    return names();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q32-zinda-pakadna/vo.wav" worlds={worlds} shots={shots} flashes={[a(23)]} keywords={["Duryodhan", "Yudhishthir", "zinda", "Drona", "Arjun", "jua", "van", "Pandav", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(7)} /><Sfx name="whoosh" at={a(14)} /><Sfx name="clang" at={a(19)} volume={0.25} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(23)} volume={0.35} /><Sfx name="whoosh" at={a(30)} /><Sfx name="dhol" at={a(34)} volume={0.4} />
      <Sfx name="whoosh" at={a(39)} /><Sfx name="whoosh" at={a(45)} /><Sfx name="whoosh" at={a(54)} />
      <Sfx name="whoosh" at={a(66)} /><Sfx name="whoosh" at={a(76)} />
    </>}>
    <Big from={0} to={a(7)} text="Yudhishthir|*zinda kyun?*" size={100} />
    <Big from={a(7)} to={a(14)} text="Drona ka|*var*" size={110} />
    <Big from={a(14)} to={a(22)} text="*Zinda*|pakad laao" size={104} />
    <Big from={a(22)} to={n0} text="*Socho!*" size={120} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(23)} text="Socho!|*1*" size={130} />
    <Big from={a(23)} to={a(30)} text="Mare to|*Arjun ka gussa*" size={96} />
    <Big from={a(30)} to={a(34)} text="Par zinda|*mile to...*" size={104} />
    <Big from={a(34)} to={a(39)} text="Phir|*jua!*" size={130} />
    <Big from={a(39)} to={a(45)} text="Haare to|*phir van!*" size={110} />
    <Big from={a(45)} to={a(54)} text="Shart:|*Arjun door ho*" size={96} />
    <Big from={a(54)} to={a(62)} text="Drona ko var|*dena tha?*" size={90} />
    <Big from={a(62)} to={a(66)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(66)} to={a(76)} text="Kal: Arjun ko door karne|*ki kasam kisne khaayi?*" size={72} />
    <Big from={a(76)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
