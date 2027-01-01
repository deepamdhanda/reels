// 3D reel "a15-sabse-paas-taara": how long to reach the nearest star after the Sun at Voyager 1's speed?
// Artist's drawing. Trip view: sizes and the Sun-to-star distance are not to scale; Voyager and the light move in time-lapse.
// Distance bars share one scale (1 unit = 1,000 km). Voyager is not really heading to Proxima.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a15-sabse-paas-taara/captions.words.json";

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

/** A glowing, faceted star with two soft halos. */
const sunball = (radius: number, colors: string[], halo: string, seed: number) => {
  const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(radius, 6), r = rng(seed), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    c.set(colors[Math.floor(r() * colors.length)]);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })));
  g.add(new THREE.Mesh(ball(radius * 1.18, 4), glow(halo, 0.28)), new THREE.Mesh(ball(radius * 1.45, 4), glow(halo, 0.12)));
  return g;
};

/** Voyager: a white dish, a body and three booms. */
const voyager = () => {
  const g = new THREE.Group();
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, 0.9), new THREE.MeshLambertMaterial({ color: "#f4f6fb", side: THREE.DoubleSide, flatShading: true }));
  dish.rotation.x = -Math.PI / 2;
  dish.position.z = 1;
  g.add(dish, mesh([
    P(cyl(0.38, 0.38, 0.3, 10), "#d9a02b", [0, 0, -0.15], [Math.PI / 2, 0, 0]),
    P(cyl(0.03, 0.03, 0.8, 5), "#c9ced8", [0, 0, 0.55], [Math.PI / 2, 0, 0]), P(ball(0.1, 1), "#8c93a5", [0, 0, 0.95]),
    P(cyl(0.035, 0.035, 2.4, 5), "#aab2c4", [-1.4, -0.25, -0.2], [0, 0, 1.4]),
    P(cyl(0.035, 0.035, 1.5, 5), "#aab2c4", [0.95, -0.35, -0.2], [0, 0, -1.25]),
    P(box(0.75, 0.24, 0.24), "#4a5064", [1.75, -0.6, -0.2], [0, 0, 0.32]),
    P(cyl(0.025, 0.025, 1.9, 4), "#aab2c4", [0.2, -1.1, -0.2], [0, 0, 0.15]),
    P(box(0.22, 0.34, 0.22), "#8c93a5", [-2.55, -0.45, -0.2]),
  ], { shadow: false }));
  return g;
};

const SUN: V3 = [0, -3.7, 0], STAR: V3 = [0, 3.1, 0];
const along = (k: number, x = 0): V3 => [x, lerp(SUN[1] + 1.35, STAR[1] - 1.0, k), 0.3];

