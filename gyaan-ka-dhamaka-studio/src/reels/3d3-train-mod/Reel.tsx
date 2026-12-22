// 3D explainer: how a train takes a curve without steering (coned wheels on a solid axle).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { carGeo, coachGeo, engineGeo, hillGeo } from "../../world3d/city";
import { at as put, box, clamp, crowd, cyl, glow, ground, join, lerp, mesh, mix3, P, puffs, ramp, rng, smooth, stage, THREE, torus, treeGeo, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d3-train-mod/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.0, 31);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;

// ---- the wheelset, drawn about life-size x2, with the cone made much steeper than the real 1 in 20 ----
const G = 1.75, K = 0.42, R0 = 1.0, HALF = 0.42; // half gauge, slope, mean radius, half tread width
/** Tread radius at distance d outwards from the middle of the tread. */
const rad = (d: number) => R0 - K * d;
const wheelset = () => {
  const roll = new THREE.Group(), side = (s: number) => { const c = (rt: number, rb: number, h: number, n = 48) => (s > 0 ? cyl(rb, rt, h, n) : cyl(rt, rb, h, n)); return [ // rt = towards outside
    P(c(rad(HALF), rad(-HALF), HALF * 2), "#9aa6b4", [s * G, 0, 0], [0, 0, HP]), P(cyl(1.42, 1.42, 0.2, 48), "#c2412f", [s * (G - HALF - 0.1), 0, 0], [0, 0, HP]), P(cyl(0.62, 0.62, 0.06, 32), "#5d6875", [s * (G + HALF + 0.02), 0, 0], [0, 0, HP]), P(cyl(0.3, 0.3, 0.16, 20), "#f2b632", [s * (G + HALF + 0.08), 0, 0], [0, 0, HP]),
    ...[0, 1, 2, 3, 4, 5].map((k) => P(cyl(0.07, 0.07, 0.14, 8), "#e8edf2", [s * (G + HALF + 0.08), Math.cos((k * PI) / 3) * 0.46, Math.sin((k * PI) / 3) * 0.46], [0, 0, HP]))]; };
  roll.add(mesh([...side(1), ...side(-1), P(cyl(0.19, 0.19, G * 2 - 0.6, 18), "#6d7885", [0, 0, 0], [0, 0, HP]), P(cyl(0.2, 0.2, 0.5, 18), "#f2b632", [0, 0, 0], [0, 0, HP]), P(box(0.5, 0.05, 0.12), "#26313d", [0, 0.2, 0])]));
  const ring = (c: string) => { const m = new THREE.Mesh(torus(1, 0.045, 60, 8), glow(c)); m.rotation.y = HP; roll.add(m); m.visible = false; return m; };
  const rB = ring("#ffd21f"), rS = ring("#5be0ff"), fl = [-1, 1].map((s) => { const m = new THREE.Mesh(torus(1.44, 0.06, 60, 8), glow("#ff5a3c")); m.rotation.y = HP; m.position.x = s * (G - HALF - 0.1); roll.add(m); return m; }), axle = new THREE.Mesh(cyl(0.24, 0.24, G * 2 - 0.9, 18), glow("#ffd21f", 0.75)); axle.rotation.z = HP; roll.add(axle);
  const out = new THREE.Group(); out.add(roll); out.rotation.order = "YZX";
  return { group: out, roll, /** shift = sideways slide towards +x, spin = roll angle */ set(shift: number, spin: number, o: { rings?: number; flange?: number; axle?: number } = {}) {
    const rp = rad(-shift), rm = rad(shift); // +x wheel now sits on a part nearer its flange: thicker
    roll.position.set(shift, (rp + rm) / 2, 0); out.rotation.z = Math.atan2(rp - rm, 2 * G); roll.rotation.x = spin; const k = o.rings ?? 0; rB.visible = rS.visible = k > 0.01; rB.position.x = G - shift; rB.scale.setScalar(rp * (0.6 + 0.4 * k) + 0.02); rS.position.x = -G - shift; rS.scale.setScalar(rm * (0.6 + 0.4 * k) + 0.02); fl.forEach((m) => { m.visible = (o.flange ?? 0) > 0.5; }); axle.visible = (o.axle ?? 0) > 0.05; axle.scale.set(1, Math.max(0.05, o.axle ?? 0), 1); return { rp, rm };
  } };
};
const railAt = (x: number, len: number) => [P(box(0.2, 0.12, len), "#dfe6ec", [x, -0.06, 0]), P(box(0.08, 0.26, len), "#7a5a4a", [x, -0.25, 0]), P(box(0.42, 0.07, len), "#8a6a58", [x, -0.41, 0])];
const wheelStage = (sky: [string, string, string] = ["#174a94", "#4f9edb", "#bfe6f5"]) => stage({ sky, fog: ["#a7d8ee", 26, 80], sun: [6, 13, 10], sunColor: "#fff3d6", sunPower: 2.9, ambient: "#eaf4ff", groundLight: "#8a7a68", ambientPower: 1.7, shadow: 11 });
const stones = (n: number, place: (i: number) => V3, S: any) => { const c = crowd(new THREE.IcosahedronGeometry(0.17, 0), 1); void c; const g = join([P(new THREE.IcosahedronGeometry(0.17, 0), "#a59c90")]), m = crowd(g, n, false); m.mesh.receiveShadow = true; for (let i = 0; i < n; i++) { const p = place(i); m.set(i, p[0], p[1], p[2], i * 1.7, 0.7 + ((i * 37) % 10) / 12, i); } S.add(m.mesh); };

