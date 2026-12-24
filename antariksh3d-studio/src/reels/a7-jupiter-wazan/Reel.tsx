// 3D reel "a7-jupiter-wazan": a 50 kg person feels like about 125 kg on Jupiter and about 8 kg on the Moon.
// True: jump heights (0.40 m, 0.16 m, 2.4 m) and their air times are to scale against the 1.7 m person;
// the pull arrows are 1 : 2.5. NOT to scale: planet sizes and distances. The platform, the weighing scale
// and standing on Jupiter are imagination (Jupiter has no solid surface).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, rockGeo, smooth, stage, THREE, torus, treeGeo, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a7-jupiter-wazan/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.34);
export const durationInFrames = t.duration(2.1, 27);
const END = durationInFrames;
const BACK = END - 46; // back to the first picture
const MOON = a(30) + 14; // "Chaand" is heard a little after its word time (there is a pause before it)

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
const jupiterColor = (x: number, y: number, z: number) => {
  if (((x - 0.3) / 0.2) ** 2 + ((y + 0.34) / 0.11) ** 2 < 1 && z > 0) return "#c8492b";
  const q = Math.sin(y * 17 + noise(x, y, z) * 0.45);
  return q > 0.55 ? "#fff0d2" : q > -0.1 ? "#e9b978" : q > -0.65 ? "#c97f48" : "#a85f3a";
};
const earthColor = (x: number, y: number, z: number) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0");
const moonColor = (x: number, y: number, z: number) => (noise(x * 2, y * 2, z * 2) > 0.8 ? "#8f929c" : "#d5d7de");

const man = () => person({ cloth: "#2b3a8c", top: "#ff2d8a", trim: "#ffd24a" });
/** A weighing machine: a footplate, and a round dial on a post to the right. */
const machine = () => {
  const g = new THREE.Group();
  g.add(mesh([P(box(0.9, 0.14, 0.8), "#e8ecf5", [-0.3, 0.07, 0]), P(box(0.78, 0.03, 0.68), "#3a4060", [-0.3, 0.155, 0]), P(box(0.55, 0.08, 0.14), "#c7ccda", [0.3, 0.07, 0]), P(cyl(0.05, 0.05, 1.05, 8), "#c7ccda", [0.62, 0.55, 0])], { shadow: false }));
  const dial = new THREE.Group(); dial.position.set(0.62, 1.3, 0);
  dial.add(mesh([P(cyl(0.44, 0.44, 0.1, 32), "#ffd24a", [0, 0, 0], [Math.PI / 2, 0, 0]), P(cyl(0.37, 0.37, 0.12, 32), "#ffffff", [0, 0, 0], [Math.PI / 2, 0, 0]),
    ...Array.from({ length: 11 }, (_, i) => { const q = lerp(2.2, -2.2, i / 10); return P(box(0.025, 0.08, 0.02), "#20233a", [-Math.sin(q) * 0.3, Math.cos(q) * 0.3, 0.07], [0, 0, q]); })], { shadow: false }));
  const needle = new THREE.Group(); needle.position.z = 0.1;
  const bar = new THREE.Mesh(box(0.045, 0.32, 0.02), glow("#e0123a")); bar.position.y = 0.13; needle.add(bar, new THREE.Mesh(ball(0.05, 1), glow("#e0123a")));
  dial.add(needle); g.add(dial);
  return { group: g, set: (kg: number) => { needle.rotation.z = lerp(2.2, -2.2, kg / 150); } };
};
/** A height ruler with a mark every 10 cm (every 50 cm when tall) and a bright bar at the jump height. */
const ruler = (top: number, step: number, mark: number) => {
  const g = new THREE.Group(), n = Math.round(top / step);
  g.add(mesh([P(box(0.04, top, 0.04), "#ffffff", [0, top / 2, 0]), ...Array.from({ length: n + 1 }, (_, i) => P(box(0.2, 0.022, 0.04), "#ffffff", [-0.08, i * step, 0]))], { shadow: false, material: glow("#ffffff") }));
  const line = new THREE.Mesh(box(1.25, 0.045, 0.045), glow("#ffd24a")); line.position.set(-0.55, mark, -0.2); g.add(line);
  return g;
};
/** Height above ground while jumping: true air time for that gravity, then a short rest. */
const hop = (s: number, H: number, g: number, rest = 0.25) => {
  const air = 2 * Math.sqrt((2 * H) / g), u = (s % (air + rest)) / air;
  return u < 1 ? H * 4 * u * (1 - u) : 0;
};
const pose = (m: ReturnType<typeof person>, pos: V3, T: number, air = 0) => {
  m.group.visible = true; m.group.position.set(...pos); m.group.rotation.set(0, 0, 0);
  m.idle(T);
  const up = Math.min(1, air * 5);
  m.armL.rotation.z = -0.15 - up * 1.9; m.armR.rotation.z = 0.15 + up * 1.9;
  m.legL.rotation.x = -up * 0.25; m.legR.rotation.x = up * 0.12;
};
const downArrow = (len: number, color: string) => {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(box(0.14, len, 0.14), glow(color)); shaft.position.y = -len / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 4), glow(color)); tip.position.y = -len - 0.16; tip.rotation.x = Math.PI;
  g.add(shaft, tip); return g;
};

