// 3D reel "a2-sooraj-football": if the Sun were a football, where and how big are Earth and Jupiter?
// Scale: 1 unit = 1 real metre of the model. Sun 22 cm, Earth 2.0 mm at 23.7 m, Jupiter 22 mm at 123 m.
// The glowing map pins and the line are helpers (not to scale). Stars and colours are an artist's drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a2-sooraj-football/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(3.0, 26);
const END = durationInFrames;

const H = 1.0; // height of the football, the Earth and Jupiter above the ground
const SUN_R = 0.11, EARTH_R = 0.001, JUP_R = 0.011;
const EARTH_Z = -23.65, JUP_Z = -123.1;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() * 0.5 + 0.004, r() - 0.5).normalize().multiplyScalar(320 + r() * 150), s = 0.35 + r() * r() * 1.1;
    v.z -= 60;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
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

/** The 12 black-patch centres of a football. */
const PHI = 1.618, SPOTS = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map((v) => new THREE.Vector3(...v).normalize());
const footballColor = (x: number, y: number, z: number) => {
  const d = Math.max(...SPOTS.map((s) => (s.x * x + s.y * y + s.z * z) / Math.hypot(x, y, z)));
  return d > 0.935 ? "#8a2b06" : d > 0.915 ? "#d65a0c" : "#ffb52a";
};
const noise = (x: number, y: number, z: number) => Math.sin(x * 4.1 + y * 2.3) + Math.sin(y * 5.3 - z * 3.7) + Math.sin(z * 4.7 + x * 3.1);
const jupiterColor = (_x: number, y: number) => ["#a8825f", "#d9c3a0", "#b98a63", "#efe0c2", "#c0784a", "#f4e8cf", "#d8a77a", "#f2e4c8", "#b5754c", "#e8d5b0", "#a8825f"][Math.max(0, Math.min(10, Math.floor(((y + 1) / 2) * 11)))];

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#050a22", "#17246a", "#4a4f9e"], sun: [-14, 18, 16], sunPower: 2.6, ambient: "#b4c4ff", groundLight: "#3b4a34", ambientPower: 1.5 });
    S.add(stars(900, 7));
    const g = ground(520, 520, 70, ["#2f7a45", "#338249", "#2b7040"], { bump: 0 }); g.position.z = -60; g.receiveShadow = false; S.add(g);
    const flat = (parts: THREE.BufferGeometry[]) => S.add(mesh(parts, { shadow: false }));

    // the football on a stand
    flat([P(cyl(0.03, 0.04, H - SUN_R, 10), "#c9ced8", [0, (H - SUN_R) / 2, 0]), P(cyl(0.2, 0.24, 0.05, 16), "#8c93a5", [0, 0.03, 0]), P(torus(0.055, 0.012, 16, 6), "#e8ecf5", [0, H - SUN_R + 0.008, 0], [Math.PI / 2, 0, 0])]);
    const sun = globe(SUN_R, footballColor, 72); sun.material = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#7a3000" }); sun.position.y = H; S.add(sun);
    const halos = [[1.12, 0.22], [1.3, 0.1]].map(([k, o]) => { const m = new THREE.Mesh(ball(SUN_R * k, 4), glow("#ff8a1f", o)); m.position.y = H; S.add(m); return m; });

    // Earth on a fine pin, a mustard seed beside it, and a millimetre ruler
    const earth = globe(EARTH_R, (x, y, z) => (Math.abs(y) > 0.85 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0"), 40); earth.position.set(-0.0019, H, EARTH_Z); S.add(earth);
    const seed = globe(EARTH_R, (x, y, z) => (noise(x * 3, y * 3, z * 3) > 0.4 ? "#c99516" : "#e3b32a"), 24); seed.position.set(0.0019, H, EARTH_Z); S.add(seed);
    flat([P(cyl(0.00016, 0.00016, H - EARTH_R, 6), "#d5dae6", [-0.0019, (H - EARTH_R) / 2, EARTH_Z]), P(cyl(0.00016, 0.00016, H - EARTH_R, 6), "#d5dae6", [0.0019, (H - EARTH_R) / 2, EARTH_Z])]);
    const ruler = mesh([P(box(0.0086, 0.0016, 0.0002), "#fff3c4", [0, H - 0.0029, EARTH_Z + 0.0006]), ...Array.from({ length: 9 }, (_, i) => P(box(0.00008, i % 2 ? 0.0004 : 0.0007, 0.00005), "#3a2a08", [-0.004 + i * 0.001, H - 0.0021 - (i % 2 ? 0.0002 : 0.00035), EARTH_Z + 0.00073]))], { shadow: false }); S.add(ruler);

    // Jupiter and a glass marble (kancha) of the same size
    const jupiter = globe(JUP_R, jupiterColor, 56); jupiter.position.set(-0.0145, H, JUP_Z); S.add(jupiter);
    const marble = globe(JUP_R, (x, y, z) => (Math.sin(y * 7 + x * 4 + z * 3) > 0.55 ? "#eafffa" : Math.sin(x * 6 - y * 3) > 0.6 ? "#1d8f86" : "#43cdbf"), 40); marble.position.set(0.0145, H, JUP_Z); S.add(marble);
    flat([P(cyl(0.0014, 0.0014, H - JUP_R, 8), "#d5dae6", [-0.0145, (H - JUP_R) / 2, JUP_Z]), P(cyl(0.0014, 0.0014, H - JUP_R, 8), "#d5dae6", [0.0145, (H - JUP_R) / 2, JUP_Z])]);

    // a cricket pitch (20.12 m long) starting at the football
    const pitch = mesh([P(box(3.05, 0.02, 20.12), "#d8b878", [0, 0.012, -10.06]), ...[-1.22, -18.9].map((z) => P(box(3.05, 0.022, 0.1), "#ffffff", [0, 0.015, z])),
      ...[-0.02, -20.1].flatMap((z) => [-0.11, 0, 0.11].map((x) => P(cyl(0.035, 0.035, 0.71, 6), "#fff0c8", [x * 1.6, 0.36, z])))], { shadow: false }); pitch.position.z = -1.2; S.add(pitch);

    // helpers for the wide shots: a line along the distance and map pins
    const line = new THREE.Mesh(box(1, 0.02, 1), glow("#ffd24a")); S.add(line);
    const pin = (color: string, z: number) => {
      const grp = new THREE.Group(), stem = new THREE.Mesh(cyl(0.07, 0.07, 1.6, 8), glow("#ffffff")), head = new THREE.Mesh(ball(0.45, 3), glow(color));
      stem.position.y = 0.8; head.position.y = 1.9; grp.add(stem, head); grp.position.z = z; S.add(grp); return grp;
    };
    const pinSun = pin("#ff9a1f", 0), pinEarth = pin("#3fa8ff", EARTH_Z), pinJup = pin("#f0c890", JUP_Z);

    const man = person({ cloth: "#33456e", top: "#2fb4a8", trim: "#ffd24a" }); man.group.position.set(0.52, 0, 0.02); man.group.rotation.y = -0.6; S.add(man.group);

    const house = new THREE.Group();
    house.add(mesh([P(box(3, 2.2, 2.6), "#f2cf8f", [0, 1.1, 0]), P(new THREE.ConeGeometry(2.5, 1.4, 4), "#c2452d", [0, 2.9, 0], [0, Math.PI / 4, 0]), P(box(0.7, 1.4, 0.1), "#6b4423", [0, 0.7, 1.33]), P(box(0.6, 0.6, 0.1), "#ffe59a", [-0.95, 1.3, 1.33]), P(box(0.6, 0.6, 0.1), "#ffe59a", [0.95, 1.3, 1.33])], { shadow: false }));
    house.position.set(-4.4, 0, -9); S.add(house);

    return { stage: S, sun, halos, line, pinSun, pinEarth, pinJup, man, house, earth, pitch };
  },
};

