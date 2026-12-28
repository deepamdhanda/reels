// 3D explainer: why a pen cap has a hole (so some air can still pass if the cap is inhaled).
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, clamp, crowd, cyl, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c45-pen-dhakkan/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, HP = PI / 2, BLUE = "#1f5fe0", CAPH = 2, CAPR = 0.6;

const glass = (color: string, opacity: number) => new THREE.MeshPhongMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, shininess: 90 });

/** A pen cap standing on its open end, closed end up, centred on the origin. `hole` opens the top. */
const cap = (hole: boolean, opacity = 1) => {
  const g = new THREE.Group();
  const mat = opacity < 1 ? glass(BLUE, opacity) : new THREE.MeshPhongMaterial({ color: BLUE, side: THREE.DoubleSide, shininess: 80 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(CAPR * 0.94, CAPR, CAPH, 40, 1, true), mat); g.add(body);
  const top = new THREE.Mesh(new THREE.RingGeometry(hole ? 0.27 : 0.001, CAPR * 0.94, 40), new THREE.MeshPhongMaterial({ color: "#3d7cf0", side: THREE.DoubleSide })); top.rotation.x = -HP; top.position.y = CAPH / 2; g.add(top);
  const solid = [P(torus(CAPR, 0.06, 40, 6), "#1846a8", [0, -CAPH / 2, 0], [HP, 0, 0]), P(torus(CAPR * 0.94, 0.045, 40, 6), "#1846a8", [0, CAPH / 2, 0], [HP, 0, 0]), P(box(0.2, CAPH * 0.82, 0.09), "#1846a8", [0, 0.04, CAPR + 0.13]), P(box(0.2, 0.2, 0.2), "#1846a8", [0, CAPH * 0.42, CAPR + 0.04])];
  if (hole) solid.push(P(cyl(0.27, 0.27, 0.02, 32), "#0a1030", [0, CAPH / 2 - 0.05, 0]), P(torus(0.29, 0.055, 32, 6), "#ffd21f", [0, CAPH / 2 + 0.01, 0], [HP, 0, 0]));
  g.add(mesh(solid));
  return g;
};

/** Air shown as dots. mode: "free" falls straight, "blocked" piles on the cap, "vent" lets some go through the hole. */
const air = (n: number, size = 0.075) => {
  const c = crowd(new THREE.SphereGeometry(size, 8, 6), n, false);
  (c.mesh as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: "#e8fbff" });
  const r = rng(7), seed = Array.from({ length: n }, () => [r(), r() * PI * 2, Math.sqrt(r()), r()]);
  const flow = (T: number, mode: "blocked" | "vent" | "free", capY: number, R: number, high = 4) => {
    const topY = capY + CAPH / 2;
    seed.forEach(([u0, an, rad, k], i) => {
      let x = Math.cos(an) * rad * R, z = Math.sin(an) * rad * R, y: number, s = 1;
      const u = (u0 + T * (0.28 + k * 0.08)) % 1;
      if (mode === "free") y = topY + high - u * (high + CAPH + 4);
      else if (mode === "vent" && i % 3 === 0) {
        y = topY + high - u * (high + CAPH + 3);
        const near = clamp(1 - (y - topY) / 1.6), out = clamp((capY - CAPH / 2 - y) / 1.2);
        const f = lerp(1 - near * 0.9, 0.8, out); x *= f; z *= f;
      } else { const q = 1 - Math.pow(1 - clamp(u * 1.8), 2); y = lerp(topY + high, topY + 0.14 + k * 0.7, q) + Math.sin(T * 9 + an) * 0.04; s = u > 0.92 ? (1 - u) / 0.08 : 1; }
      c.set(i, x, y, z, 0, s);
    });
  };
  return { mesh: c.mesh, flow };
};

