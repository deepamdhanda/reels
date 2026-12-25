// 3D explainer: why railway tracks sit on crushed stones (load spreading, interlock, drainage).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { coachGeo, engineGeo, hillGeo } from "../../world3d/city";
import { at as put, ball, box, clamp, crowd, cyl, glow, ground, join, lerp, mesh, mix3, P, puffs, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c42-patri-patthar/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.35);
export const durationInFrames = t.duration(1.0, 24);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;
const GREYS = ["#a59c90", "#8d857b", "#b8ada0", "#7b746c"];

const sharpStone = (c: string) => join([P(new THREE.DodecahedronGeometry(1, 0), c, [0, 0, 0], [0.3, 0.5, 0.2], [1.15, 0.75, 0.9])]);

/** Heap of stones on both sides and under the track. k = 1 present, 0 gone. */
const bed = (S: any, len: number) => {
  const N = 900, groups = GREYS.map((c, g) => {
    const r = rng(11 + g), m = crowd(sharpStone(c), N, false); m.mesh.receiveShadow = true; S.add(m.mesh);
    const list = Array.from({ length: N }, () => { const y = r() * 0.34, half = 2.25 - y * 1.6; return { x: (r() - 0.5) * 2 * half, y: y + 0.03, z: (r() - 0.5) * len, ry: r() * 6.28, s: 0.11 + r() * 0.07, side: r() }; });
    return { m, list };
  });
  return (k: number) => groups.forEach(({ m, list }) => { m.mesh.visible = k > 0.001; list.forEach((q, i) => { const out = (1 - k) * (1 - k); m.set(i, q.x + Math.sign(q.x || 1) * out * (2 + q.side * 3), q.y + Math.sin((1 - k) * PI) * (0.6 + q.side * 1.6), q.z, q.ry + (1 - k) * 5, q.s * Math.min(1, k * 2.5), (1 - k) * 4); }); });
};

const track = (len: number) => {
  const g = new THREE.Group();
  const n = Math.floor(len / 0.75);
  g.add(mesh([...Array.from({ length: n }, (_, i) => P(box(3, 0.16, 0.34), "#7a5236", [0, 0.08, -len / 2 + i * 0.75])), ...[-0.86, 0.86].flatMap((x) => [P(box(0.14, 0.08, len), "#e3e9ef", [x, 0.3, 0]), P(box(0.07, 0.12, len), "#8a5a48", [x, 0.22, 0]), P(box(0.24, 0.05, len), "#8a5a48", [x, 0.185, 0])])]));
  return g;
};

