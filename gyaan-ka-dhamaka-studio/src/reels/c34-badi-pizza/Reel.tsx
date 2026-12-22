// 3D puzzle reel c34: one 18 inch pizza has more pizza than two 12 inch ones (81 vs 72, each times pi).
// Pizza world: 3 units = 9 inches, so the sizes are to scale. The grid world counts radius x radius as blocks.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c34-badi-pizza/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(0.9, 28);
const END = durationInFrames;
const REVEAL = a(19), COUNT_AT = REVEAL - 150;

const pizza = (R: number, seed: number) => {
  const r = rng(seed), g = new THREE.Group();
  const parts = [
    P(cyl(R, R * 0.97, 0.22, 48), "#e3a250", [0, 0.11, 0]),
    P(torus(R - 0.17, 0.2, 48, 8), "#c9772c", [0, 0.24, 0], [Math.PI / 2, 0, 0]),
    P(cyl(R - 0.28, R - 0.28, 0.06, 48), "#c93a22", [0, 0.24, 0]),
    P(cyl(R - 0.42, R - 0.42, 0.06, 40), "#ffcf4a", [0, 0.28, 0]),
  ];
  const n = Math.round(R * R * 2.2);
  for (let i = 0; i < n; i++) {
    const rad = (R - 0.75) * Math.sqrt((i + 0.5) / n), an = i * 2.39996 + r() * 0.3, x = Math.cos(an) * rad, z = Math.sin(an) * rad;
    if (i % 3 === 2) parts.push(P(torus(0.16, 0.05, 7, 4), "#3f9a3a", [x, 0.34, z], [Math.PI / 2, 0, r() * 6]));
    else if (i % 7 === 3) parts.push(P(ball(0.11, 0), "#2a1f2e", [x, 0.34, z], [0, 0, 0], [1, 0.6, 1]));
    else parts.push(P(cyl(0.29, 0.29, 0.07, 12), "#b52a1e", [x, 0.33, z]), P(ball(0.04, 0), "#e8705a", [x + 0.08, 0.37, z - 0.05]));
  }
  g.add(mesh(parts));
  return g;
};

/** A round wooden board under a pizza. */
const board = (R: number) => mesh([P(cyl(R + 0.25, R + 0.25, 0.14, 48), "#8a5428", [0, -0.07, 0])]);

