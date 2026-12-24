// 3D reel "a4-sooraj-mein-prithvi": how many Earths fit inside the Sun? (about 13 lakh, by volume)
// Scale: the Sun and Earth are true to each other (radius 109.2 : 1), so 109 Earths span the Sun.
// NOT to scale: the balls that fill the glass Sun (bigger and far fewer than 13 lakh) and the falling Earths.
// The glass shell, cube, marker ring, day tiles, stars and colours are helpers or an artist's drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, glow, lerp, mix3, ramp, rng, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a4-sooraj-mein-prithvi/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(3.2, 26);
const END = durationInFrames;

const E_R = 0.05, SUN_R = E_R * 109.2;
const EARTH_AT: V3 = [1.7, -6.15, 0];
const BACK = a(57) + 66; // back to the first picture

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150 + r() * 100), s = 0.18 + r() * r() * 0.55;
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
const earthColor = (x: number, y: number, z: number) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0");

/** Places for the filling balls inside the Sun, lowest first. */
const FILL: V3[] = (() => {
  const out: V3[] = [], r = rng(5), step = 0.62;
  for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) for (let z = -8; z <= 8; z++) {
    const p: V3 = [x * step + (r() - 0.5) * 0.14, y * step + (r() - 0.5) * 0.14, z * step + (r() - 0.5) * 0.14];
    if (Math.hypot(...p) < SUN_R - 0.32) out.push(p);
  }
  return out.map((p) => ({ p, k: p[1] + r() * 1.4 })).sort((q, w) => q.k - w.k).map((q) => q.p);
})();
const DROPS = 6;

const worlds: Worlds = {
  space: () => {
    const S = stage({ sky: ["#03040f", "#0a1233", "#1b1b55"], sun: [-14, 8, 20], sunPower: 2.8, ambient: "#9fb0ff", groundLight: "#2a2250", ambientPower: 1.3 });
    S.sun.castShadow = false;
    S.add(stars(700, 17));
    const sun: THREE.Mesh = globe(SUN_R, (x, y, z) => (noise(x * 1.7, y * 1.7, z * 1.7) > 0.8 ? "#ff8a1f" : noise(z * 2, x * 2, y * 2) > 0.5 ? "#ffd24a" : "#ffb52a"), 72);
    sun.material = new THREE.MeshBasicMaterial({ vertexColors: true }); S.add(sun);
    const halos = [[1.05, 0.28], [1.11, 0.13], [1.2, 0.06]].map(([k, o]) => { const m = new THREE.Mesh(ball(SUN_R * k, 5), glow("#ff8a1f", o)); (m.material as THREE.MeshBasicMaterial).side = THREE.BackSide; S.add(m); return m; });
    const glass = new THREE.Group();
    glass.add(new THREE.Mesh(ball(SUN_R, 5), glow("#ffb52a", 0.24)), new THREE.Mesh(torus(SUN_R, 0.07, 120, 8), glow("#ffd24a")));
    S.add(glass);

    const earth = globe(E_R, earthColor, 24); earth.position.set(...EARTH_AT); S.add(earth);
    const ring = new THREE.Mesh(torus(0.34, 0.035, 48, 6), glow("#5ff2ff")); ring.position.set(...EARTH_AT); S.add(ring);

    // 109 Earths across the Sun, drawn on top of it
    const lineMat = new THREE.MeshBasicMaterial({ color: "#1c6fe0", depthTest: false, transparent: true });
    const line = new THREE.InstancedMesh(ball(E_R, 2), lineMat, 109), M = new THREE.Matrix4();
    for (let i = 0; i < 109; i++) { line.setMatrixAt(i, M.makeTranslation((i - 54) * E_R * 2, 0, 0)); line.setColorAt(i, new THREE.Color(i % 2 ? "#ffffff" : "#7fd0ff")); }
    line.renderOrder = 5; line.frustumCulled = false; S.add(line);
    const band = new THREE.Mesh(box(SUN_R * 2, E_R * 3.4, 0.01), new THREE.MeshBasicMaterial({ color: "#0b1240", depthTest: false, transparent: true }));
    band.renderOrder = 4; S.add(band);

    // length, width, height
    const cube = new THREE.Group(), D = SUN_R;
    const edge = (size: V3, pos: V3, color: string) => { const m = new THREE.Mesh(box(...size), glow(color)); m.position.set(...pos); return m; };
    const axes = ["#5ff2ff", "#7dff8a", "#ff8ad0"].map((color, ax) => {
      const g = new THREE.Group();
      for (const u of [-D, D]) for (const v of [-D, D]) {
        const size: V3 = [0.09, 0.09, 0.09], pos: V3 = [0, 0, 0];
        size[ax] = D * 2; pos[(ax + 1) % 3] = u; pos[(ax + 2) % 3] = v;
        g.add(edge(size, pos, color));
      }
      cube.add(g); return g;
    });
    S.add(cube);

    const fill = new THREE.InstancedMesh(ball(0.3, 1), new THREE.MeshLambertMaterial({ flatShading: true }), FILL.length);
    const r = rng(9);
    FILL.forEach((p, i) => { fill.setMatrixAt(i, M.makeTranslation(...p)); const q = r(); fill.setColorAt(i, new THREE.Color(q > 0.82 ? "#3fae5a" : q > 0.76 ? "#f4fbff" : "#2a86e0")); });
    fill.frustumCulled = false; S.add(fill);

    const drops = Array.from({ length: DROPS }, () => { const m = globe(0.42, earthColor, 24); S.add(m); return m; });
    const days = Array.from({ length: 15 }, (_, i) => {
      const m = new THREE.Mesh(box(1.25, 0.92, 0.1), new THREE.MeshBasicMaterial({ color: "#27336e" }));
      m.position.set(((i % 5) - 2) * 1.5, -6.1 - Math.floor(i / 5) * 1.12, 0); S.add(m); return m;
    });
    return { stage: S, sun, halos, glass, earth, ring, line, band, axes, cube, fill, drops, days };
  },
};

