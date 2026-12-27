// 3D explainer: why a plane window has a tiny hole (bleed hole in the middle of three panes).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, clamp, cyl, glow, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus } from "../../world3d/kit";
import words from "../../../public/reels/c44-khidki-chhed/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.0, 24);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2;
const HOLE_Y = -1.3;

/** Rounded rectangle outline, centred. */
const rounded = <T extends THREE.Path>(s: T, w: number, h: number, r: number) => {
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
const slab = (s: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
const ringGeo = (w: number, h: number, r: number, th: number, depth: number) => { const s = rounded(new THREE.Shape(), w + th * 2, h + th * 2, r + th); s.holes.push(rounded(new THREE.Path(), w, h, r)); return slab(s, depth); };
const see = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const cloud = () => mesh([P(ball(1, 1), "#ffffff"), P(ball(0.75, 1), "#ffffff", [1, -0.15, 0]), P(ball(0.7, 1), "#f2f8ff", [-0.95, -0.2, 0])], { shadow: false });

/** The tiny hole: dark dot with a bright rim, plus a pulsing yellow halo. */
const holeMark = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), glow("#08111e")), new THREE.Mesh(torus(0.1, 0.024, 28, 8), glow("#ffffff")));
  const halo = new THREE.Mesh(torus(0.3, 0.04, 40, 8), glow("#ffd21f")); g.add(halo);
  g.position.set(0, HOLE_Y, 0.04);
  return { group: g, halo };
};

const arrow3 = (color: string) => {
  const g = new THREE.Group(), shaft = new THREE.Mesh(cyl(0.08, 0.08, 0.6, 10), glow(color)), tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 12), glow(color));
  shaft.rotation.x = HP; tip.rotation.x = -HP; shaft.position.z = 0.3; tip.position.z = -0.1; g.add(shaft, tip); return g; // points towards -z
};