const worlds: Worlds = {
  table: () => {
    const S = stage({ sky: ["#3a1430", "#a23a3a", "#ffb457"], sun: [-9, 18, 9], sunColor: "#fff3d6", sunPower: 2.5, ambient: "#fff3dd", groundLight: "#8a5a4a", ambientPower: 1.6, shadow: 10 });
    const cloth: THREE.BufferGeometry[] = [];
    for (let i = -14; i < 14; i++) for (let k = -16; k < 14; k++) cloth.push(P(box(1.5, 0.1, 1.5), (i + k) & 1 ? "#d8403a" : "#fbeedb", [i * 1.5 + 0.75, -0.2, k * 1.5 + 0.75]));
    S.add(mesh(cloth));
    const make = (R: number, seed: number) => { const g = new THREE.Group(); const top = pizza(R, seed); g.add(board(R), top); S.add(g); return { g, top }; };
    const big = make(3, 3), s1 = make(2, 8), s2 = make(2, 12);
    const radius = new THREE.Group();
    radius.add(mesh(P(box(3, 0.09, 0.16), "#ffffff", [1.5, 0, 0]), { material: glow("#ffffff"), shadow: false }), mesh(P(ball(0.22, 1), "#ffffff"), { material: glow("#ffffff"), shadow: false }), mesh(P(ball(0.22, 1), "#ffffff", [3, 0, 0]), { material: glow("#ffffff"), shadow: false }));
    S.add(radius);
    const eater = person({ cloth: "#2d4a8a", top: "#ffd21f", hair: "#1d120c" }); eater.group.scale.setScalar(3.4); S.add(eater.group);
    /** everything back to its home place */
    const set = (T: number) => {
      big.g.visible = s1.g.visible = s2.g.visible = true; radius.visible = eater.group.visible = false;
      put(big.g, [0, 0, -2.9]); put(s1.g, [-2.08, 0, 2.3]); put(s2.g, [2.08, 0, 2.3]);
      big.top.rotation.y = T * 0.25; s1.top.rotation.y = -T * 0.3; s2.top.rotation.y = -T * 0.3 + 1;
      eater.group.position.set(0, -2.6, -8); eater.idle(T);
    };
    return { stage: S, big, s1, s2, radius, eater, set };
  },
  grid: () => {
    const S = stage({ sky: ["#101c4a", "#253f86", "#4b6fb0"], sun: [-7, 16, 8], sunPower: 2.4, ambient: "#eef4ff", groundLight: "#6a5a70", ambientPower: 1.7, shadow: 9 });
    S.add(mesh(P(box(60, 0.2, 60), "#27335c", [0, -0.35, 0])));
    const U = 0.66;
    const block = (c: string) => () => { const m = mesh([P(box(U - 0.08, 0.34, U - 0.08), c, [0, 0.17, 0]), P(cyl(0.14, 0.14, 0.05, 10), "#b52a1e", [0, 0.36, 0])]); S.add(m); return m; };
    const nine = Array.from({ length: 81 }, block("#ffcf4a"));
    const six = [Array.from({ length: 36 }, block("#ff9a2a")), Array.from({ length: 36 }, block("#7ed957"))];
    const holes = Array.from({ length: 9 }, () => { const m = mesh(P(box(U - 0.1, 0.12, U - 0.1), "#ff3d5a", [0, 0.06, 0]), { material: glow("#ff3d5a"), shadow: false }); S.add(m); return m; });
    const cell9 = (i: number): V3 => [((i % 9) - 4) * U, 0, (Math.floor(i / 9) - 4) * U];
    const cell6 = (g: number, i: number): V3 => [((i % 6) - 2.5) * U * 0.98 + (g ? 2.12 : -2.12), 0, (Math.floor(i / 6) - 2.5) * U];
    // the cells of the 9 x 9 square: the first 6 x 6 block, then everything left over
    const first: number[] = [], rest: number[] = [];
    for (let i = 0; i < 81; i++) (i % 9 < 6 && i < 54 ? first : rest).push(i);
    const hide = () => { [...nine, ...six[0], ...six[1], ...holes].forEach((m) => { m.visible = false; }); };
    return { stage: S, nine, six, holes, cell9, cell6, first, rest, hide };
  },
  yard: () => {
    const S = stage({ sky: ["#1b6fd0", "#72c2f2", "#ffe9bd"], fog: ["#f1e2bb", 40, 120], sun: [-8, 18, 12], sunColor: "#fff3d6", sunPower: 2.7, ambient: "#fff3dd", groundLight: "#8a7a50", ambientPower: 1.6, shadow: 10 });
    S.add(ground(200, 200, 70, ["#d9b473", "#d2ac6a", "#e0bd7e"], { bump: 0.05 }));
    const r = rng(9);
    for (let i = 0; i < 40; i++) { const an = r() * 6.28, d = 26 + r() * 30; S.add(put(mesh(treeGeo(i), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1.6 + r() * 1.6)); }
    // weighing platform and one giant watermelon
    S.add(mesh([P(box(4.4, 0.35, 3.6), "#8c96a8", [0, 0.18, 0]), P(box(4.6, 0.12, 3.8), "#4a5266", [0, 0.06, 0])]));
    const melon = new THREE.Group(); melon.position.set(0, 2.05, 0); S.add(melon);
    melon.add(mesh([P(ball(1.7, 3), "#2f8a3a", [0, 0, 0], [0, 0, 0], [1.15, 1, 1]), ...Array.from({ length: 9 }, (_, i) => P(torus(1.69, 0.07, 36, 4), "#14592a", [0, 0, 0], [0, (i / 9) * Math.PI, 0], [1.15, 1, 1])), P(cyl(0.07, 0.1, 0.4, 6), "#6b4423", [0, 1.8, 0], [0, 0, 0.5])]));
    const sun = mesh(P(ball(1.3, 2), "#ffd21f"), { material: glow("#ffd21f"), shadow: false }); S.add(sun);
    const drops = Array.from({ length: 26 }, (_, i) => { const m = mesh(P(ball(0.13, 1), "#5bd0ff", [0, 0, 0], [0, 0, 0], [0.8, 1.3, 0.8]), { material: glow("#5bd0ff"), shadow: false }); S.add(m); return { m, an: i * 2.39996, o: r(), d: 1.5 + r() * 0.9 }; });
    const man = person({ cloth: "#efe3c6", top: "#d9822b", turban: "#a83224" }); man.group.scale.setScalar(1.35); S.add(man.group);
    const set = (T: number, dry: number) => {
      sun.position.set(-2.4, 6.4, -5); sun.scale.setScalar(1 + Math.sin(T * 4) * 0.05 + dry * 0.25);
      drops.forEach((q) => { const p = (T * 0.6 + q.o) % 1; q.m.visible = dry > 0.05; q.m.position.set(Math.cos(q.an) * q.d * (1 + p * 0.2), 2.2 + p * 3, Math.sin(q.an) * q.d * 0.7); q.m.scale.setScalar(Math.max(0.01, (1 - p) * dry)); });
      put(man.group, [2.4, 0, 1.6], -0.6, 1.35); man.idle(T); man.armL.rotation.z = -0.5 - Math.sin(T * 3) * 0.15;
    };
    return { stage: S, melon, set };
  },
};

/** Looks down on the table from the front. */
const over = (w: any, x: number, z: number, dist: number, yaw = 0, pitch = 1.05) => w.stage.orbit([x, 0, z], dist, yaw, pitch, 42);
const sizes = (show: number) => [
  { text: "18 inch × 1", at: [0, 1.0, -2.9] as V3, show, size: 60, color: "#fff" },
  { text: "12 inch × 2", at: [0, 0.8, 0.55] as V3, show, size: 60, color: "#ffd21f" },
];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(3), world: "table", draw: (w, s, p, T) => {
    w.set(T); over(w, 0, -1.7, lerp(24.5, 23, smooth(p)), lerp(-0.12, 0, p)); return sizes(1);
  } },
  { name: "one", from: a(3), to: a(7), world: "table", draw: (w, s, p, T) => {
    w.set(T); w.s1.g.visible = w.s2.g.visible = false; w.big.g.position.y = 0.15 * Math.sin(Math.min(1, s * 2) * Math.PI);
    over(w, 0, -3.3, lerp(19, 17.5, smooth(p)), lerp(0.25, -0.1, p), 0.9);
    return [{ text: "18 inch × 1", at: [0, 0.6, -0.4], show: ramp(s, 0.1, 0.35), size: 66, color: "#fff" }];
  } },
  { name: "two", from: a(7), to: a(12), world: "table", draw: (w, s, p, T) => {
    w.set(T); w.big.g.visible = false;
    over(w, 0, 2.3, lerp(23, 21.5, smooth(p)), lerp(-0.2, 0.1, p), 0.9);
    return [{ text: "12 inch × 2", at: [0, 0.6, 5.2], show: ramp(s, 0.1, 0.35), size: 66, color: "#ffd21f" }];
  } },
  { name: "dare", from: a(12), to: COUNT_AT, world: "table", draw: (w, s, p, T) => {
    w.set(T); w.eater.group.visible = true; w.stage.look(mix3([3.5, 12, 20], [1.5, 13, 20.5], smooth(p)), [0, 0.6, -2], 0, 42);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "table", draw: (w, s, p, T) => {
    w.set(T); over(w, 0, -0.3, lerp(25, 23, p), lerp(0.35, -0.2, smooth(p)), 0.98);
  } },
  { name: "win", from: REVEAL, to: a(22), world: "table", draw: (w, s, p, T) => {
    w.set(T); const k = ramp(s, 0, 0.5); w.big.g.position.set(0, k * 1.4, -2.9); w.big.top.rotation.y = T * 1.6; w.s1.g.position.x = -2.08 - k * 0.8; w.s2.g.position.x = 2.08 + k * 0.8;
    over(w, 0, -1.6, lerp(21, 19, smooth(p)), 0, 0.85);
    return [{ text: "zyaada pizza!", at: [0, 1.6, 0.4], show: ramp(s, 0.25, 0.5), size: 60, color: "#ffd21f" }];
  } },
  { name: "radius", from: a(22), to: a(28), world: "table", draw: (w, s, p, T) => {
    w.set(T); w.s1.g.visible = w.s2.g.visible = false; w.big.top.rotation.y = 0; w.radius.visible = true; w.radius.position.set(0, 0.75, -2.9); const an = lerp(-0.2, 1.25, smooth(p)); w.radius.rotation.y = -an;
    over(w, 0, -3.5, lerp(19, 17.5, smooth(p)), 0, 1.3);
    return [{ text: "radius 9 inch", at: [Math.cos(an) * 1.7, 1.2, -2.9 + Math.sin(an) * 1.7], show: ramp(s, 0.2, 0.45), size: 52, color: "#ffd21f" }];
  } },
  { name: "nine", from: a(28), to: a(32), world: "grid", draw: (w, s, p, T) => {
    w.hide(); const n = 18 + ramp(p, 0, 0.7) * 63;
    w.nine.forEach((m: THREE.Mesh, i: number) => { const k = Math.min(1, Math.max(0, n - i)); m.visible = k > 0; m.position.set(...(w.cell9(i) as V3)); m.position.y = (1 - k) * 1.5; });
    w.stage.look(mix3([-2, 16.5, 9], [0, 17, 7.5], smooth(p)), [0, 0, 0], 0, 42);
    return [{ text: `${Math.round(n)} tukde`, at: [0, 0.5, -3.7], show: 1, size: 60, color: "#ffd21f" }];
  } },
  { name: "sixes", from: a(32), to: a(35), world: "grid", draw: (w, s, p, T) => {
    w.hide();
    w.six.forEach((list: THREE.Mesh[], g: number) => list.forEach((m, i) => { const k = ramp(s + 0.2, g * 0.25 + i * 0.008, g * 0.25 + i * 0.008 + 0.2); m.visible = k > 0.01; m.position.set(...(w.cell6(g, i) as V3)); m.position.y = (1 - k) * 1.5; }));
    w.stage.look(mix3([1.2, 19, 9], [0, 19.5, 8], smooth(p)), [0, 0, 0], 0, 42);
    return [0, 1].map((g) => ({ text: "6 × 6 = 36", at: [g ? 2.12 : -2.12, 0.5, 2.6] as V3, show: ramp(s, g * 0.25 + 0.2, g * 0.25 + 0.45), size: 42, color: g ? "#a8ff80" : "#ffc070" }));
  } },
  { name: "fill", from: a(35), to: a(38), world: "grid", draw: (w, s, p, T) => {
    w.hide();
    w.six.forEach((list: THREE.Mesh[], g: number) => list.forEach((m, i) => { const cell = g ? w.rest[i] : w.first[i]; const k = ramp(s, i * 0.006 + g * 0.25, i * 0.006 + g * 0.25 + 0.45); m.visible = true; m.position.set(...mix3(w.cell6(g, i), w.cell9(cell), k)); m.position.y = Math.sin(k * Math.PI) * 1.2; }));
    const gap = ramp(s, 0.85, 1.1);
    w.holes.forEach((m: THREE.Mesh, i: number) => { m.visible = gap > 0.01; m.position.set(...(w.cell9(w.rest[36 + i]) as V3)); m.scale.setScalar(gap * (1 + 0.08 * Math.sin(T * 12))); });
    w.stage.look(mix3([0, 19.5, 8], [1.2, 17.5, 8.5], smooth(p)), [0, 0, 0], 0, 42);
    return [{ text: "9 tukde kam!", at: [0, 0.8, -3.7], show: gap, size: 60, color: "#ff8095" }];
  } },
  { name: "kal", from: a(38), to: a(44), world: "table", draw: (w, s, p, T) => {
    w.set(T); over(w, 0, -0.5, lerp(27, 25, smooth(p)), lerp(-0.4, -0.15, p), 0.8);
  } },
  { name: "melon", from: a(44), to: a(53), world: "yard", draw: (w, s, p, T) => {
    w.set(T, 0); w.melon.rotation.y = T * 0.4;
    w.stage.look(mix3([-3.5, 4.4, 17], [-1.2, 3.8, 15.5], smooth(p)), [0.3, 2.4, 0], 0, 42);
    return [{ text: "100 kg", at: [0, 0.25, 2.0], show: ramp(s, 0.7, 0.95), size: 72, color: "#fff" }, { text: "99% paani", at: [0, 2.1, 1.9], show: ramp(s, 1.7, 1.95), size: 56, color: "#8fe0ff" }];
  } },
  { name: "dry", from: a(53), to: a(59), world: "yard", draw: (w, s, p, T) => {
    w.set(T, ramp(s, 0, 0.4)); w.melon.rotation.y = T * 0.4;
    w.stage.look(mix3([3.0, 2.6, 15], [1.6, 3.0, 16], smooth(p)), [-0.2, 2.8, 0], 0, 42);
    return [{ text: "98% paani", at: [0, 2.1, 1.9], show: ramp(s, 0.3, 0.6), size: 64, color: "#8fe0ff" }];
  } },
  { name: "ask", from: a(59), to: END, world: "yard", draw: (w, s, p, T) => {
    w.set(T, 0.7); w.melon.rotation.y = T * 0.4;
    w.stage.look(mix3([-0.8, 7.5, 15], [0.4, 6.5, 14], smooth(p)), [0.2, 2.0, 0], 0, 42);
    return [{ text: "? kg", at: [0, 0.25, 2.0], show: 1, size: 96, color: "#ffd21f" }, { text: "98% paani", at: [0, 2.1, 1.9], show: 1, size: 52, color: "#8fe0ff" }];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}><div style={{ width: "100%", display: "flex", justifyContent: "center" }}>{children}</div></div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c34-badi-pizza/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["pizza", "percent", "badi", "Radius", "radius", "ikyasi", "bahattar", "tarbooz", "kilo"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(3)} /><Sfx name="whoosh" at={a(7)} /><Sfx name="boom" at={a(12)} volume={0.35} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} /><Sfx name="whoosh" at={a(22)} /><Sfx name="clang" at={a(31)} volume={0.35} /><Sfx name="whoosh" at={a(32)} /><Sfx name="whoosh" at={a(35)} /><Sfx name="dhol" at={a(38)} /><Sfx name="whoosh" at={a(44)} /><Sfx name="riser" at={a(59) - 20} volume={0.3} />
    </>}>
    <Big from={0} to={a(3)} text="Zyaada *pizza*|kismein?" size={128} />
    <Big from={a(3)} to={a(7)} text="*Ek* badi?" size={120} />
    <Big from={a(7)} to={a(12)} text="Ya *do* chhoti?" size={112} />
    <Big from={a(12)} to={COUNT_AT} text="Sirf *2%* log|sahi bolte hain!" size={96} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={420}><Countdown at={COUNT_AT} size={260} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1190}><CommentBanner at={COUNT_AT} text="1 badi ya 2 chhoti?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(22)} text="*EK BADI!*" size={140} />
    <Big from={a(22)} to={a(28)} text="Radius ×|*radius*" size={112} />
    <Big from={a(28)} to={a(32)} text="Badi:|9 × 9 = *81*" size={108} />
    <Big from={a(32)} to={a(38)} text="Do chhoti:|36 + 36 = *72*" size={100} />
    <Slot name="kal-card" from={a(38)} to={a(44)} top={560}><AnswerCard at={a(38)} label="Kal ka jawab" answer="C) Utna hi" why="Football ho ya Dharti: gap 16 cm" /></Slot>
    <Big from={a(44)} to={a(53)} text="*100 kg* tarbooz|99% paani" size={96} />
    <Big from={a(53)} to={a(59)} text="Dhoop ke baad|*98%* paani" size={96} />
    <Big from={a(59)} to={END} text="Ab *kitne kilo?*" size={108} />
  </WorldReel>
);