/** Normal state: solid Sun and one Earth. Each shot then changes what it needs. */
const reset = (w: any, T: number) => {
  w.sun.visible = true; w.sun.rotation.y = T * 0.12;
  w.halos.forEach((m: THREE.Mesh, i: number) => { m.visible = true; m.scale.setScalar(1 + 0.012 * Math.sin(T * 3 + i)); });
  w.earth.visible = w.ring.visible = true; w.earth.rotation.y = T * 0.7; w.ring.scale.setScalar(1 + 0.1 * Math.sin(T * 5));
  w.glass.visible = w.line.visible = w.band.visible = w.cube.visible = w.fill.visible = false;
  w.drops.forEach((m: THREE.Mesh) => (m.visible = false)); w.days.forEach((m: THREE.Mesh) => (m.visible = false));
};
const glassSun = (w: any) => { w.sun.visible = w.earth.visible = w.ring.visible = false; w.halos.forEach((m: THREE.Mesh) => (m.visible = false)); w.glass.visible = true; };
const cam = (w: any, from: V3, to: V3) => w.stage.look(from, to, 0, 40);

const HOOK_A: V3 = [0, -0.5, 36], HOOK_B: V3 = [1.6, -1, 34.5], HOOK_TO: V3 = [0, -1.1, 0];
const hookTags = () => [{ text: "Prithvi", at: [EARTH_AT[0] + 1.6, EARTH_AT[1], 0] as V3, size: 46, color: "#9fd8ff" }, { text: "Sooraj", at: [0, 0.3, SUN_R] as V3, size: 52, color: "#ffd24a" }];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "space", draw: (w, s, p, T) => {
    reset(w, T); cam(w, mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO);
    return hookTags();
  } },
  { name: "guess", from: a(7), to: a(12), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, k = smooth(p);
    cam(w, mix3([5, -5.6, 14], [3.6, -6.2, 11], k), [1, -6.3, 0]);
    return [{ text: "100?", at: [0.1, -6.9, 0], size: 72, color: "#ffd24a", show: ramp(f, a(8), a(8) + 6) },
      { text: "1000?", at: [2.3, -7.2, 0], size: 72, color: "#ffd24a", show: ramp(f, a(9), a(9) + 6) },
      { text: "Prithvi", at: [EARTH_AT[0], EARTH_AT[1] + 0.65, 0], size: 46, color: "#9fd8ff" }];
  } },
  { name: "width", from: a(12), to: a(29), world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30, grow = ramp(f, a(15), a(25)), out = ramp(f, a(17), a(23));
    w.earth.visible = w.ring.visible = false;
    const n = Math.max(1, Math.round(1 + 108 * grow));
    w.line.visible = w.band.visible = true; w.line.count = n;
    w.band.scale.set(n / 109, 1, 1); w.band.position.set(-SUN_R + (SUN_R * n) / 109, 0, 0);
    const tip = -SUN_R + n * E_R * 2;
    cam(w, mix3([-SUN_R + 0.35, 0, 4.2], [0, 0, 31], out), mix3([-SUN_R + 0.35, 0, 0], [0, -0.5, 0], out));
    return [{ text: `${n} Prithvi`, at: [lerp(tip, 0, out), lerp(-0.35, -1.5, out), 0], size: 68, color: "#9fd8ff" },
      { text: "Sooraj ke aar-paar", at: [0, 1.5, 0], size: 46, color: "#ffd24a", show: ramp(f, a(23), a(23) + 8) }];
  } },
  { name: "cube", from: a(29), to: a(38), world: "space", draw: (w, s, p, T) => {
    reset(w, T); glassSun(w); const f = T * 30, q = smooth(p);
    w.cube.visible = true;
    const cue = [a(32), a(33), a(35)], order = [0, 2, 1]; // lambai = x, chaudai = z, oonchai = y
    order.forEach((ax, i) => { w.axes[ax].visible = f >= cue[i]; });
    const yaw = lerp(0.35, 0.8, q), d = 47;
    cam(w, [Math.sin(yaw) * d, 17, Math.cos(yaw) * d], [0, -0.6, 0]);
    w.glass.lookAt(w.stage.camera.position);
    return [{ text: "Lambai", at: [0, -SUN_R, SUN_R], size: 48, color: "#5ff2ff", show: ramp(f, cue[0], cue[0] + 6) },
      { text: "Chaudai", at: [SUN_R, -SUN_R, 0], size: 48, color: "#ff8ad0", show: ramp(f, cue[1], cue[1] + 6) },
      { text: "Oonchai", at: [-SUN_R, 1, SUN_R], size: 48, color: "#7dff8a", show: ramp(f, cue[2], cue[2] + 6) }];
  } },
  { name: "fill", from: a(38), to: a(47), world: "space", draw: (w, s, p, T) => {
    reset(w, T); glassSun(w); const f = T * 30, k = ramp(f, a(38), a(46) + 4);
    w.fill.visible = true; w.fill.count = Math.round(FILL.length * k);
    cam(w, mix3([-4, 6, 41], [3, 4, 39], smooth(p)), [0, -1.2, 0]);
    w.glass.lookAt(w.stage.camera.position);
    const lakh = 13 * k;
    return [{ text: k >= 0.999 ? "≈ 13 lakh Prithvi" : `${lakh.toFixed(1)} lakh`, at: [0, -6.7, 0], size: 70, color: "#ffd24a" }];
  } },
  { name: "seconds", from: a(47), to: a(57), world: "space", draw: (w, s, p, T) => {
    reset(w, T); glassSun(w); const f = T * 30, q = smooth(p);
    w.fill.visible = true; w.fill.count = Math.round(FILL.length * 0.16);
    // one new Earth every second
    const since = Math.max(0, (f - a(47)) / 30);
    w.drops.forEach((m: THREE.Mesh, i: number) => {
      const u = since - i + 0.45;
      m.visible = u > 0 && u < 1.5;
      m.position.set(Math.sin(i * 2.4) * 0.8, lerp(4.8, -2.6, clamp(u / 1.5) ** 2), 1); m.rotation.y = T * 2 + i;
    });
    const n = Math.round(15 * ramp(f, a(52), a(55) + 4));
    w.days.forEach((m: THREE.Mesh, i: number) => { m.visible = f >= a(52) - 6; (m.material as THREE.MeshBasicMaterial).color.set(i < n ? "#ffd24a" : "#27336e"); });
    cam(w, mix3([0, 0, 43], [1.5, -1, 41], q), [0, -2.4, 0]);
    w.glass.lookAt(w.stage.camera.position);
    return [{ text: `${n} din`, at: [0, -4.5, 2], size: 72, color: "#ffd24a", show: ramp(f, a(52), a(52) + 8) }];
  } },
  { name: "ask", from: a(57), to: END, world: "space", draw: (w, s, p, T) => {
    reset(w, T); const f = T * 30;
    if (f < BACK) {
      const k = ramp(f, a(57), BACK);
      cam(w, mix3([-9, 3, 36], [-4, 1.5, 34], k), HOOK_TO);
      return [{ text: "100?  1000?  13 lakh?", at: [0, 0, SUN_R], size: 56, color: "#ffd24a" },
        { text: "Comment mein likho", at: [0, -3, SUN_R], size: 46 }];
    }
    const q = smooth((f - BACK) / Math.max(1, END - 1 - BACK));
    cam(w, mix3(HOOK_B, HOOK_A, q), HOOK_TO);
    return hookTags();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a4-sooraj-mein-prithvi/vo.wav" worlds={worlds} shots={shots} flashes={[a(46)]}
    keywords={["Sooraj", "Prithvi", "galat", "nau", "lambai", "chaudai", "oonchai", "terah", "lakh", "second", "pandrah", "din"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(7)} />
      <Sfx name="whoosh" at={a(12)} />
      <Sfx name="riser" at={a(17)} volume={0.3} />
      <Sfx name="whoosh" at={a(29)} />
      <Sfx name="tick" at={a(32)} volume={0.6} />
      <Sfx name="tick" at={a(33)} volume={0.6} />
      <Sfx name="tick" at={a(35)} volume={0.6} />
      <Sfx name="whoosh" at={a(38)} />
      <Sfx name="boom" at={a(46)} volume={0.45} />
      <Sfx name="whoosh" at={a(47)} />
      <Sfx name="whoosh" at={a(57)} />
    </>}>
    <Big from={0} to={a(7)} text="*13 LAKH*|PRITHVI" size={130} />
    <Big from={a(7)} to={a(12)} text="100? 1000?|*Galat!*" size={108} />
    <Big from={a(12)} to={a(29)} text="Chaudai mein|*109 Prithvi*" size={104} />
    <Big from={a(29)} to={a(38)} text="Andar bharo:|*3 disha*" size={104} />
    <Big from={a(38)} to={a(47)} text="Lagbhag|*13 lakh!*" size={120} />
    <Big from={a(47)} to={a(52)} text="Har second|*1 Prithvi*" size={108} />
    <Big from={a(52)} to={a(57)} text="Bharne mein|*15 din*" size={112} />
    <Big from={a(57)} to={BACK} text="Aapka|*andaza* kya tha?" size={100} />
    <Big from={BACK} to={END} text="*13 LAKH*|PRITHVI" size={130} />
  </WorldReel>
);
