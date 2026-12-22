// 3D number reel: how 10 warriors grow into the 39 lakh of the Mahabharata war (Adi Parva count). No deity is shown.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, chariotGeo, clamp, crowd, cyl, elephantGeo, flag, ground, horseGeo, join, lerp, mesh, miniChariot, miniElephant, miniHorse, miniSoldier, mix3, P, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, treeGeo, type Look, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d3-akshauhini/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.44);
export const durationInFrames = t.duration(1.1, 32);
const END = durationInFrames;

const FOOT: Look = { cloth: "#efe3c6", armour: "#c2452d", turban: "#e0862a", shield: "#7a3b22" }, RIDER: Look = { cloth: "#efe3c6", armour: "#d9822b", turban: "#a83224" }, LORD: Look = { cloth: "#f4ead2", armour: "#e0a52c", crown: true, trim: "#a83224" };
// one patti (10 warriors) inside its 10 x 13 m plot: x, z of every member
const EL: V3[] = [[-2.4, 0, 2.2]], RA: V3[] = [[2.3, 0, 1.2]], HO: V3[] = [[-3.4, 0, -2.4], [0, 0, -2.4], [3.4, 0, -2.4]], FO: V3[] = [[-3.6, 0, 6.2], [-1.8, 0, 6.2], [0, 0, 6.2], [1.8, 0, 6.2], [3.6, 0, 6.2]];
const CELL_X = 10, CELL_Z = 12.5, DEEP = 2187, NEAR = 27;
// each x3 step puts a copy on both sides, first in depth, then in width: 81 rows x 27 columns at the end
const cell = (i: number): [number, number] => { let x = 0, z = 0, k = i, sx = 1, sz = 1; for (let d = 0; d < 7; d++) { const q = [0, 1, -1][k % 3]; k = Math.floor(k / 3); if (d % 2) { x += q * sx; sx *= 3; } else { z += q * sz; sz *= 3; } } return [x * CELL_X, z * CELL_Z]; };

