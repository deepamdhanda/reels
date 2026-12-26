// 3D reel "a9-chaand-door": the Moon moves about 3.8 cm farther from Earth every year.
// True: Moon's radius is 0.27 of Earth's; the 3 m pole beside a person of about 1.75 m.
// Artist's drawing: the Earth-Moon distance (not to scale), the laser beam, the drift speed, the ancient
// landscape and how big the old Moon looks in the sky.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, person, ramp, rng, rockGeo, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a9-chaand-door/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.39);
export const durationInFrames = t.duration(1.4, 27);
const END = durationInFrames;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(160 + r() * 100), s = 0.2 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};
/** A faceted sphere coloured face by face from its direction. */
const globe = (r: number, color: (x: number, y: number, z: number) => string, seg = 56) => {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)).toNonIndexed();
  g.deleteAttribute("uv");
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const m = [0, 1, 2].map((ax) => (p.getComponent(i, ax) + p.getComponent(i + 1, ax) + p.getComponent(i + 2, ax)) / 3 / r);
    c.set(color(m[0], m[1], m[2]));
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, vmat());
};
const noise = (x: number, y: number, z: number) => Math.sin(x * 4.1 + y * 2.3) + Math.sin(y * 5.3 - z * 3.7) + Math.sin(z * 4.7 + x * 3.1);
const earthColor = (x: number, y: number, z: number) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0");
const CRATERS: V3[] = [[0.3, 0.4, 0.87], [-0.55, -0.1, 0.83], [0.1, -0.6, 0.79], [-0.2, 0.75, 0.63], [0.75, -0.2, 0.63], [-0.8, 0.45, 0.4]];
const moonColor = (x: number, y: number, z: number) => {
  for (const [i, c] of CRATERS.entries()) { const d = Math.hypot(x - c[0], y - c[1], z - c[2]); if (d < 0.17 + (i % 3) * 0.05) return "#9a9891"; }
  return noise(x * 1.4, y * 1.4, z * 1.4) > 0.9 ? "#b4b1a8" : "#e6e2d6";
};