const studio = (sky: [string, string, string],fog: string) => stage({ sky, fog: [fog, 24, 70], sun: [-6, 12, 10], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#f0f6ff", groundLight: "#8a6a70", ambientPower: 1.7, shadow: 9 });
const desk = (S: THREE.Scene, y: number) => S.add(mesh([P(box(30, 0.4, 16), "#d98c4a", [0, y - 0.2, -3]), ...Array.from({ length: 9 }, (_, i) => P(box(0.05, 0.02, 16), "#b86f34", [-12 + i * 3, y + 0.005, -3]))]));
const drop = (s = 1) => { const m = mesh([P(new THREE.SphereGeometry(0.4, 20, 14), "#1533b8"), P(new THREE.ConeGeometry(0.355, 0.62, 20), "#1533b8", [0, 0.48, 0])]); m.scale.setScalar(s); return m; };
const cross = () => { const m = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: "#ff2f2f" }); for (const q of [-1, 1]) { const b = new THREE.Mesh(box(1.2, 0.17, 0.12), mat); b.rotation.z = q * PI / 4; m.add(b); } return m; };

const golfBall = () => {
  const g = new THREE.SphereGeometry(1, 180, 130), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  const n = 170, pts = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), q = i * 2.399963; return new THREE.Vector3(Math.cos(q) * r, y, Math.sin(q) * r); });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 9; for (const c of pts) d = Math.min(d, v.distanceTo(c)); const k = clamp(1 - (d / 0.125) ** 2); v.multiplyScalar(1 - 0.06 * k); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: "#f4f4f0", shininess: 40 })); m.castShadow = m.receiveShadow = true; return m;
};

