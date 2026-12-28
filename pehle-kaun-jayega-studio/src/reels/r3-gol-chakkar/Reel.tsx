// r3-gol-chakkar: who has the right of way, the car inside the roundabout or the one entering? Answer: neeli (inside).
// Rule: Driving Regulations 2017, 10(1). North = -z, east = +x. India keeps left, the roundabout runs clockwise from above.
import React from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { brand } from "../../brand";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, ground, mesh, mix3, P, path3, ramp, rng, smooth, stage, torus, treeGeo, type V3 } from "../../world3d/kit";
import { buildingGeo, carGeo } from "../../world3d/city";
import words from "../../../public/reels/r3-gol-chakkar/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;
const FPS = 30;
const REVEAL = a(28);
const COUNT_AT = REVEAL - 150;
const sec = (n: number) => a(n) / FPS;

const R = 5.4; // centre line of the circulating lane
const RO = 7.6; // outer edge of the roundabout
const LANE = 1.9;
/** Point on the circle: q in degrees, growing q runs clockwise seen from above. */
const C = (q: number, r = R, y = 0): V3 => [r * Math.cos((q * Math.PI) / 180), y, r * Math.sin((q * Math.PI) / 180)];
const curve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");

// Neeli: already inside (east side), goes round past the south entry and leaves to the west.
const NEELI = curve([C(15), C(45), C(75), C(105), C(135), C(154), [-7.3, 0, 2.2], [-10.5, 0, LANE], [-20, 0, LANE], [-55, 0, LANE]]);
// Peeli: waits on the south arm, joins clockwise, leaves to the north.
const PEELI = curve([[-LANE, 0, 10.4], [-LANE, 0, 8], [-2.6, 0, 5.9], C(128), C(155), C(180), C(205), C(235), [-2.1, 0, -7.2], [-LANE, 0, -10.5], [-LANE, 0, -20], [-LANE, 0, -55]]);

/** Distance covered u seconds after starting. */
const run = (u: number) => (u <= 0 ? 0 : u < 1 ? 5 * u * u : 5 + 10 * (u - 1));
const pose = (c: THREE.CatmullRomCurve3, d: number) => {
  const u = Math.min(1, d / c.getLength()), p = c.getPointAt(u), g = c.getTangentAt(u);
  return { p: [p.x, p.y, p.z] as V3, ry: Math.atan2(g.x, g.z) };
};