const worlds: Worlds = {
  plain: () => {
    const S = stage({ sky: ["#3f78bd", "#a9cfe8", "#ffe6b8"], fog: ["#e9d3a4", 160, 760], sun: [-20, 34, 26], sunColor: "#fff0c8", sunPower: 2.8, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 26 });
    S.camera.far = 4000;
    S.add(ground(2600, 2600, 90, ["#c9b26a", "#c2aa62", "#d0ba74", "#b9a35c"], { bump: 0.05 }), put(ground(60, 60, 26, ["#c9b26a", "#c2aa62", "#d0ba74", "#b9a35c"], { bump: 0.08, seed: 3 }), [0, 0.05, 0]));
    const r = rng(2); for (let i = 0; i < 60; i++) { const an = r() * 6.28, d = 620 + r() * 260; const h = mesh([P(new THREE.ConeGeometry(60 + r() * 70, 45 + r() * 60, 6), i % 2 ? "#8fa36a" : "#a3b277")], { shadow: false }); S.add(put(h, [Math.sin(an) * d * 0.8, -4, Math.cos(an) * d], an)); }
    const big = [[EL, elephantGeo("#b3261e", LORD)], [RA, chariotGeo("#a53a24", "#ff8a1f", LORD)], [HO, horseGeo("#8a5a35", "#2f63b5", RIDER)], [FO, soldierGeo(FOOT)]] as [V3[], THREE.BufferGeometry][];
    const small = [[EL, miniElephant("#b3261e")], [RA, miniChariot("#c2452d")], [HO, miniHorse("#8a5a35", "#2f63b5")], [FO, miniSoldier("#c2452d", "#e0862a")]] as [V3[], THREE.BufferGeometry][];
    const near = big.map(([pos, g]) => { const c = crowd(g, pos.length * NEAR); S.add(c.mesh); return { pos, c }; });
    const far = small.map(([pos, g]) => { const c = crowd(g, pos.length * (DEEP - NEAR), false); S.add(c.mesh); for (let i = NEAR; i < DEEP; i++) { const [x, z] = cell(i); pos.forEach((q, k) => c.set((i - NEAR) * pos.length + k, x + q[0], 0, z + q[2])); } return { pos, c }; });
    const dust = puffs(18, "#e2c88d", { spread: 9, rise: 2.4, size: 1.4, life: 2, opacity: 0.4 }); S.add(dust.group);
    /** count = pattis on the field (may be fractional while growing); first = how many of the first 10 have arrived */
    const show = (count: number, T: number, first = [1, 1, 1, 1]) => {
      near.forEach(({ pos, c }, g) => { for (let i = 0; i < NEAR; i++) { const [x, z] = cell(i), on = i === 0 ? first[g] : clamp((count - i) * 0.6 + 0.4 * (count > i ? 1 : 0)); pos.forEach((q, k) => { const own = i === 0 ? ramp(first[g] * (pos.length + 0.6) - k * 1.0, 0, 1) : on; c.set(i * pos.length + k, x + q[0], own < 1 ? (1 - own) * 1.6 : Math.abs(Math.sin(T * 5 + i + k * 2)) * 0.05, z + q[2], Math.sin(T * 0.8 + i * 3 + k) * 0.06, own); }); } });
      far.forEach(({ pos, c }) => { c.mesh.count = Math.max(0, Math.min(DEEP - NEAR, Math.floor(count) - NEAR)) * pos.length; c.mesh.visible = c.mesh.count > 0; });
    };
    return { stage: S, show, dust };
  },
  map: () => {
    const S = stage({ sky: ["#2b5fa3", "#8fc0e4", "#ffe2ad"], fog: ["#e6d2a5", 90, 260], sun: [-22, 34, 18], sunColor: "#fff0c8", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.45, shadow: 44 });
    S.add(ground(420, 420, 80, ["#c9b26a", "#c2aa62", "#d0ba74", "#b9a35c"], { bump: 0.14 }));
    const r = rng(12); for (let i = 0; i < 70; i++) { const an = r() * 6.28, d = 42 + r() * 80; S.add(put(mesh(treeGeo(i, "#5d8a3c")), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1 + r())); }
    const dot = (c: string, tip: string) => join([P(cyl(0.12, 0.16, 0.62, 5), c, [0, 0.31, 0]), P(new THREE.IcosahedronGeometry(0.13, 0), "#b9774a", [0, 0.72, 0]), P(new THREE.ConeGeometry(0.14, 0.14, 5), tip, [0, 0.86, 0])]);
    const NX = 14, NZ = 15, W = 6.2, D = 6.6;
    const block = (c: string, tip: string, base: string, n: number, flagC: string) => { // n blocks of one colour
      const men = crowd(dot(c, tip), n * NX * NZ), pads = crowd(join([P(box(W + 0.5, 0.16, D + 0.5), base, [0, 0.08, 0])]), n), flags = Array.from({ length: n }, () => { const f = flag(2.2, 1.3, flagC, 4.6); S.add(f.group); return f; }); S.add(men.mesh, pads.mesh);
      return { n, set(i: number, x: number, z: number, s: number, T: number, ry = 0) { pads.set(i, x, 0, z, ry, s); flags[i].group.position.set(x - (W / 2) * s, 0, z - (D / 2) * s); flags[i].group.scale.setScalar(Math.max(0.001, s)); flags[i].tick(T + i); for (let k = 0; k < NX * NZ; k++) men.set(i * NX * NZ + k, x + ((k % NX) / (NX - 1) - 0.5) * W * 0.94 * s, 0.16 * s + Math.abs(Math.sin(T * 5 + k * 1.9)) * 0.05 * s, z + (Math.floor(k / NX) / (NZ - 1) - 0.5) * D * 0.94 * s, ry, s); } };
    };
    const gold = block("#e0a52c", "#a83224", "#8a6a34", 10, "#ff8a1f"), blue = block("#2f63b5", "#9cd0ff", "#2a4470", 7, "#4aa3ff"), red = block("#a3262a", "#f2b632", "#5e2226", 11, "#d2263b");
    const off = (b: any) => { for (let i = 0; i < b.n; i++) b.set(i, 0, -400, 0.0001, 0); };
    const clash = puffs(24, "#e2c88d", { spread: 9, rise: 3, size: 1.5, life: 1.8, opacity: 0.5 }); S.add(clash.group);
    return { stage: S, gold, blue, red, off, clash };
  },
};

