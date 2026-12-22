// 3D explainer: how the Panama Canal lifts ships 26 m with locks filled by gravity.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { hillGeo, shipGeo } from "../../world3d/city";
import { at as put, ball, box, clamp, cyl, glow, ground, lerp, mesh, mix3, P, palmGeo, puffs, ramp, rng, rockGeo, smooth, stage, THREE, treeGeo, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d1-panama/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;

// Side view, sea on the left. Three locks, each lifts the ship 4 units (26 m in all, drawn as 12).
const X0 = -24, L = 16, STEP = 4;
const keys = (u: number, v: number[]) => { const i = clamp(Math.floor(u), 0, v.length - 2), p = clamp(u - i); return lerp(v[i], v[i + 1], smooth(p)); };
// u: 0 at sea, 1 in lock 1, 2 lifted, 3 in lock 2, 4 lifted, 5 in lock 3, 6 lifted, 7 out on the lake
const SHIP = [-36, -16, -16, 0, 0, 16, 16, 40], LV1 = [0, 0, 4, 4, 4, 4, 4, 4], LV2 = [4, 4, 4, 4, 8, 8, 8, 8], LV3 = [8, 8, 8, 8, 8, 8, 12, 12], SHIPY = [0, 0, 4, 4, 8, 8, 12, 12];

const canal = () => {
  const g = new THREE.Group(), C = "#cfc6b4", D = "#b3a995", E = "#8a6a4a", parts: THREE.BufferGeometry[] = [], Z0 = -5, Z1 = 4;
  const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) => parts.push(P(box(x1 - x0, y1 - y0, z1 - z0), c, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]));
  for (let i = 0; i < 3; i++) { const x = X0 + i * L, f = -4 + i * STEP; slab(x, x + L, f - 1.2, f, Z0, Z1, D); slab(x, x + L, -60, f - 1.2, Z0 - 12, Z1, E); slab(x, x + L, f - 1.2, f + 9.4, Z0 - 2.4, Z0, C); slab(x, x + L, f + 9.4, f + 9.7, Z0 - 2.6, Z0 + 0.2, "#efe8d8"); for (let k = 0; k < 5; k++) slab(x + 1.6 + k * 3.2, x + 1.9 + k * 3.2, f, f + 9.4, Z0, Z0 + 0.12, D); slab(x, x + L, f - 20, f + 8.2, Z0 - 30, Z0 - 2.4, "#6f9a45"); }
  slab(X0 + 3 * L, 64, -60, 8, Z0 - 60, Z1, E); slab(X0 - 90, X0, -60, -5, Z0 - 60, Z1, "#c9b184");
  g.add(mesh(parts));
  const vol = (x0: number, x1: number, z0 = Z0, z1 = Z1) => { const m = new THREE.Mesh(box(1, 1, 1), new THREE.MeshLambertMaterial({ color: "#2f9fd0", transparent: true, opacity: 0.62 })); g.add(m); const top = new THREE.Mesh(box(1, 0.12, 1), new THREE.MeshLambertMaterial({ color: "#8fdcf5", transparent: true, opacity: 0.85 })); g.add(top); return (y0: number, y1: number) => { m.scale.set(x1 - x0 - 0.02, Math.max(0.01, y1 - y0), z1 - z0 - 0.04); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); top.scale.set(x1 - x0 - 0.02, 1, z1 - z0); top.position.set((x0 + x1) / 2, y1, (z0 + z1) / 2); }; };
  const w = [vol(X0, X0 + L), vol(X0 + L, X0 + 2 * L), vol(X0 + 2 * L, X0 + 3 * L)], seaV = vol(X0 - 80, X0, Z0 - 0.02, Z1), lakeV = vol(X0 + 3 * L, 64, Z0, Z1); seaV(-5, 0); lakeV(8, 12);
  const sea = water(110, 60, 34, "#1f8fc4", { amp: 0.16 }); sea.mesh.position.set(X0 - 55, -0.05, Z0 - 30); g.add(sea.mesh);
  const lake = water(40, 60, 20, "#2aa7c9", { amp: 0.1 }); lake.mesh.position.set(X0 + 3 * L + 20, 11.95, Z0 - 30); g.add(lake.mesh);
  const gates = [0, 1, 2, 3].map((i) => { const f = i === 0 ? -4 : -4 + (i - 1) * STEP + (i === 3 ? 4 : 4), h = i === 0 ? 9.4 : 9.4; const pv = new THREE.Group(); pv.position.set(X0 + i * L, i === 0 ? -4 : f - 0, Z0); const y = h / 2; pv.add(mesh([P(box(0.55, h, Z1 - Z0 - 0.1), "#4d6470", [0, y, (Z1 - Z0) / 2]), ...[0, 1, 2, 3].map((k) => P(box(0.8, 0.3, Z1 - Z0 - 0.1), "#6d8794", [0, 0.8 + k * 2.5, (Z1 - Z0) / 2])), P(box(1.0, 0.25, Z1 - Z0), "#f2b632", [0, h + 0.1, (Z1 - Z0) / 2])])); g.add(pv); return pv; });
  const ship = mesh(shipGeo()); g.add(ship);
  const drops = Array.from({ length: 34 }, () => { const m = new THREE.Mesh(ball(0.3, 1), glow("#dff8ff")); g.add(m); return m; });
  const pipe = mesh([P(cyl(0.75, 0.75, 200, 12), "#5a5148", [0, 0, 0], [0, 0, Math.PI / 2])]); pipe.visible = false; g.add(pipe);
  const foam = puffs(16, "#e9fbff", { spread: 5, rise: 0.7, size: 0.55, life: 0.9, opacity: 0.8, basic: true }); g.add(foam.group);
  const set = (u: number, T: number) => {
    const lv = [keys(u, LV1), keys(u, LV2), keys(u, LV3)]; w.forEach((f, i) => f(-4 + i * STEP, lv[i]));
    ship.position.set(keys(u, SHIP), keys(u, SHIPY) + 0.05 * Math.sin(T * 2.2), -0.5); ship.rotation.x = Math.sin(T * 1.6) * 0.012;
    gates.forEach((q, i) => { const c = i * 2 + 0.5, open = clamp(1 - Math.max(0, Math.abs(u - c) - 0.34) / 0.16); q.rotation.y = smooth(open) * (Math.PI / 2 - 0.03); });
    sea.tick(T); lake.tick(T);
    const fill = u > 1 && u < 2 ? 0 : u > 3 && u < 4 ? 1 : u > 5 && u < 6 ? 2 : -1, moving = fill >= 0 && Math.abs(u % 1 - 0.5) < 0.49;
    foam.group.visible = moving; if (moving) { foam.group.position.set(X0 + (fill + 0.5) * L, lv[fill], -0.5); foam.tick(T, 0.8); }
    drops.forEach((d, i) => { d.visible = moving; if (!moving) return; const p = (i / drops.length + T * 0.55) % 1, x1 = X0 + (fill + 1) * L, y0 = fill === 2 ? 10 : lv[fill + 1] - 2, f = -4 + fill * STEP; const pt = p < 0.25 ? mix3([x1 + 6, y0, 3.4], [x1 + 4, f - 0.7, 4.15], p / 0.25) : p < 0.75 ? mix3([x1 + 4, f - 0.7, 4.15], [x1 - 9, f - 0.7, 4.15], (p - 0.25) / 0.5) : mix3([x1 - 9, f - 0.7, 4.15], [x1 - 9 - (i % 3) * 2, lv[fill] - 0.6, 3.6], (p - 0.75) / 0.25); d.position.set(...pt); d.scale.setScalar(1 + 0.3 * Math.sin(i * 7)); });
    return { x: ship.position.x, y: ship.position.y };
  };
  return { g, set, gates };
};

