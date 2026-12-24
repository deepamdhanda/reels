// 3D reel "a6-venus-ulta-din": on Venus one spin (243 days) is longer than one year (225 days), and it spins backwards.
// True: orbit and spin follow the same day counter (224.7 and 243 days), both seen from the north
// (orbit anticlockwise, Venus spin clockwise). Earth and Venus are near their true relative size.
// NOT to scale: Sun, orbit radius and Venus in the orbit shots. Surface, cloud colours, markers, arrows,
// the person, the cake and the visible sunrise are an artist's drawing (thick clouds hide the real Sun).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, ground, mesh, mix3, P, person, ramp, rng, rockGeo, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a6-venus-ulta-din/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.34);
export const durationInFrames = t.duration(2.9, 29);
const END = durationInFrames;
const BACK = END - 54; // back to the first picture

const YEAR = 224.7, SPIN = 243;
const TAU = Math.PI * 2;
const ORBIT = 10;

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
const globe = (r: number, color: (x: number, y: number, z: number) => string, seg = 44) => {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)).toNonIndexed();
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
const venusColor = (x: number, y: number, z: number) => {
  const q = Math.sin(y * 9 + noise(x, y, z) * 1.3);
  return q > 0.55 ? "#ffe2a0" : q < -0.6 ? "#d9812f" : noise(z * 2, x * 2, y * 2) > 1 ? "#f7c76a" : "#eeaa48";
};
const earthColor = (x: number, y: number, z: number) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0");

/** A planet of radius 1 with a red flag-pin on its equator, so the spin can be seen. */
const planet = (color: (x: number, y: number, z: number) => string) => {
  const g = new THREE.Group();
  g.add(globe(1, color));
  g.add(mesh([P(cyl(0.035, 0.035, 0.5, 6), "#ffffff", [0, 0, 1.2], [Math.PI / 2, 0, 0]), P(ball(0.15, 1), "#ff2d55", [0, 0, 1.47])], { shadow: false }));
  return g;
};
/** A curved arrow round the equator. dir -1 = clockwise seen from the north. */
const arrow = (dir: 1 | -1, color: string) => {
  const flat = new THREE.Group(), R = 1.6;
  flat.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.045, 8, 60, Math.PI * 1.5), glow(color)));
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 10), glow(color));
  if (dir === -1) { head.position.set(R, 0, 0); head.rotation.z = Math.PI; }
  else { head.position.set(0, -R, 0); head.rotation.z = -Math.PI / 2; }
  flat.add(head); flat.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.add(flat); return g;
};

const DOTS = 90;
const dots = (color: string, size: number) => {
  const m = new THREE.InstancedMesh(ball(size, 1), glow(color), DOTS);
  m.frustumCulled = false;
  return m;
};
/** Put n dots on an arc from angle 0 to `to` (radians, anticlockwise from the north). */
const arc = (m: THREE.InstancedMesh, centre: V3, r: number, to: number) => {
  const n = Math.max(1, Math.min(DOTS, Math.ceil((Math.abs(to) / TAU) * DOTS))), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const q = (to * (i + 1)) / n; m.setMatrixAt(i, M.makeTranslation(centre[0] + r * Math.cos(q), centre[1], centre[2] - r * Math.sin(q))); }
  m.count = n; m.instanceMatrix.needsUpdate = true;
};

const space = (sunPower = 2.6) => {
  const S = stage({ sky: ["#03040f", "#0a1233", "#1b1b55"], sun: [-16, 12, 18], sunPower, ambient: "#b4c0ff", groundLight: "#3a2a58", ambientPower: 1.5 });
  S.sun.castShadow = false;
  return S;
};

