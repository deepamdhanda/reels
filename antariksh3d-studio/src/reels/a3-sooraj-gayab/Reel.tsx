// 3D reel "a3-sooraj-gayab": if the Sun vanished right now, when would we know? (thought experiment)
// NOT to scale: Sun, Earth and the orbit are an artist's drawing, and Earth's motion in 8 minutes is hugely
// exaggerated (really about 0.006 degrees). What is true in the picture: the darkness front and the gravity ring
// move together from the Sun, and Earth leaves along a straight tangent only when they reach it.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, treeGeo, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a3-sooraj-gayab/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(2.2, 26);
const END = durationInFrames;

const R = 9; // orbit radius in the drawing
const SUN_R = 2.6, E_R = 0.75;
const GONE = a(3) + 3; // the Sun vanishes on "gayab"

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150 + r() * 100), s = 0.18 + r() * r() * 0.6;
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
const noise = (x: number, y: number, z: number) => Math.sin(x * 4.1 + y * 2.3) + Math.sin(y * 5.3 - z * 3.7) + Math.sin(z * 4.7 + x * 3.1);

const RAYS = 520;

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#04061a", "#0b1240", "#1b1b55"], sunPower: 2.8, ambient: "#8fa4ff", groundLight: "#2a2250", ambientPower: 1.1 });
    S.sun.castShadow = false;
    S.add(stars(700, 11));
    const sun: THREE.Mesh = globe(SUN_R,(x, y, z) => (noise(x * 1.7, y * 1.7, z * 1.7) > 0.8 ? "#ff8a1f" : noise(z * 2, x * 2, y * 2) > 0.5 ? "#ffd24a" : "#ffb52a"), 56);
    sun.material = new THREE.MeshBasicMaterial({ vertexColors: true }); S.add(sun);
    const halos = [[1.12, 0.3], [1.3, 0.14], [1.55, 0.06]].map(([k, o]) => { const m = new THREE.Mesh(ball(SUN_R * k, 4), glow("#ff8a1f", o)); S.add(m); return m; });
    // where the Sun was: a dotted outline
    const ghost = new THREE.Group();
    for (let i = 0; i < 40; i++) { const q = (i / 40) * Math.PI * 2, d = new THREE.Mesh(ball(0.11, 1), glow("#ffd24a")); d.position.set(Math.cos(q) * SUN_R, 0, Math.sin(q) * SUN_R); ghost.add(d); }
    S.add(ghost);
    const orbit = new THREE.Group();
    for (let i = 0; i < 110; i++) { const q = (i / 110) * Math.PI * 2, d = new THREE.Mesh(box(0.26, 0.04, 0.07), glow("#8fb4ff", 0.75)); d.position.set(Math.sin(q) * R, 0, Math.cos(q) * R); d.rotation.y = q; orbit.add(d); }
    S.add(orbit);
    // sunlight already on its way
    const rays = new THREE.InstancedMesh(box(0.07, 0.04, 0.55), glow("#ffe27a", 0.85), RAYS); rays.frustumCulled = false; S.add(rays);
    const front = new THREE.Mesh(torus(1, 0.012, 120, 6), glow("#5ff2ff")); front.rotation.x = Math.PI / 2; S.add(front);
    const earth = new THREE.Group(), body = globe(E_R, (x, y, z) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0"), 44);
    const air = new THREE.Mesh(ball(E_R * 1.12, 4), glow("#6fc0ff", 0.16));
    earth.add(body, air); S.add(earth);
    const trail = new THREE.Mesh(box(1, 0.06, 0.14), glow("#ff6a5a")); S.add(trail);
    return { stage: S, sun, halos, ghost, orbit, rays, front, earth, body, trail };
  },
  home: () => {
    const S = stage({ sky: ["#3f8fe0", "#8cc8f5", "#ffe2a8"], sun: [3, 14, 6], sunPower: 2.4, ambientPower: 1.5, shadow: 10 });
    const day = S.scene.background, night = new THREE.Color("#070b22");
    const nightStars = stars(500, 4); S.add(nightStars);
    S.add(ground(120, 120, 50, ["#5f9e47", "#69a84e", "#57933f"], { bump: 0.04 }));
    const sun = new THREE.Group();
    sun.add(new THREE.Mesh(ball(0.85, 4), glow("#fff3a8")), new THREE.Mesh(ball(1.15, 4), glow("#ffd24a", 0.35)), new THREE.Mesh(ball(1.6, 4), glow("#ffd24a", 0.14)));
    sun.position.set(0.7, 5.3, -6); S.add(sun);
    const man = person({ cloth: "#33456e", top: "#e0563f", trim: "#ffd24a" }), girl = person({ woman: true, cloth: "#8a3f9e", top: "#2fb4a8" });
    man.group.position.set(-0.55, 0, 0.3); man.group.rotation.y = 0.25; girl.group.position.set(0.6, 0, 0); girl.group.rotation.y = -0.3; S.add(man.group, girl.group);
    const house = mesh([P(box(2.2, 1.8, 1.8), "#f2cf8f", [0, 0.9, 0]), P(new THREE.ConeGeometry(1.8, 1.1, 4), "#c2452d", [0, 2.35, 0], [0, Math.PI / 4, 0]), P(box(0.55, 1.1, 0.1), "#6b4423", [0, 0.55, 0.92])]);
    house.position.set(-2.4, 0, -4); S.add(house);
    [[2.6, -3.5, 3], [3.8, -8, 5], [-5, -9, 8]].forEach(([x, z, k]) => { const m = mesh(treeGeo(k)); m.position.set(x, 0, z); S.add(m); });
    const lamp = new THREE.Mesh(box(0.42, 0.42, 0.06), glow("#ffd86b")); lamp.position.set(-1.75, 1.05, -3.05); S.add(lamp);
    return { stage: S, day, night, nightStars, sun, man, girl, lamp };
  },
};

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), ONE = new THREE.Vector3();
const seeds = (() => { const r = rng(21); return Array.from({ length: RAYS }, () => ({ q: r() * Math.PI * 2, o: r(), y: (r() - 0.5) * 0.5 })); })();