/** Normal state; each shot then changes what it needs. */
const reset = (w: any, T: number) => {
  w.sun.rotation.y = T * 0.35 + 0.3; w.halos.forEach((m: THREE.Mesh, i: number) => m.scale.setScalar(1 + 0.025 * Math.sin(T * 3 + i)));
  w.earth.rotation.y = T * 0.5;
  w.line.visible = w.pinSun.visible = w.pinEarth.visible = w.pinJup.visible = w.man.group.visible = w.house.visible = w.pitch.visible = false;
  w.man.armR.rotation.set(0, 0, 0); w.man.idle(T);
};
/** near = closest thing the camera can see: tiny for the close-ups. */
const cam = (w: any, from: V3, to: V3, near = 0.05) => { w.stage.camera.near = near; w.stage.look(from, to, 0, 40); };
/** The gold line from the football towards -z. */
const lineTo = (w: any, len: number, width: number) => { w.line.visible = len > 0.05; w.line.scale.set(width, 1, Math.max(0.01, len)); w.line.position.set(0, 0.04, -len / 2); };

const HOOK_A: V3 = [0.22, 1.16, 0.98], HOOK_B: V3 = [-0.1, 1.12, 0.9], HOOK_TO: V3 = [0, 1.02, 0];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "field", draw: (w, s, p, T) => {
    reset(w, T); cam(w, mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO);
    return [{ text: "Sooraj ≈ 22 cm", at: [0, H + 0.16, 0], color: "#ffd24a", size: 50 }];
  } },
  { name: "where", from: a(7), to: a(16), world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30; w.man.group.visible = true;
    w.man.armR.rotation.x = -1.15 * ramp(f, a(10) - 6, a(11) + 4);
    const q = ramp(f, a(14), a(16));
    cam(w, mix3(mix3([1.0, 1.35, 3.5], [0.5, 1.3, 3.2], smooth(p)), [0.3, 2.6, 4.6], q), mix3([0.24, 1.02, 0], [0, 0.8, -3], q));
    return [{ text: "Prithvi kahan?", at: [-0.05, 1.3, 0], show: ramp(f, a(7), a(7) + 8) * (1 - q), size: 46, color: "#9fd8ff" },
      { text: "Haath ke paas?", at: [0.3, 0.62, 0.2], show: ramp(f, a(10), a(10) + 8) * (1 - q), size: 46 }];
  } },
  { name: "earth", from: a(16), to: a(25), world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = smooth(p);
    cam(w, mix3([0.006, H + 0.002, EARTH_Z + 0.032], [-0.001, H + 0.0006, EARTH_Z + 0.023], k), [0, H - 0.0005, EARTH_Z], 0.002);
    return [{ text: "Prithvi", at: [-0.0021, H + 0.0021, EARTH_Z], size: 48, color: "#9fd8ff" },
      { text: "Sarson ka daana", at: [0.0022, H + 0.0021, EARTH_Z], show: ramp(f, a(18), a(18) + 8), size: 42, color: "#ffd24a" },
      { text: "≈ 2 mm", at: [0, H - 0.0041, EARTH_Z], show: ramp(f, a(23), a(23) + 8), size: 54 }];
  } },
  { name: "distance", from: a(25), to: a(36) - 10, world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = ramp(f, a(26), a(30) + 4);
    w.pitch.visible = w.pinSun.visible = true; w.pinEarth.visible = k > 0.98; lineTo(w, -EARTH_Z * k, 0.16);
    cam(w, mix3([7, 37, 28], [12, 37, 23], smooth(p)), [0, 0, -13], 0.5);
    return [{ text: "Football", at: [0, 3.2, 0], size: 46, color: "#ffd24a" },
      { text: `${Math.round(-EARTH_Z * k)} m`, at: [0, 0.3, (EARTH_Z * k) / 2], show: ramp(-EARTH_Z * k, 9, 11), size: 64 },
      { text: "Prithvi", at: [0, 3.2, EARTH_Z], show: ramp(f, a(30), a(30) + 8), size: 46, color: "#9fd8ff" },
      { text: "Cricket pitch ≈ 20 m", at: [0, 0.2, -17], show: ramp(f, a(31), a(31) + 8), size: 44, color: "#f3dcae" }];
  } },
  { name: "jupiter", from: a(36) - 10, to: a(41), world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = smooth(p);
    cam(w, mix3([0.03, H + 0.014, JUP_Z + 0.185], [0.004, H + 0.006, JUP_Z + 0.165], k), [0, H - 0.004, JUP_Z], 0.01);
    return [{ text: "Jupiter", at: [-0.0145, H + 0.02, JUP_Z], size: 48, color: "#f0d3a4" },
      { text: "Kancha", at: [0.0145, H + 0.02, JUP_Z], show: ramp(f, a(38), a(38) + 6), size: 48, color: "#7ff0e2" },
      { text: "≈ 22 mm", at: [0, H - 0.026, JUP_Z], size: 52 }];
  } },
  { name: "jfar", from: a(41), to: a(47), world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = ramp(f, a(41), a(43) + 6);
    w.pitch.visible = true; [w.pinSun, w.pinEarth].forEach((g) => (g.visible = true)); w.pinJup.visible = k > 0.98;
    [w.pinSun, w.pinEarth, w.pinJup].forEach((g) => g.scale.setScalar(4)); lineTo(w, -JUP_Z * k, 1);
    cam(w, mix3([80, 288, 90], [60, 298, 80], smooth(p)), [0, 0, -63], 1);
    [w.pinSun, w.pinEarth].forEach((g) => g.updateMatrixWorld());
    return [{ text: "Football", at: [0, 11, 0], size: 44, color: "#ffd24a" },
      { text: "Prithvi 24 m", at: [0, 11, EARTH_Z], size: 44, color: "#9fd8ff" },
      { text: "Jupiter ≈ 123 m", at: [0, 11, JUP_Z], show: ramp(f, a(41), a(41) + 8), size: 50, color: "#f0d3a4" }];
  } },
  { name: "empty", from: a(47), to: a(52), world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = smooth(p);
    w.pinJup.visible = w.pinEarth.visible = true; w.pinEarth.scale.setScalar(1); w.pinJup.scale.setScalar(2.4); lineTo(w, -JUP_Z, 0.18);
    cam(w, [lerp(2.5, 1.2, k), lerp(7, 5, k), lerp(-30, -62, k)], [0, 2, lerp(-70, -105, k)], 0.3);
    return [{ text: "Jupiter", at: [0, 6.2, JUP_Z], size: 40, color: "#f0d3a4" }];
  } },
  { name: "ask", from: a(52), to: END, world: "field", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30;
    [w.pinSun, w.pinEarth].forEach((g) => g.scale.setScalar(1));
    const back = a(58) + 14;
    if (f < back) {
      // a house beside the football, and the 24 m line going away from it
      const k = ramp(f, a(52), back);
      w.pitch.visible = w.house.visible = true; w.pinEarth.visible = w.pinSun.visible = true; lineTo(w, -EARTH_Z, 0.16);
      cam(w, mix3([9, 27, 26], [7, 26, 23], k), [-1, 0, -14], 0.5);
      return [{ text: "Ghar", at: [-4.4, 4.6, -9], size: 46, color: "#ffd24a" },
        { text: "24 m", at: [0, 0.3, EARTH_Z / 2], size: 60 },
        { text: "Yahan kya hai?", at: [0, 3.4, EARTH_Z], show: ramp(f, a(56), a(56) + 8), size: 52, color: "#9fd8ff" }];
    }
    // back to the very first picture, so it loops
    const q = smooth((f - back) / Math.max(1, END - 1 - back));
    cam(w, mix3(HOOK_B, HOOK_A, q), HOOK_TO);
    return [{ text: "Sooraj ≈ 22 cm", at: [0, H + 0.16, 0], color: "#ffd24a", size: 50 }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => {
  const back = a(58) + 14;
  return (
    <WorldReel {...props} words={words} audio="reels/a2-sooraj-football/vo.wav" worlds={worlds} shots={shots} flashes={[a(16)]}
      keywords={["Sooraj", "football", "Prithvi", "Bilkul", "nahin", "sarson", "millimetre", "chaubees", "Jupiter", "kanche", "sava", "sau", "khaali"]}
      sounds={<>
        <Sfx name="boom" at={0} volume={0.4} />
        <Sfx name="whoosh" at={a(7)} />
        <Sfx name="riser" at={a(14)} volume={0.3} />
        <Sfx name="boom" at={a(16)} volume={0.45} />
        <Sfx name="whoosh" at={a(25)} />
        <Sfx name="tick" at={a(30) + 4} volume={0.6} />
        <Sfx name="boom" at={a(36) - 10} volume={0.4} />
        <Sfx name="whoosh" at={a(41)} />
        <Sfx name="whoosh" at={a(47)} />
        <Sfx name="whoosh" at={a(52)} />
      </>}>
      <Big from={0} to={a(7)} text="Sooraj =|*football*" size={120} />
      <Big from={a(7)} to={a(14)} text="*Prithvi* kahan?" size={104} />
      <Big from={a(14)} to={a(16)} text="*Bilkul nahin!*" size={104} />
      <Big from={a(16)} to={a(25)} text="Bas *2 mm*" size={120} />
      <Big from={a(25)} to={a(36) - 10} text="*24 metre* door" size={108} />
      <Big from={a(36) - 10} to={a(41)} text="Jupiter =|*kancha*" size={112} />
      <Big from={a(41)} to={a(47)} text="*125 metre* door" size={104} />
      <Big from={a(47)} to={a(52)} text="Beech mein|*khaali jagah*" size={104} />
      <Big from={a(52)} to={back} text="*24 metre* door|kya hai?" size={104} />
      <Big from={back} to={END} text="Sooraj =|*football*" size={120} />
    </WorldReel>
  );
};