const worlds: Worlds = {
  cabin: () => {
    const S = stage({ sky: ["#0f4a9c", "#55a8e6", "#e8f6ff"], fog: ["#cfe8f8", 40, 130], sun: [-6, 9, 12], sunColor: "#fff1d0", sunPower: 2.3, ambient: "#fff6ea", groundLight: "#b39a7a", ambientPower: 1.6, shadow: 8 });
    // cabin wall with the window opening
    const wall = rounded(new THREE.Shape(), 26, 30, 0.5); wall.holes.push(rounded(new THREE.Path(), 2.8, 3.8, 1.15));
    S.add(mesh([P(slab(wall, 0.3), "#e9dcc4", [0, 0, -0.55])]));
    S.add(mesh([P(ringGeo(2.8, 3.8, 1.15, 0.26, 0.3), "#f8f1e2", [0, 0, -0.3]), P(ringGeo(3.32, 4.32, 1.41, 0.07, 0.12), "#b9a47f", [0, 0, -0.26]), P(box(26, 0.14, 0.1), "#c9b48c", [0, -3.1, -0.2]), P(box(26, 2.6, 0.1), "#7d93b5", [0, -4.5, -0.22])]));
    // glass glints
    const glint = new THREE.Group(); glint.add(new THREE.Mesh(box(0.16, 1.4, 0.01), see("#ffffff", 0.35)), new THREE.Mesh(box(0.07, 0.8, 0.01), see("#ffffff", 0.35)));
    glint.children[1].position.x = 0.28; glint.position.set(-0.75, 0.7, -0.1); glint.rotation.z = -0.5; S.add(glint);
    // wing and clouds outside
    S.add(mesh([P(box(5.5, 0.14, 2.2), "#b8c2d2", [1.6, -2.4, -5], [0.12, -0.35, 0.17]), P(box(0.5, 0.7, 0.1), "#d3222e", [3.9, -1.7, -5.8], [0, -0.3, -0.3])], { shadow: false }));
    const clouds = Array.from({ length: 14 }, () => { const c = cloud(); S.add(c); return c; });
    const hole = holeMark(); S.add(hole.group);
    // seat backs in the foreground
    S.add(mesh([-3.1, 3.1].flatMap((x) => [P(box(2.1, 3.2, 0.6), "#24508f", [x, -5.0, 2.2]), P(box(1.7, 0.8, 0.75), "#f2efe6", [x, -3.6, 2.2])])));
    // fog inside the glass
    const fogMat = see("#f4f8ff", 0.6), fog = new THREE.Group(), r = rng(7);
    for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.28 + r() * 0.34, 18), fogMat); m.position.set((r() - 0.5) * 2.1, (r() - 0.5) * 3.0, -0.04 + i * 0.0005); fog.add(m); }
    S.add(fog);
    // tomorrow's object: a big pen cap with a hole in its top
    const cap = new THREE.Group();
    cap.add(mesh([P(cyl(0.3, 0.36, 2.4, 28), "#1f5fd0"), P(torus(0.36, 0.06, 32, 8), "#17489e", [0, -1.2, 0], [HP, 0, 0]), P(box(0.14, 2.0, 0.18), "#4d8cff", [0.55, -0.1, 0]), P(box(0.34, 0.26, 0.18), "#4d8cff", [0.4, 0.88, 0]), P(ball(0.11, 1), "#4d8cff", [0.55, -1.1, 0])]));
    cap.add(mesh([P(cyl(0.14, 0.14, 0.04, 24), "#08111e", [0, 1.22, 0]), P(torus(0.17, 0.045, 32, 8), "#ffd21f", [0, 1.24, 0], [HP, 0, 0])], { shadow: false }));
    S.add(cap);
    return { stage: S, clouds, hole, fog, fogMat, cap };
  },
  layers: () => {
    const S = stage({ sky: ["#140f36", "#2f2566", "#5d4590"], sun: [7, 8, 9], sunColor: "#fff3d6", sunPower: 2.2, ambient: "#f0f4ff", groundLight: "#7a6a9a", ambientPower: 1.7, shadow: 7 });
    const pane = (rim: string, glass: string, holed: boolean) => {
      const g = new THREE.Group();
      g.add(mesh([P(ringGeo(2.4, 3.5, 1.0, 0.2, 0.16), rim, [0, 0, -0.08])], { shadow: false }));
      const shape = rounded(new THREE.Shape(), 2.42, 3.52, 1.0);
      if (holed) { const h = new THREE.Path(); h.absarc(0, HOLE_Y, 0.11, 0, PI * 2, false); shape.holes.push(h); }
      const mat = see(glass, 0.3), face = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), mat); g.add(face); S.add(g);
      return { g, mat };
    };
    const inner = pane("#e9dcc4", "#bfe0ff", false), middle = pane("#5fd0ff", "#9fdcff", true), outer = pane("#ff9d3c", "#8fc8ff", false);
    const hole = holeMark(); hole.group.position.z = 0.06; middle.g.add(hole.group);
    const dots = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(ball(0.075, 1), glow("#ffffff")); S.add(m); return m; });
    const arrows = [[-0.62, 0.95], [0.62, 0.95], [-0.62, 0], [0.62, 0], [-0.62, -0.9], [0.62, -0.9]].map(([x, y]) => { const g = arrow3("#ffd21f"); g.userData.p = [x, y]; S.add(g); return g; });
    const zig: [number, number][] = [[-0.2, 1.75], [0.12, 1.15], [-0.18, 0.7], [0.3, 0.2], [0.02, -0.35], [0.45, -0.9], [0.3, -1.6]];
    const crack = zig.slice(1).map((q, i) => { const from = new THREE.Vector3(zig[i][0], zig[i][1], 0.1), d = new THREE.Vector3(q[0], q[1], 0.1).sub(from), m = new THREE.Mesh(box(0.07, 1, 0.05), glow("#ff3a22")); m.position.copy(from).addScaledVector(d, 0.5); m.scale.y = d.length() + 0.04; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); outer.g.add(m); return m; });
    const sr = rng(21);
    S.add(mesh([P(cyl(4.6, 5.0, 0.4, 48), "#4a3a80", [0, -3.1, 0]), P(torus(4.6, 0.06, 64, 8), "#8f78d8", [0, -2.9, 0], [HP, 0, 0])], { shadow: false }));
    for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(ball(0.05 + sr() * 0.05, 0), glow(i % 4 ? "#cfc4ff" : "#ffe9a8")); const an = sr() * PI * 2; m.position.set(Math.cos(an) * 24, -4 + sr() * 18, Math.sin(an) * 24); S.add(m); }
    return { stage: S, inner, middle, outer, hole, dots, arrows, crack };
  },
};

