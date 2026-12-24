// 3D reel "a5-car-se-chaand": how long to the Moon by car at 100 km/h? (about 160 days; the Sun about 170 years)
// Imagination: no road can exist. Earth, Moon, Sun and car sizes are NOT to scale, and the road to the Sun is compressed.
// In the whole-road shots the car's place on the Earth-Moon road is in proportion to the distance covered.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a5-car-se-chaand/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(5.4, 25);
const END = durationInFrames;
const BACK = END - 66; // back to the first picture

const MOON_Z = -100; // end of the Earth-Moon road: 384,400 km
const SUN_Z = -260;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(480 + r() * 200), s = 0.7 + r() * r() * 1.8;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};
/** A faceted sphere coloured face by face from its direction. */
const globe = (r: number, color: (x: number, y: number, z: number) => string, seg = 48) => {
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

/** A small red car with luggage, facing -z, wheels standing on y = 0. */
const makeCar = () => {
  const g = new THREE.Group();
  g.add(mesh([
    P(box(2, 0.7, 3.8), "#ff4a3d", [0, 0.85, 0]),
    P(box(1.75, 0.7, 1.9), "#ff6a5a", [0, 1.52, 0.3]),
    P(box(1.79, 0.46, 1.6), "#bfeaff", [0, 1.55, 0.3]),
    P(box(1.5, 0.46, 1.94), "#bfeaff", [0, 1.55, 0.3]),
    P(box(1.85, 0.12, 2), "#ff4a3d", [0, 1.92, 0.3]),
    P(box(0.4, 0.22, 0.08), "#fff3a0", [-0.6, 0.95, -1.93]), P(box(0.4, 0.22, 0.08), "#fff3a0", [0.6, 0.95, -1.93]),
    P(box(0.45, 0.2, 0.08), "#ffb02a", [-0.6, 0.95, 1.93]), P(box(0.45, 0.2, 0.08), "#ffb02a", [0.6, 0.95, 1.93]),
    P(box(0.9, 0.28, 0.06), "#f4f4f4", [0, 0.75, 1.93]),
    P(box(0.9, 0.5, 0.7), "#5b4bd6", [0, 2.23, 0.4]), P(box(0.95, 0.1, 0.75), "#ffd24a", [0, 2.23, 0.4]),
  ]));
  const wheels = ([[-1.05, -1.25], [1.05, -1.25], [-1.05, 1.25], [1.05, 1.25]] as const).map(([x, z]) => {
    const w = mesh([P(cyl(0.52, 0.52, 0.34, 12), "#1b1b22", [0, 0, 0], [0, 0, Math.PI / 2]), P(box(0.38, 0.62, 0.12), "#cfd6de"), P(box(0.38, 0.12, 0.62), "#cfd6de")]);
    w.position.set(x, 0.52, z); g.add(w); return w;
  });
  return { group: g, wheels };
};

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#0a1233", "#1b1b55"], sun: [18, 20, 14], sunPower: 2.6, ambient: "#aab8ff", groundLight: "#3a3266", ambientPower: 1.5 });
    S.sun.castShadow = false;
    S.add(stars(900, 23));
    const earth = globe(12, (x, y, z) => (noise(x, y, z) > 0.6 ? "#3fae5a" : noise(y * 2, z * 2, x * 2) > 1.5 ? "#f4fbff" : "#2a86e0"), 56);
    earth.position.set(0, -15, 7); S.add(earth);
    const moon = globe(8, (x, y, z) => (noise(x * 1.8, y * 1.8, z * 1.8) > 0.9 ? "#8f93a3" : noise(z * 3, x * 3, y * 3) > 1 ? "#a9adbb" : "#d6d9e2"), 56);
    moon.position.set(0, 5, MOON_Z - 8); S.add(moon);

    // the road: dark asphalt, white edges, yellow dashes
    const road = (from: number, to: number) => {
      const g = new THREE.Group(), len = from - to, mid = (from + to) / 2;
      g.add(mesh([P(box(4.6, 0.25, len), "#454a63", [0, -0.14, mid]), P(box(0.16, 0.1, len), "#f4f4ff", [-2.2, 0.02, mid]), P(box(0.16, 0.1, len), "#f4f4ff", [2.2, 0.02, mid])], { shadow: false }));
      const parts: THREE.BufferGeometry[] = [];
      for (let z = from - 2; z > to; z -= 5) parts.push(P(box(0.2, 0.06, 2.2), "#ffd24a", [0, 0.02, z]));
      g.add(mesh(parts, { shadow: false }));
      S.add(g); return g;
    };
    road(2, MOON_Z);
    const far = road(MOON_Z, SUN_Z);
    const done = new THREE.Mesh(box(4.6, 0.2, 1), glow("#22b8d6")); S.add(done);

    const sun: THREE.Mesh = globe(34, (x, y, z) => (noise(x * 1.7, y * 1.7, z * 1.7) > 0.8 ? "#ff8a1f" : noise(z * 2, x * 2, y * 2) > 0.5 ? "#ffd24a" : "#ffb52a"), 64);
    sun.material = new THREE.MeshBasicMaterial({ vertexColors: true }); sun.position.set(0, 14, SUN_Z - 38); S.add(sun);
    const halo = new THREE.Mesh(ball(37.5, 5), glow("#ff8a1f", 0.2)); (halo.material as THREE.MeshBasicMaterial).side = THREE.BackSide; halo.position.copy(sun.position); S.add(halo);

    const car = makeCar(); S.add(car.group);
    return { stage: S, earth, moon, far, done, sun, halo, car };
  },
};