const worlds: Worlds = {
  trip: () => {
    const S = stage({ sky: ["#03040f", "#0b1236", "#251a48"], sun: [-18, 8, 24], sunPower: 2.4, ambient: "#cbd5ff", groundLight: "#5a4a6a", ambientPower: 1.6 });
    S.sun.castShadow = false;
    S.add(stars(700, 5));
    const sun = sunball(1.15, ["#ffd24a", "#ffb021", "#ff9a1f"], "#ffa928", 3);
    sun.position.set(...SUN);
    const star = sunball(0.7, ["#ff6a45", "#ff4a2a", "#e83a22"], "#ff4a2a", 8);
    star.position.set(...STAR);
    const dots = Array.from({ length: 17 }, (_, i) => { const m = new THREE.Mesh(ball(0.07, 1), glow("#8fa8ff")); m.position.set(...along(i / 16)); return m; });
    const ship = voyager();
    const photon = new THREE.Group();
    photon.add(new THREE.Mesh(ball(0.2, 2), glow("#ffffff")), new THREE.Mesh(ball(0.42, 2), glow("#8ff0ff", 0.3)));
    const trail = new THREE.Mesh(box(0.09, 1, 0.09), glow("#8ff0ff"));
    S.add(sun, star, ship, photon, trail, ...dots);
    return { stage: S, sun, star, ship, photon, trail, dots };
  },
  ground: () => {
    const S = stage({ sky: ["#050a22", "#17246a", "#5a55a0"], sun: [-12, 18, 20], sunPower: 2.5, ambient: "#c4d0ff", groundLight: "#3b4a34", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(450, 11));
    const g = ground(260, 260, 50, ["#2f7a45", "#338249", "#2b7040"], { bump: 0 });
    g.receiveShadow = false;
    S.add(g);
    // the football (the Sun in this model) on a stand, and a person beside it for size
    const PHI = 1.618, spots = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map((v) => new THREE.Vector3(...v).normalize());
    const geo = new THREE.SphereGeometry(0.3, 72, 50).toNonIndexed(), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const m = new THREE.Vector3(p.getX(i) + p.getX(i + 1) + p.getX(i + 2), p.getY(i) + p.getY(i + 1) + p.getY(i + 2), p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)).normalize();
      const d = Math.max(...spots.map((s) => s.dot(m)));
      c.set(d > 0.93 ? "#8a2b06" : d > 0.91 ? "#d65a0c" : "#ffb52a");
      for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const football = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#6a2800" }));
    football.position.set(0, 1.3, 0);
    S.add(football, mesh([P(cyl(0.07, 0.09, 1.0, 10), "#c9ced8", [0, 0.5, 0]), P(cyl(0.35, 0.42, 0.08, 16), "#8c93a5", [0, 0.04, 0]), P(torus(0.15, 0.03, 16, 6), "#e8ecf5", [0, 1.02, 0], [Math.PI / 2, 0, 0])], { shadow: false }));
    const man = person({ cloth: "#33456e", top: "#2fb4a8", trim: "#ffd24a" });
    man.group.position.set(-0.95, 0, -0.2);
    man.group.rotation.y = 0.6;
    S.add(man.group);
    // two distance bars, far from the football (x = 60), growing from the ground
    const bar = (x: number, color: string) => {
      const m = new THREE.Mesh(box(1.5, 1, 1.5), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25, flatShading: true }));
      m.position.x = x;
      S.add(m);
      return m;
    };
    const india = bar(58.4, "#35d6ff"), far = bar(61.6, "#ff6a45");
    return { stage: S, man, football, india, far };
  },
  giant: () => {
    const S = stage({ sky: ["#03040f", "#120a26", "#2a1028"], sun: [-18, 8, 24], sunPower: 2, ambient: "#cbd5ff", groundLight: "#5a4a6a", ambientPower: 1.4 });
    S.sun.castShadow = false;
    S.add(stars(500, 17));
    const big = sunball(3.6, ["#ff7a2a", "#ff5a1c", "#d93f18", "#ff9a3a"], "#ff5a1c", 12);
    big.position.set(0.4, 0.8, 0);
    const small = sunball(0.28, ["#ffe27a", "#ffd24a"], "#ffd24a", 2);
    small.position.set(-2.8, -3.6, 2);
    S.add(big, small);
    return { stage: S, big, small };
  },
};

const on = (T: number, n: number) => ramp(T * 30, a(n), a(n) + 6);
const HOOK: V3 = [0, 0, 40], AIM: V3 = [0, 0, 0];
const num = (x: number) => Math.round(x).toLocaleString("en-IN");

