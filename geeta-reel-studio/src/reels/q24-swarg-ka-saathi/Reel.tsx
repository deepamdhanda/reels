// 3D quiz reel: the Pandavas' last journey and the dog that stayed with Yudhishthira (Mahaprasthanika Parva). No deity is drawn, no gore.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q24-swarg-ka-saathi/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.3, 26);
const END = durationInFrames;

type Man = ReturnType<typeof person>;
const stand = (m: Man, pos: V3, ry = 0, s = 1) => { m.group.visible = true; m.group.userData.y = pos[1]; put(m.group, pos, ry, s); m.group.rotation.x = 0; m.legL.rotation.set(0, 0, 0); m.legR.rotation.set(0, 0, 0); m.armL.rotation.set(0, 0, 0); m.armR.rotation.set(0, 0, 0); };
/** Kneels. q = 0 standing .. 1 down. */
const sink = (m: Man, q: number, s: number) => { m.group.userData.y = -0.72 * s * q; m.group.position.y = m.group.userData.y; m.legL.rotation.set(-1.5 * q, -0.3 * q, 0); m.legR.rotation.set(-1.5 * q, 0.3 * q, 0); m.group.rotation.x = 0.12 * q; m.armL.rotation.x = m.armR.rotation.x = -0.5 * q; };
/** Lies down softly on their back in the snow. q = 0 standing .. 1 lying. */
const lie = (m: Man, q: number) => { m.group.rotation.x = -1.5708 * q; m.group.position.y = 0.34 * q; m.legL.rotation.x = m.legR.rotation.x = m.armL.rotation.x = m.armR.rotation.x = 0; };

/** A tan dog facing +z, feet at y = 0. */
const dog = () => {
  const g = new THREE.Group(), c = "#c97f35", d = "#8a5222", w = "#f6dcae";
  g.add(mesh([
    P(ball(0.3, 1), c, [0, 0.5, -0.05], [0, 0, 0], [0.85, 0.82, 1.45]), P(ball(0.22, 1), w, [0, 0.47, 0.24], [0, 0, 0], [0.9, 1, 0.9]),
    P(cyl(0.11, 0.16, 0.34, 7), c, [0, 0.7, 0.34], [0.6, 0, 0]), P(ball(0.21, 1), c, [0, 0.89, 0.46]), P(box(0.17, 0.13, 0.22), w, [0, 0.83, 0.67]), P(ball(0.05, 0), "#1a120c", [0, 0.87, 0.8]),
    P(ball(0.033, 0), "#1a120c", [-0.09, 0.94, 0.64]), P(ball(0.033, 0), "#1a120c", [0.09, 0.94, 0.64]),
    P(new THREE.ConeGeometry(0.08, 0.22, 4), d, [-0.14, 1.09, 0.42], [0, 0, 0.3]), P(new THREE.ConeGeometry(0.08, 0.22, 4), d, [0.14, 1.09, 0.42], [0, 0, -0.3]),
    P(torus(0.135, 0.028, 12, 5), "#c8371f", [0, 0.73, 0.37], [2.15, 0, 0]),
  ]));
  const legs = [[-0.15, 0.24], [0.15, 0.24], [-0.15, -0.34], [0.15, -0.34]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.42, z); l.add(mesh([P(cyl(0.065, 0.05, 0.4, 6), c, [0, -0.2, 0]), P(box(0.11, 0.06, 0.15), w, [0, -0.39, 0.03])])); g.add(l); return l; });
  const tail = new THREE.Group(); tail.position.set(0, 0.62, -0.42); tail.add(mesh([P(cyl(0.035, 0.07, 0.42, 6), c, [0, 0.18, -0.08], [-0.45, 0, 0])])); g.add(tail);
  return {
    group: g,
    set(pos: V3, ry: number, s: number, T: number, walking: boolean) { g.visible = true; put(g, pos, ry, s); legs.forEach((l, i) => (l.rotation.x = walking ? Math.sin(T * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 : 0)); tail.rotation.z = Math.sin(T * 9) * 0.45; },
  };
};