const RT = 70, SP = 15; // track radius, train speed
const RC = 13; // radius of the close-up curve
const worlds: Worlds = {
  land: () => {
    const S = stage({ sky: ["#1f6fc0", "#7cc4ee", "#e6f4dc"], fog: ["#cfe8e4", 90, 300], sun: [-24, 32, 20], sunColor: "#fff0cc", sunPower: 2.8, ambient: "#eef7ff", groundLight: "#7f9a5a", ambientPower: 1.5, shadow: 40 });
    S.add(ground(420, 420, 70, ["#7fb04f", "#74a648", "#8aba58", "#6b9c44"], { bump: 0.25 })); // curve centre is at the origin
    S.add(mesh([P(new THREE.RingGeometry(RT - 2.6, RT + 2.6, 160), "#b3a794", [0, 0.22, 0], [-HP, 0, 0]), ...[-0.86, 0.86].map((d) => P(new THREE.TorusGeometry(RT + d, 0.07, 4, 220), "#dfe6ec", [0, 0.5, 0], [HP, 0, 0]))]));
    const sl = crowd(join([P(box(2.6, 0.16, 0.34), "#8a6248")]), 480, false); sl.mesh.receiveShadow = true; for (let i = 0; i < 480; i++) { const q = (i / 480) * 2 * PI; sl.set(i, Math.cos(q) * RT, 0.34, Math.sin(q) * RT, -q); } S.add(sl.mesh);
    const r = rng(5); for (let i = 0; i < 130; i++) { const q = r() * 2 * PI, d = r() > 0.45 ? RT + 7 + r() * 60 : r() * (RT - 9); S.add(put(mesh(treeGeo(i, ["#3f8f3f", "#5aa048", "#2f7f3a"][i % 3])), [Math.cos(q) * d, 0, Math.sin(q) * d], q, 1.1 + r())); }
    for (let i = 0; i < 16; i++) { const q = (i / 16) * 2 * PI; S.add(put(mesh(hillGeo(i, i % 2 ? "#5b9a4c" : "#6dab58"), { shadow: false }), [Math.cos(q) * 165, 0, Math.sin(q) * 165], q, 2.2)); }
    const pond = water(46, 46, 14, "#2f9fd0", { amp: 0.1 }); pond.mesh.position.set(12, 0.35, 6); S.add(pond.mesh);
    const cars = [mesh(engineGeo()), ...["#2f5fae", "#c8542f", "#2f5fae", "#c8542f", "#2f5fae", "#c8542f", "#2f5fae"].map((c) => mesh(coachGeo(c)))]; S.add(...cars);
    return { stage: S, run(T: number) { pond.tick(T); const h = (T * SP) / RT + 0.5; cars.forEach((c, i) => { const q = h - (i * 13.2) / RT; c.position.set(Math.cos(q) * RT, 0.52, Math.sin(q) * RT); c.rotation.y = -q; }); return { h, pos: [Math.cos(h) * RT, 0, Math.sin(h) * RT] as V3, on: (dq: number, d: number, y: number): V3 => [Math.cos(h + dq) * (RT + d), y, Math.sin(h + dq) * (RT + d)] }; } };
  },
  straight: () => {
    const S = wheelStage(); S.add(ground(80, 80, 40, ["#8f8576", "#9a907f", "#857b6d"], { bump: 0.1, height: () => -0.8 })); S.add(mesh([...railAt(G, 70), ...railAt(-G, 70)]));
    const sl = crowd(join([P(box(5.2, 0.24, 0.7), "#8a6248")]), 44); S.add(sl.mesh); stones(900, (i) => { const r = Math.sin(i * 91.7) * 43758.5, q = Math.sin(i * 47.3) * 12543.1; return [((r - Math.floor(r)) - 0.5) * 9, -0.66, ((q - Math.floor(q)) - 0.6) * 46]; }, S);
    const W = wheelset(); S.add(W.group); const l1 = new THREE.Mesh(box(1.15, 0.05, 0.05), glow("#ff5a3c")), l2 = new THREE.Mesh(box(1.2, 0.05, 0.05), glow("#ffd21f")); S.add(l1, l2);
    return { stage: S, W, l1, l2, track(z: number) { for (let i = 0; i < 44; i++) sl.set(i, 0, -0.56, 12 - i * 1.6 + (((z % 1.6) + 1.6) % 1.6)); }, clear() { l1.visible = l2.visible = false; } };
  },
  curve: () => {
    const S = wheelStage(["#1b4f9c", "#5aa7e0", "#cdeecb"]); S.add(ground(120, 120, 50, ["#8f8576", "#9a907f", "#857b6d"], { bump: 0.1, height: () => -0.8 })); // curve centre is at the origin, rails at RC -/+ G
    const rail = (R: number) => [P(new THREE.TorusGeometry(R, 0.1, 4, 160), "#dfe6ec", [0, -0.1, 0], [HP, 0, 0]), P(new THREE.TorusGeometry(R, 0.13, 4, 160), "#8a6a58", [0, -0.32, 0], [HP, 0, 0])]; S.add(mesh([...rail(RC - G), ...rail(RC + G)]));
    const N = 56, sl = crowd(join([P(box(5.2, 0.24, 0.7), "#8a6248")]), N); for (let i = 0; i < N; i++) { const q = (i / N) * 2 * PI; sl.set(i, Math.cos(q) * RC, -0.56, Math.sin(q) * RC, -q); } S.add(sl.mesh);
    stones(1300, (i) => { const r = Math.sin(i * 91.7) * 43758.5, q = Math.sin(i * 47.3) * 12543.1, d = RC + ((r - Math.floor(r)) - 0.5) * 9, an = (q - Math.floor(q)) * 2 * PI; return [Math.cos(an) * d, -0.66, Math.sin(an) * d]; }, S);
    const W = wheelset(), rig = new THREE.Group(); rig.add(W.group); S.add(rig);
    const arc = (R: number, c: string) => { const N2 = 200, g = new THREE.TorusGeometry(R, 0.13, 6, N2, PI * 1.5), m = new THREE.Mesh(g, glow(c)); m.rotation.x = HP; const all = g.index!.count; S.add(m); return (p: number) => { m.visible = p > 0.01; let k = 0; const seg = Math.floor(N2 * clamp(p)); void k; const idx = g.index!; if (!(g.userData.done)) { const pos: number[] = []; for (let i = 1; i <= N2; i++) for (let j = 1; j <= 6; j++) { const A = (N2 + 1) * j + i - 1, B = (N2 + 1) * (j - 1) + i - 1, C = (N2 + 1) * (j - 1) + i, D = (N2 + 1) * j + i; pos.push(A, B, D, B, C, D); } g.setIndex(pos); g.userData.done = true; } void idx; void all; g.setDrawRange(0, seg * 36); }; };
    const big = arc(RC + G, "#ffd21f"), small = arc(RC - G, "#5be0ff");
    return { stage: S, W, big, small, /** q = angle along the curve; travel direction is +q, the outside is +x of the rig */ go(q: number, shift: number, o = {}) { rig.position.set(Math.cos(q) * RC, 0, Math.sin(q) * RC); rig.rotation.y = -q; W.set(shift, (q * RC) / R0, o); return { loc: (d: number, y: number, ahead: number): V3 => [Math.cos(q) * (RC + d) - Math.sin(q) * ahead, y, Math.sin(q) * (RC + d) + Math.cos(q) * ahead], on: (dq: number, d: number, y: number): V3 => [Math.cos(q + dq) * (RC + d), y, Math.sin(q + dq) * (RC + d)] }; } };
  },
  road: () => {
    const S = stage({ sky: ["#1f6fc0", "#7cc4ee", "#e6f4dc"], fog: ["#cfe8e4", 40, 130], sun: [-10, 16, 12], sunColor: "#fff0cc", sunPower: 2.8, ambient: "#eef7ff", groundLight: "#7f9a5a", ambientPower: 1.6, shadow: 14 }); S.add(ground(160, 160, 50, ["#7fb04f", "#74a648", "#8aba58"], { bump: 0.15 }), mesh([P(box(8, 0.12, 160), "#4a4f5c", [0, 0.06, 0])]));
    const dash = crowd(join([P(box(0.25, 0.03, 2.2), "#f4f1e6")]), 30, false), tr = crowd(treeGeo(3, "#4f9a43"), 40); S.add(dash.mesh, tr.mesh); const car = new THREE.Group(), body = mesh(carGeo("#e0452f")); body.scale.setScalar(1.7); body.position.y = 0.75; car.add(body); const ws = [2.0, -2.0].map((z) => { const w = wheelset(); w.group.position.z = z; w.group.scale.setScalar(0.72); car.add(w.group); return w; }); S.add(car); const dust = puffs(14, "#d8cdb8", { spread: 2, rise: 1, size: 0.5, life: 0.9, opacity: 0.6 }); S.add(dust.group);
    return { stage: S, run(T: number) { const m = T * 9; for (let i = 0; i < 30; i++) dash.set(i, 0, 0.14, 30 - i * 5 - (m % 5)); for (let i = 0; i < 40; i++) tr.set(i, (i % 2 ? 1 : -1) * (6.5 + (i % 5)), 0, 40 - Math.floor(i / 2) * 6 - (m % 6), i, 1.2); car.position.set(Math.sin(T * 3.4) * 0.9, 0.12 + Math.abs(Math.sin(T * 17)) * 0.12, 0); car.rotation.set(0, Math.cos(T * 3.4) * 0.16, Math.sin(T * 13) * 0.03); ws.forEach((w) => w.set(0, T * 9)); dust.group.position.set(car.position.x, 0.2, -3); dust.tick(T, 0.8); } };
  },
};