const worlds: Worlds = {
  desk: () => {
    const S = studio(["#3a1a7a", "#a8479a", "#ffb37a"], "#e88f86"); desk(S.scene, -1.15);
    const hero = cap(true); S.add(hero);
    // a ball pen lying open, ink visible inside
    const pen = new THREE.Group();
    pen.add(mesh([P(cyl(0.14, 0.14, 2.9, 12), "#1533b8", [0, -0.1, 0]), P(new THREE.ConeGeometry(0.2, 0.55, 20), "#d9b45a", [0, -1.98, 0], [PI, 0, 0]), P(cyl(0.24, 0.24, 0.25, 20), BLUE, [0, 1.62, 0])]));
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.2, 6), glass("#e8f6ff", 0.4)); pen.add(tube); S.add(pen);
    const ink = drop(0.42); S.add(ink);
    return { stage: S, hero, pen, ink };
  },
  airway: () => {
    const S = studio(["#2a0f3f", "#7a2a5f", "#d9637a"], "#a8486c");
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 16, 40, 1, true, HP, PI), new THREE.MeshLambertMaterial({ color: "#ef8b95", side: THREE.DoubleSide })); wall.receiveShadow = true; S.add(wall);
    S.add(mesh([...Array.from({ length: 17 }, (_, i) => P(new THREE.TorusGeometry(0.77, 0.085, 6, 28, PI),"#ffd0c8", [0, -7.2 + i * 0.9, 0], [-HP, 0, 0])), P(box(0.12, 16, 0.2), "#c4566a", [-0.76, 0, 0]), P(box(0.12, 16, 0.2), "#c4566a", [0.76, 0, 0])]));
    const shut = cap(false, 0.62), vent = cap(true, 0.55); S.add(shut, vent);
    const dots = air(90); S.add(dots.mesh);
    return { stage: S, shut, vent, dots };
  },
  help: () => {
    const S = studio(["#1b5fb0", "#66b2ea", "#ffe6b8"], "#d8e6e0");
    S.add(mesh([P(box(60, 0.4, 60), "#8fae5a", [0, -0.45, 0]), P(box(60, 0.1, 4.4), "#4a4f5c", [0, -0.2, 0]), ...Array.from({ length: 20 }, (_, i) => P(box(1.2, 0.02, 0.14), "#f4f1e6", [-24 + i * 2.6, -0.14, 0])), P(box(5, 4, 3), "#f4f1e6", [-2.4, 1.8, -5]), P(box(0.5, 1.6, 0.1), "#e03131", [-2.4, 2.8, -3.45]), P(box(1.6, 0.5, 0.1), "#e03131", [-2.4, 2.8, -3.45]), P(box(1, 1.4, 0.1), "#34508f", [-2.4, 0.5, -3.45])]));
    const van = new THREE.Group();
    van.add(mesh([P(box(1.9, 1.25, 1.25), "#ffffff", [-0.3, 0.95, 0]), P(box(0.8, 0.85, 1.2), "#ffffff", [1.02, 0.75, 0]), P(box(0.5, 0.36, 1.23), "#5aa7e0", [1.12, 0.95, 0]), P(box(2.75, 0.18, 1.29), "#e03131", [0.05, 0.62, 0]), P(box(0.18, 0.55, 0.05), "#e03131", [-0.4, 1.12, 0.64]), P(box(0.55, 0.18, 0.05), "#e03131", [-0.4, 1.12, 0.64]), ...[-0.85, 0.95].flatMap((x) => [-0.62, 0.62].map((z) => P(cyl(0.3, 0.3, 0.22, 16), "#1d1b22", [x, 0.3, z], [HP, 0, 0])))]));
    const lamp = new THREE.Mesh(box(0.4, 0.2, 0.5), new THREE.MeshBasicMaterial({ color: "#ff3b3b" })); lamp.position.set(0.1, 1.68, 0); van.add(lamp); S.add(van);
    return { stage: S, van, lamp };
  },
  mouth: () => {
    const S = studio(["#12406b", "#2f8fbf", "#bfe8e0"], "#8fc8d0"); desk(S.scene, 0.62);
    const man = person({ cloth: "#34508f", top: "#f2a12a" }); put(man.group, [0, -0.25, -0.75]); S.add(man.group);
    const c = cap(true); S.add(c); const x = cross(); S.add(x);
    return { stage: S, man, c, x };
  },
  choose: () => {
    const S = studio(["#12306b", "#2f6fbf", "#8fd0f0"], "#5a9fd6");
    const c = cap(true); S.add(c); const ink = drop(1.1); S.add(ink);
    const dots = air(40, 0.06); S.add(dots.mesh);
    return { stage: S, c, ink, dots };
  },
  golf: () => {
    const S = studio(["#1b5fb0", "#66b2ea", "#d3eefa"], "#bfe2f2");
    S.add(mesh([P(box(60, 0.4, 60), "#4f9a43", [0, -1.75, 0]), P(cyl(0.45, 0.12, 0.6, 16), "#e8b06a", [0, -1.25, 0]), P(cyl(0.05, 0.05, 4.6, 8), "#f4f1e6", [2.6, 0.7, -8]), P(box(1.5, 0.85, 0.05), "#e03131", [3.35, 2.55, -8])]));
    const ball = golfBall(); S.add(ball);
    return { stage: S, ball };
  },
};

