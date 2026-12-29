// 3D explainer: why a golf ball has dimples (the air stays on it longer, the wake is smaller, so less drag).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, clamp, crowd, cyl, lerp, mesh, mix3, P, ramp, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c46-golf-gaddhe/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.34);
export const durationInFrames = t.duration(1.0, 25);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2, GOLD = "#ffd21f", CYAN = "#5be0ff", RED = "#ff6a4a";

/** Radius 1. Dimples are pressed into a fine sphere; an artist's drawing, not a real count. */
const ball = (dimples: boolean) => {
  const g = new THREE.SphereGeometry(1, 180, 130), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  if (dimples) {
    const n = 170, pts = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), q = i * 2.399963; return new THREE.Vector3(Math.cos(q) * r, y, Math.sin(q) * r); });
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 9; for (const c of pts) d = Math.min(d, v.distanceTo(c)); const k = clamp(1 - (d / 0.125) ** 2); v.multiplyScalar(1 - 0.065 * k); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
  }
  const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: "#f4f4f0", shininess: dimples ? 40 : 110 })); m.castShadow = m.receiveShadow = true; return m;
};

const glow = (color: string, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

/** A side view of air going past a ball (ball flying left, so air moves right). */
const tunnel = (dimples: boolean) => {
  const group = new THREE.Group(), b = ball(dimples); group.add(b);
  const xs = dimples ? 0.6 : -0.1;
  const near = (h: number, x: number) => Math.sqrt(h * h + Math.max(0, 1.3 - x * x));
  const path = (h: number, x: number) => { if (x <= xs) return near(h, x); const y = near(h, xs), d = x - xs; return dimples ? Math.max(0.22 + h * 0.6, y - 0.5 * d) : y + 0.09 * d; };
  const lines = [0.16, 0.5, 0.9].flatMap((h) => [[h, 1], [h, -1]]);
  const col = dimples ? "#8affc1" : "#bfeaff";
  for (const [h, s] of lines) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const x = -3.4 + i * 0.12; return new THREE.Vector3(x, s * path(h, x), 0); })); group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 120, 0.022, 5, false), glow(col, 0.45))); }
  const N = 16, dots = crowd(new THREE.SphereGeometry(0.065, 8, 6), lines.length * N, false); (dots.mesh as THREE.Mesh).material = glow(col); group.add(dots.mesh);
  const wake = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), glow("#ff4d3d", 0.34)); group.add(wake);
  const eddy = crowd(new THREE.SphereGeometry(0.055, 8, 6), 20, false); (eddy.mesh as THREE.Mesh).material = glow("#ffb0a0"); group.add(eddy.mesh);
  const wx = dimples ? 1.55 : 1.85, rx = dimples ? 0.75 : 1.5, ry = dimples ? 0.38 : 0.98;
  wake.position.set(wx, 0, 0); wake.scale.set(rx, ry, 0.5);
  const tick = (T: number) => {
    lines.forEach(([h, s], j) => { for (let i = 0; i < N; i++) { const x = -3.4 + ((i / N + T * 0.22) % 1) * 7; dots.set(j * N + i, x, s * path(h, x), 0, 0, 1); } });
    for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, q = -s * T * 5 + i * 0.63, r = 0.45 + 0.4 * ((i * 7) % 10) / 10; eddy.set(i, wx + Math.cos(q) * rx * 0.5 * r, s * ry * 0.4 + Math.sin(q) * ry * 0.45 * r, 0.45, 0, dimples ? 0.7 : 1); }
  };
  const showWake = (on: boolean) => { wake.visible = eddy.mesh.visible = on; };
  return { group, ball: b, showWake, tick };
};