const pinB = (text: string, at: V3, show: number) => ({ text, at, show, size: 56, color: "#ffd21f" }), pinS = (text: string, at: V3, show: number) => ({ text, at, show, size: 56, color: "#5be0ff" });
const hookCam = (w: any, T: number, k: number) => { const o = w.run(T); w.stage.follow(o.pos); w.stage.look(mix3(o.on(0.26, 7, 4.2), o.on(0.34, 16, 17), k), mix3(o.on(-0.02, -1.2, 3.0), o.on(-0.22, -3, 2.0), k), 0, 52); };
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(11), world: "land", draw: (w, s, p, T) => hookCam(w, T, smooth(p)) },
  { name: "flange", from: a(11), to: a(18), world: "straight", draw: (w, s, p, T) => { w.clear(); w.track(T * 5); w.W.set(0, T * 5, { flange: T * 30 > a(14) && Math.floor(T * 5) % 3 !== 2 ? 1 : 0 }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-3.4, 2.6, 10.2], [-1.6, 1.7, 9.6], p), [0, -0.1, 0], 0, 48); return [{ text: "Kinaari", at: [-1.3, 2.75, 0], show: ramp(T * 30, a(15), a(16)), size: 54, color: "#ff8a6a" }]; } },
  { name: "backup", from: a(18), to: a(23), world: "land", draw: (w, s, p, T) => { const o = w.run(T); w.stage.follow(o.pos); w.stage.look(mix3(o.on(0.16, 6.5, 1.5), o.on(0.02, 7.5, 1.7), p), mix3(o.on(0.0, 0, 1.7), o.on(-0.14, 0, 1.9), p), 0, 56); } },
  { name: "secret", from: a(23), to: a(29), world: "straight", draw: (w, s, p, T) => { w.clear(); w.track(T * 3); w.W.set(0, T * 3); w.stage.follow([0, 0, 0]); w.stage.look(mix3([7.0, 3.4, 7.6], [2.6, 1.8, 9.6], smooth(p)), [0.1, -0.1, 0], 0, 47); } },
  { name: "cone", from: a(29), to: a(38), world: "straight", draw: (w, s, p, T) => { const f = T * 30; w.track(T * 1.2); w.W.set(0, T * 1.2); const x = G, h1 = ramp(f, a(30), a(31)), h2 = ramp(f, a(32), a(33) + 3); w.l1.visible = h1 > 0.01; w.l1.scale.x = Math.max(0.01, h1); w.l1.position.set(x + 0.1, R0 * 2 + 0.42 * K + 0.12, 0); w.l2.visible = h2 > 0.01; w.l2.scale.x = Math.max(0.01, h2); w.l2.position.set(x + 0.1, R0 * 2 + 0.05, 0); w.l2.rotation.z = -Math.atan(K); w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.6, 2.1, 7.4], [2.2, 1.9, 6.4], p), [1.6, 0.75, 0], 0, 46); } },
  { name: "axle", from: a(38), to: a(46), world: "straight", draw: (w, s, p, T) => { w.clear(); w.track(T * 4); const k = ramp(T * 30, a(41), a(42)); w.W.set(0, T * 4, { axle: k * (0.85 + 0.15 * Math.sin(T * 10)) }); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 3.6, 9.8], [2.8, 3.1, 9.6], p), [0, -0.1, 0], 0, 47); return [{ text: "Ek hi rod", at: [0, 1.75, 0.2], show: k, size: 58, color: "#ffd21f" }]; } },
  { name: "shift", from: a(46), to: a(52), world: "curve", draw: (w, s, p, T) => { w.big(0); w.small(0); const o = w.go(0.2 + p * 0.45, 0.34 * ramp(T * 30, a(49), a(51) + 4)); w.stage.follow(o.on(0, 0, 0)); w.stage.look(mix3(o.loc(-1.5, 3.4, 9.6), o.loc(0.6, 2.6, 9.2), p), o.loc(0, 0, 0), 0, 50); return [{ text: "Bahar >>", at: o.loc(0.4, 2.1, 0), show: ramp(T * 30, a(50), a(51)), size: 58, color: "#ffffff" }]; } },
  { name: "rings", from: a(52), to: a(63), world: "curve", draw: (w, s, p, T) => { w.big(0); w.small(0); const o = w.go(0.7 + p * 0.22, 0.34, { rings: ramp(T * 30, a(54), a(55) + 4) }); w.stage.follow(o.on(0, 0, 0)); const q = ramp(T * 30, a(57), a(58) + 4), z = ramp(p, 0, 0.25); w.stage.look(o.loc(lerp(0.3, -0.3, q), 2.0, lerp(9.8, 8.6, z)), o.loc(lerp(0.45 * z, -0.45, q), 0.05, 0), 0, 47); return [pinB("Mota", o.loc(G - 0.2, 2.6, 0), ramp(T * 30, a(55), a(56)) * (1 - ramp(q, 0.1, 0.5))), pinS("Patla", o.loc(-G + 0.2, 2.55, 0), ramp(T * 30, a(60), a(61)))]; } },
  { name: "arcs", from: a(63), to: a(69), world: "curve", draw: (w, s, p, T) => { const e = ramp(p, 0, 0.95), q = -0.25 + e * 1.9; w.big((q) / (PI * 1.5)); w.small((q) / (PI * 1.5)); const o = w.go(q, 0.34, { rings: 1 }); w.stage.follow(o.on(0, 0, 0)); w.stage.look(mix3([11, 26, 26], [8, 32, 27], p), mix3([7.5, 0, 6], [6, 0, 9.5], p), 0, 50); return [pinB("Zyaada door", [Math.cos(q * 0.5) * (RC + G + 0.4) - 2.2, 1.2, Math.sin(q * 0.5) * (RC + G + 0.4)], ramp(p, 0.4, 0.5)), pinS("Kam", [Math.cos(q * 0.5) * (RC - G - 1.6), 1.0, Math.sin(q * 0.5) * (RC - G - 1.6)], ramp(p, 0.45, 0.55))]; } },
  { name: "turn", from: a(69), to: a(76), world: "land", draw: (w, s, p, T) => { const o = w.run(T); w.stage.follow(o.pos); w.stage.look(mix3(o.on(-0.15, 30, 30), o.on(0.12, 26, 20), p), o.on(-0.3, -6, 0), 0, 52); } },
  { name: "car", from: a(76), to: a(81), world: "road", draw: (w, s, p, T) => { w.run(T); w.stage.follow([0, 0, 0]); w.stage.look(mix3([-5.6, 3.2, 15.5], [4.6, 2.6, 14.5], p), [0, 0.7, 0], Math.sin(T * 9) * 0.012, 48); } },
  { name: "ask", from: a(81), to: END, world: "land", draw: (w, s, p, T) => hookCam(w, T, smooth(1 - p) * 0.5) },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d3-train-mod/vo.wav" worlds={worlds} shots={shots} flashes={[a(22), a(75)]} keywords={["steering", "mudti", "kinaari", "backup", "raaz", "aakaar", "tirchha", "cone", "rod", "mote", "patle", "Mota", "door", "mud", "car"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(11)} /><Sfx name="clang" at={a(16)} volume={0.4} /><Sfx name="boom" at={a(21)} volume={0.6} /><Sfx name="riser" at={a(23)} volume={0.35} /><Sfx name="dhol" at={a(28)} /><Sfx name="whoosh" at={a(32)} /><Sfx name="dhol" at={a(36)} /><Sfx name="clang" at={a(42)} volume={0.4} /><Sfx name="whoosh" at={a(49)} /><Sfx name="dhol" at={a(55)} /><Sfx name="dhol" at={a(60)} /><Sfx name="riser" at={a(63)} volume={0.35} /><Sfx name="boom" at={a(73)} /><Sfx name="whoosh" at={a(76)} /><Sfx name="whoosh" at={a(81)} />
    </>}>
    <Big from={0} to={a(5)} text="Train mein|*steering nahi!*" size={110} />
    <Big from={a(5)} to={a(11)} text="Toh *mudti*|kaise hai?" size={112} />
    <Big from={a(18)} to={a(23)} text="Woh toh *backup* hai!" size={90} />
    <Big from={a(23)} to={a(29)} text="Asli raaz: *aakaar*" size={96} />
    <Big from={a(29)} to={a(35)} text="Seedha nahi, *tirchha*" size={88} />
    <Big from={a(35)} to={a(38)} text="*Cone* jaisa" size={116} />
    <Big from={a(46)} to={a(49)} text="*Mod aaya!*" size={118} />
    <Big from={a(63)} to={a(69)} text="Mota = *zyaada door*" size={92} />
    <Big from={a(69)} to={a(76)} text="Apne aap *mud gayi!*" size={96} />
    <Big from={a(76)} to={END} text="Car mein *lagein*|toh chalegi?" size={108} />
  </WorldReel>
);
