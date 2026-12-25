// 3D reel "a8-shani-tairega": Saturn's average density is lower than water's, so (in imagination) it floats.
// True: Earth beside Saturn is about 1 : 9.45 across, 95 Earths on the balance, the floating depth (about 69%
// of the volume under the water line). Imagination: the tub, the balances and the floating itself.
// The small Earths filling Saturn are symbols. Distances are not to scale.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, crowd, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, vmat, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/a8-shani-tairega/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.4, 27);
const END = durationInFrames;

const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(160 + r() * 100), s = 0.2 + r() * r() * 0.6;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  m.frustumCulled = false;
  return m;
};
/** A faceted sphere coloured face by face from its direction. */
const globe = (r: number, color: (x: number, y: number, z: number) => string, seg = 56) => {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)).toNonIndexed();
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
const saturnColor = (x: number, y: number, z: number) => {
  const q = Math.sin(y * 15 + noise(x, y, z) * 0.3);
  return q > 0.5 ? "#ffeab0" : q > -0.1 ? "#f2c86e" : q > -0.65 ? "#dca352" : "#c28740";
};
const earthColor = (x: number, y: number, z: number) => (Math.abs(y) > 0.86 ? "#f4fbff" : noise(x, y, z) > 0.6 ? "#3fae5a" : "#2a86e0");