const mountain = (h: number, r: number, c: string) => mesh([P(new THREE.ConeGeometry(r, h, 7), c, [0, h / 2, 0]), P(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), "#f4f8ff", [0, h * 0.8, 0])], { shadow: false });
/** Falling snow. Returns a tick(T). */
const snow = (scene: THREE.Scene, seed: number) => {
  const r = rng(seed), flakes = new THREE.InstancedMesh(ball(0.028, 0), glow("#ffffff", 0.9), 260), o = new THREE.Object3D();
  const base = Array.from({ length: 260 }, () => [(r() - 0.5) * 18, r() * 9, -14 + r() * 24, 0.5 + r()]);
  flakes.frustumCulled = false; scene.add(flakes);
  return (T: number) => { base.forEach(([x, y, z, v], i) => { o.position.set(x + Math.sin(T + i) * 0.2, (((y - T * v * 0.8) % 9) + 9) % 9, z); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix); }); flakes.instanceMatrix.needsUpdate = true; };
};
const peaks = (S: ReturnType<typeof stage>, seed: number) => {
  const r = rng(seed);
  for (let i = 0; i < 16; i++) S.add(put(mountain(8 + r() * 9, 6 + r() * 4, i % 2 ? "#7b8db5" : "#64769f"), [-42 + i * 5.6 + r() * 3, -0.5, -32 - r() * 16], r() * 6));
};

// Walking order (Mahaprasthanika Parva 1): Yudhishthira, Bhima, Arjuna, the twins, Draupadi. The dog follows.
const LOOKS = [
  { cloth: "#f4ead2", top: "#d9822b", turban: "#f2b632", trim: "#c8371f" },
  { cloth: "#efe3c6", top: "#b3362a", turban: "#7a2418" },
  { cloth: "#efe3c6", top: "#2f6fb5", turban: "#1f4a80", bow: true },
  { cloth: "#efe3c6", top: "#3f8a4a", turban: "#2a6034" },
  { cloth: "#efe3c6", top: "#7a4a9a", turban: "#532f6c" },
  { woman: true, cloth: "#c2385a", top: "#8a2440" },
];
const SPOT: [number, number][] = [[-0.75, 2.0], [0.95, 0.4], [-0.55, -1.1], [1.0, -2.6], [-0.6, -4.1], [0.75, -5.6]];

