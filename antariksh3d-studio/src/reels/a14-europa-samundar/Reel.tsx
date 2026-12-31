// 3D reel "a14-europa-samundar": Europa, smaller than our Moon, may hold twice the water of Earth's ocean.
// Artist's drawing. Water view: Earth, Europa and the water balls share one scale (Earth ball about 1,370 km wide;
// Europa's water is two such balls). Columns: depths share one scale (1 unit = 10 km). Cut globe: ice drawn thicker.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, puffs, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a14-europa-samundar/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.38);
export const durationInFrames = t.duration(1.0, 26);
const END = durationInFrames;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, -r() * 0.5 - 0.15).normalize().multiplyScalar(240 + r() * 80), s = 0.2 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};

/** A faceted planet coloured by a rule. */
const planet = (radius: number, detail: number, colorAt: (x: number, y: number, z: number, r: number) => string, seed: number) => {
  const g = new THREE.IcosahedronGeometry(radius, detail), r = rng(seed), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3 / radius, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / radius, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3 / radius;
    c.set(colorAt(x, y, z, r())).multiplyScalar(0.93 + r() * 0.14);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return mesh(g, { shadow: false });
};
const europa = (radius: number) => {
  const g = new THREE.Group();
  g.add(planet(radius, 6, (_x, _y, _z, r) => (r > 0.86 ? "#d8c6a4" : "#efe9da"), 21));
  const r = rng(60);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(torus(radius * 1.003, radius * (0.008 + r() * 0.012), 60, 4), glow(i % 3 ? "#a4603f" : "#c08a5e"));
    m.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(m);
  }
  return g;
};
const earth = (radius: number) => planet(radius, 9, (x, y, z, r) => {
  if (Math.abs(y) > 0.9) return "#f4f8ff";
  const land = Math.sin(x * 4 + y * 2.3) + Math.sin(y * 5 - z * 3) + Math.sin(z * 4.5 + x * 2) > 1.05;
  return land ? (r > 0.5 ? "#4faa55" : "#8fb255") : "#2474d0";
}, 3);
const drop = (radius: number) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(ball(radius, 3), new THREE.MeshLambertMaterial({ color: "#35d6ff", emissive: "#0b6f9a", flatShading: true })));
  g.add(new THREE.Mesh(ball(radius * 1.3, 3), glow("#5ff2ff", 0.18)));
  return g;
};
const flat = (geo: THREE.BufferGeometry, color: string, pos: V3) => { const m = new THREE.Mesh(geo, glow(color)); m.position.set(...pos); return m; };

// Water view sizes: 1 unit = about 1,875 km. Earth 12,742 km, Europa 3,122 km, Earth's ocean water as one ball ≈ 1,370 km wide.
const ER = 3.4, EU = 0.83, DR = 0.365;