const RAIL = 0.34; // rail top above the bottom of the sleepers
const worlds: Worlds = {
  line: () => {
    const S = stage({ sky: ["#1b5fb0", "#66b2ea", "#ffe9bd"], fog: ["#e3e2c8", 40, 140], sun: [-12, 20, 14], sunColor: "#fff0cc", sunPower: 2.8, ambient: "#eef7ff", groundLight: "#8a7a58", ambientPower: 1.6, shadow: 14 });
    S.add(ground(300, 300, 60, ["#86ad4e", "#7aa346", "#93b85a"], { bump: 0.05, height: (x) => (Math.abs(x) < 7 ? -0.5 : 0) }));
    S.add(mesh([P(box(9, 0.5, 150), "#7a4f30", [0, -0.28, 0])]));
    const stones = bed(S, 40);
    const far = mesh([P(box(3.4, 0.34, 55), "#948b80", [0, 0.17, -47.5]), P(box(3.4, 0.34, 55), "#948b80", [0, 0.17, 47.5])], { shadow: false }); S.add(far);
    const tr = track(90); S.add(tr);
    const train = new THREE.Group(), eng = mesh(engineGeo()), c1 = mesh(coachGeo("#2f5fae")), c2 = mesh(coachGeo("#c8542f")); c1.position.z = -13; c2.position.z = -26; train.add(eng, c1, c2); S.add(train);
    const r = rng(9); for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1; S.add(put(mesh(treeGeo(i, i % 3 ? "#3f8f3f" : "#5aa048")), [side * (8 + r() * 22), 0, 30 - r() * 90], r() * 6, 0.9 + r() * 0.7)); }
    for (let i = 0; i < 10; i++) S.add(put(mesh(hillGeo(i, i % 2 ? "#5b9a4c" : "#6dab58"), { shadow: false }), [(i - 4.5) * 26, 0, -125], i, 2));
    const mud = puffs(24, "#8a5a34", { spread: 2.4, rise: 1.1, size: 0.24, life: 0.8, opacity: 0.95 }); S.add(mud.group);
    /** k = stones present, sink = how far the track has gone into the mud, z = front of the engine */
    const set = (k: number, sink: number, z: number, T: number) => {
      stones(k); far.visible = k > 0.999; const y = lerp(0.0, 0.3, k) - sink; tr.position.y = y; train.position.set(0, y + RAIL, z - 6.4); train.rotation.z = sink * 0.14 + (sink > 0.05 ? Math.sin(T * 9) * 0.012 : 0); mud.group.visible = sink > 0.05; mud.group.position.set(0, 0, z - 1); mud.tick(T, clamp(sink * 2.5));
    };
    return { stage: S, set, train };
  },
  cut: () => {
    const S = stage({ sky: ["#12306b", "#2f6fbf", "#9bd6f0"], fog: ["#7ab8dc", 30, 80], sun: [-6, 10, 12], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#eaf4ff", groundLight: "#8a6a50", ambientPower: 1.8, shadow: 8 });
    S.add(mesh([P(box(16, 6, 1.6), "#8a5a38", [0, -3, -0.2]), P(box(16, 0.22, 1.7), "#a87347", [0, -0.05, -0.2])]));
    const r = rng(21);
    GREYS.forEach((c, g) => { const parts: THREE.BufferGeometry[] = []; for (let i = 0; i < 80; i++) { const y = 0.14 + r() * 1.05, half = 2.55 - y * 0.85, s = 0.14 + r() * 0.08; parts.push(P(sharpStone(c), c, [(r() - 0.5) * 2 * half, y, -0.3 + r() * 0.75 + g * 0.01], [r() * 3, r() * 3, r() * 3], s)); } S.add(mesh(parts)); });
    S.add(mesh([P(box(2.7, 0.3, 1.2), "#7a5236", [0, 1.52, 0]), ...[-0.86, 0.86].flatMap((x) => [P(box(0.3, 0.08, 1.3), "#8a5a48", [x, 1.71, 0]), P(box(0.09, 0.22, 1.3), "#8a5a48", [x, 1.84, 0]), P(box(0.2, 0.12, 1.3), "#e3e9ef", [x, 2.0, 0])])]));
    const load = new THREE.Group(); load.add(mesh([...[-0.86, 0.86].flatMap((x) => [P(cyl(0.45, 0.45, 0.18, 24), "#5a5d66", [x, 2.51, 0], [0, 0, HP]), P(cyl(0.5, 0.5, 0.06, 24), "#c2412f", [x - Math.sign(x) * 0.12, 2.51, 0], [0, 0, HP])]), P(cyl(0.1, 0.1, 1.8, 10), "#8a8f98", [0, 2.51, 0], [0, 0, HP]), P(box(2.6, 0.3, 1.1), "#2f5fae", [0, 2.92, 0]), P(box(2.64, 0.08, 1.14), "#a9cdee", [0, 2.98, 0])])); S.add(load);
    const arrow = (x0: number, x1: number) => { const g = new THREE.Group(), from = new THREE.Vector3(x0, 1.36, 0.82), to = new THREE.Vector3(x1, 0.12, 0.82), d = to.clone().sub(from), L = d.length(), shaft = new THREE.Mesh(cyl(0.05, 0.05, 1, 8), glow("#ffd21f")), tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 8), glow("#ffd21f")); g.add(shaft, tip); g.position.copy(from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); S.add(g); return (k: number) => { g.visible = k > 0.02; const l = Math.max(0.01, L * k - 0.24); shaft.scale.y = l; shaft.position.y = l / 2; tip.position.y = l + 0.12; }; };
    const arrows = [-2, -1, 0, 1, 2].map((i) => arrow(i * 0.55, i * 1.08));
    const wide = new THREE.Mesh(box(4.7, 0.09, 0.09), glow("#ff5a3c")); wide.position.set(0, 0.02, 0.86); S.add(wide);
    const N = 90, drops = crowd(join([P(ball(1, 1), "#38c6ff", [0, 0, 0], [0, 0, 0], [0.8, 1.35, 0.8])]), N, false); (drops.mesh as any).material = glow("#5fd4ff"); S.add(drops.mesh);
    const rr = rng(8), rd = Array.from({ length: N }, () => ({ x: (rr() - 0.5) * 3.8, o: rr(), v: 0.6 + rr() * 0.35 }));
    const rain = (T: number, on: boolean) => { drops.mesh.visible = on; rd.forEach((q, i) => { const p = (T * q.v + q.o) % 1; let x = q.x, y: number; if (p < 0.65) { y = lerp(4.6, 0.14, p / 0.65); if (y > 2.9 && Math.abs(x) < 1.45) x += Math.sign(x || 1) * 1.45; else if (y > 1.3 && y <= 1.7 && Math.abs(x) < 1.4) x += Math.sign(x || 1) * (1.4 - Math.abs(x)); } else { const k = (p - 0.65) / 0.35; y = 0.14; x += Math.sign(x || 1) * k * 2.2; } drops.set(i, x, y, 0.84, 0, 0.055); }); };
    return { stage: S, load, arrows, wide, rain };
  },
  lab: () => {
    const S = stage({ sky: ["#3a1f6b", "#7a4fbf", "#f0b6d0"], fog: ["#b88acb", 30, 80], sun: [-6, 12, 10], sunColor: "#fff3d6", sunPower: 2.7, ambient: "#fff0ff", groundLight: "#8a6a8a", ambientPower: 1.7, shadow: 8 });
    S.add(mesh([P(box(14, 0.4, 5), "#f0e6d2", [0, -0.2, 0]), P(box(14, 6, 4.8), "#4a3478", [0, -3.4, 0])]));
    const home: V3[] = []; [6, 5, 4, 3].forEach((n, row) => { for (let i = 0; i < n; i++) home.push([(i - (n - 1) / 2) * 0.68, 0.34 + row * 0.54, 0]); });
    const r = rng(31);
    const sharp = home.map((p, i) => { const m = mesh([P(new THREE.DodecahedronGeometry(0.4, 0), ["#a59c90", "#8d857b", "#c0b4a4"][i % 3], [0, 0, 0], [r() * 3, r() * 3, r() * 3], [1.12, 0.85, 1])]); S.add(m); return m; });
    const flatX = home.map((_, i) => ((i * 7) % 18 - 8.5) * 0.25);
    const round = home.map((p, i) => { const m = mesh([P(ball(0.34, 2), ["#e8a25c", "#d9795d", "#e6c98a"][i % 3]), P(box(0.09, 0.09, 0.05), "#ffffff", [0, 0.17, 0.3])]); S.add(m); return m; });
    const press = mesh([P(box(3, 0.34, 1.4), "#59636f"), P(box(3.04, 0.1, 1.44), "#ffd21f", [0, 0.2, 0]), P(cyl(0.22, 0.22, 0.8, 12), "#8a8f98", [0, 0.55, 0]), P(box(0.9, 0.3, 0.8), "#c2412f", [0, 1.05, 0])]); S.add(press);
    return { stage: S, home, flatX, sharp, round, press };
  },
  plane: () => {
    const S = stage({ sky: ["#0f3f8a", "#4f9edb", "#e6f6ff"], fog: ["#bfe2f2", 40, 120], sun: [-6, 10, 14], sunColor: "#fff3d6", sunPower: 2.4, ambient: "#eef7ff", groundLight: "#8fa7c9", ambientPower: 1.7, shadow: 8 });
    S.add(mesh([P(new THREE.CylinderGeometry(2.4, 2.4, 26, 40), "#f3f1ea", [0, 0, -2.4], [0, 0, HP]), P(box(26, 0.28, 0.1), "#d3222e", [0, -1.1, -0.27])]));
    [-4.4, -2.2, 0, 2.2, 4.4].forEach((x) => S.add(mesh([P(new THREE.CircleGeometry(0.55, 28), "#1e3a5c", [x, 0, 0.03], [0, 0, 0], [1, 1.3, 1]), P(torus(0.58, 0.09, 32, 8), "#8a8f98", [x, 0, 0.05], [0, 0, 0], [1, 1.3, 1]), P(box(0.09, 0.5, 0.02), "#a9d4e6", [x - 0.2, 0.2, 0.06], [0, 0, -0.5])])));
    const clouds = [0, 1, 2, 3, 4, 5].map((i) => { const c = mesh([P(ball(1, 1), "#ffffff"), P(ball(0.75, 1), "#ffffff", [1, -0.15, 0]), P(ball(0.7, 1), "#ffffff", [-0.95, -0.2, 0])], { shadow: false }); S.add(c); return c; });
    return { stage: S, clouds };
  },
};