/** Saturn of radius 1: slightly flat ball, with rings in their own group. */
const saturn = () => {
  const g = new THREE.Group(), body = globe(1, saturnColor, 80);
  body.scale.y = 0.92; g.add(body);
  const rings = new THREE.Group();
  [[1.35, 1.55, "#b08a58"], [1.57, 1.9, "#ffe6b4"], [1.98, 2.22, "#d9b57c"]].forEach(([i, o, c]) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(i as number, o as number, 90), new THREE.MeshBasicMaterial({ color: c as string, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; rings.add(m);
  });
  rings.rotation.set(0.38, 0, -0.12); g.add(rings);
  return { group: g, body, rings };
};

const R = 2, WATER = 3.4, TUB = 4.7;
const FLOAT_Y = WATER - 0.26 * R; // about 69% of the ball's volume is under the water
const HOVER_Y = 6.5;

const duck = () => mesh([P(ball(0.55, 1), "#ffd21f", [0, 0.2, 0], [0, 0, 0], [1.2, 0.8, 0.9]), P(ball(0.34, 1), "#ffd21f", [0.45, 0.72, 0]), P(box(0.3, 0.1, 0.22), "#ff7a1a", [0.82, 0.68, 0]), P(ball(0.06, 0), "#14101c", [0.62, 0.82, 0.28])], { shadow: false });
const log = () => mesh([P(cyl(0.34, 0.34, 1.5, 9), "#8a5a35", [0, 0.08, 0], [0, 0, Math.PI / 2]), P(cyl(0.27, 0.27, 1.53, 9), "#d9a66a", [0, 0.08, 0], [0, 0, Math.PI / 2])], { shadow: false });

/** A balance: a post, a beam that tips, and two pans that stay level. */
const balance = (L: number) => {
  const g = new THREE.Group();
  g.add(mesh([P(cyl(0.14, 0.2, 2.6, 10), "#c7ccda", [0, -1.3, 0]), P(cyl(1.1, 1.3, 0.25, 24), "#8fa0d8", [0, -2.7, 0]), P(ball(0.28, 1), "#ffd24a", [0, 0, 0])], { shadow: false }));
  const beam = mesh([P(box(L * 2, 0.16, 0.16), "#e8ecf5")], { shadow: false }); g.add(beam);
  const pans = [-1, 1].map((k) => {
    const p = new THREE.Group();
    p.add(mesh([P(cyl(1.55, 1.35, 0.2, 28), "#8fa0d8", [0, -0.1, 0])], { shadow: false }));
    g.add(p); return p;
  });
  const strings = [-1, 1].map(() => { const s = mesh([P(box(0.07, 1, 0.07), "#c7ccda")], { shadow: false }); g.add(s); return s; });
  const set = (tilt: number) => {
    beam.rotation.z = tilt;
    [-1, 1].forEach((k, i) => {
      const x = k * L * Math.cos(tilt), y = k * L * Math.sin(tilt), drop = 1.5;
      pans[i].position.set(x, y - drop, 0); strings[i].position.set(x, y - drop / 2, -0.6); strings[i].scale.y = drop;
    });
  };
  return { group: g, pans, set };
};

const worlds: Worlds = {
  tub: () => {
    const S = stage({ sky: ["#050718", "#17235a", "#4a3578"], sun: [-14, 14, 18], sunPower: 2.4, ambient: "#d5dcff", groundLight: "#8a6a5a", ambientPower: 1.7 });
    S.sun.castShadow = false;
    S.add(stars(600, 8));
    S.add(mesh([P(cyl(TUB + 0.3, TUB - 0.3, 0.45, 56), "#e8ecf5", [0, -0.05, 0]), ...[[-3, 2.6], [3, 2.6], [-3, -2.6], [3, -2.6]].map(([x, z]) => P(ball(0.6, 1), "#ffd24a", [x, -0.55, z]))], { shadow: false }));
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(TUB, TUB, 4.1, 56, 1, true), new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
    wall.position.y = 2.15; wall.renderOrder = 3; S.add(wall);
    const rim = mesh([P(torus(TUB, 0.16, 72, 8), "#ffffff", [0, 4.2, 0], [Math.PI / 2, 0, 0])], { shadow: false }); S.add(rim);
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(TUB - 0.08, TUB - 0.08, WATER - 0.18, 56), new THREE.MeshBasicMaterial({ color: "#1fa8e8", transparent: true, opacity: 0.34, depthWrite: false }));
    liquid.position.y = (WATER + 0.18) / 2; liquid.renderOrder = 2; S.add(liquid);
    const line = new THREE.Mesh(torus(TUB - 0.08, 0.06, 90, 6), glow("#7ff0ff")); line.rotation.x = Math.PI / 2; line.position.y = WATER; S.add(line);
    const ripples = [0, 1, 2].map(() => { const m = new THREE.Mesh(torus(1, 0.02, 80, 5), glow("#d5fbff")); m.rotation.x = Math.PI / 2; S.add(m); return m; });
    const sat = saturn(); sat.group.scale.setScalar(R); S.add(sat.group);
    const drops = crowd(P(ball(0.13, 0), "#bff4ff"), 70, false); S.add(drops.mesh);
    const d = duck(), l = log(); S.add(d, l);
    return { stage: S, sat, ripples, drops, duck: d, log: l };
  },
  space: () => {
    const S = stage({ sky: ["#03040f", "#10153c", "#33204c"], sun: [-14, 12, 18], sunPower: 2.4, ambient: "#cbd2ff", groundLight: "#8a5a3a", ambientPower: 1.6 });
    S.sun.castShadow = false;
    S.add(stars(600, 27));
    // balance with Saturn and 95 Earths
    const bal = balance(2.3); S.add(bal.group);
    const satP = globe(1.6, saturnColor, 56); satP.position.y = 1.5; satP.scale.y = 0.92; bal.pans[0].add(satP);
    const er = 1.6 / 9.45;
    const earths = crowd(P(ball(er, 1), "#3aa0ff"), 95, false); bal.pans[1].add(earths.mesh);
    const spots: V3[] = [];
    for (let layer = 0; spots.length < 95; layer++) {
      const rad = 1.3 - layer * 0.17, s = er * 2;
      for (let x = -4; x <= 4 && spots.length < 95; x++) for (let z = -4; z <= 4 && spots.length < 95; z++) {
        const px = (x + (layer % 2) * 0.5) * s, pz = (z + (layer % 2) * 0.5) * s;
        if (Math.hypot(px, pz) <= rad) spots.push([px, er + layer * s * 0.82, pz]);
      }
    }
    // two equal cubes for density
    const waterCube = mesh([P(box(1.5, 1.5, 1.5), "#2aa7e9")], { shadow: false }); waterCube.position.y = 0.75; bal.pans[0].add(waterCube);
    const satCube = mesh([P(box(1.5, 1.5, 1.5), "#f2c86e"), P(box(1.52, 0.2, 1.52), "#c28740", [0, 0.3, 0]), P(box(1.52, 0.2, 1.52), "#ffeab0", [0, -0.3, 0])], { shadow: false }); satCube.position.y = 0.75; bal.pans[1].add(satCube);
    // Saturn (solid, or a see-through shell) and the Earths that fill it
    const sat = saturn(); S.add(sat.group);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(2.8, 56, 40), new THREE.MeshBasicMaterial({ color: "#ffd88a", transparent: true, opacity: 0.2, depthWrite: false }));
    shell.renderOrder = 2; S.add(shell);
    const inside: V3[] = [], step = 0.445, r = rng(5);
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) for (let k = -7; k <= 7; k++) {
      const p: V3 = [(i + (j % 2 ? 0.5 : 0)) * step, j * step * 0.95, (k + (j % 2 ? 0.5 : 0)) * step];
      if (Math.hypot(...p) < 2.62) inside.push([p[0] + (r() - 0.5) * 0.08, p[1], p[2] + (r() - 0.5) * 0.08]);
    }
    inside.sort((u, v) => u[1] - v[1]);
    const fill = crowd(P(ball(0.27, 1), "#3aa0ff"), inside.length, false); S.add(fill.mesh);
    const earth = globe(2.8 / 9.45, earthColor, 32); S.add(earth);
    const gas = crowd(P(ball(0.09, 0), "#ffeab0"), 240, false); S.add(gas.mesh);
    return { stage: S, bal, satP, earths, spots, waterCube, satCube, sat, shell, inside, fill, earth, gas };
  },
};