const worlds: Worlds = {
  peak: () => {
    const S = stage({ sky: ["#1f4f94", "#6fa4dc", "#ffd9b0"], fog: ["#cdd9ee", 26, 80], sun: [-10, 16, 14], sunColor: "#ffe3bd", sunPower: 2.1, ambient: "#dfe8ff", groundLight: "#8592b0", ambientPower: 1.2, shadow: 14 });
    S.add(ground(200, 200, 70, ["#e3ebf7", "#d5e0f1", "#eef3fb", "#cbd8ec"], { bump: 0.12 }));
    peaks(S, 3);
    const r = rng(12); for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1; S.add(put(mountain(0.8 + r() * 1.8, 0.8 + r() * 1.2, "#6a789c"), [side * (4.5 + r() * 5), -0.1, 4 - r() * 22], r() * 6)); }
    const men = LOOKS.map((l) => person(l)); men.forEach((m) => S.add(m.group));
    const gada = mesh([P(cyl(0.035, 0.035, 0.8, 6), "#8a5530", [0, 0.2, 0.1]), P(ball(0.2, 1), "#f2b632", [0, 0.66, 0.1])]); men[1].hold.add(gada);
    const pup = dog(); S.add(pup.group);
    const mark = mesh([P(new THREE.TorusGeometry(0.34, 0.11, 8, 20, Math.PI * 1.45), "#ffd24a", [0, 0.55, 0], [0, 0, -Math.PI * 0.45]), P(cyl(0.11, 0.11, 0.3, 8), "#ffd24a", [0, 0.07, 0]), P(ball(0.14, 1), "#ffd24a", [0, -0.33, 0])], { shadow: false }); S.add(mark);
    const fall = snow(S.scene, 5);
    const reset = (T: number) => { fall(T); men.forEach((m) => (m.group.visible = false)); pup.group.visible = false; mark.visible = false; };
    return { stage: S, men, pup, mark, reset };
  },
  gate: () => {
    const S = stage({ sky: ["#3b3f8f", "#d9829a", "#ffe2a0"], fog: ["#f5cfa6", 30, 90], sun: [6, 18, 14], sunColor: "#ffe0a0", sunPower: 2.4, ambient: "#ffeccc", groundLight: "#9a86a0", ambientPower: 1.35, shadow: 14 });
    S.add(ground(200, 200, 60, ["#e8e0f0", "#ddd5ea", "#f3ecf6"], { bump: 0.1 }));
    peaks(S, 8);
    const car = mesh(chariotGeo("#f2b632", "#ff8a1f", undefined, "#b9774a")); S.add(car);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 2.4, 16, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, 8, -3.5); S.add(beam);
    const man = person(LOOKS[0]); S.add(man.group); const pup = dog(); S.add(pup.group);
    const fall = snow(S.scene, 9);
    return { stage: S, car, beam, man, pup, fall };
  },
  hall: () => {
    const S = stage({ sky: ["#2f74c0", "#8cc8ee", "#ffe8bc"], fog: ["#ecd9b0", 35, 110], sun: [-10, 20, 16], sunColor: "#fff0c8", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 16 });
    S.add(ground(200, 200, 60, ["#d2b075", "#c9a66a", "#dcbc82"], { bump: 0.06 }));
    S.add(mesh([
      P(box(4.2, 0.35, 2.6), "#f4ead8", [0, 0.18, 0]), ...[-1.8, 1.8].flatMap((x) => [P(cyl(0.2, 0.26, 4.6, 10), "#e0a52c", [x, 2.6, 0]), P(ball(0.3, 1), "#ffd35c", [x, 5.0, 0])]),
      P(box(4.2, 0.4, 0.5), "#c2383a", [0, 4.7, 0]), ...[-1.4, -0.7, 0, 0.7, 1.4].map((x) => P(new THREE.ConeGeometry(0.28, 0.55, 4), "#ff8a1f", [x, 4.25, 0], [Math.PI, 0, 0])),
      P(box(1.5, 0.45, 0.8), "#8a3b20", [0, 0.57, 0.3]), P(new THREE.TorusGeometry(1.15, 0.1, 6, 24, Math.PI), "#8a5530", [0, 0.95, 0.3]), P(cyl(0.015, 0.015, 2.3, 4), "#f5ecd2", [0, 0.95, 0.3], [0, 0, Math.PI / 2]),
    ]));
    const bride = person(LOOKS[5]); S.add(bride.group); put(bride.group, [-1.0, 0.35, 0.7], 0.2, 1.25);
    return { stage: S, bride };
  },
};

const tag = (text: string, at: V3, show: number, size = 60, color = "#ffe08a") => ({ text, at, show, size, color });
const show = (T: number, n: number) => ramp(T * 30, a(n) - 3, a(n) + 4);
const S0 = 1.25; // size of the walkers

/** Everyone walking forward; those in falls[] stop and sit at that word. */
const march = (w: any, T: number, falls: (number | null)[], walkDog = true) => {
  w.men.forEach((m: Man, i: number) => {
    const [x, z] = SPOT[i], fallAt = falls[i], f = T * 30;
    const stop = fallAt === null ? T : Math.min(T, a(fallAt) / 30);
    stand(m, [x, 0, z + (stop - a(28) / 30) * 0.7], 0, S0); m.walk(stop * 6 + i, 0.4);
    if (fallAt !== null) { const q = ramp(f, a(fallAt), a(fallAt) + 14); if (q > 0) lie(m, q); }
  });
  const lead = w.men[0].group.position;
  w.pup.set([lead.x + 1.0, 0, lead.z + 0.3], 0, 1.3, T, walkDog);
  return lead.z;
};
const NONE = [null, null, null, null, null, null];
const FALLS = [null, 36, 34, 33, 32, 29];