type CabinOpts = { fog?: number; cap?: number };
const cabinSet = (w: any, T: number, o: CabinOpts = {}) => {
  w.clouds.forEach((c: THREE.Mesh, i: number) => { const x = ((((i * 3.7 - T * 2.6) % 30) + 30) % 30) - 15; c.position.set(x, -5.5 + ((i * 5) % 13) * 0.8, -12 - (i % 5) * 2.5); c.scale.setScalar(0.7 + (i % 3) * 0.3); });
  w.hole.halo.scale.setScalar(1 + 0.2 * Math.sin(T * 7));
  const f = o.fog ?? 0; w.fog.visible = f > 0.01; w.fogMat.opacity = 0.5 * f;
  const k = o.cap ?? 0; w.cap.visible = k > 0.01; w.cap.scale.setScalar(Math.max(0.01, k * 1.05)); w.cap.position.set(0, 0.15 + Math.sin(T * 2) * 0.08, 2.4); w.cap.rotation.set(0.55, Math.sin(T * 1.4) * 0.45, -0.35);
};

/** sep = how far apart the panes are; air = dots through the hole; push = arrows on a pane at z. */
const layerSet = (w: any, T: number, o: { sep: number; air?: number; push?: number; pushAt?: "outer" | "middle"; crack?: number; hot?: "outer" | "middle" | "" }) => {
  const sep = o.sep;
  w.inner.g.position.z = sep; w.middle.g.position.z = 0; w.outer.g.position.z = -sep;
  w.hole.halo.scale.setScalar(1 + 0.2 * Math.sin(T * 7));
  w.outer.mat.opacity = o.hot === "outer" ? 0.62 : 0.3; w.outer.mat.color.set(o.hot === "outer" ? "#ff9d3c" : "#8fc8ff");
  w.middle.mat.opacity = o.hot === "middle" ? 0.58 : 0.3; w.middle.mat.color.set(o.hot === "middle" ? "#4dffa0" : "#9fdcff");
  const air = o.air ?? 0;
  w.dots.forEach((m: THREE.Mesh, i: number) => {
    const u = (T * 0.55 + i / w.dots.length) % 1, r = rng(i + 3), tx = (r() - 0.5) * 1.8, ty = (r() - 0.5) * 2.6, sx = (r() - 0.5) * 1.2, sy = HOLE_Y + (r() - 0.5) * 0.9;
    m.visible = air > 0.01 && u < air + 0.02;
    if (u < 0.5) { const q = u / 0.5; m.position.set(sx * (1 - q), sy + (HOLE_Y - sy) * q, sep * 0.85 * (1 - q)); }
    else { const q = (u - 0.5) / 0.5; m.position.set(tx * q, HOLE_Y + (ty - HOLE_Y) * q, -sep * 0.92 * q); }
  });
  const push = o.push ?? 0, z = o.pushAt === "middle" ? 0 : -sep;
  w.arrows.forEach((g: THREE.Group, i: number) => { const [x, y] = g.userData.p; g.visible = push > 0.01; g.scale.setScalar(Math.max(0.01, push)); g.position.set(x, y, z + 0.55 + 0.22 * Math.sin(T * 7 + i)); });
  w.crack.forEach((m: THREE.Mesh, i: number) => { m.visible = (o.crack ?? 0) * w.crack.length > i + 0.2; });
};