const PEN: V3 = [0, 0.2, 0];
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "desk", draw: (w, s, p, T) => {
    w.pen.visible = false; w.ink.visible = false; w.hero.visible = true; put(w.hero, [0, 0, 0], -0.7 + p * 1.1); w.hero.rotation.z = 0.08 * Math.sin(T * 2);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.4, 4.5, 5.0], [-0.2, 3.9, 4.8], smooth(p)), [0, 0.3, 0], 0, 48);
    return [{ text: "Ye chhed!", at: [1.0, 1.45, 0], show: ramp(s, 0.7, 1), size: 56, color: "#ffd21f" }];
  } },
  { name: "ink", from: a(6), to: a(12), world: "desk", draw: (w, s, p, T) => {
    w.hero.visible = true; w.pen.visible = true; w.ink.visible = false; put(w.hero, [0.55, 0, 0], 0.2 + p * 0.5); w.hero.rotation.z = 0;
    w.pen.position.set(-0.6, 0.15, 0); w.pen.scale.setScalar(0.8); w.pen.rotation.set(0, p, 0);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.2, 1.4, 8.2], [0.6, 1.2, 7.6], smooth(p)), PEN, 0, 48);
    return [{ text: "Syaahi?", at: [-0.6, 0.1, 0.4], show: ramp(s, 0.3, 0.6), size: 56, color: "#9fc0ff" }];
  } },
  { name: "nahi", from: a(12), to: a(19), world: "airway", draw: (w, s, p, T) => {
    w.shut.visible = false; w.vent.visible = true; put(w.vent, [0, 0, 0], p * 0.8 - 0.4); w.dots.mesh.visible = true; w.dots.flow(T, "vent", 0, 0.62, 0.9);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.0, 3.6, 6.2], [-0.6, 3.0, 6.0], smooth(p)), [0, 0.5, 0], 0, 48);
  } },
  { name: "stuck", from: a(19), to: a(29), world: "airway", draw: (w, s, p, T) => {
    const f = T * 30, k = ramp(f, a(21), a(27) + 4), y = lerp(4.6, 0, k * k), hit = clamp((f - a(27) - 4) / 8);
    w.vent.visible = false; w.shut.visible = true; put(w.shut, [0, y, 0], 0.3); w.shut.rotation.z = (1 - k) * 0.6 + Math.sin(hit * PI * 3) * 0.05 * (1 - hit); w.dots.mesh.visible = true; w.dots.flow(T + 3, "free", 0, 0.6, 5);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.8, 2.4, 9.4], [-0.3, 2.0, 7.2], smooth(p)), mix3([0, 1.5, 0], [0, 0.3, 0], smooth(p)), 0.012 * Math.sin(T * 60) * (hit > 0 && hit < 1 ? 1 : 0), 48);
    return [{ text: "Saans ki nali", at: [0, -0.3, 0.75], show: ramp(s, 0.4, 0.7), size: 54, color: "#ffe0da" }];
  } },
  { name: "blocked", from: a(29), to: a(35), world: "airway", draw: (w, s, p, T) => {
    w.vent.visible = false; w.shut.visible = true; put(w.shut, [0, 0, 0], 0.3); w.shut.rotation.z = 0; w.dots.mesh.visible = true; w.dots.flow(T, "blocked", 0, 0.62, 0.9);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.8, 3.0, 6.8], [0.3, 2.7, 6.4], p), [0, 0.45, 0], 0, 48);
    return [{ text: "Neeche hawa nahi", at: [0, -0.6, 0.75], show: ramp(s, 0.5, 0.8), size: 60, color: "#ff8a7a" }];
  } },
  { name: "vent", from: a(35), to: a(43), world: "airway", draw: (w, s, p, T) => {
    w.shut.visible = false; w.vent.visible = true; put(w.vent, [0, 0, 0], 0.3); w.vent.rotation.z = 0; w.dots.mesh.visible = true; w.dots.flow(T + 1.3, "vent", 0, 0.62, 0.9);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.9, 2.2, 6.6], [-0.7, 1.4, 6.8], smooth(p)), [0, 0, 0], 0, 48);
    return [{ text: "Thodi hawa", at: [0, -0.6, 0.75], show: ramp(s, 0.4, 0.7), size: 60, color: "#8affc1" }];
  } },
  { name: "help", from: a(43), to: a(46), world: "help", draw: (w, s, p, T) => {
    const x = lerp(0.9, -0.5, p); w.van.position.set(x, -0.15, 0.3); w.van.rotation.y = PI; w.lamp.visible = Math.sin(T * 18) > -0.2;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.5, 2.6, 8.6], [-0.5, 2.4, 8.0], p), [0, 1.1, 0], 0, 48);
  } },
  { name: "mouth", from: a(46), to: a(53), world: "mouth", draw: (w, s, p, T) => {
    const f = T * 30, up = ramp(f, a(46), a(49)), down = ramp(f, a(51) - 3, a(51) + 9);
    w.man.group.userData.y = -0.25; w.man.idle(T); w.man.armR.rotation.x = -1.9 * up * (1 - down); w.man.armL.rotation.x = 0;
    w.c.scale.setScalar(0.12); w.c.position.set(...mix3(mix3([0.5, 0.79, 0.1], [0.07, 1.22, -0.42], up), [0.3, 0.79, 0.05], down)); w.c.rotation.set(0, 0, lerp(lerp(HP, 0.9, up), HP, down));
    w.x.visible = down > 0.3; w.x.position.set(0.02, 1.27, -0.2); w.x.scale.setScalar(0.34 * (1 + Math.sin(clamp((down - 0.3) / 0.7) * PI) * 0.3));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 1.75, 2.1], [-0.35, 1.7, 1.9], smooth(p)), [0.05, 1.25, -0.6], 0, 48);
  } },
  { name: "choose", from: a(53), to: a(60), world: "choose", draw: (w, s, p, T) => {
    put(w.c, [0.72, -0.1, 0], p * 1.2 - 0.6, 0.8); w.ink.position.set(-0.75, -0.2 + Math.sin(T * 3) * 0.08, 0); w.ink.rotation.y = T;
    w.dots.mesh.visible = true; w.dots.mesh.position.set(0.72, -0.1, 0); w.dots.mesh.scale.setScalar(0.65); w.dots.flow(T, "vent", 0, 0.45, 0.2);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.5, 1.3, 8], [0.5, 1.1, 7.4], smooth(p)), [0, -0.4, 0], 0, 48);
    return [{ text: "Syaahi?", at: [-0.75, -1.3, 0], show: ramp(s, 0.2, 0.5), size: 60, color: "#9fc0ff" }, { text: "Saans?", at: [0.72, -1.3, 0], show: ramp(s, 0.5, 0.8), size: 60, color: "#8affc1" }];
  } },
  { name: "golf", from: a(60), to: END, world: "golf", draw: (w, s, p, T) => {
    w.ball.rotation.set(0.25, T * 0.8, 0.1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.0, 1.4, 7.6], [0.5, 0.7, 6.4], smooth(p)), [0, 0.1, 0], 0, 48);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c45-pen-dhakkan/vo.wav" worlds={worlds} shots={shots} flashes={[a(12), a(60)]} keywords={["chhed", "Syaahi", "Nahi", "saans", "atak", "hawa", "madad", "mat", "golf", "gaddhe", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(6)} /><Sfx name="boom" at={a(12)} volume={0.35} /><Sfx name="whoosh" at={a(19)} /><Sfx name="riser" at={a(21)} volume={0.3} /><Sfx name="clang" at={a(27) + 4} volume={0.35} /><Sfx name="whoosh" at={a(35)} /><Sfx name="whoosh" at={a(43)} /><Sfx name="whoosh" at={a(46)} /><Sfx name="clang" at={a(51) + 3} volume={0.35} /><Sfx name="whoosh" at={a(53)} /><Sfx name="boom" at={a(60)} volume={0.4} />
    </>}>
    <Big from={0} to={a(6)} text="Dhakkan mein|*chhed kyun?*" size={112} />
    <Big from={a(6)} to={a(12)} text="*Syaahi* ko|hawa dene?" size={104} />
    <Big from={a(12)} to={a(13)} text="*Nahi!*" size={150} color="#ff6a4a" />
    <Big from={a(13)} to={a(19)} text="Tumhari *saans*|ke liye!" size={104} />
    <Big from={a(19)} to={a(29)} text="Socho… *atak* gaya!" size={92} />
    <Big from={a(29)} to={a(35)} text="Band = hawa *band*" size={92} color="#ff8a7a" />
    <Big from={a(35)} to={a(43)} text="Chhed = hawa *chalu*" size={92} color="#8affc1" />
    <Big from={a(43)} to={a(46)} text="*Madad* milne tak" size={96} />
    <Big from={a(46)} to={a(53)} text="Muh mein|*mat daalo!*" size={112} color="#ff6a4a" />
    <Big from={a(53)} to={a(60)} text="Tumne kya|*socha tha?*" size={108} />
    <Big from={a(60)} to={a(66)} text="Kal: golf ball par|*gaddhe kyun?*" size={94} />
    <Big from={a(66)} to={END} text="Roz ka Kyun|*Follow karo*" size={108} />
  </WorldReel>
);