/** Saturn and the water in the tub world. splashAt = seconds since it hit the water (negative = not yet). */
const tubSet = (w: any, T: number, y: number, splash = -1, toys = false) => {
  w.sat.group.position.set(0, y, 0); w.sat.body.rotation.y = T * 0.25;
  const wet = y - R * 0.92 < WATER;
  w.ripples.forEach((m: THREE.Mesh, i: number) => {
    const u = (T * 0.45 + i / 3) % 1;
    m.visible = wet; m.position.set(0, WATER + 0.01, 0); const s = lerp(R * 1.05, TUB - 0.2, u); m.scale.set(s, s, 1 - u * 0.8);
  });
  const r = rng(12);
  for (let i = 0; i < 70; i++) {
    const q = r() * Math.PI * 2, v = 2.5 + r() * 4, u = splash - r() * 0.15;
    const rad = R + u * (0.8 + r() * 1.2), h = WATER + v * u - 6 * u * u;
    const on = splash >= 0 && u > 0 && h > WATER;
    w.drops.set(i, Math.cos(q) * rad, on ? h : -30, Math.sin(q) * rad, 0, on ? 1 : 0);
  }
  w.duck.visible = w.log.visible = toys;
  w.duck.position.set(-2.3, WATER + Math.sin(T * 3) * 0.08, 3.4); w.duck.rotation.set(0, -0.4, Math.sin(T * 2.5) * 0.08);
  w.log.position.set(2.3, WATER + Math.sin(T * 2.6 + 2) * 0.08, 3.4); w.log.rotation.set(0, 0.5, Math.sin(T * 2) * 0.06);
};
const HOOK_A: V3 = [3, 9.5, 30.5], HOOK_B: V3 = [-1.8, 9, 29], HOOK_TO: V3 = [0, 3.6, 0];
const hookSet = (w: any, T: number) => tubSet(w, T, HOVER_Y + Math.sin(T * 2) * 0.15);