const ER = 3.1, MR = ER * 0.2727;
const EARTH: V3 = [-1.2, -1.7, 0];
const MOON: V3 = [1.6, 4.6, 0];
const DIR = new THREE.Vector3(MOON[0] - EARTH[0], MOON[1] - EARTH[1], 0).normalize();
const DIST = Math.hypot(MOON[0] - EARTH[0], MOON[1] - EARTH[1]);
/** A point on the Earth to Moon line, d units from the Earth's centre. */
const along = (d: number): V3 => [EARTH[0] + DIR.x * d, EARTH[1] + DIR.y * d, 0];
const ANG = Math.atan2(DIR.y, DIR.x) - Math.PI / 2;

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#10153c", "#33204c"], sun: [-16, 8, 14], sunPower: 2.6, ambient: "#cbd2ff", groundLight: "#6a5a8a", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(700, 9));
    const earth = globe(ER, earthColor, 48); earth.position.set(...EARTH); S.add(earth);
    const moon = globe(MR, moonColor, 48); S.add(moon);
    const dashes = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(box(0.08, 0.26, 0.08), glow("#9fb0ff")); m.rotation.z = ANG; S.add(m); return m; });
    const arrows = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 4), glow("#ffd24a")); m.rotation.z = ANG; S.add(m); return m; });
    const beam = new THREE.Mesh(box(0.09, 1, 0.09), glow("#ff4a5a", 0.6)); beam.rotation.z = ANG; S.add(beam);
    const pulse = new THREE.Mesh(ball(0.28, 1), glow("#ff7a80")); S.add(pulse);
    const extra = new THREE.Mesh(box(0.34, 1, 0.34), glow("#ffd24a")); extra.rotation.z = ANG; S.add(extra);
    const ghost = new THREE.Mesh(torus(MR, 0.045, 48, 6), glow("#9fb0ff")); ghost.position.set(...MOON); S.add(ghost);
    return { stage: S, earth, moon, dashes, arrows, beam, pulse, extra, ghost };
  },
  props: () => {
    const S = stage({ sky: ["#0a0c24", "#2b2a66", "#7a4a7e"], sun: [-10, 14, 16], sunPower: 2.4, ambient: "#e0dcff", groundLight: "#8a6a5a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(400, 4));
    // a fingertip with its nail, and a ruler
    const hand = new THREE.Group();
    hand.add(mesh([P(cyl(1.25, 1.55, 6, 24), "#c98a5e", [0, -3, 0]), P(ball(1.25, 3), "#c98a5e", [0, 0, 0], [0, 0, 0], [1, 1.25, 1])], { shadow: false }));
    hand.add(mesh([P(ball(1, 3), "#f0a3a0", [0, 0.2, 1.0], [0, 0, 0], [0.82, 1.2, 0.36])], { shadow: false }));
    const tip = mesh([P(ball(1, 3), "#fff6ea", [0, 0, 0], [0, 0, 0], [0.7, 1, 0.3])], { shadow: false }); hand.add(tip);
    S.add(hand);
    const ruler = mesh([P(box(1.1, 6.4, 0.2), "#ffd24a", [0, 0, 0]), ...Array.from({ length: 31 }, (_, i) => P(box(i % 5 ? 0.3 : 0.55, 0.05, 0.05), "#14101c", [-0.55 + (i % 5 ? 0.15 : 0.275), -3 + i * 0.2, 0.12]))], { shadow: false }); S.add(ruler);
    // a person beside a pole that grows to 3 m
    const life = new THREE.Group();
    life.add(mesh([P(cyl(3.2, 3.4, 0.3, 40), "#8fa0d8", [0, -0.15, 0])], { shadow: false }));
    const man = person({ top: "#ff8a1f", cloth: "#2a4a9a", hair: "#1a1210" }); man.group.position.set(-0.75, 0, 0); life.add(man.group);
    const pole = mesh([P(box(0.32, 1, 0.32), "#ffd24a", [0, 0.5, 0])], { shadow: false }); pole.position.set(0.75, 0, 0); life.add(pole);
    const marks = [1, 2, 3].map((h) => { const m = mesh([P(box(0.7, 0.05, 0.36), "#ffffff")], { shadow: false }); m.position.set(0.75, h, 0); life.add(m); return m; });
    const mini = globe(0.42, moonColor, 24); life.add(mini);
    S.add(life);
    return { stage: S, hand, tip, ruler, life, man, marks, pole, mini };
  },
  sky: () => {
    const S = stage({ sky: ["#0b0620", "#4a1c4e", "#d0603a"], sun: [-14, 10, 16], sunPower: 2.5, ambient: "#ffd5c5", groundLight: "#6a3a3a", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(350, 17));
    const r = rng(33);
    S.add(mesh([P(box(200, 1, 120), "#3a2130", [0, -6.5, -40])], { shadow: false }));
    for (let i = 0; i < 46; i++) {
      const m = mesh(rockGeo(i + 1, i % 2 ? "#4a2a38" : "#63343a"), { shadow: false }), s = 0.5 + r() * r() * 2.6;
      m.scale.setScalar(s); m.position.set((r() - 0.5) * 36, -6 + s * 0.2, -28 + r() * 36); S.add(m);
    }
    const big = globe(1, moonColor, 64); S.add(big);
    const small = globe(1, moonColor, 32); S.add(small);
    return { stage: S, big, small };
  },
};

/** The space world. push = how far the Moon has drifted from its start (units). */
const space = (w: any, T: number, push: number, on: { arrows?: boolean; laser?: number; extra?: number; ghost?: boolean } = {}) => {
  w.earth.rotation.y = T * 0.25;
  const m = along(DIST + push);
  w.moon.position.set(...m); w.moon.rotation.y = -0.2 + Math.sin(T * 0.5) * 0.12;
  w.dashes.forEach((d: THREE.Mesh, i: number) => { const u = ER + 0.35 + (i / 16) * (DIST + push - MR - ER - 0.5); d.position.set(...along(u)); });
  w.arrows.forEach((c: THREE.Mesh, i: number) => {
    const u = (T * 0.8 + i / 3) % 1;
    c.visible = !!on.arrows; c.position.set(...along(DIST + push + MR + 0.5 + u * 1.5)); c.scale.setScalar(Math.sin(u * Math.PI) * 0.9 + 0.1);
  });
  const L = DIST + push - MR - ER;
  w.beam.visible = w.pulse.visible = on.laser !== undefined;
  w.beam.position.set(...along(ER + L / 2)); w.beam.scale.y = L;
  const k = on.laser ?? 0, go = k < 0.5 ? k * 2 : 2 - k * 2;
  w.pulse.position.set(...along(ER + L * go));
  const e = on.extra ?? 0;
  w.extra.visible = e > 0.02; w.extra.position.set(...along(DIST - MR + e / 2)); w.extra.scale.y = Math.max(0.01, e);
  w.ghost.visible = !!on.ghost;
};

const HOOK_A: V3 = [1, 2.5, 29], HOOK_B: V3 = [-2.5, 2, 27], HOOK_TO: V3 = [0.2, 2.3, 0];
const drift = (T: number) => 0.2 + (T % 3) * 0.22;

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "space", draw: (w, s, p, T) => {
    space(w, T, T * 0.4, { arrows: true, ghost: true });
    w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO, 0, 42);
    return [{ text: "Chaand", at: [MOON[0] - 2.6, MOON[1] + 0.4, 0], size: 50, color: "#ffffff" }, { text: "Prithvi", at: [EARTH[0], EARTH[1], ER], size: 50, color: "#5ff2ff" }];
  } },
  { name: "laser", from: a(8), to: a(14), world: "space", draw: (w, s, p, T) => {
    space(w, T, 0.2, { laser: (s * 0.55) % 1 });
    w.stage.look(mix3([5, 1, 27], [2, 3, 23], smooth(p)), [0.3, 2.4, 0], 0, 42);
    return [{ text: "Laser se naapa", at: [-1.8, 4.2, 0], size: 46, color: "#ff9aa0" },
      { text: "≈ 3.8 cm har saal", at: [1.2, 1.4, 3], size: 62, color: "#ffd24a", show: ramp(T * 30, a(10), a(10) + 6) }];
  } },
  { name: "nail", from: a(14), to: a(20), world: "props", draw: (w, s, p, T) => {
    w.hand.visible = w.ruler.visible = true; w.life.visible = false;
    w.hand.position.set(-1.2, 1.4, 0); w.hand.rotation.set(0, 0.15, 0.04);
    const g = smooth(p);
    w.tip.position.set(0, 1.05 + g * 0.55, 0.82); w.tip.scale.set(1, 0.6 + g * 0.45, 1);
    w.ruler.position.set(2.2, 1, 0.3);
    w.stage.look(mix3([-3, 3, 19], [1.5, 2, 17], g), [0.2, 1.3, 0], 0, 42);
    return [{ text: "Naakhoon: ≈ 3-4 cm/saal", at: [0.3, -0.4, 2], size: 52, color: "#ffffff" }];
  } },
  { name: "life", from: a(20), to: a(30), world: "props", draw: (w, s, p, T) => {
    w.hand.visible = w.ruler.visible = false; w.life.visible = true;
    const k = ramp(T * 30, a(23), a(28)), h = 3.04 * k;
    w.pole.scale.y = Math.max(0.01, h);
    w.marks.forEach((m: THREE.Object3D, i: number) => (m.visible = h >= i + 1));
    w.mini.position.set(0.75, h + 0.45, 0); w.mini.rotation.y = T * 0.3;
    w.man.idle(T);
    w.stage.look(mix3([2.4, 2.8, 11.4], [-0.9, 2.5, 10.8], smooth(p)), [0, 2.25, 0], 0, 42);
    return [{ text: `${Math.round(k * 80)} saal`, at: [-0.8, 2.6, 0], size: 56, color: "#5ff2ff" }, { text: `≈ ${(k * 3).toFixed(1)} metre`, at: [1.5, 1.6, 0.5], size: 56, color: "#ffd24a" }];
  } },
  { name: "years", from: a(30), to: a(41), world: "space", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(33), a(40));
    space(w, T, k * 1.3, { ghost: true, extra: k * 1.3, arrows: true });
    w.stage.look(mix3([-3, 4, 30], [2, 3, 29], smooth(p)), [0.3, 2.6, 0], 0, 42);
    return [{ text: `${(k * 10).toFixed(0)} crore saal`, at: [-2.4, 4.4, 0], size: 56, color: "#5ff2ff", show: ramp(T * 30, a(33), a(33) + 6) },
      { text: `+${Math.round(k * 38) * 100} km`, at: [2.6, 3, 1], size: 66, color: "#ffd24a", show: ramp(T * 30, a(37), a(37) + 6) },
      { text: "aaj ki raftaar se", at: [-2.3, 2.8, 0], size: 44, color: "#ffffff" }];
  } },
  { name: "old", from: a(41), to: a(53), world: "sky", draw: (w, s, p, T) => {
    w.small.visible = false; w.big.visible = true;
    const k = ramp(T * 30, a(46), a(52));
    w.big.position.set(0, 2.2 - k * 0.3, -12); w.big.scale.setScalar(lerp(4.4, 5.4, smooth(p))); w.big.rotation.y = T * 0.08;
    w.stage.look(mix3([-2.5, -1.5, 23], [1.5, -2.5, 22], smooth(p)), [0, 0.6, -6], 0, 42);
    return [{ text: "Bahut purana samay", at: [0, -1.6, -5], size: 46, color: "#ffffff" }];
  } },
  { name: "ask", from: a(53), to: a(61), world: "sky", draw: (w, s, p, T) => {
    w.small.visible = w.big.visible = true;
    w.big.position.set(-1.2, -0.2, -8); w.big.scale.setScalar(3); w.big.rotation.y = T * 0.1;
    w.small.position.set(2.2, 6, -8); w.small.scale.setScalar(0.85); w.small.rotation.y = T * 0.2;
    w.stage.look(mix3([1.5, -1, 24], [-1, -1.5, 23], smooth(p)), [0, 0.8, -6], 0, 42);
    return [{ text: "Door wala", at: [-1.8, 6, -8], size: 60, color: "#5ff2ff", show: ramp(T * 30, a(59), a(59) + 6) },
      { text: "Paas wala", at: [-1.2, -0.4, -4.8], size: 60, color: "#ffd24a", show: ramp(T * 30, a(54), a(54) + 6) }];
  } },
  { name: "follow", from: a(61), to: END, world: "space", draw: (w, s, p, T) => {
    const back = ramp(T * 30, END - 36, END - 1);
    // ends exactly where frame 0 starts
    space(w, T - END / 30, lerp(drift(T), 0, back) * 0.6, { arrows: true, ghost: true });
    w.stage.look(mix3(mix3([-1.5, 3, 30], HOOK_B, smooth(p)), HOOK_A, back), mix3([0.2, 2.3, 0], HOOK_TO, back), 0, 42);
    return [{ text: "Roz ek antariksh sawaal", at: [0.6, 1.8, 3], size: 52, color: "#ffffff", show: 1 - back },
      { text: "Follow karo", at: [0.6, 0.2, 3], size: 66, color: "#ffd24a", show: ramp(T * 30, a(70), a(70) + 6) * (1 - back) }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a9-chaand-door/vo.wav" worlds={worlds} shots={shots} flashes={[a(41)]}
    keywords={["Chaand", "door", "centimetre", "naakhoon", "metre", "karod", "kilometre", "paas", "bada", "Voyager", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(8)} />
      <Sfx name="tick" at={a(14)} />
      <Sfx name="whoosh" at={a(20)} />
      <Sfx name="riser" at={a(30)} volume={0.3} />
      <Sfx name="boom" at={a(41)} volume={0.35} />
      <Sfx name="tick" at={a(53)} />
      <Sfx name="whoosh" at={a(61)} />
    </>}>
    <Big from={0} to={a(8)} text="CHAAND|*DOOR JA RAHA*" size={112} />
    <Big from={a(8)} to={a(14)} text="Har saal|*3.8 cm door*" size={112} />
    <Big from={a(14)} to={a(20)} text="Jaise aapke|*naakhoon*" size={112} />
    <Big from={a(20)} to={a(30)} text="Zindagi bhar mein|*≈ 3 metre*" size={96} />
    <Big from={a(30)} to={a(41)} text="10 crore saal?|*3,800 km*" size={108} />
    <Big from={a(41)} to={a(53)} text="Kabhi tha|*bahut paas*" size={120} />
    <Big from={a(53)} to={a(61)} text="Paas wala ya|*door wala?*" size={108} />
    <Big from={a(61)} to={END} text="Kal: *Voyager*|ek din door" size={108} />
  </WorldReel>
);