/** Camera for the pane stack: ang = how far round to the side. */
const side = (w: any, ang: number, dist: number, y = 1.0, ty = 0) => { w.stage.follow([0, 0, 0]); w.stage.look([Math.sin(ang) * dist, y, Math.cos(ang) * dist], [0, ty, 0], 0, 48); };
const cam = (w: any, from: [number, number, number], to: [number, number, number]) => { w.stage.follow([0, 0, 0]); w.stage.look(from, to, 0, 48); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T); cam(w, mix3([1.1, -0.3, 10.2], [0.4, -0.6, 8.8], smooth(p)), [0, -0.05, 0]); } },
  { name: "broken", from: a(5), to: a(9), world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T); cam(w, mix3([-1.3, -0.7, 5.6], [-0.7, -1.0, 4.6], smooth(p)), [0, -1.0, 0]); } },
  { name: "made", from: a(9), to: a(16), world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T); cam(w, mix3([3.6, 0.3, 9.8], [2.0, -0.2, 9.0], smooth(p)), [0, 0.2, 0]); return [{ text: "Factory se hi!", at: [0, -0.45, 0.1], show: ramp(p, 0.35, 0.5), size: 58, color: "#7dff9a" }]; } },
  { name: "three", from: a(16), to: a(22), world: "layers", draw: (w, s, p, T) => { const k = ramp(p, 0.1, 0.65); layerSet(w, T, { sep: 0.2 + 2.0 * k }); side(w, 0.35 + 0.6 * k, 11.5 + 1.8 * k); return [{ text: "1", at: [0, 2.3, -(0.2 + 2.0 * k)], show: ramp(p, 0.35, 0.45), size: 64, color: "#ffb066" }, { text: "2", at: [0, 2.3, 0], show: ramp(p, 0.5, 0.6), size: 64, color: "#7fdcff" }, { text: "3", at: [0, 2.3, 0.2 + 2.0 * k], show: ramp(p, 0.65, 0.75), size: 64, color: "#fff3dc" }]; } },
  { name: "middle", from: a(22), to: a(28), world: "layers", draw: (w, s, p, T) => { layerSet(w, T, { sep: 2.2, hot: "middle" }); side(w, 0.85 - 0.3 * smooth(p), 12.2 - 1.4 * smooth(p)); return [{ text: "Beech wali", at: [0, 2.3, 0], show: ramp(p, 0.1, 0.25), size: 60, color: "#7dffb0" }, { text: "Chhed", at: [0, -0.7, 0], show: ramp(p, 0.3, 0.45), size: 60, color: "#ffd21f" }]; } },
  { name: "air", from: a(28), to: a(38), world: "layers", draw: (w, s, p, T) => { layerSet(w, T, { sep: 2.2, air: ramp(p, 0, 0.7) * 1.05 }); side(w, 1.15 - 0.2 * smooth(p), 13.2, 0.6); return [{ text: "Cabin ki hawa", at: [0, 2.35, 2.2], show: ramp(p, 0.1, 0.2), size: 52, color: "#fff3dc" }, { text: "Bahar wali", at: [0, -2.15, -2.2], show: ramp(p, 0.55, 0.65), size: 52, color: "#ffb066" }]; } },
  { name: "load", from: a(38), to: a(47), world: "layers", draw: (w, s, p, T) => { layerSet(w, T, { sep: 2.2, air: 1.1, push: ramp(p, 0.1, 0.35), hot: "outer" }); side(w, 1.0 - 0.3 * smooth(p), 13.4 - 0.8 * smooth(p), 2.2); return [{ text: "Poora dabaav yahan", at: [0, 2.35, -2.2], show: ramp(p, 0.4, 0.55), size: 54, color: "#ffd21f" }]; } },
  { name: "backup", from: a(47), to: a(56), world: "layers", draw: (w, s, p, T) => { layerSet(w, T, { sep: 2.2, hot: "middle", crack: ramp(p, 0.3, 0.55), push: ramp(p, 0.58, 0.7), pushAt: "middle" }); side(w, 0.72 + 0.25 * smooth(p), 12.8, 1.4); return [{ text: "Backup", at: [0, 2.35, 0], show: ramp(p, 0.1, 0.25), size: 62, color: "#7dffb0" }, { text: "Agar ye toote", at: [0, -2.45, -2.2], show: ramp(p, 0.35, 0.45), size: 52, color: "#ff9a7a" }]; } },
  { name: "fog", from: a(56), to: a(63), world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T, { fog: 1 - ramp(p, 0.4, 0.85) }); cam(w, mix3([-2.0, 0.2, 9.8], [-1.0, -0.2, 8.9], smooth(p)), [0, 0.15, 0]); return [{ text: "Kam dhundh", at: [0, -0.5, 0.1], show: ramp(p, 0.6, 0.72), size: 60, color: "#7dff9a" }]; } },
  { name: "think", from: a(63), to: a(70), world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T); cam(w, mix3([-4.6, 1.0, 12.2], [-2.4, 0.4, 11.0], smooth(p)), [0, -0.3, 0]); } },
  { name: "next", from: a(70), to: END, world: "cabin", draw: (w, s, p, T) => { cabinSet(w, T, { cap: ramp(p, 0, 0.2) }); cam(w, mix3([1.6, 0.8, 12.6], [0.8, 0.3, 11.4], smooth(clamp(p))), [0, -0.1, 0]); } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c44-khidki-chhed/vo.wav" worlds={worlds} shots={shots} flashes={[a(9)]} keywords={["chhed", "toot", "Nahi", "boojhkar", "teen", "beech", "hawa", "dabaav", "backup", "dhundh", "laga", "Kyun", "pen", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(5)} /><Sfx name="boom" at={a(9)} volume={0.4} /><Sfx name="whoosh" at={a(16)} /><Sfx name="whoosh" at={a(22)} /><Sfx name="riser" at={a(28)} volume={0.25} /><Sfx name="clang" at={a(38)} volume={0.35} /><Sfx name="whoosh" at={a(47)} /><Sfx name="clang" at={a(50)} volume={0.3} /><Sfx name="whoosh" at={a(56)} /><Sfx name="whoosh" at={a(63)} /><Sfx name="dhol" at={a(70)} />
    </>}>
    <Big from={0} to={a(5)} text="Khidki mein|*chhed?!*" size={120} />
    <Big from={a(5)} to={a(9)} text="Kya *toot*|gayi?" size={112} />
    <Big from={a(9)} to={a(10)} text="*Nahi!*" size={150} />
    <Big from={a(10)} to={a(16)} text="*Jaan boojhkar*|banaya!" size={96} />
    <Big from={a(16)} to={a(22)} text="*Teen* parat" size={116} />
    <Big from={a(22)} to={a(28)} text="Chhed *beech*|wali mein" size={104} />
    <Big from={a(28)} to={a(38)} text="*Hawa* paar|jaati hai" size={104} />
    <Big from={a(38)} to={a(47)} text="Zor *bahar*|wali par" size={104} />
    <Big from={a(47)} to={a(56)} text="Beech wali|*backup*" size={104} />
    <Big from={a(56)} to={a(63)} text="Aur *dhundh*|bhi kam" size={104} />
    <Big from={a(63)} to={a(67)} text="Tumhein kya|*laga tha?*" size={108} />
    <Big from={a(67)} to={a(70)} text="*Roz ka Kyun*" size={108} />
    <Big from={a(70)} to={END} text="Kal: pen ke dhakkan|mein *chhed kyun?*|Follow karo" size={84} />
  </WorldReel>
);