const shots: Shot[] = [
  // Frame 0: Yudhishthira climbing, a big question mark where the companion will be.
  { name: "hook", from: 0, to: a(7), world: "peak", draw: (w, s, p, T) => {
    w.reset(T);
    [1, 2, 3, 4, 5].forEach((i) => { const m = w.men[i]; stand(m, [[0, 1.5, -1.5, 0.9, -0.7, 0.3][i], 0, -2.5 - i * 1.3 + T * 0.3], 0, S0); m.walk(T * 6 + i, 0.4); });
    const h = w.men[0]; stand(h, [-0.55, 0, 1 + T * 0.3], 0.1, 1.45); h.walk(T * 6, 0.45);
    w.mark.visible = true; put(w.mark, [0.75, 1.35 + Math.sin(T * 4) * 0.08, 1 + T * 0.3], Math.sin(T * 2.5) * 0.35, 1.25);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.9, 2.7, 10.2], [-0.1, 2.5, 9.2], smooth(p)), [0, 1.75, 0.5], 0, 44);
  } },
  { name: "who", from: a(7), to: a(12), world: "peak", draw: (w, s, p, T) => {
    w.reset(T);
    const h = w.men[0]; stand(h, [-0.65, 0, 2], 0.25, 1.45); h.walk(T * 6, 0.45);
    w.mark.visible = true; put(w.mark, [0.65, 1.1 + Math.sin(T * 4) * 0.08, 2], Math.sin(T * 2.5) * 0.35, 1.4);
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([-2.0, 2.0, 8.4], [-0.6, 2.2, 7.8], smooth(p)), [0, 1.95, 2], 0, 44);
    return [tag("Yudhishthir", [-0.65, 2.85, 2], show(T, 7), 50)];
  } },
  { name: "options", from: a(12), to: a(20), world: "peak", draw: (w, s, p, T) => {
    w.reset(T);
    const b = w.men[1], ar = w.men[2];
    stand(b, [-1.25, 0, 0], 0.15, 1.4); b.armR.rotation.x = -0.5; stand(ar, [0.1, 0, 0], 0, 1.4);
    w.pup.set([1.3, 0, 0.3], -0.35, 1.45, T, false);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.9, 2.3, 10.2], [0.7, 2.2, 9.4], smooth(p)), [0, 1.45, 0], 0, 44);
    return [tag("A) Bheem", [-1.25, 3.05, 0], show(T, 12)), tag("B) Arjun", [0.15, 3.6, 0], show(T, 14)), tag("C) Kutta", [1.3, 2.05, 0.3], show(T, 17))];
  } },
  { name: "journey", from: a(20), to: a(28), world: "peak", draw: (w, s, p, T) => {
    w.reset(T); march(w, T, NONE);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([-4.6, 5.6, 11.0], [-1.8, 4.6, 11.6], smooth(p)), [0.1, 0.9, -1.0], 0, 46);
  } },
  { name: "falls", from: a(28), to: a(37), world: "peak", draw: (w, s, p, T) => {
    w.reset(T); march(w, T, FALLS);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([4.4, 10.4, 13.0], [3.0, 9.8, 14.0], smooth(p)), [0.1, 0.6, -1.0], 0, 46);
    const names = ["", "Bheem", "Arjun", "Nakul", "Sahadev", "Draupadi"];
    return [1, 2, 3, 4, 5].map((i) => { const q = w.men[i].group.position; return tag(names[i], [q.x, q.y > 0.2 ? 0.9 : 2.3, q.y > 0.2 ? q.z - 1.0 : q.z], show(T, FALLS[i]!), 44, "#ffffff"); });
  } },
  { name: "dog-walks", from: a(37), to: a(41), world: "peak", draw: (w, s, p, T) => {
    w.reset(T); const z = march(w, T, FALLS);
    w.stage.follow([0, 0, z]); w.stage.look(mix3([2.6, 2.6, z + 7.4], [1.4, 1.9, z + 6.4], smooth(p)), [-0.1, 1.1, z], 0, 44);
  } },
  { name: "answer", from: a(41), to: a(43), world: "peak", draw: (w, s, p, T) => {
    w.reset(T); const hop = Math.abs(Math.sin(s * 8)) * 0.25 * Math.max(0, 1 - s);
    w.pup.set([0, hop, 3], 0, 1.9, T, false);
    w.stage.follow([0, 0, 3]); w.stage.look(mix3([1.6, 2.0, 9.6], [0.9, 1.8, 8.4], smooth(p)), [0, 1.35, 3], 0, 44);
  } },
  { name: "chariot", from: a(43), to: a(49), world: "gate", draw: (w, s, p, T) => {
    w.fall(T); put(w.car, [1.2, lerp(3.2, 0.2, ramp(s, 0, 0.8)), -5.5], -0.65, 1.1);
    stand(w.man, [-1.0, 0, 1.4], 2.7, 1.25); w.pup.set([0.3, 0, 1.6], 2.9, 1.15, T, false);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([-1.2, 3.6, 12.6], [0.2, 3.2, 11.8], smooth(p)), [0, 1.8, -1], 0, 46);
  } },
  // "but Yudhishthira said": they stay with the dog, the chariot waits behind.
  { name: "stay", from: a(49), to: a(55), world: "gate", draw: (w, s, p, T) => {
    w.fall(T); put(w.car, [1.3, 0.2, -5.5], -0.65, 1.1);
    const kneel = ramp(T * 30, a(49), a(49) + 18);
    stand(w.man, [-0.65, 0, 1.2], 0.55, 1.35); sink(w.man, kneel * 0.75, 1.35); w.man.armL.rotation.x = -0.9 * kneel; w.man.armL.rotation.z = 0.15 * kneel;
    w.pup.set([0.55, 0, 1.7], -0.6, 1.45, T, false);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.6, 2.6, 9.8], [-0.4, 2.0, 8.4], smooth(p)), [0, 1.25, 0.8], 0, 44);
  } },
  { name: "yesterday", from: a(55), to: a(59), world: "hall", draw: (w, s, p, T) => {
    w.bride.idle(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.0, 3.4, 15.0], [0.6, 3.0, 13.6], smooth(p)), [0, 2.8, 0], 0, 44);
  } },
  { name: "ask", from: a(59), to: END, world: "peak", draw: (w, s, p, T) => {
    w.reset(T); w.pup.set([0.55, 0, 3], -0.3, 1.7, T, false);
    const h = w.men[0]; stand(h, [-0.85, 0, 2.2], 0.35, 1.45);
    w.stage.follow([0, 0, 2]); w.stage.look(mix3([-1.4, 3.3, 12.2], [0.3, 3.0, 11.0], smooth(p)), [0, 2.2, 2.6], 0, 44);
    return [tag("A) Dharmdev", [0, 3.8, 3], show(T, 67)), tag("B) Vayudev", [0, 3.27, 3], show(T, 68)), tag("C) Agnidev", [0, 2.74, 3], show(T, 70))];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q24-swarg-ka-saathi/vo.wav" worlds={worlds} shots={shots} flashes={[a(41)]} keywords={["do", "kutta", "Draupadi", "C", "Jawab", "Panchal", "kutte", "swarg", "Dharmdev", "Vayudev", "Agnidev"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="dhol" at={a(12)} /><Sfx name="dhol" at={a(14)} /><Sfx name="dhol" at={a(17)} /><Sfx name="whoosh" at={a(20)} />
      <Sfx name="boom" at={a(29)} volume={0.25} /><Sfx name="boom" at={a(32)} volume={0.25} /><Sfx name="boom" at={a(33)} volume={0.25} /><Sfx name="boom" at={a(34)} volume={0.25} /><Sfx name="boom" at={a(36)} volume={0.25} />
      <Sfx name="riser" at={a(39)} volume={0.35} /><Sfx name="clang" at={a(41)} volume={0.4} /><Sfx name="shankh" at={a(43)} volume={0.25} /><Sfx name="whoosh" at={a(55)} /><Sfx name="whoosh" at={a(59)} />
    </>}>
    <Big from={0} to={a(7)} text="7 nikle,|*sirf 2 chale!*" size={112} />
    <Big from={a(7)} to={a(12)} text="Doosra *kaun?*" size={110} />
    <Big from={a(12)} to={a(20)} text="Socho: *A, B ya C?*" size={96} />
    <Big from={a(20)} to={a(28)} text="7 yatri,|*ek pahaad*" size={104} />
    <Big from={a(28)} to={a(37)} text="Ek-ek karke|*gir gaye*" size={104} />
    <Big from={a(37)} to={a(41)} text="Par *kutta*|chalta raha!" size={104} />
    <Big from={a(41)} to={a(43)} text="Jawab: *C!*" size={130} />
    <Big from={a(43)} to={a(49)} text="Indra ka *rath*" size={100} />
    <Big from={a(49)} to={a(55)} text="Kutte bina|*swarg nahi!*" size={108} />
    <Big from={a(55)} to={a(59)} text="Kal ka jawab:|*PANCHAL*" size={104} />
    <Big from={a(59)} to={END} text="Woh kutta asal mein|*kaun tha?*" size={88} />
  </WorldReel>
);