/** Set the whole trip view. go = Voyager's progress 0..1, light = the light's progress from the star to the Sun (or -1). */
const trip = (w: any, T: number, go: number, light = -1) => {
  w.sun.rotation.y = T * 0.15;
  w.star.rotation.y = -T * 0.2;
  w.star.scale.setScalar(1 + Math.sin(T * 5) * 0.04);
  w.ship.visible = true;
  w.star.visible = true;
  w.sun.position.set(...SUN);
  const pos = along(go, 0.95);
  w.ship.position.set(pos[0], pos[1] + Math.sin(T * 2) * 0.05, 1);
  w.ship.scale.setScalar(0.42);
  w.ship.rotation.set(0.35, -0.6, 0.2);
  w.dots.forEach((d: any, i: number) => d.scale.setScalar(1 + 0.6 * Math.max(0, Math.sin(T * 6 - i * 0.7))));
  w.photon.visible = w.trail.visible = light >= 0;
  if (light >= 0) {
    const y = along(1 - light)[1], top = along(1)[1];
    w.photon.position.set(0, y, 0.6);
    w.trail.position.set(0, (y + top) / 2, 0.4);
    w.trail.scale.y = Math.max(0.01, top - y);
  }
};
const endTags = [
  { text: "Sooraj", at: [-2.9, -3.7, 0] as V3, size: 48, color: "#ffd24a" },
  { text: "Paas wala taara", at: [-2.6, 2.1, 0] as V3, size: 44, color: "#ff9a80" },
];
const hookTags = [...endTags, { text: "Voyager 1", at: [3, -2.3, 1] as V3, size: 40, color: "#ffffff" }];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(10), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.02);
    w.stage.look(mix3(HOOK, [1.2, -0.4, 38], smooth(p)), AIM, 0, 30);
    return hookTags;
  } },
  { name: "count", from: a(10), to: a(13), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.02 + p * 0.06);
    w.stage.look(mix3([2.5, -3, 35], [0, 0, 37], smooth(p)), AIM, 0, 30);
    return [{ text: `${num(lerp(0, 75000, ramp(T * 30, a(10), a(12))))} saal`, at: [0, -0.4, 2], size: 96, color: "#ffd24a" }];
  } },
  { name: "name", from: a(13), to: a(16), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.08);
    w.stage.look(mix3([-2, 2, 22], [1, 3, 15], smooth(p)), [0, 2.9, 0], 0, 30);
    return [{ text: "Proxima Centauri", at: [0, 1.55, 0.5], size: 60, color: "#ff9a80", show: on(T, 15) }];
  } },
  { name: "football", from: a(16), to: a(27), world: "ground", draw: (w, s, p, T) => {
    w.man.idle(T);
    w.football.rotation.y = T * 0.5;
    w.stage.look(mix3([2.2, 2.3, 8.4], [-0.6, 1.9, 7.0], smooth(p)), [-0.3, 1.2, 0], 0, 34);
    return [
      { text: "Dilli mein", at: [0, 1.9, 0], size: 54, color: "#ffd24a", show: on(T, 18) },
    ];
  } },
  { name: "bars", from: a(27), to: a(34), world: "ground", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(27), a(30));
    const set = (m: any, h: number) => { m.scale.y = Math.max(0.01, h); m.position.y = h / 2; };
    set(w.india, 3.2 * ramp(T * 30, a(27), a(27) + 10));
    set(w.far, 6.35 * k);
    w.stage.look(mix3([57, 5, 39], [61, 4.6, 37], smooth(p)), [60, 2.8, 0], 0, 30);
    return [
      { text: "Bharat ki lambai", at: [58, -0.5, 1], size: 38, color: "#5ff2ff" },
      { text: "≈ 3,200 km", at: [58.2, 3.8, 1], size: 44, color: "#5ff2ff" },
      { text: "Taare tak", at: [62, -0.5, 1], size: 38, color: "#ff9a80" },
      { text: `≈ ${num(6350 * k)} km`, at: [61.6, 6.35 * k + 0.7, 1], size: 52, color: "#ffd24a" },
    ];
  } },
  { name: "light", from: a(34), to: a(42), world: "trip", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(34), a(40));
    trip(w, T, 0.08, k);
    w.ship.visible = false;
    w.stage.look(mix3([-3, 1, 39], [0, 0, 36], smooth(p)), AIM, 0, 30);
    return [
      ...endTags,
      { text: `Roshni: ${(4.25 * k).toFixed(1)} saal`, at: [2.4, 0, 1], size: 52, color: "#8ff0ff" },
    ];
  } },
  { name: "voyager", from: a(42), to: a(51), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.1);
    w.ship.scale.setScalar(1.15);
    w.ship.position.set(0.3, -0.6, 2);
    w.ship.rotation.set(0.3, lerp(-0.9, 0.1, p), 0.15);
    w.dots.forEach((d: any) => d.scale.setScalar(0.01));
    w.star.visible = false;
    w.sun.position.set(-2.4, -5.2, -6);
    w.stage.look(mix3([-1, 0.5, 27], [1, -0.5, 23], smooth(p)), [0, -0.4, 0], 0, 30);
    return [
      { text: "Voyager 1", at: [0, 1.25, 2], size: 58, color: "#ffffff", show: on(T, 43) },
      { text: "≈ 17 km har second", at: [0, -2.9, 2], size: 56, color: "#ffd24a", show: on(T, 47) },
    ];
  } },
  { name: "years", from: a(51), to: a(55), world: "trip", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(51), a(54) + 6);
    trip(w, T, k);
    w.stage.look(mix3([2, 0, 37], [0, 0.5, 35], smooth(p)), AIM, 0, 30);
    return [
      ...endTags,
      { text: `${num(75000 * k)} saal`, at: [-2.4, -0.4, 1], size: 66, color: "#ffd24a" },
    ];
  } },
  { name: "ask", from: a(55), to: a(58), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 1);
    w.stage.look(mix3([3, 2, 27], [1, 2, 23], smooth(p)), [0.4, 2, 0], 0, 30);
    return [{ text: "Sirf tulna: udhar nahi ja raha", at: [0, -0.6, 1], size: 40, color: "#ffffff" }];
  } },
  { name: "daily", from: a(58), to: a(62), world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.4);
    w.stage.look(mix3([-9, -5, 36], [6, -1, 38], smooth(p)), AIM, 0, 30);
    return [];
  } },
  { name: "next", from: a(62), to: END - 30, world: "giant", draw: (w, s, p, T) => {
    w.big.rotation.y = T * 0.1;
    w.big.scale.setScalar(lerp(0.75, 1, ramp(T * 30, a(62), a(66) + 8)) + Math.sin(T * 4) * 0.012);
    w.stage.look(mix3([-1, -1, 46], [0, 0, 40], smooth(p)), AIM, 0, 30);
    return [
      { text: "Sooraj", at: [-2.8, -4.4, 2], size: 40, color: "#ffd24a", show: on(T, 63) },
      { text: "Betelgeuse", at: [0.4, 0.8, 4.5], size: 60, color: "#ffffff", show: on(T, 66) },
    ];
  } },
  { name: "loop", from: END - 30, to: END, world: "trip", draw: (w, s, p, T) => {
    trip(w, T, 0.02);
    w.stage.look(mix3([-1.4, 0.5, 42], HOOK, smooth(p)), AIM, 0, 30);
    return [...hookTags, { text: "Follow karo", at: [0, -0.3, 2], size: 60, color: "#ffd24a", show: 1 - ramp(p, 0.5, 0.9) }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a15-sabse-paas-taara/vo.wav" worlds={worlds} shots={shots}
    keywords={["Sooraj", "paas", "taare", "pachhattar", "hazaar", "saal", "Proxima", "Dilli", "football", "chhah", "kilometre", "Roshni", "sawa", "chaar", "Voyager", "satrah", "Betelgeuse", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="riser" at={a(10)} volume={0.2} />
      <Sfx name="whoosh" at={a(13)} />
      <Sfx name="whoosh" at={a(16)} />
      <Sfx name="whoosh" at={a(27)} />
      <Sfx name="whoosh" at={a(34)} />
      <Sfx name="whoosh" at={a(42)} />
      <Sfx name="riser" at={a(51)} volume={0.2} />
      <Sfx name="tick" at={a(55)} />
      <Sfx name="boom" at={a(62)} volume={0.35} />
    </>}>
    <Big from={0} to={a(13)} text="PAAS KA TAARA:|*75,000 SAAL!*" size={100} />
    <Big from={a(13)} to={a(16)} text="Naam hai|*Proxima*" size={116} />
    <Big from={a(16)} to={a(27)} text="Sooraj =|*football?*" size={116} />
    <Big from={a(27)} to={a(34)} text="Taara|*6,000 km+*" size={116} />
    <Big from={a(34)} to={a(42)} text="Roshni bhi|*sawa 4 saal*" size={108} />
    <Big from={a(42)} to={a(51)} text="Aur|*Voyager 1?*" size={116} />
    <Big from={a(51)} to={a(55)} text="*75,000*|saal!" size={140} />
    <Big from={a(55)} to={a(58)} text="Aap|*jaoge?*" size={130} />
    <Big from={a(58)} to={a(62)} text="Roz ek|*sawaal*" size={116} />
    <Big from={a(62)} to={END} text="Kal: *Sooraj ki*|*jagah Betelgeuse*" size={92} />
  </WorldReel>
);