const worlds: Worlds = {
  chakkar: () => {
    const S = stage({ sky: ["#1b6fc0", "#7cc4ee", "#ffe6b8"], fog: ["#e9dcbc", 80, 190], sun: [-14, 28, 14], shadow: 24 });
    S.add(ground(260, 260, 60, ["#8fbf5a", "#86b552", "#98c763"], { bump: 0 }));
    const flat = (w: number, d: number, x: number, z: number, c: string, y = 0.03) => P(box(w, 0.04, d), c, [x, y, z]);
    const marks = [flat(7.6, 200, 0, 0, "#4a4d57"), flat(200, 7.6, 0, 0, "#4a4d57", 0.035), P(cyl(RO, RO, 0.04, 64), "#4a4d57", [0, 0.045, 0])];
    for (let d = 10; d < 70; d += 3.4) for (const s of [-1, 1]) marks.push(flat(0.16, 1.8, 0, s * d, "#f2f0e6", 0.08), flat(1.8, 0.16, s * d, 0, "#f2f0e6", 0.08));
    // broken line at each entry, across the incoming (left-hand) half only
    for (let i = 0; i < 4; i++) {
      const o = 0.45 + i * 0.9, e = RO + 0.25;
      marks.push(flat(0.55, 0.28, -o, e, "#ffffff", 0.085), flat(0.55, 0.28, o, -e, "#ffffff", 0.085), flat(0.28, 0.55, e, o, "#ffffff", 0.085), flat(0.28, 0.55, -e, -o, "#ffffff", 0.085));
    }
    const k = 3.8, e = Math.sqrt(RO * RO - k * k);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      marks.push(P(box(0.32, 0.22, 60), "#d9d2c0", [sx * (k + 0.16), 0.09, sz * (e + 30)]), P(box(60, 0.22, 0.32), "#d9d2c0", [sx * (e + 30), 0.09, sz * (k + 0.16)]));
    }
    for (const q0 of [0, 90, 180, 270]) for (let q = q0 + 33; q <= q0 + 57; q += 6) {
      marks.push(P(box(0.32, 0.22, RO * 0.11), "#d9d2c0", C(q, RO + 0.16, 0.09), [0, (-q * Math.PI) / 180, 0]));
    }
    S.add(mesh(marks, { shadow: false }));
    // central island
    const island = [P(cyl(3.3, 3.4, 0.45, 40), "#f2f0e6", [0, 0.22, 0]), P(cyl(2.9, 2.9, 0.2, 40), "#6fa844", [0, 0.5, 0]), P(cyl(0.9, 1.1, 0.5, 12), "#d9d2c0", [0, 0.8, 0]), P(ball(0.8, 1), "#4f8f3a", [0, 1.5, 0])];
    for (let i = 0; i < 24; i++) island.push(P(box(0.45, 0.47, 0.12), "#2b2b30", C(i * 15, 3.36, 0.23), [0, (-i * 15 * Math.PI) / 180 + Math.PI / 2, 0]));
    for (let i = 0; i < 14; i++) island.push(P(ball(0.28, 0), i % 2 ? "#ff6f91" : "#ffd23f", C(i * 25.7, 2.2, 0.75)));
    S.add(mesh(island));
    // painted direction arrows, all clockwise
    for (const q of [62, 152, 242, 332]) {
      const chevron = mesh([P(box(0.24, 0.03, 1), "#ffffff", [-0.32, 0, 0], [0, 0.7, 0]), P(box(0.24, 0.03, 1), "#ffffff", [0.32, 0, 0], [0, -0.7, 0])], { shadow: false });
      S.add(put(chevron, C(q, R, 0.09), (-q * Math.PI) / 180));
    }
    const r = rng(31);
    ([[-13, -15], [13, -16], [-15, -29], [16, -31], [-27, -13], [28, -12]] as const).forEach(([x, z], i) => S.add(put(mesh(buildingGeo(i + 3, 7, 6 + r() * 5, 7)), [x, 0, z])));
    ([[-8, -8], [8.2, -8], [-8.4, 8.6], [8.4, 8.4], [-7.5, 16], [7.5, 17], [-7, -20], [7, -23], [-19, 7.5], [19, 8], [11, 13], [-12, 25], [8, 28], [-12, -8], [12, -7]] as const).forEach(([x, z], i) => S.add(put(mesh(treeGeo(i + 5)), [x, 0, z], i, 0.75 + r() * 0.3)));
    // glow over the whole circulating road ("inside")
    const zone = new THREE.Mesh(new THREE.RingGeometry(3.5, RO - 0.1, 72), new THREE.MeshBasicMaterial({ color: "#d4ff3a", transparent: true, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.y = 0.11;
    const halo = new THREE.Mesh(torus(2.5, 0.16, 40), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    halo.rotation.x = Math.PI / 2;
    const flow = path3([C(20, 6.6, 0.4), C(48, 6.6, 0.4), C(76, 6.6, 0.4), C(100, 6.6, 0.4)], "#ffffff", 0.16);
    const peeli = mesh(carGeo("#ffc61a")), neeli = mesh(carGeo("#1f6fe0"));
    S.add(zone, halo, flow.group, peeli, neeli);
    return { stage: S, peeli, neeli, zone, halo, flow };
  },
};

type Extra = { zone?: number; halo?: boolean; flow?: number };
/** Sets everything that can move, in every shot. dn, dp = distance each car has driven. */
const scene = (w: any, T: number, dn = 0, dp = 0, x: Extra = {}) => {
  const bob = (i: number) => Math.abs(Math.sin(T * 9 + i * 2)) * 0.025;
  const n = pose(NEELI, dn), p = pose(PEELI, dp);
  put(w.neeli, [n.p[0], bob(0), n.p[2]], n.ry);
  put(w.peeli, [p.p[0], bob(1), p.p[2]], p.ry);
  w.zone.visible = (x.zone ?? 0) > 0.01;
  w.zone.material.opacity = (x.zone ?? 0) * (0.55 + 0.1 * Math.sin(T * 5));
  w.halo.visible = !!x.halo;
  w.halo.position.set(n.p[0], 0.18, n.p[2]);
  w.halo.scale.setScalar(1 + 0.06 * Math.sin(T * 7));
  w.flow.tick(x.flow ?? 0);
  w.stage.follow([0, 0, 0]);
  return { n: n.p, p: p.p };
};

const tag = (text: string, p: V3, color: string, show = 1, up = 2.7): Pin => ({ text, color, at: [p[0], up, p[2]], show, size: 56 });
const BLUE = "#9cc8ff", GOLD = "#ffe27a";
const fade = (T: number, n: number) => ramp(T, sec(n) - 0.1, sec(n) + 0.2);

/** The high view from the south used for the hook, the choices, the timer and the ending. */
const WIDE_A: V3 = [2, 39, 34], WIDE_B: V3 = [-2, 37, 32], AIM: V3 = [0, 0, 4.6];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([4, 41, 37], WIDE_A, smooth(p)), AIM, 0, 40);
  } },
  { name: "inside", from: a(5), to: a(14), world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T, 0, 0, { halo: T > sec(9), flow: ramp(T, sec(9), sec(9) + 0.7) });
    w.stage.look(mix3([13, 22, 24], [10, 19, 21], smooth(p)), [2, 0, 3], 0, 43);
    return [tag("Neeli: andar", c.n, BLUE, fade(T, 9))];
  } },
  { name: "entry", from: a(14), to: a(19), world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T);
    w.stage.look(mix3([-10, 15, 29], [-7, 14, 26], smooth(p)), [-1, 0, 7.5], 0, 42);
    return [tag("Peeli: entry par", c.p, GOLD)];
  } },
  { name: "who", from: a(19), to: a(24), world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T); w.stage.look(mix3([-2, 33, 32], [0, 35, 31], smooth(p)), AIM, 0, 42);
    return [tag("Neeli", c.n, BLUE, fade(T, 19)), tag("Peeli", c.p, GOLD, fade(T, 21))];
  } },
  { name: "timer", from: a(24), to: REVEAL, world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T); w.stage.look(mix3(WIDE_A, WIDE_B, smooth(p)), [0, 0, 9], 0, 40);
    return [tag("Neeli", c.n, BLUE), tag("Peeli", c.p, GOLD)];
  } },
  // Answer: neeli drives past the entry while peeli stays behind the line.
  { name: "answer", from: REVEAL, to: a(30), world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T, run(s - 0.25), 0, { halo: true });
    w.stage.look(mix3([3, 33, 33], [0, 31, 31], smooth(p)), [-0.5, 0, 4.8], 0, 42);
    return [tag("1: Neeli", c.n, BLUE), tag("Peeli ruki", c.p, GOLD, ramp(s, 0.4, 0.7))];
  } },
  // Why: back to the waiting picture, with the inside of the roundabout lit.
  { name: "why", from: a(30), to: a(42), world: "chakkar", draw: (w, s, p, T) => {
    const lit = ramp(T, sec(34) - 0.3, sec(34) + 0.2);
    const c = scene(w, T, 0, 0, { zone: lit, halo: T > sec(36), flow: ramp(T, sec(36), sec(36) + 0.8) });
    w.stage.look(mix3([-6, 29, 30], [5, 31, 30], smooth(p)), [0, 0, 4.8], 0, 42);
    return [tag("Ghusne wali", c.p, GOLD), tag("Andar", [-5.2, 0, -1], "#b8f23a", lit, 0.6), tag("Haq pehle", c.n, BLUE, fade(T, 39))];
  } },
  // Replay in order, running on into the safety line.
  { name: "order", from: a(42), to: a(47), world: "chakkar", draw: (w, s, p, T) => {
    const c = scene(w, T, run(T - sec(42)), run(T - sec(45) - 0.1));
    w.stage.look(mix3([-4, 34, 32], [-2, 35, 32], smooth(p)), [-0.5, 0, 4.4], 0, 43);
    return [tag("1: Neeli", [Math.max(-7, c.n[0]), 0, c.n[2]], BLUE, c.n[0] > -9 ? 1 : 0), tag("2: Peeli", c.p, GOLD, fade(T, 45))];
  } },
  { name: "slow", from: a(47), to: a(54), world: "chakkar", draw: (w, s, p, T) => {
    // peeli carries on gently round the roundabout
    const from = run(sec(47) - sec(45) - 0.1);
    const c = scene(w, T, 60, from + 4 * s);
    w.stage.look(mix3([-20, 20, 18], [-18, 22, 12], smooth(p)), [-2, 0, 0.5], 0, 44);
    return [tag("Dheere", c.p, GOLD)];
  } },
  { name: "ask", from: a(54), to: END, world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-9, 25, 30], [4, 41, 37], smooth(p)), mix3([-0.8, 0, 6], AIM, smooth(p)), 0, 41);
  } },
];