const BLUE: [number, number][] = [[-7.4, 10], [0, 10], [7.4, 10], [-7.4, 18], [0, 18], [7.4, 18], [0, 26]], RED: [number, number][] = [[-7.4, -8], [0, -8], [7.4, -8], [-7.4, -16], [0, -16], [7.4, -16], [-7.4, -24], [0, -24], [7.4, -24], [-3.7, -32], [3.7, -32]];
const camps = (w: any, T: number, nb: number, nr: number, push = 0) => { w.off(w.gold); BLUE.forEach(([x, z], i) => w.blue.set(i, x, z - push, ramp(nb, i, i + 1) || 0.0001, T, Math.PI)); RED.forEach(([x, z], i) => w.red.set(i, x, z + push, ramp(nr, i, i + 1) || 0.0001, T)); };
const steps = [1, 3, 9, 27, 81, 243, 729, 2187];
const zoom: { d: number; y: number }[] = [{ d: 17, y: 9 }, { d: 38, y: 24 }, { d: 50, y: 38 }, { d: 104, y: 74 }, { d: 140, y: 120 }, { d: 300, y: 220 }, { d: 400, y: 350 }, { d: 640, y: 640 }];
// the moment each x3 lands: "teen guna", "teen guna", then five quick beats across "aise saat baar"
const beat = [0, a(25), a(29), a(31), a(31) + (a(34) - a(31)) * 0.22, a(31) + (a(34) - a(31)) * 0.44, a(31) + (a(34) - a(31)) * 0.64, a(31) + (a(34) - a(31)) * 0.82];
const grow = (f: number) => { let k = 0; for (let i = 1; i < 8; i++) k = i - 1 + (f >= beat[i] ? 1 : k - (i - 1)); let lvl = 0; for (let i = 1; i < 8; i++) if (f >= beat[i]) lvl = i; const q = lvl ? ramp(f, beat[lvl], beat[lvl] + 9) : 1; return { lvl, count: lvl ? lerp(steps[lvl - 1], steps[lvl], q) : 1, z: Math.max(0, lvl - 1 + q) }; };
const lz = (z: number) => { const i = Math.min(6, Math.floor(z)), p = z - i; const A = zoom[i], B = zoom[i + 1]; return { d: A.d * Math.pow(B.d / A.d, p), y: A.y * Math.pow(B.y / A.y, p) }; };
const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: "plain", draw: (w, s, p, T) => {
    w.show(DEEP, T); w.dust.group.visible = false; const z = lerp(30, -40, p); w.stage.follow([0, 0, z - 14]); w.stage.look([lerp(5, 5, p), lerp(3.6, 46, smooth(p) ** 1.5), z + 6], [lerp(0, 0, p), lerp(3.4, 0, p), z - lerp(24, 90, p)], 0, 50);
  } },
  { name: "ten", from: a(9), to: a(24), world: "plain", draw: (w, s, p, T) => {
    const on = [a(15), a(13), a(17), a(19)].map((f, i) => ramp(T * 30, f - 4, f + (i > 1 ? 16 : 7))); const gone = ramp(T * 30, a(12) - 2, a(13) - 5); w.show(lerp(27, 1, ramp(T * 30, a(9), a(11))), T, on.map((q) => (T * 30 < a(13) - 4 ? 1 - gone : q))); w.dust.group.visible = false; w.stage.follow([0, 0, 1]); w.stage.orbit([0, 1.6, 1.6], lerp(22, 19.5, p), lerp(-0.4, 0.32, p), 0.42, 44);
    const tag = (text: string, at: V3, show: number) => ({ text, at, show, size: 50, color: "#ffe08a" }); return [tag("1 haathi", [-2.4, 5.0, 2.2], on[0] * (1 - on[2])), tag("1 rath", [2.4, 4.6, 1.2], on[1] * (1 - on[0])), tag("3 ghode", [0, 4.6, -2.4], on[2] * (1 - on[3])), tag("5 paidal", [0, 3.6, 6.2], on[3] * (1 - ramp(T * 30, a(21) - 6, a(21))))];
  } },
  { name: "x3", from: a(24), to: a(34), world: "plain", draw: (w, s, p, T) => {
    const g = grow(T * 30), { d, y } = lz(g.z); w.show(g.count, T); w.dust.group.visible = g.lvl < 4; w.dust.tick(T, 0.7); w.stage.follow([0, 0, 0]); w.stage.look([Math.sin(0.32 - T * 0.04) * d * 0.35, y, d * 0.86], [0, 0, d * 0.16], 0, 44);
  } },
  { name: "x10", from: a(34), to: a(47), world: "map", draw: (w, s, p, T) => {
    w.off(w.blue); w.off(w.red); w.clash.group.visible = false; const n = ramp(T * 30, a(35), a(37) + 6) * 10; for (let i = 0; i < 10; i++) { const x = ((i % 2) - 0.5) * 7.6, z = (Math.floor(i / 2) - 2) * 7.6 + 1; w.gold.set(i, x, z, i === 0 ? 1 : ramp(n, i, i + 1) || 0.0001, T); }
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-9, 9, 8], [9, 36, 40], ramp(p, 0, 0.5)), mix3([-3.8, 0, -12], [0, 0, 8], ramp(p, 0, 0.5)), 0, 44);
  } },
  { name: "camps", from: a(47), to: a(57), world: "map", draw: (w, s, p, T) => {
    const nb = 1 + ramp(T * 30, a(47), a(50) + 6) * 6, nr = ramp(T * 30, a(51), a(54) + 8) * 11; camps(w, T, nb, nr); w.clash.group.visible = false; w.stage.follow([0, 0, 0]); const q = ramp(T * 30, a(50) + 12, a(53)), e = ramp(T * 30, a(55) - 4, a(56)); w.stage.look(mix3(mix3([13, 18, 43], [-15, 19, 10], q), [16, 46, 52], e), mix3(mix3([0, 0, 20], [0, 0, -17], q), [0, 0, 5], e), 0, 48);
    return [{ text: `Pandav: ${Math.round(nb)}`, at: [0, 6.6, 18], show: ramp(nb, 0.1, 1) * (1 - q * (1 - e)), color: "#9cd0ff", size: 58 }, { text: `Kaurav: ${Math.round(nr)}`, at: [0, 6.6, -18], show: ramp(nr, 0.1, 1), color: "#ff9a8a", size: 58 }];
  } },
  { name: "total", from: a(57), to: a(60), world: "plain", draw: (w, s, p, T) => {
    w.show(DEEP, T); w.dust.group.visible = false; w.stage.follow([0, 0, 60]); w.stage.look([lerp(-30, 40, p), lerp(20, 88, smooth(p)), lerp(170, 330, smooth(p))], [0, 0, lerp(60, 40, p)], 0, 48);
  } },
  { name: "face", from: a(60), to: a(68), world: "map", draw: (w, s, p, T) => {
    camps(w, T, 7, 11, lerp(0, 4.4, ramp(p, 0.2, 0.9))); w.clash.group.visible = p > 0.6; w.clash.tick(T, ramp(p, 0.6, 0.95)); w.clash.group.position.set(0, 0, 1); w.stage.follow([0, 0, 2]); w.stage.look(mix3([34, 13, 8], [27, 8.5, 9], p), [0, 1.2, 1.5], 0, 50); return [{ text: "7", at: [3, 6.8, 12], show: 1, color: "#9cd0ff", size: 96 }, { text: "11", at: [3, 6.8, -9], show: 1, color: "#ff9a8a", size: 96 }];
  } },
  { name: "ask", from: a(68), to: END, world: "plain", draw: (w, s, p, T) => {
    w.show(DEEP, T); w.dust.group.visible = false; const q = smooth(p), z = lerp(-20, 30, q); w.stage.follow([0, 0, z - 14]); w.stage.look([5, lerp(26, 3.6, q), z + 6], [0, lerp(0, 3.4, q), z - lerp(60, 24, q)], 0, 50);
  } },
];

