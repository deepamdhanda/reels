// 3D reel "a1-chaand-gap": do the other seven planets fit between Earth and the Moon?
// Scale: 1 unit = 20,000 km for every body AND for the Earth-Moon distance. Stars and colours are an artist's drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a1-chaand-gap/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.43);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI;

const U = 20000; // km per unit
const rad = (km: number) => km / U;
const EARTH_R = rad(6371), MOON_R = rad(1737), MOON_FAR = 405500 / U, MOON_AVG = 384400 / U;

/** A faceted sphere whose colour is chosen face by face from its direction (x, y, z on a unit ball). */
const globe = (r: number, color: (x: number, y: number, z: number) => string, seg = 36) => {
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
const bands = (list: string[]) => (x: number, y: number, z: number) => list[Math.min(list.length - 1, Math.floor(((y + 0.035 * Math.sin(x * 7 + z * 5) + 1) / 2) * list.length))] ?? list[0];

const jupiterColor = (x: number, y: number, z: number) => {
  if (((x - 0.35) / 0.24) ** 2 + ((y + 0.34) / 0.13) ** 2 < 1 && z > 0) return "#c4492c";
  return bands(["#a8825f", "#d9c3a0", "#b98a63", "#efe0c2", "#c0784a", "#f4e8cf", "#d8a77a", "#f2e4c8", "#b5754c", "#e8d5b0", "#c19a74", "#a8825f"])(x, y, z);
};

/** Centre heights of the seven planets when stacked from Earth's surface, biggest first (km mean diameters). */
const LIST = [
  { name: "Jupiter", km: 139822, color: jupiterColor, seg: 56 },
  { name: "Saturn", km: 116464, color: bands(["#b99c6b", "#d8bd85", "#c9ab74", "#ecd6a2", "#dcc08a", "#f1dfb0", "#d3b47c", "#e8d09a", "#b99c6b"]), seg: 48 },
  { name: "Uranus", km: 50724, color: bands(["#7fd3da", "#8fe0e4", "#9ae6e8", "#8fe0e4", "#7fd3da"]), seg: 30 },
  { name: "Neptune", km: 49244, color: (x: number, y: number, z: number) => (((x + 0.3) / 0.25) ** 2 + ((y + 0.2) / 0.15) ** 2 < 1 && z > 0 ? "#1d3a9c" : bands(["#2f58c8", "#3a6be0", "#4b80ee", "#3a6be0", "#2f58c8"])(x, y, z)), seg: 30 },
  { name: "Venus", km: 12104, color: (x: number, y: number, z: number) => (noise(x, y, z) > 0.3 ? "#f3d79a" : "#e2b96c"), seg: 18 },
  { name: "Mars", km: 6779, color: (x: number, y: number, z: number) => (noise(x, y, z) > 0.8 ? "#8e3d24" : "#e0633a"), seg: 16 },
  { name: "Mercury", km: 4879, color: (x: number, y: number, z: number) => (noise(x * 2, y * 2, z * 2) > 0.5 ? "#8d8781" : "#bdb6ad"), seg: 14 },
];
let top = EARTH_R;
const PL = LIST.map((q) => { const r = rad(q.km) / 2, y = top + r; top += 2 * r; return { ...q, r, y, top }; });

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3((r() - 0.5) * 200, r() * 130 - 55, -60 - r() * 80), s = 0.06 + r() * r() * 0.2;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  return m;
};

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#0a1233", "#14235a"], sun: [-20, 14, 22], sunPower: 2.7, ambient: "#a9bcff", groundLight: "#39406e", ambientPower: 1.25 });
    S.add(stars(700, 7));
    const earth = globe(EARTH_R, (x, y, z) => (Math.abs(y) > 0.85 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0"), 28); S.add(earth);
    const moon = globe(MOON_R, (x, y, z) => (noise(x * 1.6, y * 1.6, z * 1.6) > 0.6 ? "#aeb0b8" : "#eceef2"), 18); S.add(moon);
    const halo = (r: number, c: string) => { const m = new THREE.Mesh(ball(r, 3), glow(c, 0.22)); S.add(m); return m; };
    const earthHalo = halo(EARTH_R * 1.6, "#5fb8ff"), moonHalo = halo(MOON_R * 2.6, "#ffffff");
    const planets = PL.map((q) => {
      const g = new THREE.Group(); g.add(globe(q.r, q.color, q.seg));
      if (q.name === "Saturn") {
        const ring = new THREE.Group();
        [[1.45, 0.16, "#a98f66"], [1.75, 0.2, "#e6d2a4"], [2.12, 0.11, "#c6ab7c"]].forEach(([k, w, c]) => ring.add(mesh([P(torus(q.r * (k as number), q.r * (w as number), 72, 4), c as string, [0, 0, 0], [PI / 2, 0, 0], [1, 0.08, 1])], { shadow: false })));
        ring.rotation.set(0.22, 0, 0.1); g.add(ring);
      }
      S.add(g); return g;
    });
    const dots = new THREE.Group(); for (let y = EARTH_R + 0.5; y < MOON_FAR - 0.3; y += 0.55) { const d = new THREE.Mesh(ball(0.07, 0), glow("#8fb4ff")); d.position.y = y; dots.add(d); } S.add(dots);
    const bar = (c: string) => { const g = new THREE.Group(), line = new THREE.Mesh(box(0.14, 1, 0.14), glow(c)), c0 = new THREE.Mesh(box(0.9, 0.12, 0.14), glow(c)), c1 = c0.clone(); g.add(line, c0, c1); S.add(g); return { g, set(x: number, y0: number, y1: number) { g.visible = y1 - y0 > 0.05; line.position.set(x, (y0 + y1) / 2, 0); line.scale.y = Math.max(0.001, y1 - y0); c0.position.set(x, y0, 0); c1.position.set(x, y1, 0); } }; };
    const gold = bar("#ffd24a"), blue = bar("#5be0ff");
    return { stage: S, earth, earthHalo, moon, moonHalo, planets, dots, gold, blue };
  },
};