const Timer: React.FC = () => {
  const f = useCurrentFrame();
  if (f < COUNT_AT || f >= REVEAL) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 420, top: 232 }}>
        <Countdown at={COUNT_AT} size={220} />
      </div>
      <div style={{ position: "absolute", left: 90, width: 840, top: 1190 }}>
        <CommentBanner at={COUNT_AT} text="Comment karo: Neeli ya Peeli?" sub="Pehla haq kiska?" />
      </div>
    </>
  );
};

/** The rule's source, on screen while the reason is spoken. */
const Source: React.FC = () => {
  const f = useCurrentFrame();
  if (f < a(30) || f >= a(47)) return null;
  return (
    <div data-el="source" data-kind="content" style={{ position: "absolute", left: 100, width: 840, top: 1350, textAlign: "center", fontFamily: brand.font, fontWeight: 700, fontSize: 36, lineHeight: 1.3, color: brand.colors.text, background: brand.colors.surface, borderRadius: 18, padding: "6px 0 2px" }}>
      Driving Regulations 2017, niyam 10(1)
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/r3-gol-chakkar/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["Pehle", "Neeli", "neeli", "neeli.", "Peeli", "peeli,", "peeli.", "andar", "haq", "dheere,"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(9)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} volume={0.4} />
      <Sfx name="whoosh" at={a(42)} />
      <Sfx name="whoosh" at={a(45)} />
      <Sfx name="whoosh" at={a(59)} volume={0.4} />
    </>}>
    <Big from={0} to={a(5)} text="Gol chakkar.|*Pehle kaun?*" size={112} color={brand.colors.gold} />
    <Big from={a(5)} to={a(9)} text="Na signal|*na police*" color={brand.colors.gold} />
    <Big from={a(9)} to={a(14)} text="Neeli|*andar hai*" color={brand.colors.gold} />
    <Big from={a(14)} to={a(19)} text="Peeli|*aana chahti hai*" size={96} color={brand.colors.gold} />
    <Big from={a(19)} to={a(24)} text="Haq *kiska?*" size={120} color={brand.colors.gold} />
    <Big from={a(24)} to={COUNT_AT} text="*5 second*" size={120} color={brand.colors.gold} />
    <Big from={REVEAL} to={a(30)} text="Jawab: *Neeli*" size={120} color={brand.colors.gold} />
    <Big from={a(30)} to={a(36)} text="Chakkar mein|*ghuste waqt*" color={brand.colors.gold} />
    <Big from={a(36)} to={a(42)} text="*Andar waale*|ka haq pehle" color={brand.colors.gold} />
    <Big from={a(42)} to={a(47)} text="Pehle *Neeli*|phir Peeli" color={brand.colors.gold} />
    <Big from={a(47)} to={a(54)} text="Phir bhi|*dheere*" color={brand.colors.gold} />
    <Big from={a(54)} to={a(59)} text="Aap entry par|*rukte ho?*" color={brand.colors.gold} />
    <Big from={a(59)} to={END} text="Aur paheli?|*Follow karo*" color={brand.colors.gold} />
    <Source />
    <Timer />
  </WorldReel>
);