/** The running total, large and gold. */
const Count: React.FC = () => { const f = useCurrentFrame(); if (f < a(21) || f >= a(34)) return null; const g = grow(f); return <Big from={f >= beat[g.lvl] && g.lvl ? Math.round(beat[g.lvl]) : a(21)} to={a(34)} text={`${g.lvl ? "x3 = " : "= "}*${fmt(g.count * 10)}*`} size={128} />; };


export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d3-akshauhini/vo.wav" worlds={worlds} shots={shots} flashes={[a(8), a(46)]} keywords={["untaalees", "laakh", "dus", "teen", "guna", "saat", "Akshauhini", "gyarah", "atharah", "jeete"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.35} /><Sfx name="boom" at={a(8)} />{[13, 15, 17, 19].map((n) => <Sfx key={n} name="dhol" at={a(n)} />)}<Sfx name="clang" at={a(23)} volume={0.35} />{beat.slice(1).map((b, i) => <Sfx key={`b${i}`} name="dhol" at={Math.round(b)} />)}<Sfx name="riser" at={a(33)} /><Sfx name="whoosh" at={a(34)} /><Sfx name="boom" at={a(46)} /><Sfx name="dhol" at={a(50)} /><Sfx name="dhol" at={a(54)} /><Sfx name="boom" at={a(59)} /><Sfx name="whoosh" at={a(60)} /><Sfx name="clang" at={a(63)} volume={0.4} /><Sfx name="whoosh" at={a(68)} />
    </>}>
    <Big from={0} to={a(6)} text="Mahabharat mein|*kitne yoddha?*" size={100} />
    <Big from={a(6)} to={a(9)} text="*39 LAKH!*" size={150} />
    <Big from={a(9)} to={a(13)} text="Gin ke dikhata hoon" size={84} />
    <Count />
    <Big from={a(34)} to={a(41)} text="x10 = *2,18,700*" size={112} />
    <Big from={a(41)} to={a(47)} text="1 Akshauhini =|*2,18,700*" size={104} />
    <Big from={a(55)} to={a(57)} text="7 + 11 = *18*" size={122} />
    <Big from={a(57)} to={a(60)} text="*39,36,600*|yoddha" size={128} />
    <Big from={a(60)} to={a(68)} text="7 vs 11…|*7 jeete!*" size={112} />
    <Big from={a(68)} to={END} text="Pandav *kyun*|jeete?" size={114} />
  </WorldReel>
);