const lineShot = (w: any, from: V3, to: V3, fov = 50) => { w.stage.follow([0, 0, 0]); w.stage.look(from, to, 0, fov); };
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(10), world: "line", draw: (w, s, p, T) => { w.set(1, 0, lerp(-1.5, 0.3, p), T); lineShot(w, mix3([6.2, 3.3, 11.6], [5.0, 2.7, 10.2], smooth(p)), [0.8, 2.0, -1.6], 50); return [{ text: "Patthar", at: [1.5, 1.0, 2.6], show: ramp(p, 0.12, 0.22), size: 60, color: "#ffd21f" }]; } },
  { name: "remove", from: a(10), to: a(14), world: "line", draw: (w, s, p, T) => { const k = 1 - ramp(p, 0.12, 0.85); w.set(k, 0, -12, T); lineShot(w, mix3([4.6, 4.2, 9.6], [4.0, 3.6, 8.6], p), [0, 0.3, 0], 50); } },
  { name: "sink", from: a(14), to: a(25), world: "line", draw: (w, s, p, T) => { const z = lerp(-9, 3, ramp(p, 0, 0.55)), sink = 0.55 * ramp(p, 0.3, 0.8); w.set(0, sink, z, T); w.stage.follow([0, 0, 0]); w.stage.look(mix3([8.0, 3.0, 13.5], [6.0, 2.0, 12.0], p), [0, 1.9, 0], p > 0.3 && p < 0.85 ? Math.sin(T * 55) * 0.008 : 0, 50); return [{ text: p < 0.6 ? "Geeli mitti" : "Dhans gayi!", at: [0.6, 0.1, 4.6], show: ramp(p, 0.08, 0.18), size: 60, color: p < 0.6 ? "#ffffff" : "#ff8a6a" }]; } },
  { name: "spread", from: a(25), to: a(33), world: "cut", draw: (w, s, p, T) => { w.rain(T, false); const d = ramp(p, 0, 0.2); w.load.position.y = (1 - d) * 1.3; w.arrows.forEach((f: (k: number) => void) => f(ramp(p, 0.22, 0.55))); const k = ramp(p, 0.5, 0.75); w.wide.visible = k > 0.01; w.wide.scale.x = Math.max(0.01, k); w.stage.follow([0, 1, 0]); w.stage.look(mix3([-2.2, 3.0, 11.6], [0.8, 2.6, 10.6], smooth(p)), [0, 0.85, 0], 0, 48); return [{ text: "Chaudi jagah", at: [0, -0.45, 0.9], show: ramp(p, 0.6, 0.7), size: 60, color: "#ff8a6a" }]; } },
  { name: "sharp", from: a(33), to: a(42), world: "lab", draw: (w, s, p, T) => { const d = ramp(p, 0.08, 0.4), j = p > 0.4 ? Math.sin(T * 40) * 0.012 * (1 - ramp(p, 0.4, 0.65)) : 0; w.round.forEach((m: THREE.Mesh) => { m.visible = false; }); w.sharp.forEach((m: THREE.Mesh, i: number) => { const h = w.home[i]; m.visible = true; m.position.set(h[0] + j, h[1] - 0.05 * d * (h[1] / 2), h[2]); }); w.press.position.set(0, lerp(3.0, 2.4, d), 0); w.stage.follow([0, 1, 0]); w.stage.look(mix3([-2.4, 2.9, 10.4], [1.2, 2.4, 9.4], smooth(p)), [0, 1.05, 0], 0, 48); return [{ text: "Phans gaye!", at: [0, -0.25, 1.6], show: ramp(p, 0.5, 0.6), size: 62, color: "#7dff9a" }]; } },
  { name: "round", from: a(42), to: a(48), world: "lab", draw: (w, s, p, T) => { const d = ramp(p, 0.15, 0.4), k = ramp(p, 0.36, 0.78); w.sharp.forEach((m: THREE.Mesh) => { m.visible = false; }); w.round.forEach((m: THREE.Mesh, i: number) => { const h = w.home[i], x = lerp(h[0], w.flatX[i], k); m.visible = true; m.position.set(x, lerp(h[1], 0.34, k * k), lerp(0, ((i % 3) - 1) * 0.7, k)); m.rotation.set(0, 0, -(x - h[0]) / 0.34); }); w.press.position.set(0, lerp(lerp(3.0, 2.4, d), 0.86, k), 0); w.stage.follow([0, 1, 0]); w.stage.look(mix3([1.4, 2.6, 10.0], [-1.0, 3.0, 10.4], p), [0, 0.95, 0], 0, 50); return [{ text: "Khisak gaye!", at: [0, -0.25, 1.6], show: ramp(p, 0.55, 0.65), size: 62, color: "#ff8a6a" }]; } },
  { name: "rain", from: a(48), to: a(56), world: "cut", draw: (w, s, p, T) => { w.load.position.y = 0; w.arrows.forEach((f: (k: number) => void) => f(0)); w.wide.visible = false; w.rain(T, true); w.stage.follow([0, 1, 0]); w.stage.look(mix3([2.2, 2.8, 11.2], [-1.0, 2.2, 10.2], smooth(p)), [0, 0.85, 0], 0, 48); return [{ text: "Paani bahar", at: [0, -0.45, 0.9], show: ramp(p, 0.4, 0.5), size: 60, color: "#8fe4ff" }]; } },
  { name: "think", from: a(56), to: a(63), world: "line", draw: (w, s, p, T) => { w.set(1, 0, -5 + s * 3, T); lineShot(w, mix3([-6.4, 3.6, 12], [-5.2, 3.0, 11], p), [0, 2.0, -0.5], 50); } },
  { name: "next", from: a(63), to: END, world: "plane", draw: (w, s, p, T) => { w.clouds.forEach((c: THREE.Mesh, i: number) => { const x = ((i * 4.7 - T * 2.2) % 22 + 33) % 22 - 11; c.position.set(x, i % 2 ? 4.6 + (i % 3) * 0.7 : -4.4 - (i % 3) * 0.8, -3 - (i % 3)); c.scale.setScalar(0.8 + (i % 3) * 0.25); }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.0, 0.5, 6.4], [0.5, 0.2, 4.9], smooth(p)), [0, 0.1, 0], 0, 48); } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c42-patri-patthar/vo.wav" worlds={worlds} shots={shots} flashes={[a(10)]} keywords={["patthar", "Nahi", "dhans", "chaudi", "nukeele", "phans", "Gol", "khisak", "paani", "socha", "Kyun", "khidki", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(10)} /><Sfx name="riser" at={a(14)} volume={0.3} /><Sfx name="boom" at={a(21)} volume={0.5} /><Sfx name="whoosh" at={a(25)} /><Sfx name="dhol" at={a(28)} /><Sfx name="clang" at={a(34)} volume={0.4} /><Sfx name="whoosh" at={a(42)} /><Sfx name="clang" at={a(46)} volume={0.4} /><Sfx name="whoosh" at={a(48)} /><Sfx name="whoosh" at={a(56)} /><Sfx name="dhol" at={a(63)} />
    </>}>
    <Big from={0} to={a(5)} text="Patri ke neeche|*patthar kyun?*" size={104} />
    <Big from={a(5)} to={a(10)} text="Bas *jagah*|bharne ko?" size={108} />
    <Big from={a(10)} to={a(14)} text="*Nahi!*|Patthar hatao" size={104} />
    <Big from={a(14)} to={a(25)} text="Patri *dhans*|sakti hai!" size={104} />
    <Big from={a(25)} to={a(33)} text="Wazan *phail*|jaata hai" size={104} />
    <Big from={a(33)} to={a(42)} text="*Nukeele* patthar" size={104} />
    <Big from={a(42)} to={a(48)} text="*Gol* hote toh?" size={108} />
    <Big from={a(48)} to={a(56)} text="Paani *nikal*|jaata hai" size={104} />
    <Big from={a(56)} to={a(60)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(60)} to={a(63)} text="*Roz ka Kyun*" size={108} />
    <Big from={a(63)} to={END} text="Kal: plane khidki|*gol kyun?*|Follow karo" size={88} />
  </WorldReel>
);