/** Put everything in its normal place; each shot then changes what it needs. */
const reset = (w: any, T: number) => {
  w.earth.rotation.y = T * 0.3; w.moon.position.set(0, MOON_FAR, 0); w.moonHalo.position.set(0, MOON_FAR, 0); w.moonHalo.scale.setScalar(1 + 0.08 * Math.sin(T * 4));
  w.planets.forEach((g: THREE.Group, i: number) => { g.visible = true; g.position.set(0, PL[i].y, 0); g.children[0].rotation.y = i === 0 || i === 3 ? Math.sin(T * 0.35) * 0.4 : T * 0.25; });
  w.gold.g.visible = w.blue.g.visible = false; w.dots.visible = true;
};
/** Frame the whole column, Earth to Moon. */
const FULL: V3 = [0, 9.6, 67];
const MID: V3 = [0, 9.6, 0];
const full = (w: any, p: number, yaw = 0) => w.stage.look([Math.sin(yaw) * 67, FULL[1], Math.cos(yaw) * lerp(FULL[2], 64.5, p)], MID, 0, 40);
/** Planet i falls into its place, arriving at frame `land`. */
const drop = (w: any, i: number, f: number, land: number, from = 16, dur = 16) => {
  const g = w.planets[i] as THREE.Group, k = clamp((f - (land - dur)) / dur), bounce = f > land ? Math.abs(Math.sin((f - land) * 0.55)) * 0.12 * clamp(1 - (f - land) / 12) : 0;
  g.visible = f >= land - dur; g.position.y = PL[i].y + (1 - k * k) * from + bounce;
};
const tag = (i: number, x: number, f: number, at: number, size = 44): Pin => ({ text: PL[i].name, at: [x, PL[i].y, 0], show: ramp(f, at, at + 8), size });
const fullTags = (): Pin[] => [
  { text: "Chaand", at: [3.6, MOON_FAR, 0], size: 40, color: "#e8ecf5" },
  { text: "Prithvi", at: [-5.6, 0.2, 0], size: 40, color: "#9fd8ff" },
];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(12), world: "space", draw: (w, s, p, T) => {
    reset(w, T); full(w, smooth(p)); return fullTags();
  } },
  { name: "empty", from: a(12), to: a(16), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30;
    w.planets.forEach((g: THREE.Group, i: number) => { const k = ramp(f, a(12) + i * 2, a(12) + 18 + i * 2); g.position.x = (i % 2 ? 1 : -1) * k * 30; g.visible = k < 1; });
    w.stage.look(mix3([0, 9.6, 64.5], [0, 9.6, 69], smooth(p)), MID, 0, 40);
    return [...fullTags(), { text: "?", at: [0, 10, 0], show: ramp(f, a(14), a(14) + 8), size: 190, color: "#ffd24a" }];
  } },
  { name: "jupiter", from: a(16), to: a(24), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30; w.planets.forEach((g: THREE.Group) => (g.visible = false)); drop(w, 0, f, a(18), 18, 18);
    w.stage.look(mix3([-3, 3, 31], [2, 5, 28], smooth(p)), [0, 4.2, 0], 0, 40);
    return [{ text: "Prithvi", at: [-3.4, 0, 0], size: 44, color: "#9fd8ff" }, tag(0, 0, f, a(18), 52), { text: "≈ 11 Prithvi jitna chauda", at: [0, 8.5, 0], show: ramp(f, a(21), a(21) + 8), size: 46, color: "#ffd24a" }];
  } },
  { name: "saturn", from: a(24), to: a(30), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30; w.planets.forEach((g: THREE.Group, i: number) => (g.visible = i === 0)); drop(w, 1, f, a(25) + 6, 9, 16);
    w.stage.look(mix3([4, 9, 45], [-3, 11, 42], smooth(p)), [0, 8, 0], 0, 40);
    return [tag(0, 0, f, 0), tag(1, 0, f, a(25) + 6, 50), { text: "Ab tak ≈ 2,56,000 km", at: [0, 15.2, 0], show: ramp(f, a(27), a(27) + 8), size: 52, color: "#ffd24a" }];
  } },
  { name: "rest", from: a(30), to: a(37), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, land = [a(31) + 5, a(32) + 5, a(33) + 4, a(34) + 3, a(36) + 4];
    land.forEach((l, k) => drop(w, k + 2, f, l, 7, 11));
    w.stage.look(mix3([3.5, 17.5, 21], [-1.5, 18, 18], smooth(p)), [0, 16.6, 0], 0, 40);
    return [tag(2, -2.6, f, land[0]), tag(3, 2.6, f, land[1]), tag(4, -1.6, f, land[2], 40), tag(5, 1.5, f, land[3], 40), tag(6, -1.6, f, land[4], 40), { text: "Chaand", at: [1.3, MOON_FAR, 0], size: 40, color: "#e8ecf5" }];
  } },
  { name: "total", from: a(37), to: a(44), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = ramp(f, a(37) + 4, a(42) + 4), y = lerp(EARTH_R, PL[6].top, k);
    w.gold.set(-6.8, EARTH_R, y); full(w, smooth(p), lerp(0.06, -0.02, p));
    const km = Math.round((380016 * k) / 1000) * 1000;
    return [{ text: `${km.toLocaleString("en-IN")} km`, at: [-7.5, lerp(3, 12, k), 0], show: ramp(f, a(37) + 4, a(37) + 12), size: 54, color: "#ffd24a" }, { text: "7 graha", at: [6.5, 8, 0], size: 44 }];
  } },
  { name: "moon", from: a(44), to: a(54), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, m = lerp(MOON_AVG + 0.3, MOON_FAR, ramp(f, a(46), a(49) + 8)), k = ramp(f, a(51), a(53) + 4);
    w.moon.position.y = w.moonHalo.position.y = m; w.gold.set(-6.8, EARTH_R, PL[6].top); w.blue.set(6.8, EARTH_R, lerp(EARTH_R, MOON_FAR - MOON_R, k));
    const q = ramp(p, 0.66, 0.94);
    w.gold.g.visible = q > 0.6;
    w.stage.look(mix3([1.5, 19.5, 17], FULL, q), mix3([0, 18.8, 0], MID, q), 0, 40);
    return [{ text: "Chaand (sabse door)", at: [0, m + 0.9, 0], show: ramp(f, a(48), a(48) + 8) * (1 - ramp(p, 0.66, 0.74)), size: 46 },
      { text: "Graha ≈ 3.8 lakh", at: [-6.4, 7, 0], show: ramp(p, 0.9, 0.98), size: 44, color: "#ffd24a" },
      { text: "Gap ≈ 4 lakh km", at: [6.4, 13, 0], show: ramp(f, a(52), a(52) + 8), size: 44, color: "#5be0ff" }];
  } },
  { name: "yes", from: a(54), to: a(59), world: "space", draw: (w, s, p, T) => {
    reset(w, T); w.gold.set(-6.8, EARTH_R, PL[6].top); w.blue.set(6.8, EARTH_R, MOON_FAR - MOON_R); full(w, smooth(p), lerp(-0.08, 0.04, p));
    return [{ text: "3.8 lakh", at: [-6.8, 7, 0], size: 48, color: "#ffd24a" }, { text: "4 lakh", at: [6.8, 13, 0], size: 48, color: "#5be0ff" }];
  } },
  { name: "ask", from: a(59), to: END, world: "space", draw: (w, s, p, T) => {
    reset(w, T); const q = ramp(p, 0.55, 1);
    // a slow look along the biggest planets, then back to the very first picture (loop)
    const near = ramp(p, 0, 0.3) * (1 - q);
    w.stage.look(mix3(FULL, [-9, 6, 62], near), MID, 0, 40);
    return fullTags();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a1-chaand-gap/vo.wav" worlds={worlds} shots={shots} flashes={[a(54)]}
    keywords={["Prithvi", "Chaand", "namumkin", "Jupiter", "Saturn", "lakh", "door", "haan", "zyada"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(12)} />
      <Sfx name="boom" at={a(18)} volume={0.45} />
      <Sfx name="boom" at={a(25) + 6} volume={0.4} />
      {[a(31) + 5, a(32) + 5, a(33) + 4, a(34) + 3, a(36) + 4].map((f) => <Sfx key={f} name="tick" at={f} volume={0.6} />)}
      <Sfx name="riser" at={a(37)} volume={0.3} />
      <Sfx name="whoosh" at={a(44)} />
      <Sfx name="dhol" at={a(54)} volume={0.45} />
      <Sfx name="whoosh" at={a(59)} />
    </>}>
    <Big from={0} to={a(12)} text="7 graha,|*1 gap?*" size={120} />
    <Big from={a(12)} to={a(16)} text="*Namumkin?*" size={120} />
    <Big from={a(16)} to={a(24)} text="*1,40,000* km" size={110} />
    <Big from={a(24)} to={a(30)} text="*1,16,000* km" size={110} />
    <Big from={a(30)} to={a(37)} text="Baaki *paanch*" size={104} />
    <Big from={a(37)} to={a(44)} text="Kul *3.8 lakh* km" size={104} />
    <Big from={a(44)} to={a(51)} text="Aur *Chaand?*" size={112} />
    <Big from={a(51)} to={a(54)} text="*4 lakh* km door" size={104} />
    <Big from={a(54)} to={a(59)} text="*Haan!* Sab fit" size={112} />
    <Big from={a(59)} to={END} text="Sabse zyada|*jagah kiski?*" size={104} />
  </WorldReel>
);