/** Set the car, its size, and everything a shot may have changed. */
const set = (w: any, T: number, z: number, size = 1.5) => {
  w.car.group.position.set(0, 0.05, z); w.car.group.scale.setScalar(size);
  w.car.wheels.forEach((m: THREE.Mesh) => (m.rotation.x = -T * 9));
  w.earth.rotation.y = T * 0.08; w.moon.rotation.y = T * 0.06; w.sun.rotation.y = T * 0.05;
  w.far.visible = w.sun.visible = w.halo.visible = w.done.visible = false;
};
const trail = (w: any, z: number, width = 1) => { const len = Math.max(0.01, -z); w.done.visible = true; w.done.scale.set(width, 1, len); w.done.position.set(0, 0.06, -len / 2); };
const cam = (w: any, from: V3, to: V3) => w.stage.look(from, to, 0, 40);
const rel = (p: V3, z: number): V3 => [p[0], p[1], p[2] + z];
const km = (n: number) => Math.round(n).toLocaleString("en-IN");

const HOOK_A: V3 = [3, 8, 24], HOOK_B: V3 = [4.5, 7, 21], HOOK_TO: V3 = [0, 2.2, -10];
const hookTags = (z: number) => [{ text: "Chaand", at: [0, 5, MOON_Z] as V3, size: 46 }, { text: "100 km/h", at: [0, 5.2, z] as V3, size: 46, color: "#5ff2ff" }];
/** The whole Earth-Moon road seen from high up, kept between the headline and the captions. */
const MAP_A: V3 = [12, 262, 172], MAP_B: V3 = [-12, 252, 165], MAP_TO: V3 = [0, 0, -54];
const mapShot = (w: any, T: number, z: number, p: number, day: number) => {
  set(w, T, z, 6); trail(w, z, 2.4); cam(w, mix3(MAP_A, MAP_B, p), MAP_TO);
  return [{ text: "Prithvi", at: [-22, 0, 8] as V3, size: 42, color: "#9fd8ff" },
    { text: "Chaand", at: [23, 5, MOON_Z - 8] as V3, size: 42 },
    { text: `${day} din`, at: [-30, 0, -50] as V3, size: 68, color: "#ffd24a" },
    { text: `${km(day * 2400)} km`, at: [34, 0, -50] as V3, size: 48, color: "#5ff2ff" }];
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(16), world: "space", draw: (w, s, p, T) => {
    const f = T * 30, z = -s * 3, k = ramp(f, a(7) - 8, a(16));
    set(w, T, z);
    cam(w, rel(mix3(mix3(HOOK_A, HOOK_B, ramp(f, 0, a(7))), [-8, 10, 19], k), z), rel(mix3(HOOK_TO, [0, 0.5, -1], k), z));
    return f < a(7) ? hookTags(z) : [{ text: "Sirf kalpana!", at: [0, 5.6, z], size: 52, color: "#ffd24a" }];
  } },
  { name: "drive", from: a(16), to: a(31), world: "space", draw: (w, s, p, T) => {
    const f = T * 30, z = -20 - s * 10, q = ramp(f, a(16), a(23)), k = ramp(f, a(23) - 8, a(23) + 14);
    set(w, T, z);
    cam(w, rel(mix3(mix3([27, 6, 9], [25, 5, -5], q), [6, 12, 23], k), z), rel(mix3([0, 2.4, 0], [0, 1, -6], k), z));
    if (f < a(23)) return [];
    return [{ text: `${km(2400 * ramp(f, a(23), a(29)))} km`, at: [0, 7, z], size: 84, color: "#ffd24a" }];
  } },
  { name: "map", from: a(31), to: a(44), world: "space", draw: (w, s, p, T) => {
    const f = T * 30;
    const day = f < a(38) ? Math.max(1, Math.round(10 * ramp(f, a(31), a(34)))) : Math.round(lerp(10, 100, ramp(f, a(38), a(42))));
    return mapShot(w, T, MOON_Z * (day * 2400) / 384400, p, day);
  } },
  { name: "arrive", from: a(44), to: a(50), world: "space", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(44), a(48) + 4), day = Math.round(lerp(100, 160, k)), z = lerp(MOON_Z * (240000 / 384400), MOON_Z + 4, k);
    set(w, T, z); trail(w, z);
    cam(w, rel(mix3([10, 12, 30], [4, 8, 27], smooth(p)), z), rel([0, 1.8, -9], z));
    return [{ text: `${day} din`, at: [0, 6.2, z], size: 84, color: "#ffd24a" }];
  } },
  { name: "sun", from: a(50), to: a(58), world: "space", draw: (w, s, p, T) => {
    const f = T * 30, out = ramp(f, a(50), a(53)), k = ramp(f, a(52), a(57));
    const z = lerp(MOON_Z, SUN_Z + 4, k);
    set(w, T, z, lerp(1.5, 10, out)); trail(w, z, lerp(1, 2.6, out));
    w.far.visible = w.sun.visible = w.halo.visible = true;
    cam(w, mix3([4, 8, MOON_Z + 27], [40, 300, 200], out), mix3([0, 1.8, MOON_Z - 9], [0, 0, -245], out));
    return [{ text: "Sooraj", at: [0, 14, SUN_Z - 38], size: 56, color: "#ffffff", show: out },
      { text: "Chaand", at: [26, 5, MOON_Z - 8], size: 42, show: out },
      { text: `≈ ${Math.round(170 * k)} saal`, at: [-52, 0, -190], size: 72, color: "#ffd24a", show: ramp(f, a(53), a(53) + 8) }];
  } },
  { name: "ask", from: a(58), to: END, world: "space", draw: (w, s, p, T) => {
    const f = T * 30;
    if (f < BACK) {
      const z = -8 - s * 6, k = ramp(f, a(58), BACK);
      set(w, T, z); cam(w, rel(mix3([-11, 6, 18], [-2, 9, 24], k), z), rel([0, 1, -2], z));
      return [{ text: "♪ ♫", at: [0, 4.6, z], size: 84, color: "#5ff2ff" },
        { text: "Comment mein likho", at: [0, -1.8, z + 1], size: 46, color: "#ffd24a" }];
    }
    const q = smooth((f - BACK) / Math.max(1, END - 1 - BACK)), z = ((END - f) / 30) * 2.2; // ends where frame 0 starts
    set(w, T, z); cam(w, rel(mix3(HOOK_B, HOOK_A, q), z), rel(HOOK_TO, z));
    return hookTags(z);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a5-car-se-chaand/vo.wav" worlds={worlds} shots={shots} flashes={[a(48)]}
    keywords={["Chaand", "Car", "sau", "hazaar", "Das", "saath", "Sooraj", "sattar", "saal", "gaana"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="tick" at={a(7)} />
      <Sfx name="whoosh" at={a(16)} />
      <Sfx name="tick" at={a(23)} />
      <Sfx name="whoosh" at={a(31)} />
      <Sfx name="tick" at={a(38)} volume={0.6} />
      <Sfx name="riser" at={a(44)} volume={0.3} />
      <Sfx name="boom" at={a(48)} volume={0.45} />
      <Sfx name="whoosh" at={a(50)} />
      <Sfx name="whoosh" at={a(58)} />
    </>}>
    <Big from={0} to={a(7)} text="CAR SE|*CHAAND?*" size={130} />
    <Big from={a(7)} to={a(16)} text="Maan lo|*sadak* hai" size={108} />
    <Big from={a(16)} to={a(23)} text="*100 km/h*|bina ruke" size={112} />
    <Big from={a(23)} to={a(31)} text="1 din =|*2,400 km*" size={108} />
    <Big from={a(31)} to={a(38)} text="10 din:|*abhi door*" size={108} />
    <Big from={a(38)} to={a(44)} text="100 din:|*abhi nahin*" size={100} />
    <Big from={a(44)} to={a(50)} text="Poore|*160 din!*" size={124} />
    <Big from={a(50)} to={a(58)} text="Sooraj tak?|*170 saal!*" size={112} />
    <Big from={a(58)} to={BACK} text="Kaun sa|*gaana* sunoge?" size={100} />
    <Big from={BACK} to={END} text="CAR SE|*CHAAND?*" size={130} />
  </WorldReel>
);