const sky = (s: [string, string, string], fog: string) => stage({ sky: s, fog: [fog, 26, 80], sun: [-7, 12, 10], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#eef6ff", groundLight: "#7a8a6a", ambientPower: 1.6, shadow: 9 });
const grass = (y: number) => mesh([P(box(80, 0.4, 80), "#57a548", [0, y - 0.2, 0]), ...Array.from({ length: 10 }, (_, i) => P(box(1.4, 0.02, 60), "#63b552", [-13 + i * 2.9, y + 0.005, -10]))], { shadow: false });
const flagGeo = (c: string) => mesh([P(cyl(0.035, 0.035, 1.1, 8), "#f4f1e6", [0, 0.55, 0]), P(box(0.5, 0.3, 0.04), c, [0.27, 0.95, 0])]);
const scenery = () => mesh([treeGeo(1, "#3f8a3a").translate(-5, 0, -9), treeGeo(2, "#4f9a43").translate(5.5, 0, -10), treeGeo(3, "#3f8a3a").translate(-9, 0, -16), treeGeo(4, "#4f9a43").translate(1, 0, -20)], { shadow: false });

const worlds: Worlds = {
  tee: () => {
    const S = sky(["#1b5fb0", "#66b2ea", "#d3eefa"], "#bfe2f2");
    S.add(grass(-1.6), scenery());
    const tee = () => mesh([P(cyl(0.45, 0.12, 0.65, 16), "#e8913a", [0, -1.28, 0])]);
    const d = ball(true), dt = tee(), s = ball(false), st = tee(); S.add(d, dt, s, st);
    return { stage: S, d, dt, s, st };
  },
  range: () => {
    const S = sky(["#2a3f9f", "#5a9fe0", "#ffe2b0"], "#e8dcc0");
    S.add(grass(0), scenery());
    const small = (dim: boolean) => { const b = ball(dim); b.scale.setScalar(0.32); return b; };
    const s = small(false), d = small(true); S.add(s, d);
    const trail = (c: string) => { const m = crowd(new THREE.SphereGeometry(0.05, 8, 6), 32, false); (m.mesh as THREE.Mesh).material = glow(c); S.add(m.mesh); return m; };
    const ts = trail(CYAN), td = trail(GOLD);
    const fs = flagGeo("#2f7fd1"), fd = flagGeo("#e03131"); S.add(fs, fd);
    S.add(put(mesh([P(box(0.12, 0.04, 2), "#f4f1e6", [0, 0.03, 0])]), [-2.2, 0, 0]));
    return { stage: S, s, d, ts, td, fs, fd };
  },
  wind: () => {
    const S = sky(["#0b1440", "#173a7a", "#2f6fbf"], "#173a7a");
    const sm = tunnel(false), dm = tunnel(true); S.add(sm.group, dm.group);
    const arrow = mesh([P(box(1.3, 0.22, 0.22), "#ff2f2f", [0.65, 0, 0]), P(new THREE.ConeGeometry(0.34, 0.6, 16), "#ff2f2f", [1.55, 0, 0], [0, 0, -HP])], { shadow: false }); S.add(arrow);
    const sw = crowd(new THREE.SphereGeometry(0.028, 8, 6), 9 * 7, false); (sw.mesh as THREE.Mesh).material = glow(GOLD); S.add(sw.mesh);
    return { stage: S, sm, dm, arrow, sw };
  },
  road: () => {
    const S = sky(["#e0662f", "#f5a64a", "#ffe6b8"], "#f0c890");
    S.add(mesh([P(box(60, 0.4, 60), "#c9a46a", [0, -0.45, 0]), P(box(60, 0.1, 3.4), "#8a8f9c", [0, -0.2, 0])], { shadow: false }));
    const dash = mesh(Array.from({ length: 16 }, (_, i) => P(box(1.2, 0.02, 0.14), "#f4f1e6", [-20 + i * 2.6, -0.14, 1.3]))); S.add(dash);
    const tyre = new THREE.Group();
    tyre.add(mesh([P(torus(0.92, 0.38, 48, 16), "#18171d"), P(cyl(0.6, 0.6, 0.34, 32), "#c9ced8", [0, 0, 0], [HP, 0, 0]), ...Array.from({ length: 5 }, (_, i) => P(box(0.16, 0.9, 0.08), "#7a8292", [-Math.sin((i * 2 * PI) / 5) * 0.28, Math.cos((i * 2 * PI) / 5) * 0.28, 0.2], [0, 0, (i * 2 * PI) / 5])), P(cyl(0.16, 0.16, 0.5, 16), "#59636f", [0, 0, 0], [HP, 0, 0]), ...Array.from({ length: 30 }, (_, i) => { const q = (i / 30) * 2 * PI; return P(box(0.09, 0.08, 0.56), "#2c2b33", [Math.cos(q) * 1.29, Math.sin(q) * 1.29, 0], [0, 0, q + HP]); })]));
    S.add(tyre);
    return { stage: S, tyre, dash };
  },
};

/** Ball on the tee, camera slowly closing in. */
const heroLook = (p: number): [V3, V3] => [mix3([-1.2, 1.3, 8], [0.6, 0.9, 6.8], smooth(p)), [0, 0, 0]];

const race: Shot = { name: "race", from: a(11), to: a(20), world: "range", draw: (w, s, p, T) => {
  const f = T * 30, u = clamp((f - a(11) - 4) / (a(17) - a(11))), us = clamp(u / 0.65);
  const arc = (x1: number, h: number, q: number, z: number): V3 => [lerp(-2.2, x1, q), 0.24 + h * 4 * q * (1 - q), z];
  // smooth lands 2.15 from the tee, dimpled 4.15: a little under 2x
  w.s.position.set(...arc(-0.05, 1.25, us, 0.5)); w.d.position.set(...arc(1.95, 2.1, u, -0.2)); w.s.rotation.z = -us * 12; w.d.rotation.z = -u * 16;
  for (let i = 0; i < 32; i++) { const q = (i + 1) / 33; w.ts.set(i, ...arc(-0.05, 1.25, q, 0.5), 0, q < us ? 1 : 0.001); w.td.set(i, ...arc(1.95, 2.1, q, -0.2), 0, q < u ? 1 : 0.001); }
  put(w.fs, [-0.05, 0, 0.1]); put(w.fd, [1.95, 0, -0.6]); w.fs.visible = us >= 1; w.fd.visible = u >= 1;
  w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.8, 3.8, 11.8], [0.6, 3.4, 10.9], smooth(p)), [0.1, 1.6, 0], 0, 48);
  return [{ text: "Chikni", at: [-0.05, -0.35, 0.6], show: ramp(us, 0.9, 1), size: 56, color: CYAN }, { text: "Gaddhe: ~2x tak", at: [0.9, 3.05, -0.2], show: ramp(u, 0.9, 1), size: 56, color: GOLD }];
} };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "tee", draw: (w, s, p, T) => {
    w.s.visible = w.st.visible = false; w.d.visible = w.dt.visible = true; w.d.scale.setScalar(1); put(w.d, [0, 0, 0]); put(w.dt, [0, 0, 0]); w.d.rotation.set(0.25, T * 0.9, 0.1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.3, 1.7, 7.4], [-0.4, 1.2, 6.4], smooth(p)), [0, 0.1, 0], 0, 48);
  } },
  { name: "chikni", from: a(5), to: a(11), world: "tee", draw: (w, s, p, T) => {
    w.s.visible = w.st.visible = w.d.visible = w.dt.visible = true;
    for (const [m, te, x] of [[w.s, w.st, -0.95], [w.d, w.dt, 0.95]] as const) { m.position.set(x, -0.35, 0); m.scale.setScalar(0.75); te.position.set(x, -0.02, 0); te.scale.setScalar(1); m.rotation.set(0.2, T, 0); }
    w.s.scale.setScalar(0.75 + 0.08 * Math.abs(Math.sin(T * 4)));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.7, 1.6, 9], [0.3, 1.2, 8.2], smooth(p)), [0, -0.1, 0], 0, 48);
    w.d.scale.setScalar(0.75);
    return [{ text: "Chikni?", at: [-0.95, 0.85, 0], show: ramp(p, 0.1, 0.25), size: 62, color: CYAN }, { text: "Gaddhe", at: [0.95, 0.85, 0], show: ramp(p, 0.3, 0.45), size: 54 }];
  } },
  race,
  { name: "flow", from: a(20), to: a(29), world: "wind", draw: (w, s, p, T) => {
    w.dm.group.visible = false; w.arrow.visible = false; w.sw.mesh.visible = false; w.sm.group.visible = true; w.sm.group.position.set(0, 0, 0); w.sm.tick(T); w.sm.showWake(T * 30 > a(24));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.6, 1.0, 11.4], [0.6, 0.5, 10.6], smooth(p)), [0.3, 0, 0], 0, 48);
    return [{ text: "Hawa alag!", at: [0.2, 1.95, 0], show: ramp(T * 30, a(25), a(25) + 6), size: 56, color: CYAN }];
  } },
  { name: "drag", from: a(29), to: a(37), world: "wind", draw: (w, s, p, T) => {
    w.dm.group.visible = false; w.sw.mesh.visible = false; w.sm.group.visible = true; w.sm.group.position.set(0, 0, 0); w.sm.tick(T); w.sm.showWake(true);
    const k = ramp(T * 30, a(33) - 4, a(35)); w.arrow.visible = k > 0.02; w.arrow.position.set(1.05 + 0.12 * Math.sin(T * 7), 0, 0.75); w.arrow.scale.setScalar(Math.max(0.01, k));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.0, 0.8, 10.6], [0.8, 0.3, 9.8], smooth(p)), [0.6, 0, 0], 0, 48);
    return [{ text: "Kam dabaav", at: [1.8, -1.45, 0], show: ramp(p, 0.1, 0.25), size: 58, color: "#ff8a7a" }];
  } },
  { name: "swirl", from: a(37), to: a(44), world: "wind", draw: (w, s, p, T) => {
    w.sm.group.visible = false; w.arrow.visible = false; w.dm.group.visible = true; w.dm.group.position.set(0, 0, 0); w.dm.tick(T); w.dm.showWake(false); w.sw.mesh.visible = true;
    for (let k = 0; k < 9; k++) { const th = 0.6 + k * 0.24; for (let i = 0; i < 7; i++) { const q = -T * 9 + (i / 7) * 2 * PI + k; const r = 1.09 + Math.sin(q) * 0.085, an = th + Math.cos(q) * 0.075; w.sw.set(k * 7 + i, Math.cos(an) * r, Math.sin(an) * r, 0.06, 0, 1); } }
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.7, 1.7, 5.4], [0.4, 1.5, 4.8], smooth(p)), [0, 0.7, 0], 0, 48);
  } },
  { name: "stick", from: a(44), to: a(51), world: "wind", draw: (w, s, p, T) => {
    w.sm.group.visible = false; w.arrow.visible = false; w.sw.mesh.visible = false; w.dm.group.visible = true; w.dm.group.position.set(0, 0, 0); w.dm.tick(T); w.dm.showWake(true);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.8, 0.9, 10], [-0.3, 0.5, 10.6], smooth(p)), [0.4, 0, 0], 0, 48);
    return [{ text: "Chipki hui", at: [0.4, 1.95, 0], show: ramp(p, 0.2, 0.4), size: 56, color: "#8affc1" }];
  } },
  { name: "compare", from: a(51), to: a(56), world: "wind", draw: (w, s, p, T) => {
    w.arrow.visible = false; w.sw.mesh.visible = false;
    for (const [m, y] of [[w.sm, 1.55], [w.dm, -1.85]] as const) { m.group.visible = true; m.group.position.set(0, y, 0); m.tick(T); m.showWake(true); }
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.9, 0.3, 15], [0.3, 0.1, 14], smooth(p)), [0.3, 0, 0], 0, 48);
    return [{ text: "Bada", at: [2.3, 2.95, 0], show: ramp(p, 0.1, 0.25), size: 56, color: "#ff8a7a" }, { text: "Chhota", at: [2.2, -0.9, 0], show: ramp(p, 0.3, 0.45), size: 56, color: "#8affc1" }];
  } },
  { name: "socha", from: a(56), to: a(63), world: "tee", draw: (w, s, p, T) => {
    w.s.visible = w.st.visible = w.d.visible = w.dt.visible = true;
    for (const [m, te, x] of [[w.s, w.st, -0.95], [w.d, w.dt, 0.95]] as const) { m.position.set(x, -0.35, 0); m.scale.setScalar(0.75); te.position.set(x, -0.02, 0); te.scale.setScalar(1); m.rotation.set(0.2, -T, 0); }
    w.d.position.y = -0.35 + Math.abs(Math.sin(T * 5)) * 0.3;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.8, 1.0, 8.4], [-0.2, 1.4, 8], p), [0, -0.1, 0], 0, 48);
  } },
  { name: "tyre", from: a(63), to: a(69), world: "road", draw: (w, s, p, T) => {
    const x = lerp(-0.3, 0.35, p); w.tyre.position.set(x, 1.15, 0); w.tyre.rotation.z = -x / 1.3 - T * 1.5; w.dash.position.x = -((T * 2) % 2.6);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.2, 2.0, 7.8], [1.4, 1.7, 7.4], smooth(p)), [0, 1.15, 0], 0, 48);
  } },
  { name: "follow", from: a(69), to: END, world: "tee", draw: (w, s, p, T) => {
    w.s.visible = w.st.visible = false; w.d.visible = w.dt.visible = true; w.d.scale.setScalar(1); put(w.d, [0, 0, 0]); put(w.dt, [0, 0, 0]); w.d.rotation.set(0.25, T * 0.9, 0.1);
    const [eye, to] = heroLook(p); w.stage.follow([0, 0, 0]); w.stage.look(eye, to, 0, 48);
  } },
];
export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c46-golf-gaddhe/vo.wav" worlds={worlds} shots={shots} flashes={[a(11), a(37)]} keywords={["gaddhe", "Chikni", "Nahi", "dugni", "alag", "dabaav", "rokta", "uthal", "puthal", "chipki", "chhota", "kam", "tyre", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(5)} /><Sfx name="boom" at={a(11)} volume={0.35} /><Sfx name="whoosh" at={a(11) + 6} /><Sfx name="clang" at={a(17) + 4} volume={0.3} /><Sfx name="whoosh" at={a(20)} /><Sfx name="riser" at={a(29)} volume={0.3} /><Sfx name="dhol" at={a(35)} volume={0.35} /><Sfx name="whoosh" at={a(37)} /><Sfx name="whoosh" at={a(44)} /><Sfx name="whoosh" at={a(50)} /><Sfx name="whoosh" at={a(56)} /><Sfx name="boom" at={a(63)} volume={0.35} /><Sfx name="whoosh" at={a(69)} />
    </>}>
    <Big from={0} to={a(5)} text="Golf ball par|*gaddhe kyun?*" size={112} />
    <Big from={a(5)} to={a(11)} text="*Chikni* door|jaayegi?" size={108} />
    <Big from={a(11)} to={a(12)} text="*Nahi!*" size={150} color={RED} />
    <Big from={a(12)} to={a(20)} text="Gaddhe wali|*~2x door* tak" size={106} />
    <Big from={a(20)} to={a(29)} text="Chikni: hawa|*jaldi alag*" size={102} />
    <Big from={a(29)} to={a(37)} text="Peeche se|*rokta hai*" size={106} color={RED} />
    <Big from={a(37)} to={a(44)} text="Gaddhe: *uthal*|*puthal*" size={100} />
    <Big from={a(44)} to={a(51)} text="Hawa der tak|*chipki*" size={104} />
    <Big from={a(51)} to={a(56)} text="Rukaavat *kam*" size={104} />
    <Big from={a(56)} to={a(63)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(63)} to={a(69)} text="Kal: tyre|*kaale kyun?*" size={108} />
    <Big from={a(69)} to={END} text="Roz ka Kyun|*Follow karo*" size={108} />
  </WorldReel>
);