const worlds: Worlds = {
  jupiter: () => {
    const S = stage({ sky: ["#03040f", "#10153c", "#3a2350"], sun: [-14, 12, 18], sunPower: 2.4, ambient: "#cbd2ff", groundLight: "#8a5a3a", ambientPower: 1.6 });
    S.sun.castShadow = false;
    S.add(stars(600, 19));
    const jup = globe(9, jupiterColor, 110); S.add(jup);
    const deck = mesh([P(cyl(1.55, 1.25, 0.24, 32), "#8fa0d8", [0, -0.13, 0])], { shadow: false }); S.add(deck);
    const rim = new THREE.Mesh(torus(1.55, 0.035, 64, 6), glow("#5ff2ff")); rim.rotation.x = Math.PI / 2; S.add(rim);
    const scale = machine(); S.add(scale.group);
    const me = man(); S.add(me.group);
    const rule = ruler(0.6, 0.1, 0.16); S.add(rule);
    const earthArrow = downArrow(0.6, "#5ff2ff"), jupArrow = downArrow(1.5, "#ffd24a"); S.add(earthArrow, jupArrow);
    // three places, stacked
    const trio = new THREE.Group();
    [2.5, 0.7, -1.1].forEach((y, i) => {
      const row = new THREE.Group(); row.position.y = y;
      row.add(mesh([P(cyl(0.8, 0.65, 0.18, 24), "#8fa0d8", [-0.7, -0.1, 0])], { shadow: false }));
      const m = man(); m.group.position.set(-0.7, 0, 0); m.group.scale.setScalar(0.85); m.armL.rotation.z = -0.15; m.armR.rotation.z = 0.15; row.add(m.group);
      const ballp = globe(0.5, [earthColor, jupiterColor, moonColor][i], 28); ballp.position.set(0.75, 0.75, 0); row.add(ballp);
      trio.add(row);
    });
    S.add(trio);
    return { stage: S, jup, deck, rim, scale, me, rule, earthArrow, jupArrow, trio };
  },
  earth: () => {
    const S = stage({ sky: ["#1f7fe0", "#7cc8ff", "#e6f7ff"], fog: ["#dff2ff", 30, 110], sun: [-10, 16, 14] });
    S.sun.castShadow = false;
    S.add(ground(120, 120, 40, ["#5cae48", "#6dbd52", "#52a040"], { bump: 0.02, seed: 4 }));
    const r = rng(14);
    for (let i = 0; i < 22; i++) { const m = mesh(treeGeo(i + 1), { shadow: false }); m.position.set((r() - 0.5) * 34, 0, -9 - r() * 24); m.scale.setScalar(0.8 + r() * 0.7); S.add(m); }
    const me = man(); S.add(me.group);
    const rule = ruler(0.6, 0.1, 0.4); S.add(rule);
    const shade = new THREE.Mesh(cyl(0.36, 0.36, 0.01, 24), glow("#14301a", 0.35)); shade.position.set(-0.3, 0.04, 0); S.add(shade);
    return { stage: S, me, rule };
  },
  moon: () => {
    const S = stage({ sky: ["#02030a", "#0a0e24", "#1c2142"], sun: [-14, 14, 14], sunPower: 2.4, ambient: "#c8d0ff", groundLight: "#50505c", ambientPower: 1.4 });
    S.sun.castShadow = false;
    S.add(stars(500, 23));
    S.add(ground(160, 160, 50, ["#9a9ca6", "#a9abb5", "#8a8c96"], { bump: 0.05, seed: 9 }));
    const r = rng(33);
    for (let i = 0; i < 40; i++) {
      const x = (r() - 0.5) * 40, z = 3 - r() * 34, s = 0.15 + r() * 0.6;
      if (Math.abs(x) < 2.2 && z > -4) continue;
      const m = mesh(rockGeo(i + 1, "#7d808b"), { shadow: false }); m.position.set(x, 0, z); m.scale.setScalar(s); S.add(m);
    }
    const earth = globe(3, earthColor, 40); earth.position.set(-7, 14, -45); S.add(earth);
    const me = man(); S.add(me.group);
    const scale = machine(); S.add(scale.group);
    const rule = ruler(2.5, 0.5, 2.4); S.add(rule);
    return { stage: S, me, scale, rule, earth };
  },
};