const worlds: Worlds = {
  water: () => {
    const S = stage({ sky: ["#04061a", "#10205a", "#2a2468"], sun: [-22, 12, 26], sunPower: 2.4, ambient: "#cbd8ff", groundLight: "#4a4a7a", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(500, 4));
    const e = earth(ER); e.position.set(0, 2.4, 0);
    const eu = europa(EU); eu.position.set(-2.2, -3.7, 0);
    const d0 = drop(DR); d0.position.set(0, -1.5, 0);
    const d1 = drop(DR); d1.position.set(0.3, -3.7, 0);
    const d2 = drop(DR); d2.position.set(1.8, -3.7, 0);
    const line = flat(box(8, 0.06, 0.06), "#6c78c8", [0, -2.7, 0]);
    S.add(e, eu, d0, d1, d2, line);
    return { stage: S, e, eu, d0, d1, d2 };
  },
  space: () => {
    const S = stage({ sky: ["#03040f", "#0c1438", "#231c4a"], sun: [-24, 10, 22], sunPower: 2.5, ambient: "#cbd2ff", groundLight: "#5a4a6a", ambientPower: 1.4 });
    S.sun.castShadow = false;
    S.add(stars(600, 9));
    const eu = europa(1.8);
    const moon = planet(2.0, 6, (x, y, z, r) => (Math.sin(x * 5 + z * 2) + Math.sin(y * 6 - x * 3) > 0.9 ? "#777b86" : r > 0.8 ? "#c9ccd4" : "#adb1bc"), 8);
    const jup = planet(13, 10, (x, y) => {
      const b = Math.sin((y + Math.sin(x * 5) * 0.025) * 17);
      return b > 0.5 ? "#f2e2c4" : b > -0.2 ? "#d9a46c" : "#a9643f";
    }, 12);
    jup.position.set(9, 9, -48);
    S.add(eu, moon, jup);
    const star = new THREE.Group();
    star.add(flat(ball(1.6, 3), "#ff6a45", [0, 0, 0]), flat(ball(2.1, 3), "#ff4a2a", [0, 0, 0]), flat(ball(3, 3), "#ff3a20", [0, 0, 0]));
    ([[1, 1], [2, 0.3]] as const).forEach(([i, o]) => { const m = (star.children[i] as THREE.Mesh).material as THREE.MeshBasicMaterial; m.transparent = true; m.opacity = i === 1 ? 0.3 * o : 0.45 * o; m.depthWrite = false; });
    star.position.set(80, 0, 0);
    S.add(star);
    return { stage: S, eu, moon, jup, star };
  },
  cut: () => {
    const S = stage({ sky: ["#04061a", "#0c1c48", "#122a5a"], sun: [-14, 16, 28], sunPower: 2.1, ambient: "#d5e4ff", groundLight: "#5a5a8a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(350, 15));
    // cut-open Europa (x = 60): true depth of ocean, ice drawn about twice as thick
    const R = 5.5, globe = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 36, 24, Math.PI, Math.PI), new THREE.MeshLambertMaterial({ color: "#e9e2cf", flatShading: true, side: THREE.DoubleSide }));
    globe.add(shell,
      flat(new THREE.CircleGeometry(R - 0.49, 60), "#8a5a46", [0, 0, 0]),
      flat(new THREE.CircleGeometry(2.4, 40), "#b9744a", [0, 0, 0.02]),
      flat(new THREE.RingGeometry(R - 0.49, R - 0.14, 60), "#1f9fe8", [0, 0, 0.01]),
      flat(new THREE.RingGeometry(R - 0.14, R, 60), "#ffffff", [0, 0, 0.01]));
    globe.position.set(60, 0, 0);
    S.add(globe);
    // two depth columns, 1 unit = 10 km: ice from 6 to 4, ocean 4 to -6 (100 km), rock below
    const column = (parts: [number, number, string][]) => {
      const g = new THREE.Group();
      g.add(mesh(parts.map(([top, bottom, c]) => P(box(3.4, top - bottom, 2), c, [0, (top + bottom) / 2, 0])), { shadow: false }));
      return g;
    };
    const eu = column([[6, 4, "#f2f8ff"], [4, -6, "#1c86d8"], [-6, -8, "#8a5a46"]]);
    const er = column([[6, 5.6, "#35d6ff"], [5.6, -8, "#8a5a46"]]);
    const r = rng(31);
    eu.add(mesh(Array.from({ length: 16 }, () => P(box(0.05, 0.3 + r() * 1.3, 0.05), "#9fbcd8", [(r() - 0.5) * 3.1, 4.3 + r() * 1.1, 1.02], [0, 0, (r() - 0.5) * 0.9])), { shadow: false }));
    const bubbles = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(ball(0.05 + r() * 0.08, 1), glow("#bfefff")); eu.add(m); return { m, x: (r() - 0.5) * 3, o: r() }; });
    S.add(eu, er);
    // under the ice (x = -60): imagined sea floor with hot vents
    const sea = new THREE.Group(), q = rng(44);
    sea.add(mesh(Array.from({ length: 60 }, (_, i) => P(new THREE.ConeGeometry(0.7 + q() * 1.2, 1 + q() * 2.4, 5), i % 2 ? "#e8f4ff" : "#a9d4f2", [(q() - 0.5) * 24, 7.4, (q() - 0.5) * 14 - 3], [Math.PI, q() * 3, 0])), { shadow: false }));
    sea.add(mesh(P(box(40, 3, 26), "#cfe8fb", [0, 9, -3]), { shadow: false }));
    sea.add(mesh(Array.from({ length: 70 }, (_, i) => P(ball(0.7 + q() * 1.3, 0), i % 2 ? "#7a5244" : "#5c3f3a", [(q() - 0.5) * 24, -7, (q() - 0.5) * 14 - 3], [q() * 3, q() * 3, 0], [1, 0.6, 1])), { shadow: false }));
    const vents = [[-2.6, 0], [2.4, -3], [0.6, 2]].map(([x, z], i) => {
      sea.add(mesh(P(cyl(0.3, 0.9, 2.8, 7), "#6a4038", [x, -5.4, z]), { shadow: false }), flat(ball(0.32, 1), "#ffb12b", [x, -4, z]));
      const p = puffs(14, "#ffb98a", { seed: 5 + i, rise: 6, size: 0.55, life: 3, spread: 1, basic: true });
      p.group.position.set(x, -3.8, z); sea.add(p.group);
      return p;
    });
    const motes = Array.from({ length: 50 }, () => { const m = new THREE.Mesh(ball(0.04 + q() * 0.06, 0), glow("#8ff0ff")); sea.add(m); return { m, x: (q() - 0.5) * 14, z: (q() - 0.5) * 8, o: q() }; });
    sea.position.set(-60, 0, 0);
    S.add(sea);
    return { stage: S, globe, eu, er, bubbles, vents, motes };
  },
};