const worlds: Worlds = {
  canal: () => {
    const S = stage({ sky: ["#2f86cf", "#a7dcf2", "#e9f6e4"], fog: ["#cfe9ea", 80, 260], sun: [-14, 30, 26], sunColor: "#fff3d6", sunPower: 2.7, ambient: "#eaf6ff", groundLight: "#7f9a5a", ambientPower: 1.5, shadow: 34 });
    const A = canal(), B = canal(); S.add(A.g); B.g.position.x = 128; B.g.scale.x = -1; S.add(B.g);
    const r = rng(6); for (let i = 0; i < 60; i++) { const k = Math.floor(r() * 3), x = X0 + r() * 48, f = -4 + Math.min(2, Math.floor((x - X0) / L)) * STEP + 8.2, z = -9 - r() * 22; S.add(put(mesh(i % 3 ? treeGeo(i, "#3f8f3f") : palmGeo(i)), [x, f, z], r() * 6, 1 + r() * 0.8 + k * 0.1)); }
    for (let i = 0; i < 26; i++) S.add(put(mesh(hillGeo(i, i % 2 ? "#4f8f46" : "#63a34f"), { shadow: false }), [-60 + r() * 260, 4, -70 - r() * 50], r() * 6, 1.3 + r()));
    const line = new THREE.Group(); line.add(new THREE.Mesh(box(0.35, 12, 0.35), glow("#ffd21f")), put(new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 8), glow("#ffd21f")), [0, 6, 0]), put(new THREE.Mesh(box(46, 0.14, 0.14), glow("#ffd21f", 0.9)), [22, -6, 0]), put(new THREE.Mesh(box(5, 0.18, 0.18), glow("#ffd21f")), [0, 6.8, 0])); S.add(line);
    return { stage: S, A, B, line };
  },
};
const C = "canal";
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.B.set(7, T); const q = w.A.set(0.12 + p * 0.45, T); w.stage.follow([-20, 2, 0]); w.stage.look(mix3([q.x - 13, 3.2, 17], [q.x - 9, 5.5, 27], smooth(p)), mix3([q.x + 5, 3.8, -1], [q.x + 9, 5.2, -1], smooth(p)), 0, 52); } },
  { name: "climb", from: a(7), to: a(12), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.B.set(7, T); const q = w.A.set(0.6 + p * 6.2, T); w.stage.follow([q.x, q.y, 0]); w.stage.look([lerp(-22, 12, p), lerp(11, 20, p), 44], [lerp(-14, 14, p), lerp(2.5, 9, p), 0], 0, 48); } },
  { name: "height", from: a(12), to: a(22), world: C, draw: (w, s, p, T) => { w.B.set(7, T); w.A.set(0, T); const k = ramp(p, 0.42, 0.78); w.line.visible = k > 0.01; w.line.position.set(-23.5 + 1.5, 6 * k, 5.2); w.line.scale.set(1.8, Math.max(0.01, k), 1.8); w.stage.follow([0, 4, 0]); w.stage.look(mix3([34, 21, 34], [-3, 20, 104], ramp(p, 0.22, 0.6)), mix3([32, 11, -4], [0, 1.5, 0], ramp(p, 0.22, 0.6)), 0, 48);
    return [{ text: "Jheel", at: [31, 15.5, -4], show: ramp(p, 0.02, 0.12) * (1 - ramp(p, 0.4, 0.5)), color: "#9fe8ff", size: 56 }, { text: "Samudra", at: [-15, -8, 5], show: ramp(p, 0.42, 0.55), color: "#9fe8ff", size: 50 }, { text: "26 m", at: [-17, 16.5, 5], show: ramp(k, 0.5, 0.9), color: "#ffd21f", size: 76 }]; } },
  { name: "enter", from: a(22), to: a(30), world: C, draw: (w, s, p, T) => { w.line.visible = false; const q = w.A.set(0.1 + p * 0.86, T); w.stage.follow([-18, 0, 0]); w.stage.look(mix3([-37, 10, 25], [-25, 9, 26], p), mix3([-25, 0.8, -1], [-17, 1.0, -1], p), 0, 48); } },
  { name: "gate", from: a(30), to: a(33), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.A.set(lerp(0.8, 1.0, ramp(p, 0, 0.55)), T); w.stage.follow([-22, 0, 0]); w.stage.look(mix3([-35, 6.5, 13], [-33, 5.2, 15], p), [-22, 0.6, -1], Math.max(0, 0.02 - Math.abs(p - 0.5) * 0.1) * Math.sin(s * 60), 50); } },
  { name: "water", from: a(33), to: a(44), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.A.set(lerp(1.05, 1.42, p), T); w.stage.follow([-12, 0, 0]); w.stage.look(mix3([-6, 4, 27], [-11, 3.4, 25], p), mix3([-8, -1.6, 0], [-13, -2.0, 0], p), 0, 50); return [{ text: "Upar ka paani", at: [-10.2, 7.4, 4], show: ramp(p, 0.05, 0.14) * (1 - ramp(p, 0.72, 0.8)), color: "#9fe8ff", size: 46 }]; } },
  { name: "rise", from: a(44), to: a(50), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.A.set(lerp(1.4, 2.0, ramp(p, 0, 0.92)), T); w.stage.follow([-16, 2, 0]); w.stage.look(mix3([-25, 0.6, 20], [-22, 4.2, 23], p), [-15.5, lerp(0.2, 2.2, p), 0], 0, 50); } },
  { name: "two", from: a(50), to: a(53), world: C, draw: (w, s, p, T) => { w.line.visible = false; const q = w.A.set(lerp(2.15, 4, p), T); w.stage.follow([q.x, q.y, 0]); w.stage.look([q.x - 7, q.y + 5, 26], [q.x + 1.5, q.y - 1.2, 0], 0, 50); } },
  { name: "three", from: a(53), to: a(56) - 3, world: C, draw: (w, s, p, T) => { w.line.visible = false; const q = w.A.set(lerp(4.2, 6, p), T); w.stage.follow([q.x, q.y, 0]); w.stage.look([q.x + 6, q.y + 5, 26], [q.x + 1, q.y - 1.2, 0], 0, 50); } },
  { name: "lake", from: a(56) - 3, to: a(59), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.B.set(7, T); const q = w.A.set(lerp(6.15, 7, p), T); w.stage.follow([q.x, q.y, 0]); w.stage.look(mix3([q.x + 15, 15.5, 15], [q.x + 17, 22, 24], smooth(p)), [q.x, 12.6, -2], 0, 52); } },
  { name: "down", from: a(59), to: a(64), world: C, draw: (w, s, p, T) => { w.line.visible = false; w.A.set(0.4, T); w.B.set(lerp(6.6, 0.4, p), T); w.stage.follow([lerp(112, 140, p), 5, 0]); w.stage.look([lerp(104, 132, p), lerp(19, 12, p), 45], [lerp(108, 138, p), lerp(8.5, 2.2, p), 0], 0, 48); } },
  { name: "ask", from: a(64), to: END, world: C, draw: (w, s, p, T) => { w.line.visible = false; w.B.set(7, T); const q = w.A.set(lerp(0.02, 0.12, p), T); w.stage.follow([-20, 2, 0]); const k = smooth(p); w.stage.look(mix3([-8, 34, 46], [q.x - 13, 3.2, 17], k), mix3([0, 3, -4], [q.x + 5, 3.8, -1], k), 0, 52); } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d1-panama/vo.wav" worlds={worlds} shots={shots} flashes={[a(32)]} keywords={["seedhi", "Panama", "chhabbees", "meter", "dibbe", "band", "pump", "gurutvakarshan", "chadha", "jheel", "ulti", "Bharat"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(7)} /><Sfx name="riser" at={a(17)} volume={0.35} /><Sfx name="clang" at={a(19)} volume={0.35} /><Sfx name="whoosh" at={a(22)} /><Sfx name="boom" at={a(32)} /><Sfx name="clang" at={a(32)} volume={0.35} /><Sfx name="whoosh" at={a(35)} /><Sfx name="dhol" at={a(41)} /><Sfx name="riser" at={a(44)} volume={0.35} /><Sfx name="dhol" at={a(49)} /><Sfx name="whoosh" at={a(50)} /><Sfx name="dhol" at={a(52)} /><Sfx name="whoosh" at={a(53)} /><Sfx name="dhol" at={a(54)} /><Sfx name="boom" at={a(57)} volume={0.6} /><Sfx name="whoosh" at={a(59)} /><Sfx name="whoosh" at={a(64)} />
    </>}>
    <Big from={0} to={a(7)} text="Jahaaz *seedhi*|chadhega?" size={112} />
    <Big from={a(7)} to={a(12)} text="Panama: *roz!*" size={116} />
    <Big from={a(24)} to={a(30)} text="Bada *dibba*" size={108} />
    <Big from={a(31)} to={a(33)} text="Gate *BAND!*" size={122} color="#ff6a4a" />
    <Big from={a(39)} to={a(44)} text="Pump? *ZERO*" size={120} />
    <Big from={a(44)} to={a(50)} text="Paani upar =|*jahaaz upar*" size={108} />
    <Big from={a(50)} to={a(53)} text="*Seedhi 2*" size={124} />
    <Big from={a(53)} to={a(56) - 3} text="*Seedhi 3*" size={124} />
    <Big from={a(56) - 3} to={a(59)} text="*26 m* upar!" size={124} />
    <Big from={a(59)} to={a(64)} text="Ab *neeche*" size={112} />
    <Big from={a(64)} to={END} text="Bharat mein|*kahan bane?*" size={112} />
  </WorldReel>
);