/** Show only what a shot asks for in the space world. */
const sw = (w: any, on: { bal?: "mass" | "density"; sat?: boolean; fill?: boolean; earth?: boolean; gas?: boolean }) => {
  w.bal.group.visible = !!on.bal; w.satP.visible = w.earths.mesh.visible = on.bal === "mass"; w.waterCube.visible = w.satCube.visible = on.bal === "density";
  w.sat.group.visible = !!on.sat; w.shell.visible = w.fill.mesh.visible = !!on.fill; w.earth.visible = !!on.earth; w.gas.mesh.visible = !!on.gas;
  w.bal.group.position.set(0, 2.7, 0);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: "tub", draw: (w, s, p, T) => {
    hookSet(w, T); w.stage.look(mix3(HOOK_A, HOOK_B, smooth(p)), HOOK_TO, 0, 42);
  } },
  { name: "mass", from: a(9), to: a(16), world: "space", draw: (w, s, p, T) => {
    sw(w, { bal: "mass" });
    const k = ramp(T * 30, a(10), a(14)), n = Math.round(k * 95);
    w.spots.forEach((q: V3, i: number) => { const u = Math.min(1, Math.max(0, k * 95 - i) / 6); w.earths.set(i, q[0], q[1] + (1 - u) * 3, q[2], 0, i < n ? 1 : 0); });
    w.bal.set(lerp(0.24, 0, k)); w.satP.rotation.y = T * 0.4;
    w.stage.look(mix3([-2.5, 3.6, 20], [1, 3, 19], smooth(p)), [0, 2.2, 0], 0, 42);
    return [{ text: `${n} Prithvi`, at: [2.3, 3.4, 0], size: 56, color: "#5ff2ff" }, { text: "Shani", at: [-2.3, 5, 0], size: 56, color: "#ffd24a" }];
  } },
  { name: "sink", from: a(16), to: a(21), world: "tub", draw: (w, s, p, T) => {
    const k = ramp(T * 30, a(16), a(20)), stop = T * 30 >= a(20);
    tubSet(w, T, lerp(HOVER_Y, 5.5, k) + (stop ? Math.sin(T * 30) * 0.04 : 0));
    w.stage.look(mix3([-5, 8, 29], [-1, 7.5, 27], smooth(p)), [0, 3.4, 0], 0, 42);
    return [{ text: "Doobega?", at: [0, 1.4, TUB], size: 60, color: "#ffffff", show: stop ? 0 : ramp(T * 30, a(18), a(18) + 6) }];
  } },
  { name: "size", from: a(21), to: a(35), world: "space", draw: (w, s, p, T) => {
    const filling = T * 30 >= a(27);
    const k = ramp(T * 30, a(27), a(33)), n = Math.round(k * w.inside.length);
    sw(w, { sat: !filling, fill: filling, earth: !filling });
    w.sat.group.position.set(0, 2.9, 0); w.sat.group.scale.setScalar(2.4); w.sat.rings.visible = true; w.sat.body.rotation.y = T * 0.3;
    w.earth.position.set(0, -0.6, 2); w.earth.scale.setScalar(2.4 / 2.8); w.earth.rotation.y = T * 0.8;
    w.shell.position.set(0, 2, 0); w.shell.scale.set(1, 0.95, 1);
    w.inside.forEach((q: V3, i: number) => w.fill.set(i, q[0], 2 + q[1], q[2], 0, i < n ? 1 : 0));
    w.stage.look(filling ? mix3([-2, 3.5, 21], [1.5, 3, 19.5], p) : mix3([1.5, 3, 25], [0, 2.6, 23], p), [0, 1.5, 0], 0, 42);
    if (!filling) return [{ text: "Prithvi", at: [0, -1.4, 2], size: 52, color: "#5ff2ff" }, { text: "Shani", at: [2.8, 5, 0], size: 56, color: "#ffd24a" }];
    return [{ text: n >= w.inside.length ? "700+ Prithvi" : `${Math.round(k * 700)} Prithvi`, at: [0, -0.95, 2], size: 72, color: "#ffd24a" }];
  } },
  { name: "gas", from: a(35), to: a(41), world: "space", draw: (w, s, p, T) => {
    sw(w, { sat: true, gas: true });
    w.sat.group.position.set(0, 2, 0); w.sat.group.scale.setScalar(2.4); w.sat.rings.visible = false; w.sat.body.rotation.y = T * 0.7;
    const r = rng(41);
    for (let i = 0; i < 240; i++) {
      const y = r() * 2 - 1, q = r() * Math.PI * 2 + T * (0.5 + r()), rad = 2.55 + r() * 0.8, c = Math.sqrt(1 - y * y);
      w.gas.set(i, Math.cos(q) * c * rad, 2 + y * rad * 0.92, Math.sin(q) * c * rad, 0, 0.6 + r());
    }
    w.stage.look(mix3([2.5, 3, 22], [-1, 2.6, 19.5], smooth(p)), [0, 1.7, 0], 0, 42);
    return [{ text: "Hydrogen + Helium", at: [0, -0.95, 2], size: 48, color: "#ffd24a" }];
  } },
  { name: "density", from: a(41), to: a(49), world: "space", draw: (w, s, p, T) => {
    sw(w, { bal: "density" });
    w.bal.set(lerp(0, 0.25, ramp(T * 30, a(43), a(46))));
    w.stage.look(mix3([3, 4, 20], [0, 2.8, 19], smooth(p)), [0, 2, 0], 0, 42);
    return [{ text: "Paani: 1.00", at: [-2.2, 3.7, 0], size: 50, color: "#5ff2ff" }, { text: "Shani: ≈0.69", at: [2.2, 4.8, 0], size: 50, color: "#ffd24a" },
      { text: "Barabar size ke dabbe", at: [0, -0.5, 1.3], size: 42, color: "#ffffff" }];
  } },
  { name: "float", from: a(49), to: a(58), world: "tub", draw: (w, s, p, T) => {
    const hit = a(53) / 30, fall = ramp(T * 30, a(50), a(53)), u = T - hit;
    const y = u < 0 ? lerp(HOVER_Y, FLOAT_Y + 1.2, fall) : FLOAT_Y + 1.2 * Math.exp(-u * 2.4) * Math.cos(u * 6);
    tubSet(w, T, y, u < 0 ? -1 : u);
    w.stage.look(mix3([4, 11, 28], [0, 9, 26], smooth(p)), [0, 3.2, 0], 0, 42);
    return [{ text: "Sirf kalpana", at: [0, 0.9, TUB], size: 46, color: "#ffffff" }];
  } },
  { name: "ask", from: a(58), to: a(64), world: "tub", draw: (w, s, p, T) => {
    tubSet(w, T, FLOAT_Y + Math.sin(T * 2.4) * 0.07, -1, true);
    w.stage.look(mix3([-3.5, 11.5, 25], [1.5, 10.5, 24], smooth(p)), [0, 2.6, 0], 0, 42);
    return [{ text: "Duck?", at: [-2.3, 2.3, 3.8], size: 52, color: "#ffd24a" }, { text: "Lakdi?", at: [2.3, 2.3, 3.8], size: 52, color: "#ffd24a" }];
  } },
  { name: "follow", from: a(64), to: END, world: "tub", draw: (w, s, p, T) => {
    const back = ramp(T * 30, END - 40, END - 1);
    // ends exactly where frame 0 starts
    tubSet(w, T, lerp(FLOAT_Y, HOVER_Y + Math.sin((T - END / 30) * 2) * 0.15, back));
    w.sat.body.rotation.y = (T - END / 30) * 0.25;
    w.stage.look(mix3(mix3([-2.5, 10.5, 27], HOOK_B, smooth(p)), HOOK_A, back), mix3([0, 3.2, 0], HOOK_TO, back), 0, 42);
    return [{ text: "Roz ek antariksh sawaal", at: [0, lerp(7.8, 2.6, back), 0], size: 52, color: "#ffffff" },
      { text: "Follow karo", at: [0, lerp(6.3, 1.1, back), 0], size: 62, color: "#ffd24a", show: ramp(T * 30, a(74), a(74) + 6) }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/a8-shani-tairega/vo.wav" worlds={worlds} shots={shots} flashes={[a(53)]}
    keywords={["Saturn", "pachaanve", "saat", "sau", "halki", "gas", "kam", "tairega", "Chaand", "Follow"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(9)} />
      <Sfx name="riser" at={a(16)} volume={0.3} />
      <Sfx name="boom" at={a(20)} volume={0.35} />
      <Sfx name="whoosh" at={a(21)} />
      <Sfx name="tick" at={a(27)} />
      <Sfx name="whoosh" at={a(35)} />
      <Sfx name="tick" at={a(41)} />
      <Sfx name="whoosh" at={a(49)} />
      <Sfx name="boom" at={a(53)} volume={0.45} />
      <Sfx name="tick" at={a(58)} />
      <Sfx name="whoosh" at={a(64)} />
    </>}>
    <Big from={0} to={a(9)} text="SHANI|*TAIREGA?*" size={140} />
    <Big from={a(9)} to={a(16)} text="Prithvi se|*95x bhaari*" size={116} />
    <Big from={a(16)} to={a(20)} text="Phir to|*doobega?*" size={120} />
    <Big from={a(20)} to={a(21)} text="*RUKO!*" size={150} />
    <Big from={a(21)} to={a(27)} text="Size bhi|*bahut bada*" size={112} />
    <Big from={a(27)} to={a(35)} text="Andar|*700+ Prithvi*" size={112} />
    <Big from={a(35)} to={a(41)} text="Zyadatar|*halki gas*" size={116} />
    <Big from={a(41)} to={a(49)} text="Paani se|*kam ghana*" size={116} />
    <Big from={a(49)} to={a(56)} text="Bada tub|*ho to...*" size={116} />
    <Big from={a(56)} to={a(58)} text="*TAIREGA!*" size={150} />
    <Big from={a(58)} to={a(64)} text="Aur kya|*tairega?*" size={120} />
    <Big from={a(64)} to={END} text="Kal: *Chaand*|door ja raha" size={104} />
  </WorldReel>
);