const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 6);
const HOOK: V3 = [0, -0.1, 52], AIM: V3 = [0, -0.1, 0];

const waterScene = (w: any, T: number, two: number) => {
  w.e.rotation.y = 0.5 + T * 0.07;
  w.eu.rotation.y = T * 0.12;
  const beat = 1 + Math.sin(T * 5) * 0.05;
  w.d0.scale.setScalar(beat);
  w.d1.scale.setScalar(beat);
  w.d2.visible = two > 0.01;
  w.d2.scale.setScalar(Math.max(0.01, two) * beat);
};
const waterTags = (show = 1, show2 = show) => [
  { text: "Dharti ka paani: 1", at: [0, -2.15, 0.5] as V3, size: 44, color: "#5ff2ff", show },
  { text: "Europa: shayad 2", at: [0.4, -4.85, 0.5] as V3, size: 50, color: "#ffd24a", show: show2 },
];
const columns = (w: any, T: number, x: number, earthShow: number) => {
  w.globe.visible = false; w.eu.visible = true;
  w.eu.position.set(x, 0, 0);
  w.er.visible = earthShow > 0.01;
  w.er.position.set(2.2, lerp(-16, 0, earthShow), 0);
  w.bubbles.forEach((b: any) => b.m.position.set(b.x, lerp(-5.8, 3.8, (T * 0.12 + b.o) % 1), 1.1));
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(14), world: "water", draw: (w, s, p, T) => {
    waterScene(w, T, 1);
    w.stage.look(mix3(HOOK, [0.8, -0.6, 49], smooth(p)), AIM, 0, 30);
    return waterTags();
  } },
  { name: "who", from: a(14), to: a(20), world: "space", draw: (w, s, p, T) => {
    w.eu.position.set(0, 2.1, 0); w.eu.rotation.y = T * 0.25;
    w.moon.visible = true; w.moon.position.set(0, -2.7, 0); w.moon.rotation.y = -T * 0.1;
    w.jup.rotation.y = T * 0.04;
    w.stage.look(mix3([-3, 0.5, 45], [1, 0, 39], smooth(p)), [0, 0, 0], 0, 30);
    return [
      { text: "Europa", at: [-2.6, 2.6, 1], size: 54, color: "#ffd24a", show: on(T, 16) },
      { text: "Jupiter", at: [4.5, 6, -20], size: 46, color: "#ffffff", show: on(T, 17) },
      { text: "Hamara Chaand", at: [-3.4, -2.4, 1], size: 42, color: "#ffffff" },
    ];
  } },
  { name: "shell", from: a(20), to: a(24), world: "cut", draw: (w, s, p, T) => {
    w.globe.visible = true; w.eu.visible = false; w.er.visible = false;
    w.globe.rotation.y = lerp(0.75, 0.3, smooth(p * 1.5));
    w.stage.look(mix3([60, 2, 54], [60, 1.5, 48], smooth(p)), [60, 0.8, 0], 0, 30);
    return [{ text: "Barf", at: [60, 4.6, 3], size: 56, color: "#ffffff", show: on(T, 21) }];
  } },
  { name: "ice", from: a(24), to: a(28), world: "cut", draw: (w, s, p, T) => {
    columns(w, T, 0, 0);
    w.stage.look(mix3([-6, 9, 36], [-2, 6, 34], smooth(p)), [0, 3.4, 0], 0, 30);
    return [{ text: "Barf ≈ 20 km", at: [0, 5, 1.4], size: 66, color: "#ffd24a", show: on(T, 25) }];
  } },
  { name: "ocean", from: a(28), to: a(36), world: "cut", draw: (w, s, p, T) => {
    columns(w, T, 0, 0);
    const k = ramp(T * 30, a(30), a(34) + 6);
    w.stage.look(mix3([-6, 4, 54], [3, 1, 58], smooth(p)), [0, 0, 0], 0, 30);
    return [
      { text: "Barf", at: [0, 5, 1.4], size: 44, color: "#ffffff" },
      { text: "Samundar", at: [0, 1.2, 1.4], size: 54, color: "#ffffff", show: on(T, 29) },
      { text: `${Math.round(lerp(60, 150, k))} km tak`, at: [0, -1.6, 1.4], size: 78, color: "#ffd24a", show: on(T, 30) },
      { text: "Andaza: 60 se 150 km", at: [0, -4.2, 1.4], size: 40, color: "#5ff2ff", show: on(T, 34) },
    ];
  } },
  { name: "compare", from: a(36), to: a(43), world: "cut", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(36), a(37) + 8);
    columns(w, T, lerp(0, -2.2, k), k);
    w.stage.look(mix3([2, 3, 68], [-1, 1, 64], smooth(p)), [0, 0.5, 0], 0, 30);
    return [
      { text: "Europa", at: [-2.2, 7.1, 1], size: 50, color: "#ffd24a" },
      { text: "Dharti", at: [2.2, 7.1, 1], size: 50, color: "#5ff2ff", show: k },
      { text: "≈ 100 km", at: [-2.2, -1, 1.4], size: 54, color: "#ffffff" },
      { text: "↑ ≈ 4 km", at: [2.2, 4.4, 1.4], size: 58, color: "#5ff2ff", show: on(T, 41) },
    ];
  } },
  { name: "double", from: a(43), to: a(53), world: "water", draw: (w, s, p, T) => {
    const two = ramp(T * 30, a(51), a(51) + 9);
    waterScene(w, T, two);
    w.stage.look(mix3([-6, 2, 52], [0, -0.2, 48], smooth(p)), AIM, 0, 30);
    return [
      { text: "Dharti ka paani: 1", at: [0, -2.15, 0.5], size: 44, color: "#5ff2ff" },
      { text: two > 0.5 ? "Europa: shayad 2" : "Europa: ?", at: [0.4, -4.85, 0.5], size: 52, color: "#ffd24a", show: on(T, 45) },
    ];
  } },
  { name: "life", from: a(53), to: a(58), world: "cut", draw: (w, s, p, T) => {
    w.vents.forEach((v: any) => v.tick(T));
    w.motes.forEach((m: any, i: number) => m.m.position.set(m.x + Math.sin(T + i) * 0.3, lerp(-6, 6, (T * 0.06 + m.o) % 1), m.z));
    w.stage.look(mix3([-64, 1, 34], [-59, -0.5, 27], smooth(p)), [-60, -0.4, 0], 0, 34);
    return [
      { text: "?", at: [-60, 1.4, 1], size: 180, color: "#ffd24a", show: on(T, 55) },
      { text: "Abhi pata nahi", at: [-60, -1.8, 2], size: 50, color: "#ffffff", show: on(T, 56) },
    ];
  } },
  { name: "daily", from: a(58), to: a(62), world: "space", draw: (w, s, p, T) => {
    w.eu.position.set(0, 0.2, 0); w.eu.scale.setScalar(1.5); w.eu.rotation.y = T * 0.25;
    w.moon.visible = false; w.jup.rotation.y = T * 0.04;
    w.stage.look(mix3([0, 0, 44], [3, 1, 39], smooth(p)), [0, 0, 0], 0, 30);
    return [];
  } },
  { name: "next", from: a(62), to: END - 30, world: "space", draw: (w, s, p, T) => {
    w.star.scale.setScalar(1 + Math.sin(T * 6) * 0.03);
    w.stage.look(mix3([80, 0, 78], [80, 0.5, 42], smooth(p)), [80, 0, 0], 0, 30);
    return [
      { text: "Proxima", at: [80, -3.6, 0], size: 54, color: "#ffffff", show: on(T, 64) },
      { text: "Follow karo", at: [80, 4.6, 0], size: 62, color: "#ffd24a", show: on(T, 67) },
    ];
  } },
  { name: "loop", from: END - 30, to: END, world: "water", draw: (w, s, p, T) => {
    waterScene(w, T, 1);
    w.stage.look(mix3([-1.2, 0.5, 55], HOOK, smooth(p)), AIM, 0, 30);
    return [...waterTags(), { text: "Follow karo", at: [0, 6.6, 3.5], size: 54, color: "#ffd24a", show: 1 - ramp(p, 0.4, 0.8) }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a14-europa-samundar/vo.wav" worlds={worlds} shots={shots}
    keywords={["Chaand", "Dharti", "paani", "Europa", "Brihaspati", "barf", "bees", "samundar", "saath", "dedh", "sau", "chaar", "doguna", "jeev", "taara", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(14)} />
      <Sfx name="whoosh" at={a(20)} />
      <Sfx name="tick" at={a(24)} />
      <Sfx name="whoosh" at={a(28)} />
      <Sfx name="riser" at={a(30)} volume={0.2} />
      <Sfx name="whoosh" at={a(36)} />
      <Sfx name="whoosh" at={a(43)} />
      <Sfx name="boom" at={a(51)} volume={0.35} />
      <Sfx name="whoosh" at={a(53)} />
      <Sfx name="whoosh" at={a(62)} />
    </>}>
    <Big from={0} to={a(14)} text="DHARTI SE|*2x PAANI?*" size={120} />
    <Big from={a(14)} to={a(20)} text="Europa|*Jupiter ka chaand*" size={100} />
    <Big from={a(20)} to={a(28)} text="Upar|*barf*" size={124} />
    <Big from={a(28)} to={a(36)} text="Neeche|*samundar*" size={120} />
    <Big from={a(36)} to={a(43)} text="Dharti ka|*sirf 4 km*" size={112} />
    <Big from={a(43)} to={a(53)} text="Shayad|*2 guna*" size={124} />
    <Big from={a(53)} to={a(58)} text="Koi|*jeev?*" size={124} />
    <Big from={a(58)} to={a(62)} text="Roz ek|*sawaal*" size={116} />
    <Big from={a(62)} to={END} text="Kal: *sabse*|*paas ka taara*" size={100} />
  </WorldReel>
);