/** Show only what a shot asks for in the Jupiter world. */
const jw = (w: any, T: number, on: { deck?: boolean; scale?: boolean; me?: boolean; rule?: boolean; arrows?: boolean; trio?: boolean }) => {
  w.deck.visible = w.rim.visible = !!on.deck; w.scale.group.visible = !!on.scale; w.me.group.visible = !!on.me;
  w.rule.visible = !!on.rule; w.earthArrow.visible = w.jupArrow.visible = !!on.arrows; w.trio.visible = !!on.trio; w.jup.visible = !on.trio;
  w.jup.position.set(0, 1.8, -40); w.jup.scale.setScalar(1); w.jup.rotation.set(0.05, -0.35 + T * 0.04, -0.05);
  w.rule.position.set(0.55, 0, 0);
};
const onScale = (w: any, T: number, kg: number) => {
  jw(w, T, { deck: true, scale: true, me: true });
  pose(w.me, [-0.3, 0.16, 0], T);
  w.scale.set(kg + Math.sin(T * 9) * 0.8);
};
const HOOK_A: V3 = [0.5, 1.7, 7.4], HOOK_B: V3 = [-0.5, 1.5, 6.9], HOOK_TO: V3 = [0, 1.15, 0];
const hookTags = () => [{ text: "125 KG jaisa", at: [0.45, 0.55, 0.5] as V3, size: 56, color: "#ffd24a" }];
const hook = (w: any, T: number) => onScale(w, T, 125);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "jupiter", draw: (w, s, p, T) => {
    hook(w, T); w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO, 0, 42);
    return hookTags();
  } },
  { name: "weigh", from: a(6), to: a(12), world: "jupiter", draw: (w, s, p, T) => {
    const kg = lerp(50, 125, ramp(T * 30, a(6), a(9)));
    onScale(w, T, kg); w.stage.look(mix3([2.4, 2.0, 6.3], [1.5, 1.8, 6.0], p), [0.05, 1.1, 0], 0, 42);
    return [{ text: `${Math.round(kg)} KG`, at: [0.45, 0.55, 0.5], size: 72, color: "#ffd24a" }];
  } },
  { name: "pull", from: a(12), to: a(19), world: "jupiter", draw: (w, s, p, T) => {
    jw(w, T, { deck: true, me: true, arrows: true });
    pose(w.me, [0, 0, 0], T);
    const k = ramp(T * 30, a(15), a(17));
    w.earthArrow.position.set(-0.85, 2.0, 0); w.jupArrow.position.set(0.85, 2.0, 0);
    w.jupArrow.scale.y = Math.max(0.01, lerp(0.4, 1, k));
    w.stage.look(mix3([-1.2, 1.8, 8.2], [0.6, 1.5, 7.6], smooth(p)), [0, 1.0, 0], 0, 42);
    return [{ text: "Prithvi 1x", at: [-0.85, 2.25, 0], size: 46, color: "#5ff2ff" },
      { text: "Jupiter ≈2.5x", at: [0.85, 2.25, 0], size: 46, color: "#ffd24a", show: ramp(T * 30, a(14), a(14) + 8) }];
  } },
  { name: "earthjump", from: a(19), to: a(26), world: "earth", draw: (w, s, p, T) => {
    const h = hop(s, 0.4, 9.81);
    pose(w.me, [-0.3, h, 0], T, h);
    w.rule.position.set(0.55, 0, 0);
    w.stage.look(mix3([1.2, 1.5, 7.3], [0, 1.3, 6.8], p), [0, 1.1, 0], 0, 42);
    return [{ text: "40 cm", at: [0.55, 0.85, 0], size: 64, color: "#ffd24a" }];
  } },
  { name: "jupjump", from: a(26), to: MOON, world: "jupiter", draw: (w, s, p, T) => {
    jw(w, T, { deck: true, me: true, rule: true });
    const h = hop(s, 0.16, 24.79, 0.15);
    pose(w.me, [-0.3, h, 0], T, h);
    w.stage.look(mix3([-0.5, 1.4, 6.6], [0.2, 1.3, 6.2], p), [0, 1.05, 0], 0, 42);
    return [{ text: "16 cm", at: [0.55, 0.85, 0], size: 64, color: "#ffd24a" }];
  } },
  { name: "moonweigh", from: MOON, to: a(37), world: "moon", draw: (w, s, p, T) => {
    w.rule.visible = false; w.scale.group.visible = true; w.earth.rotation.y = T * 0.2; w.earth.position.set(-5.5, 8, -45);
    const kg = lerp(50, 8, ramp(T * 30, a(33), a(35)));
    w.scale.set(kg + Math.sin(T * 5) * 0.5);
    pose(w.me, [-0.3, 0.16, 0], T);
    w.stage.look(mix3([-2, 1.9, 6.8], [-0.6, 1.7, 6.5], smooth(p)), [0.05, 1.1, 0], 0, 42);
    return [{ text: `${Math.round(kg)} KG jaisa`, at: [0.45, 0.55, 0.5], size: 60, color: "#ffffff" }];
  } },
  { name: "moonjump", from: a(37), to: a(42), world: "moon", draw: (w, s, p, T) => {
    w.scale.group.visible = false; w.rule.visible = true; w.earth.rotation.y = T * 0.2; w.earth.position.set(6, 8, -45);
    const h = hop(s + 0.25, 2.4, 1.62, 0.3);
    pose(w.me, [-0.3, h, 0], T, h);
    w.rule.position.set(0.7, 0, 0);
    w.stage.look(mix3([1.4, 2.0, 12.4], [0, 2.1, 11.8], p), [0, 2.1, 0], 0, 42);
    return [{ text: "≈2.5 m", at: [1.1, 2.0, 0], size: 64, color: "#ffd24a" }];
  } },
  { name: "mass", from: a(42), to: a(53), world: "jupiter", draw: (w, s, p, T) => {
    jw(w, T, { trio: true });
        w.trio.children.forEach((row: THREE.Object3D, i: number) => { row.children[2].rotation.y = T * 0.5 + i; });
    w.stage.look(mix3([-1.6, 2.0, 16.6], [1.2, 1.6, 16], smooth(p)), [0, 1.5, 0], 0, 42);
    const k = (n: number) => ramp(T * 30, a(n), a(n) + 8);
    return [{ text: "Prithvi: 50", at: [0.75, 2.65, 0.6], size: 46, color: "#5ff2ff" },
      { text: "Jupiter: ≈125", at: [0.75, 0.85, 0.6], size: 46, color: "#ffd24a" },
      { text: "Chaand: ≈8", at: [0.75, -0.95, 0.6], size: 46, color: "#ffffff" },
      { text: "mass 50 kg", at: [-1.25, 3.3, 0.6], size: 36, color: "#7dff8a", show: k(49) },
      { text: "mass 50 kg", at: [-1.25, 1.5, 0.6], size: 36, color: "#7dff8a", show: k(50) },
      { text: "mass 50 kg", at: [-1.25, -0.3, 0.6], size: 36, color: "#7dff8a", show: k(51) }];
  } },
  { name: "noground", from: a(53), to: a(64), world: "jupiter", draw: (w, s, p, T) => {
    jw(w, T, { me: true });
    w.jup.position.set(0, -17, -22); w.jup.scale.setScalar(1.55); w.jup.rotation.set(0.5, T * 0.12, 0);
    const y = lerp(1.0, -2.2, p * p);
    pose(w.me, [0, y, lerp(0, -3, p)], T, 1);
    w.me.group.rotation.set(-0.25 - p * 0.5, Math.sin(s * 1.5) * 0.5, s * 0.45);
    w.stage.look(mix3([0, 3.6, 8.5], [1, 4.6, 8], smooth(p)), [0, 0.2, -1.5], 0, 46);
    return [{ text: "Neeche bas gas hi gas", at: [0, 2.2, 0], size: 48, color: "#ffffff", show: ramp(T * 30, a(58), a(58) + 8) }];
  } },
  { name: "ask", from: a(64), to: END, world: "jupiter", draw: (w, s, p, T) => {
    const f = T * 30;
    if (f < BACK) {
      jw(w, T, { trio: true });
      w.trio.children.forEach((row: THREE.Object3D, i: number) => { row.children[2].rotation.y = T * 0.5 + i; });
      w.stage.look(mix3([2.4, 1.0, 16.4], [0.8, 1.5, 15.8], p), [0, 1.5, 0], 0, 42);
      return [{ text: "A) Prithvi", at: [0.75, 2.65, 0.6], size: 60, color: "#5ff2ff" },
        { text: "B) Jupiter", at: [0.75, 0.85, 0.6], size: 60, color: "#ffd24a" },
        { text: "C) Chaand", at: [0.75, -0.95, 0.6], size: 60, color: "#ffffff" }];
    }
    hook(w, T - END / 30); // ends exactly where frame 0 starts
    w.stage.look(mix3(HOOK_B, HOOK_A, smooth((f - BACK) / Math.max(1, END - 1 - BACK))), HOOK_TO, 0, 42);
    return hookTags();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a7-jupiter-wazan/vo.wav" worlds={worlds} shots={shots} flashes={[a(9)]}
    keywords={["Jupiter", "sava", "sau", "dhai", "chaalees", "solah", "Chaand", "aath", "mass", "pachaas", "zameen", "koodna"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="riser" at={a(6)} volume={0.3} />
      <Sfx name="boom" at={a(9)} volume={0.4} />
      <Sfx name="whoosh" at={a(12)} />
      <Sfx name="whoosh" at={a(19)} />
      <Sfx name="tick" at={a(26)} />
      <Sfx name="whoosh" at={MOON} />
      <Sfx name="tick" at={a(37)} />
      <Sfx name="whoosh" at={a(42)} />
      <Sfx name="whoosh" at={a(53)} />
      <Sfx name="tick" at={a(64)} />
    </>}>
    <Big from={0} to={a(6)} text="50 KG →|*125 KG?!*" size={130} />
    <Big from={a(6)} to={a(12)} text="Jupiter par|*wazan*" size={116} />
    <Big from={a(12)} to={a(19)} text="Khinchaav|*2.5 guna*" size={112} />
    <Big from={a(19)} to={a(26)} text="Dharti par|*40 cm*" size={116} />
    <Big from={a(26)} to={MOON} text="Jupiter par|*16 cm*" size={116} />
    <Big from={MOON} to={a(37)} text="Chaand par|*≈8 KG*" size={116} />
    <Big from={a(37)} to={a(42)} text="Kood|*≈2.5 metre!*" size={108} />
    <Big from={a(42)} to={a(53)} text="Mass wahi|*50 KG*" size={112} />
    <Big from={a(53)} to={a(64)} text="Zameen hi|*nahi!*" size={124} />
    <Big from={a(64)} to={BACK} text="Kahan|*koodoge?*" size={124} />
    <Big from={BACK} to={END} text="50 KG →|*125 KG?!*" size={130} />
  </WorldReel>
);