/**
 * The whole space picture at one moment.
 * sunSize 1..0, k = how far the "news" has travelled (1 = it reaches Earth), ang = Earth's place on the orbit,
 * away = distance flown along the tangent after leaving.
 */
const space = (w: any, T: number, o: { sunSize?: number; k?: number; ang?: number; away?: number; rays?: boolean }) => {
  const sunSize = o.sunSize ?? 1, k = o.k ?? 0, ang = o.ang ?? 0, away = o.away ?? 0, gone = sunSize < 0.5;
  w.sun.visible = sunSize > 0.01; w.sun.scale.setScalar(Math.max(0.01, sunSize)); w.sun.rotation.y = T * 0.25;
  w.halos.forEach((m: THREE.Mesh, i: number) => { m.visible = sunSize > 0.01; m.scale.setScalar(Math.max(0.01, sunSize) * (1 + 0.03 * Math.sin(T * 3 + i))); });
  w.ghost.visible = gone; w.ghost.rotation.y = T * 0.2;
  const fr = gone ? Math.max(0.05, k * R) : 0;
  w.front.visible = gone && k > 0.04; w.front.scale.set(Math.max(0.05, fr), Math.max(0.05, fr), 1 + 5 / Math.max(1, fr));
  const inner = Math.max(SUN_R * 1.1, fr), outer = 17;
  w.rays.visible = o.rays !== false;
  seeds.forEach((s, i) => {
    const rad = SUN_R + ((s.o * (outer - SUN_R) + T * 3.2) % (outer - SUN_R));
    Q.setFromAxisAngle(UP, s.q);
    V.set(Math.sin(s.q) * rad, s.y, Math.cos(s.q) * rad);
    w.rays.setMatrixAt(i, M.compose(V, Q, ONE.setScalar(rad > inner ? 1 : 0.0001)));
  });
  w.rays.instanceMatrix.needsUpdate = true;
  const ex = Math.sin(ang) * R + Math.cos(ang) * away, ez = Math.cos(ang) * R - Math.sin(ang) * away;
  w.earth.position.set(ex, 0, ez); w.body.rotation.y = T * 0.6;
  const lit = !gone || k < 1;
  w.stage.sun.intensity = lit ? 3 : 0.12; w.stage.hemi.intensity = lit ? 1.1 : 0.8;
  w.stage.sun.position.set(ex - Math.sin(ang) * 12 + 5, 6, ez - Math.cos(ang) * 12 + 3); w.stage.sun.target.position.set(ex, 0, ez);
  w.trail.visible = away > 0.1;
  w.trail.scale.set(Math.max(0.01, away), 1, 1); w.trail.rotation.y = ang; w.trail.position.set(Math.sin(ang) * R + (Math.cos(ang) * away) / 2, 0, Math.cos(ang) * R - (Math.sin(ang) * away) / 2);
  return [ex, 0, ez] as V3;
};
const clock = (k: number) => { const s = Math.round(clamp(k) * 500); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const cam = (w: any, from: V3, to: V3, fov = 40) => w.stage.look(from, to, 0, fov);

const HOOK_A: V3 = [2.5, 10, 25], HOOK_B: V3 = [1.2, 9.2, 23.5], HOOK_TO: V3 = [0, 0, 2];
const WIDE: V3 = [0, 33, 27], WIDE_TO: V3 = [0, 0, 3.2];

const home = (w: any, T: number, night: boolean) => {
  w.stage.scene.background = night ? w.night : w.day;
  w.nightStars.visible = night; w.sun.visible = !night; w.lamp.visible = night;
  w.stage.sun.intensity = night ? 0.5 : 2.4; w.stage.sun.color.set(night ? "#8fa4ff" : "#fff0cf");
  w.stage.hemi.intensity = night ? 0.7 : 1.5; w.stage.hemi.color.set(night ? "#6f86e0" : "#fff3dd");
  w.man.idle(T); w.girl.idle(T + 1);
};

const BACK = a(68) + 6; // the Sun returns, back to the first picture

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "space", draw: (w, s, p, T) => {
    const f = T * 30, q = ramp(f, GONE, GONE + 8);
    space(w, T, { sunSize: f < GONE ? 1 + 0.08 * ramp(f, GONE - 8, GONE) : 1 - q, k: 0.3 * ramp(f, GONE, a(6) + 20) });
    cam(w, mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO);
    return [{ text: "Prithvi", at: [2, 0, R], size: 46, color: "#9fd8ff" }];
  } },
  { name: "normal", from: a(6), to: a(13), world: "space", draw: (w, s, p, T) => {
    const [x, , z] = space(w, T, { sunSize: 0, k: lerp(0.1, 0.3, p), ang: lerp(0, 0.08, p) });
    const q = smooth(p);
    cam(w, mix3([x + 5.2, 2.6, z + 7], [x + 3.6, 2.0, z + 5.8], q), [x - 0.2, 0.3, z - 1]);
    return [{ text: "Abhi bhi roshni!", at: [x, 1.4, z], size: 50, color: "#ffd24a", show: ramp(T * 30, a(8), a(8) + 8) }];
  } },
  { name: "dhoop", from: a(13), to: a(22), world: "home", draw: (w, s, p, T) => {
    home(w, T, false); const q = smooth(p);
    cam(w, mix3([0.8, 2.3, 10.4], [0.2, 2.5, 9.2], q), [0, 2.55, 0], 44);
    return [{ text: "Dhoop waisi hi", at: [0.7, 3.85, -6], size: 50, color: "#ffd24a", show: ramp(T * 30, a(18), a(18) + 8) }];
  } },
  { name: "light", from: a(22), to: a(34), world: "space", draw: (w, s, p, T) => {
    const k = lerp(0.12, 0.66, p), [x, , z] = space(w, T, { sunSize: 0, k, ang: lerp(0.05, 0.16, p) });
    cam(w, mix3(WIDE, [0, 31, 25], smooth(p)), WIDE_TO);
    return [{ text: "Andhera yahan tak", at: [0, 0.4, k * R], size: 42, color: "#5ff2ff" },
      { text: "Prithvi", at: [x, 1.7, z], size: 46, color: "#9fd8ff" },
      { text: `${clock(k)} min`, at: [0, 1, 0], size: 76, color: "#ffd24a" }];
  } },
  { name: "gravity", from: a(34), to: a(43), world: "space", draw: (w, s, p, T) => {
    const k = lerp(0.66, 0.8, p), [x, , z] = space(w, T, { sunSize: 0, k, ang: lerp(0.16, 0.25, p) });
    cam(w, mix3([-11, 17, 24], [-7, 15, 23], smooth(p)), [0, 0, 5]);
    return [{ text: "Gravity ki khabar", at: [-Math.sin(0.35) * k * R, 0.5, Math.cos(0.35) * k * R], size: 46, color: "#5ff2ff" },
      { text: "Prithvi", at: [x, 1.7, z], size: 46, color: "#9fd8ff" },
      { text: "Light ki raftaar se", at: [0, 0, 0], size: 46, color: "#ffd24a", show: ramp(T * 30, a(38), a(38) + 8) }];
  } },
  { name: "orbit", from: a(43), to: a(52), world: "space", draw: (w, s, p, T) => {
    const k = lerp(0.8, 0.97, p), [x, , z] = space(w, T, { sunSize: 0, k, ang: lerp(-0.2, 0.3, p) });
    cam(w, mix3([9, 19, 27], [7, 17, 25], smooth(p)), [1, 0, 6]);
    return [{ text: "Apne raaste par", at: [x, 1.8, z], size: 48, color: "#9fd8ff" },
      { text: `${clock(k)} min`, at: [0, 1, 0], size: 64, color: "#ffd24a" }];
  } },
  { name: "dark", from: a(52), to: a(55), world: "home", draw: (w, s, p, T) => {
    const off = T * 30 >= a(53) + 4;
    home(w, T, off);
    cam(w, mix3([-0.3, 2.5, 9.4], [0, 2.4, 8.6], smooth(p)), [0, 2.55, 0], 44);
    return [{ text: off ? "8:20" : "8:19", at: [0.7, 4.3, -6], size: 76, color: "#ffd24a" }];
  } },
  { name: "away", from: a(55), to: a(65), world: "space", draw: (w, s, p, T) => {
    const away = 7.5 * ramp(T * 30, a(56), a(65) + 4), [x, , z] = space(w, T, { sunSize: 0, k: 1.04 + p * 0.5, ang: -0.18, away, rays: false });
    cam(w, mix3([-1, 27, 27], [2, 25, 26], smooth(p)), [1.2, 0, 7]);
    return [{ text: "Prithvi", at: [x, 1.8, z], size: 48, color: "#9fd8ff" },
      { text: "≈ 30 km har second", at: [0.5, 0, 3.6], size: 56, color: "#ff9a8a", show: ramp(T * 30, a(58), a(58) + 8) },
      { text: "Car (100) se ≈ 1000 guna", at: [0.5, 0, 5.6], size: 46, show: ramp(T * 30, a(62), a(62) + 8) }];
  } },
  { name: "ask", from: a(65), to: END, world: "space", draw: (w, s, p, T) => {
    const f = T * 30;
    if (f < BACK) {
      const q = ramp(f, a(65), BACK), [x, , z] = space(w, T, { sunSize: 0, k: 0.2 + 0.3 * q, ang: 0 });
      cam(w, mix3([x - 4.5, 2.4, z + 7], [x - 2.5, 2.8, z + 8], q), [x, 0.2, z - 1.5]);
      return [{ text: "Andhera aane wala hai...", at: [x, 1.6, z], size: 46, color: "#ffd24a" }];
    }
    // the Sun is back and the camera returns to the first frame, so it loops
    const q = smooth((f - BACK) / Math.max(1, END - 1 - BACK));
    space(w, T, { sunSize: ramp(f, BACK, BACK + 8) });
    cam(w, mix3(HOOK_B, HOOK_A, q), HOOK_TO);
    return [{ text: "Prithvi", at: [2, 0, R], size: 46, color: "#9fd8ff" }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a3-sooraj-gayab/vo.wav" worlds={worlds} shots={shots} flashes={[GONE]}
    keywords={["Sooraj", "gayab", "dhoop", "aath", "bees", "Gravity", "Prithvi", "andhera", "seedhi", "hazaar"]}
    sounds={<>
      <Sfx name="riser" at={0} volume={0.3} />
      <Sfx name="boom" at={GONE} volume={0.45} />
      <Sfx name="whoosh" at={a(6)} />
      <Sfx name="whoosh" at={a(13)} />
      <Sfx name="whoosh" at={a(22)} />
      <Sfx name="tick" at={a(28)} volume={0.6} />
      <Sfx name="whoosh" at={a(34)} />
      <Sfx name="whoosh" at={a(43)} />
      <Sfx name="boom" at={a(53) + 4} volume={0.45} />
      <Sfx name="whoosh" at={a(55)} />
      <Sfx name="whoosh" at={a(65)} />
    </>}>
    <Big from={0} to={a(6)} text="Sooraj|*GAYAB!*" size={130} />
    <Big from={a(6)} to={a(13)} text="Pata bhi|*nahin chalega*" size={104} />
    <Big from={a(13)} to={a(22)} text="*8 minute* tak|dhoop!" size={108} />
    <Big from={a(22)} to={a(34)} text="Roshni:|*8 min 20 s*" size={108} />
    <Big from={a(34)} to={a(43)} text="*Gravity* bhi|utni hi tez" size={104} />
    <Big from={a(43)} to={a(52)} text="Prithvi tab tak|*ghoomti rahegi*" size={96} />
    <Big from={a(52)} to={a(55)} text="*Andhera!*" size={140} />
    <Big from={a(55)} to={a(65)} text="Prithvi|*seedhi* niklegi" size={104} />
    <Big from={a(65)} to={BACK} text="Aap *8 minute*|mein kya karoge?" size={90} />
    <Big from={BACK} to={END} text="Sooraj|*GAYAB!*" size={130} />
  </WorldReel>
);