const worlds: Worlds = {
  close: () => {
    const S = space(); S.add(stars(600, 31));
    const venus = planet(venusColor), earth = planet(earthColor), vArrow = arrow(-1, "#5ff2ff"), eArrow = arrow(1, "#7dff8a");
    S.add(venus, earth, vArrow, eArrow);
    return { stage: S, venus, earth, vArrow, eArrow };
  },
  orbit: () => {
    const S = space(); S.add(stars(600, 47));
    const sun: THREE.Mesh = globe(2.6, (x, y, z) => (noise(x * 1.7, y * 1.7, z * 1.7) > 0.8 ? "#ff8a1f" : "#ffd24a"), 40);
    sun.material = new THREE.MeshBasicMaterial({ vertexColors: true }); S.add(sun);
    const halo = new THREE.Mesh(ball(3.1, 4), glow("#ff8a1f", 0.22)); S.add(halo);
    const path = new THREE.Mesh(torus(ORBIT, 0.04, 160, 6), glow("#6f7ad8")); path.rotation.x = Math.PI / 2; S.add(path);
    const trail = dots("#ffd24a", 0.16); S.add(trail);
    const venus = planet(venusColor); venus.scale.setScalar(1.7); S.add(venus);
    const spin = dots("#5ff2ff", 0.14); S.add(spin);
    const start = new THREE.Mesh(box(1.9, 0.08, 0.14), glow("#ffffff", 0.7)); S.add(start);
    const needle = new THREE.Group();
    const bar = new THREE.Mesh(box(1.7, 0.2, 0.28), glow("#ff2d55")); bar.position.x = 2.45; needle.add(bar);
    const tip = new THREE.Mesh(ball(0.36, 1), glow("#ff2d55")); tip.position.x = 3.3; needle.add(tip);
    S.add(needle);
    const cake = mesh([
      P(cyl(1.1, 1.1, 0.6, 20), "#ff8ad0", [0, 0.3, 0]), P(cyl(1.13, 1.13, 0.14, 20), "#ffffff", [0, 0.62, 0]),
      P(cyl(0.75, 0.75, 0.5, 20), "#ff8ad0", [0, 0.94, 0]), P(cyl(0.78, 0.78, 0.12, 20), "#ffffff", [0, 1.22, 0]),
      ...[-0.35, 0, 0.35].flatMap((x) => [P(cyl(0.07, 0.07, 0.5, 6), "#5ff2ff", [x, 1.52, 0]), P(ball(0.13, 1), "#ffd24a", [x, 1.88, 0])]),
    ], { shadow: false });
    S.add(cake);
    return { stage: S, sun, halo, trail, venus, spin, start, needle, cake };
  },
  surface: () => {
    const S = stage({ sky: ["#7a3b22", "#d9812f", "#ffc46b"], fog: ["#f0a24e", 40, 170], sun: [0, 10, -30], sunPower: 1.8, ambient: "#ffd9a8", groundLight: "#6a3020", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(ground(240, 240, 70, ["#8a4a2c", "#9b5732", "#7c3f27"], { bump: 0.5, seed: 12 }));
    const r = rng(8);
    for (let i = 0; i < 46; i++) {
      const m = mesh(rockGeo(i + 1, "#6e3a28"), { shadow: false }), x = (r() - 0.5) * 50, z = 6 - r() * 60, s = 0.3 + r() * 1.3;
      if (Math.abs(x) < 2.5 && z > -14) continue;
      m.position.set(x, 0, z); m.scale.setScalar(s); S.add(m);
    }
    const disc = new THREE.Mesh(ball(4.2, 4), new THREE.MeshBasicMaterial({ color: "#fff4c2", fog: false })); S.add(disc);
    const halo = new THREE.Mesh(ball(6, 4), new THREE.MeshBasicMaterial({ color: "#ffd24a", transparent: true, opacity: 0.35, depthWrite: false, fog: false })); S.add(halo);
    const man = person({ cloth: "#2b3a8c", top: "#5ff2ff", helmet: "#f4f4ff" }); man.group.position.set(0, 0, -3); man.group.rotation.y = Math.PI; S.add(man.group);
    return { stage: S, disc, halo, man };
  },
};

const cam = (w: any, from: V3, to: V3) => w.stage.look(from, to, 0, 40);
const put = (o: THREE.Object3D, p: V3, s: number) => { o.visible = true; o.position.set(...p); o.scale.setScalar(s); };

/** One big Venus. `T` drives a backwards (clockwise) spin, drawn much faster than real. */
const hero = (w: any, T: number) => {
  put(w.venus, [0, -0.6, 0], 4); put(w.vArrow, [0, -0.6, 0], 3.2);
  w.venus.rotation.y = -T * 0.7; w.vArrow.rotation.y = 0.5 - T * 0.7;
  w.earth.visible = w.eArrow.visible = false;
};
/** Earth above, Venus below. */
const pair = (w: any, earthTurn: number, venusTurn: number) => {
  put(w.earth, [0, 3.3, 0], 2.4); put(w.eArrow, [0, 3.3, 0], 2.2);
  put(w.venus, [0, -3.5, 0], 2.3); put(w.vArrow, [0, -3.5, 0], 2.1);
  w.earth.rotation.y = earthTurn; w.eArrow.rotation.y = earthTurn + 0.4;
  w.venus.rotation.y = venusTurn; w.vArrow.rotation.y = venusTurn + 0.6;
};

/** Venus after `day` Earth days: place on the orbit and turn of its flag, both true to the day count. */
const at = (w: any, day: number) => {
  const orb = (day / YEAR) * TAU, turn = -(day / SPIN) * TAU;
  const p: V3 = [ORBIT * Math.cos(orb), 0, -ORBIT * Math.sin(orb)];
  w.venus.position.set(...p);
  w.venus.rotation.y = turn + Math.PI / 2; // the pin is built on +z; turn it to start on +x
  w.needle.position.set(p[0], 1.8, p[2]); w.needle.rotation.y = turn;
  w.start.position.set(p[0] + 2.45, 1.7, p[2]);
  arc(w.trail, [0, 0, 0], ORBIT, Math.min(orb, TAU));
  arc(w.spin, [p[0], 1.8, p[2]], 2.3, turn);
  w.cake.visible = false; w.needle.visible = w.spin.visible = w.start.visible = true;
  return p;
};
const TOP_A: V3 = [0, 68, 34], TOP_B: V3 = [3, 66, 31];

const HOOK_A: V3 = [0, 9, 30], HOOK_B: V3 = [4, 7, 27], HOOK_TO: V3 = [0, -0.2, 0];
const hookTags = () => [{ text: "Venus (Shukra)", at: [0, -3.5, 3.8] as V3, size: 50, color: "#ffd24a" }];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(13), world: "close", draw: (w, s, p, T) => {
    hero(w, T); cam(w, mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO);
    return hookTags();
  } },
  { name: "name", from: a(13), to: a(16), world: "close", draw: (w, s, p, T) => {
    hero(w, T); cam(w, mix3([-10, 3, 27], [-7, 3, 25], p), [0, -0.3, 0]);
    return [{ text: "Venus = Shukra", at: [0, -3.3, 3.8], size: 56, color: "#ffd24a" }];
  } },
  { name: "orbit", from: a(16), to: a(28), world: "orbit", draw: (w, s, p, T) => {
    const f = T * 30, day = YEAR * ramp(f, a(16), a(24));
    at(w, day); cam(w, mix3(TOP_A, TOP_B, p), [0, 0, 0]);
    return [{ text: "Sooraj", at: [0, 3, 0], size: 46, color: "#ffd24a" },
      { text: `Din ${Math.round(day)}`, at: [0, 0, -6.2], size: 72, color: "#ffffff" },
      { text: "1 saal poora!", at: [0, 0, 6.5], size: 52, color: "#7dff8a", show: ramp(f, a(24), a(24) + 8) }];
  } },
  { name: "spin", from: a(28), to: a(42), world: "orbit", draw: (w, s, p, T) => {
    const f = T * 30, day = YEAR + (SPIN - YEAR) * ramp(f, a(36), a(40) + 6), pos = at(w, day);
    const k = ramp(f, a(28), a(28) + 24);
    cam(w, mix3(TOP_B, [pos[0] + 2 - p, 24, pos[2] + 13], k), mix3([0, 0, 0], [pos[0] + 0.5, 0, pos[2]], k));
    const done = day >= SPIN - 0.05;
    return [{ text: `Din ${Math.round(day)}`, at: [pos[0], 0, pos[2] + 3.8], size: 80, color: "#ffffff" },
      { text: done ? "Ab 1 chakkar poora!" : "Chakkar abhi adhoora", at: [pos[0], 0, pos[2] - 4.6], size: 50, color: done ? "#7dff8a" : "#ff8ad0", show: k }];
  } },
  { name: "earth", from: a(42), to: a(49), world: "close", draw: (w, s, p, T) => {
    pair(w, s * 4.4, -s * 0.03); cam(w, mix3([3, 9, 37], [-2, 9, 35], p), [0, 0, 0]);
    return [{ text: "Prithvi: 24 ghante", at: [0, 0.8, 2.6], size: 52, color: "#9fd8ff" },
      { text: "Venus: 243 din", at: [0, -4.4, 2.6], size: 52, color: "#ffd24a" }];
  } },
  { name: "reverse", from: a(49), to: a(55), world: "close", draw: (w, s, p, T) => {
    pair(w, T * 1.3, -T * 1.3); cam(w, mix3([-6, 17, 31], [-1, 18, 30], smooth(p)), [0, -0.4, 0]);
    return [{ text: "Prithvi ⟲", at: [0, 1.0, 2.6], size: 56, color: "#7dff8a" },
      { text: "Venus ⟳ ulta", at: [0, -4.4, 2.6], size: 56, color: "#5ff2ff" }];
  } },
  { name: "west", from: a(55), to: a(62), world: "surface", draw: (w, s, p, T) => {
    const rise = ramp(T * 30, a(55), a(61) + 4), y = -3.5 + rise * 11;
    w.disc.position.set(0, y, -70); w.halo.position.set(0, y, -71); w.man.idle(T);
    cam(w, mix3([2.2, 3.4, 9], [0.8, 3.1, 7.5], smooth(p)), [0, 1.4, -14]);
    return [{ text: "PASHCHIM (West)", at: [8, -5, -40], size: 56, color: "#ffffff" }];
  } },
  { name: "birthday", from: a(62), to: a(72), world: "orbit", draw: (w, s, p, T) => {
    const f = T * 30, day = YEAR * ramp(f, a(62), a(69)), pos = at(w, day);
    w.needle.visible = w.spin.visible = w.start.visible = false;
    w.cake.visible = true; w.cake.position.set(pos[0], 1.8, pos[2]); w.cake.scale.setScalar(1.25); w.cake.rotation.y = T * 0.6;
    cam(w, mix3([-6, 52, 40], [3, 50, 38], p), [0, 0, 0]);
    return [{ text: `Din ${Math.round(day)}`, at: [0, 0, -6.2], size: 72, color: "#ffffff" },
      { text: "Happy birthday!", at: [0, 0, 6], size: 56, color: "#ff8ad0", show: ramp(f, a(69), a(69) + 8) }];
  } },
  { name: "ask", from: a(72), to: END, world: "close", draw: (w, s, p, T) => {
    const f = T * 30;
    if (f < BACK) {
      hero(w, T); cam(w, mix3([10, 4, 29], [5, 7, 30], ramp(f, a(72), BACK)), [0, -0.4, 0]);
      return [{ text: "HAAN 👍", at: [-2.6, -3.7, 3.6], size: 62, color: "#7dff8a", show: ramp(f, a(74), a(74) + 6) },
        { text: "NA 👎", at: [2.8, -3.7, 3.6], size: 62, color: "#ff8ad0", show: ramp(f, a(76), a(76) + 6) }];
    }
    hero(w, T - END / 30); // ends exactly where frame 0 starts
    cam(w, mix3(HOOK_B, HOOK_A, smooth((f - BACK) / Math.max(1, END - 1 - BACK))), HOOK_TO);
    return hookTags();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a6-venus-ulta-din/vo.wav" worlds={worlds} shots={shots} flashes={[a(40) + 6]}
    keywords={["chakkar", "saal", "lamba", "Venus", "pachchees", "taintaalees", "chaubees", "ulta", "pashchim", "birthday", "haan"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="tick" at={a(13)} />
      <Sfx name="whoosh" at={a(16)} />
      <Sfx name="tick" at={a(24)} />
      <Sfx name="riser" at={a(36)} volume={0.3} />
      <Sfx name="boom" at={a(40) + 6} volume={0.4} />
      <Sfx name="whoosh" at={a(42)} />
      <Sfx name="whoosh" at={a(49)} />
      <Sfx name="whoosh" at={a(55)} />
      <Sfx name="tick" at={a(69)} />
      <Sfx name="whoosh" at={a(72)} />
    </>}>
    <Big from={0} to={a(13)} text="1 chakkar >|*1 SAAL?!*" size={124} />
    <Big from={a(13)} to={a(16)} text="Naam hai|*VENUS*" size={116} />
    <Big from={a(16)} to={a(28)} text="1 saal =|*225 din*" size={116} />
    <Big from={a(28)} to={a(38)} text="Aur 1|*chakkar?*" size={116} />
    <Big from={a(38)} to={a(42)} text="*243 din!*" size={140} />
    <Big from={a(42)} to={a(49)} text="Prithvi:|*24 ghante*" size={108} />
    <Big from={a(49)} to={a(55)} text="Ghoomta bhi|*ULTA*" size={112} />
    <Big from={a(55)} to={a(62)} text="Sooraj ugta|*pashchim se*" size={104} />
    <Big from={a(62)} to={a(72)} text="Birthday har|*225 din*" size={104} />
    <Big from={a(72)} to={BACK} text="Wahan|*rahoge?*" size={124} />
    <Big from={BACK} to={END} text="1 chakkar >|*1 SAAL?!*" size={124} />
  </WorldReel>
);
