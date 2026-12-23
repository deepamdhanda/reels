// 3D number quiz: how many warriors were left after the 18-day war (Ashwatthama's count, Sauptika Parva). No deity is shown:
// Krishna is only a peacock feather on a stand.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, crowd, cyl, fire, flag, glow, ground, lerp, mesh, miniSoldier, mix3, P, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, torus, treeGeo, type Look, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q17-kitne-bache/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.57);
export const durationInFrames = t.duration(1.1, 32);
const END = durationInFrames;

const SOIL = ["#c9a466", "#c29c5e", "#d0ad70", "#b99356"];
const BLUE: Look = { cloth: "#efe3c6", armour: "#2f63b5", turban: "#9cd0ff", shield: "#1f4480" };
const RED: Look = { cloth: "#efe3c6", armour: "#b3262a", turban: "#f2b632", shield: "#6a1c1f" };

// ---------- the field ----------
const N = 900;
const home = (seed: number, side: number) => { const r = rng(seed); return Array.from({ length: N }, (_, i) => { const col = i % 30, row = Math.floor(i / 30); return { x: (col - 14.5) * 0.85 + (r() - 0.5) * 0.3, z: side * (4.5 + row * 0.95 + (r() - 0.5) * 0.3), fall: r() }; }); };
const PB = home(3, 1), PR = home(9, -1);

const PRINCE: Look = { cloth: "#f4ead2", armour: "#7b4a9e", trim: "#f2b632", crown: true };
const SPOT: V3[] = [[-0.95, 0, 1.9], [0.05, 0, -0.1], [1.0, 0, -2.2]];

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#2f6cb0", "#9cc6e6", "#ffe2a8"], fog: ["#ecd2a0", 45, 150], sun: [-16, 26, 18], sunColor: "#fff0c8", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 24 });
    S.add(ground(400, 400, 80, SOIL, { bump: 0.08 }));
    const r = rng(2); for (let i = 0; i < 46; i++) { const h = mesh([P(new THREE.ConeGeometry(14 + r() * 18, 9 + r() * 14, 6), i % 2 ? "#9a8f63" : "#ab9d70")], { shadow: false }); const an = r() * 6.28; S.add(put(h, [Math.sin(an) * 130, -1, Math.cos(an) * 130], an)); }
    const armies = ([[PB, BLUE, Math.PI], [PR, RED, 0]] as const).map(([list, look, ry]) => {
      const men = crowd(soldierGeo(look), N, false), spears = crowd(mesh([P(cyl(0.025, 0.025, 1.9, 4), "#6b4423", [0, 0.85, 0]), P(new THREE.ConeGeometry(0.06, 0.24, 4), "#e8eef2", [0, 1.9, 0])]).geometry, N, false); S.add(men.mesh, spears.mesh);
      return { list, men, spears, ry };
    });
    const flags = ([[-6, 9, "#4aa3ff"], [6, 13, "#4aa3ff"], [-6, -9, "#d2263b"], [6, -13, "#d2263b"]] as const).map(([x, z, c]) => { const f = flag(2.6, 1.6, c, 5.4); f.group.position.set(x, 0, z); S.add(f.group); return f; });
    const dust = puffs(26, "#e8cd95", { spread: 12, rise: 3, size: 1.5, life: 2.6, opacity: 0.4 }); S.add(dust.group);
    /** fallen = share of each army that is gone (their spears stay, planted). */
    const army = (fallen: number, T: number, on = true) => {
      armies.forEach(({ list, men, spears, ry }) => { men.mesh.visible = spears.mesh.visible = on; if (!on) return; list.forEach((m, i) => { const gone = m.fall < fallen; men.set(i, m.x, Math.abs(Math.sin(T * 4 + i)) * 0.04, m.z, ry, gone ? 0.0001 : 1); spears.set(i, m.x, 0, m.z, i, gone && i % 3 === 0 ? 1 : 0.0001, Math.sin(i * 7) * 0.3); }); });
      flags.forEach((f) => { f.group.visible = on; f.tick(T); });
    };
    // the three guesses: 10, 1,000 and "a lakh" (a drawing, not a count)
    const ten = crowd(soldierGeo({ ...BLUE, armour: "#d9822b", turban: "#a83224" }), 10), thou = crowd(miniSoldier("#2f63b5", "#9cd0ff"), 200, false), lakh = crowd(miniSoldier("#b3262a", "#f2b632"), 1600, false); S.add(ten.mesh, thou.mesh, lakh.mesh);
    for (let i = 0; i < 200; i++) thou.set(i, ((i % 20) - 9.5) * 0.3, 0, -3 - Math.floor(i / 20) * 0.45);
    for (let i = 0; i < 1600; i++) lakh.set(i, ((i % 50) - 24.5) * 0.42, 0, -13 - Math.floor(i / 50) * 0.7);
    const guesses = (on: boolean, T: number) => { ten.mesh.visible = thou.mesh.visible = lakh.mesh.visible = on; if (on) for (let i = 0; i < 10; i++) ten.set(i, ((i % 5) - 2) * 0.62, Math.abs(Math.sin(T * 5 + i * 2)) * 0.05, 3 - Math.floor(i / 5) * 0.9); };
    // three sons of Dhritarashtra, drawn exactly alike
    const princes = SPOT.map((p) => { const h = person(PRINCE); put(h.group, p); S.add(h.group); const ring = mesh([P(torus(0.55, 0.06, 22, 6), "#ffd35c", [0, 0.08, 0], [Math.PI / 2, 0, 0])], { shadow: false }); put(ring, p); S.add(ring); return { h, ring }; });
    const trio = (on: boolean, T: number, lit: number[]) => princes.forEach(({ h, ring }, i) => { h.group.visible = on; ring.visible = on && lit[i] > 0.05; ring.scale.setScalar(Math.max(0.001, lit[i] * (1 + Math.sin(T * 6 + i) * 0.04))); h.idle(T + i); });
    const light = (k: number) => { S.sun.intensity = 2.7 * k; S.hemi.intensity = 1.5 * (0.45 + 0.55 * k); };
    return { stage: S, army, guesses, trio, dust, light };
  },

  night: () => {
    const S = stage({ sky: ["#101a45", "#31336e", "#8a4f6e"], fog: ["#3d3360", 30, 90], sun: [-12, 20, 16], sunColor: "#c4d2ff", sunPower: 2.1, ambient: "#cbd2ff", groundLight: "#7a5238", ambientPower: 1.7, shadow: 18 });
    S.add(ground(220, 220, 70, ["#8a6a4c", "#7e6046", "#94735a"], { bump: 0.1 }));
    const r = rng(6);
    for (let i = 0; i < 160; i++) { const s = new THREE.Mesh(ball(0.12 + r() * 0.12, 0), glow("#fff3c0")); s.position.set((r() - 0.5) * 120, 8 + r() * 45, -45 - r() * 30); S.add(s); }
    const moon = new THREE.Mesh(ball(2.4, 2), glow("#fdf3d0")); moon.position.set(-9, 17, -50); S.add(moon);
    for (let i = 0; i < 240; i++) { const x = (r() - 0.5) * 70, z = -52 + r() * 60; if (Math.abs(x) < 4 && z > -12) continue; S.add(put(mesh([P(cyl(0.025, 0.025, 1.8, 4), "#5a3a22", [0, 0.8, 0]), P(new THREE.ConeGeometry(0.06, 0.22, 4), "#c9d2da", [0, 1.78, 0])], { shadow: false }), [x, 0, z], r() * 6)); }
    const lamps: { f: ReturnType<typeof fire>; l: THREE.PointLight }[] = [];
    const camp = (x: number, z: number, power = 14) => { const f = fire(12, 0.6, 0.6, 0.9, lamps.length + 2); f.group.position.set(x, 0, z); const l = new THREE.PointLight("#ff8a2a", power, 9, 1.4); l.position.set(x, 1.3, z); S.add(f.group, l); lamps.push({ f, l }); };
    camp(-2.3, 1.4); camp(2.3, -7.5); camp(2.2, 4.2, 10); camp(-22.4, -0.4, 20);
    // far campfires (flames only, no light) so the night is not an empty plain
    const embers = ([[-3.6, -13], [3.2, -16], [-1.6, -21], [5.5, -24], [-6.5, -27], [1.4, -31], [-4.5, -36]] as const).map(([x, z], i) => { const g = fire(10, 1, 1, 1.6, 20 + i); g.group.position.set(x, 0, z); S.add(g.group); return g; });
    const who = (l: Look, p: V3, ry = 0) => { const h = person(l); put(h.group, p, ry); S.add(h.group); return h; };
    // the seven, far side: five Pandavas, Satyaki, and a peacock feather for Krishna
    const P5: Look[] = [{ cloth: "#f4ead2", armour: "#e8dcc0", crown: true, beard: "#2a1a12" }, { cloth: "#8c2f22", armour: "#b3452a", crown: true }, { cloth: "#f3c04a", armour: "#d98a1f", crown: true, bow: true }, { cloth: "#4b8f5a", armour: "#6fb27c", crown: true }, { cloth: "#3f6fb5", armour: "#6a97d6", crown: true }];
    const sevenAt: V3[] = [[-1.0, 0, -5], [0, 0, -5], [1.0, 0, -5], [-0.55, 0, -6.6], [0.55, 0, -6.6], [-0.7, 0, -8.4]];
    const seven = [...P5, { cloth: "#efe3c6", armour: "#2f8f8a", turban: "#e0862a" } as Look].map((l, i) => who(l, sevenAt[i]));
    const feather = new THREE.Group(); {
      feather.add(mesh([P(cyl(0.38, 0.48, 0.55, 10), "#e3aa3a", [0, 0.28, 0]), P(cyl(0.025, 0.03, 1.5, 5), "#f5ecd2", [0, 1.3, 0])]));
      const eye = (rad: number, c: string, z: number, y: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(rad, 20), glow(c)); m.position.set(0, y, z); m.scale.y = 1.35; feather.add(m); };
      eye(0.38, "#2fae6a", 0, 2.1); eye(0.27, "#e8b93c", 0.01, 2.07); eye(0.19, "#14a3b8", 0.02, 2.04); eye(0.1, "#1c2a8a", 0.03, 2.0);
    } feather.position.set(0.75, 0, -8.4); S.add(feather);
    // the three, near side
    const threeAt: V3[] = [[-0.95, 0, 2.2], [0, 0, 2.8], [0.95, 0, 2.2]];
    const three = ([{ cloth: "#f4ead2", top: "#efe3c6", beard: "#e8e4da", hair: "#cfc9bd" }, { cloth: "#efe3c6", armour: "#6a3a8a", helmet: "#8b949c" }, { cloth: "#f4ead2", armour: "#b3261e", turban: "#e0862a", bow: true }] as Look[]).map((l, i) => who(l, threeAt[i]));
    // Ashwatthama reports to Duryodhana (seated, shown with dignity)
    const duryo = who({ cloth: "#8c2f22", armour: "#c98a2c", crown: true, beard: "#1d120c" }, [-24.9, -0.62, 0], 0.6); duryo.legL.rotation.x = duryo.legR.rotation.x = -1.5;
    const ashwa = who({ cloth: "#f4ead2", armour: "#b3261e", turban: "#e0862a", torch: true }, [-23.2, 0, 0.2], -0.8);
    const torch = fire(8, 0.12, 0.12, 0.45, 9); S.add(torch.group);
    S.add(put(mesh([P(cyl(0.05, 0.05, 1.1, 6), "#c9922e", [0, 0.09, 0], [0, 0, Math.PI / 2]), P(ball(0.2, 1), "#e3aa3a", [0.65, 0.19, 0])]), [-24.9, 0, 1.0], 0.4));
    const tick = (T: number) => {
      embers.forEach((g, i) => g.tick(T + i * 0.7));
      lamps.forEach(({ f, l }, i) => { f.tick(T + i); l.intensity = (i === 3 ? 20 : 12) * (1 + 0.15 * Math.sin(T * 13 + i)); });
      [...seven, ...three, ashwa].forEach((h, i) => h.idle(T + i)); ashwa.armR.rotation.x = -1.1; feather.rotation.y = Math.sin(T * 1.4) * 0.12;
      ashwa.group.updateMatrixWorld(true); ashwa.hold.localToWorld(torch.group.position.set(0, 0.45, 0)); torch.tick(T);
    };
    /** how many of each group have appeared (fractional while popping) */
    const show = (n7: number, n3: number) => { [...seven.map((h) => h.group), feather].forEach((g, i) => { const k = ramp(n7, i, i + 1); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.001, k)); }); three.forEach((h, i) => { const k = ramp(n3, i, i + 1); h.group.visible = k > 0.01; h.group.scale.setScalar(Math.max(0.001, k)); }); };
    return { stage: S, tick, show };
  },

  house: () => {
    const S = stage({ sky: ["#3a6fb0", "#f0b37a", "#ffe2a8"], fog: ["#eccb9a", 30, 100], sun: [-12, 18, 16], sunColor: "#ffdca8", sunPower: 2.7, ambient: "#fff0d8", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 14 });
    S.add(ground(220, 220, 60, SOIL, { bump: 0.08 }));
    const r = rng(14); for (let i = 0; i < 26; i++) S.add(put(mesh(treeGeo(i, "#4f8a3a")), [(r() < 0.5 ? -1 : 1) * (4 + r() * 16), 0, -4 - r() * 24], r() * 6, 1 + r()));
    S.add(put(mesh([P(box(4.4, 2.6, 2.6), "#d9a066", [0, 1.3, 0]), P(new THREE.ConeGeometry(3.5, 1.7, 4), "#8a4a2a", [0, 3.45, 0], [0, Math.PI / 4, 0]), P(box(1.1, 1.8, 0.1), "#5a2d18", [0, 0.9, 1.32]), P(box(0.7, 0.7, 0.1), "#ffcf6b", [-1.45, 1.5, 1.32]), P(box(0.7, 0.7, 0.1), "#ffcf6b", [1.45, 1.5, 1.32])]), [0, 0, -3]));
    const vidur = person({ cloth: "#f4ead2", top: "#f1e4c8", beard: "#e8e4da", hair: "#cfc9bd", trim: "#c98a2c" }); put(vidur.group, [-0.5, 0, 0.6], 0.15); S.add(vidur.group);
    // a simple meal laid on a low table
    S.add(put(mesh([P(box(1.1, 0.35, 0.8), "#7a4a22", [0, 0.18, 0]), P(cyl(0.36, 0.36, 0.05, 18), "#e8c15a", [0, 0.39, 0]), P(ball(0.12, 1), "#fff6df", [-0.1, 0.45, 0], [0, 0, 0], [1, 0.6, 1]), P(cyl(0.08, 0.06, 0.09, 8), "#c9922e", [0.16, 0.46, -0.08]), P(cyl(0.08, 0.06, 0.09, 8), "#c9922e", [0.13, 0.46, 0.14])]), [0.75, 0, 1.2]));
    return { stage: S, vidur };
  },
};

const still = (w: any, T: number) => { w.tick(T); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "field", draw: (w, s, p, T) => {
    w.light(1); w.army(0, T); w.guesses(false, T); w.trio(false, T, [0, 0, 0]); w.dust.group.visible = true; w.dust.group.position.set(0, 0, 0); w.dust.tick(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([5, 11, 26], [1, 20, 36], smooth(p)), mix3([0, 1, -1], [0, 0, -2], p), 0, 50);
  } },
  { name: "guess", from: a(7), to: a(11), world: "field", draw: (w, s, p, T) => {
    w.light(1); w.army(0, T, false); w.guesses(true, T); w.trio(false, T, [0, 0, 0]); w.dust.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.6, 8.6, 14.5], [1.2, 9.6, 15.5], smooth(p)), [0, 0, -5], 0, 46);
    const f = T * 30;
    return [{ text: "A) 10", at: [0, 2.3, 2.6], show: ramp(f, a(7) - 3, a(7) + 4), size: 64, color: "#ffe08a" }, { text: "B) 1,000", at: [0, 2.0, -5], show: ramp(f, a(8) - 3, a(8) + 4), size: 64, color: "#9cd0ff" }, { text: "C) 1,00,000", at: [0, 0.5, -13], show: ramp(f, a(10) - 4, a(10) + 3), size: 64, color: "#ff9a8a" }];
  } },
  { name: "days", from: a(11), to: a(14), world: "field", draw: (w, s, p, T) => {
    const q = ramp(p, 0, 0.95); w.light(lerp(1, 0.42, q)); w.army(q * 0.995, T); w.guesses(false, T); w.trio(false, T, [0, 0, 0]); w.dust.group.visible = q < 0.7; w.dust.group.position.set(0, 0, 0); w.dust.tick(T, 1 - q);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-14, 15, 24], [-6, 9, 18], p), [0, 0, -1], 0, 50);
  } },
  { name: "night", from: a(14), to: a(18), world: "night", draw: (w, s, p, T) => {
    w.show(0, 0); still(w, T); w.stage.follow([0, 0, -4]); w.stage.look(mix3([0.5, 2.2, 10], [0, 4.2, 12], smooth(p)), mix3([0, 3.6, -14], [0, 3.0, -14], p), 0, 54);
  } },
  { name: "report", from: a(18), to: a(23), world: "night", draw: (w, s, p, T) => {
    w.show(0, 0); still(w, T); w.stage.follow([-24, 0, 0]); w.stage.look(mix3([-22.6, 2.1, 6.4], [-24.4, 1.9, 5.8], smooth(p)), [-24.05, 1.05, 0], 0, 46);
    return [{ text: "Ashwatthama", at: [-23.2, 2.35, 0.2], size: 46, color: "#ffe08a" }, { text: "Duryodhan", at: [-25.0, 1.55, 0], size: 46 }];
  } },
  { name: "count", from: a(23), to: a(29), world: "night", draw: (w, s, p, T) => {
    const f = T * 30, k = ramp(f, a(26) - 4, a(26) + 9); w.show(ramp(f, a(23) - 6, a(25) + 4) * 7, k * 3); still(w, T);
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([2.2, 6.4, 11], [-1.2, 6.8, 11.5], smooth(p)), [0, 0.6, -2.4], 0, 50);
    return [{ text: "Udhar: 7", at: [0, 3.3, -6.6], show: ramp(f, a(23), a(23) + 8), size: 62, color: "#9cd0ff" }, { text: "Idhar: 3", at: [0, 2.5, 2.8], show: k, size: 62, color: "#ff9a8a" }];
  } },
  { name: "seven", from: a(29), to: a(33), world: "night", draw: (w, s, p, T) => {
    const f = T * 30, n = ramp(f, a(29) - 6, a(30) + 4) * 5 + ramp(f, a(31) - 3, a(31) + 6) + ramp(f, a(32) - 3, a(32) + 6); w.show(n, 0); still(w, T);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([-1.6, 4.4, 2.6], [1.2, 4.0, 2.0], smooth(p)), [0, 1.3, -6.6], 0, 48);
    return [{ text: "5 Pandav", at: [-0.6, 0.35, -4.6], show: ramp(f, a(29), a(29) + 8), size: 52, color: "#9cd0ff" }, { text: "Satyaki", at: [-1.0, 2.6, -8.4], show: ramp(f, a(31), a(31) + 8), size: 52 }, { text: "Krishna", at: [0.95, 3.0, -8.4], show: ramp(f, a(32), a(32) + 8), size: 52, color: "#ffe08a" }];
  } },
  { name: "three", from: a(33), to: a(37), world: "night", draw: (w, s, p, T) => {
    const f = T * 30, on = [a(34), a(35), a(36)].map((x) => ramp(f, x - 5, x + 5)); w.show(0, on[0] + on[1] + on[2]); still(w, T);
    w.stage.follow([0, 0, 2]); w.stage.look(mix3([1.4, 2.4, 9.2], [-1.0, 2.2, 8.4], smooth(p)), [0, 1.15, 2.4], 0, 46);
    return [{ text: "Kripa", at: [-0.95, 2.3, 2.2], show: on[0], size: 48 }, { text: "Kritavarma", at: [0, 0.15, 2.9], show: on[1], size: 48 }, { text: "Ashwatthama", at: [0.8, 2.5, 2.2], show: on[2], size: 48, color: "#ffe08a" }];
  } },
  { name: "ten", from: a(37), to: a(39), world: "night", draw: (w, s, p, T) => {
    w.show(7, 3); still(w, T); w.stage.follow([0, 0, -2]); w.stage.look(mix3([0, 10, 10.5], [0, 8.4, 10], smooth(p)), [0, 0, -2.2], 0, 50);
    return [{ text: "7", at: [-1.9, 1.2, -6.4], size: 88, color: "#9cd0ff" }, { text: "+ 3", at: [-1.9, 1.2, 2.4], size: 88, color: "#ff9a8a" }];
  } },
  { name: "answer", from: a(39), to: a(43), world: "house", draw: (w, s, p, T) => {
    w.vidur.idle(T); w.vidur.armL.rotation.x = -0.5; w.vidur.armR.rotation.x = -0.9 * ramp(s, 0.2, 0.8);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 2.4, 8], [0.6, 2.0, 6.4], smooth(p)), [0, 1.5, 0], 0, 48);
    return [{ text: "Vidur", at: [-0.5, 2.35, 0.6], show: ramp(s, 0.3, 0.6), size: 58, color: "#ffe08a" }];
  } },
  { name: "ask", from: a(43), to: END, world: "field", draw: (w, s, p, T) => {
    const f = T * 30, lit = [a(53), a(54), a(56)].map((x) => ramp(f, x - 4, x + 5));
    w.light(1); w.army(0, T); w.guesses(false, T); w.trio(true, T, lit); w.dust.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 4.6, 9.2], [0.7, 4.3, 8.6], smooth(p)), [0, 0.95, -0.2], 0, 48);
    return (["A) Vikarn", "B) Yuyutsu", "C) Dushasan"] as const).map((text, i) => ({ text, at: [SPOT[i][0], 2.3, SPOT[i][2]] as V3, show: lit[i], size: 60, color: "#ffe08a" }));
  } },
];

const Day: React.FC = () => { const f = useCurrentFrame(); if (f < a(11) || f >= a(14)) return null; const d = Math.min(18, 1 + Math.floor(17 * ramp(f, a(11), a(11) + (a(14) - a(11)) * 0.9))); return <Big from={a(11)} to={a(14)} text={`Din *${d}*`} size={128} />; };

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q17-kitne-bache/vo.wav" worlds={worlds} shots={shots} flashes={[a(37), a(39)]} keywords={["Atharah", "Akshauhini", "bache", "Das", "saat", "teen", "Krishna", "Vidur", "Dhritarashtra"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} />{[7, 8, 10].map((n) => <Sfx key={n} name="tick" at={a(n)} />)}<Sfx name="whoosh" at={a(11)} /><Sfx name="riser" at={a(11)} volume={0.4} /><Sfx name="whoosh" at={a(18)} /><Sfx name="dhol" at={a(23)} /><Sfx name="dhol" at={a(26)} /><Sfx name="whoosh" at={a(29)} /><Sfx name="whoosh" at={a(33)} /><Sfx name="boom" at={a(37)} /><Sfx name="shankh" at={a(39)} volume={0.3} /><Sfx name="whoosh" at={a(43)} />{[53, 54, 56].map((n) => <Sfx key={`o${n}`} name="tick" at={a(n)} />)}
    </>}>
    <Big from={0} to={a(7)} text="18 Akshauhini…|*Bache kitne?*" size={108} />
    <Big from={a(7)} to={a(11)} text="Aapka *guess?*" size={108} />
    <Day />
    <Big from={a(14)} to={a(18)} text="Aakhiri *raat*" size={116} />
    <Big from={a(18)} to={a(23)} text="Aakhiri *ginti*" />
    <Big from={a(23)} to={a(29)} text="*Sirf…*" size={120} />
    <Big from={a(29)} to={a(33)} text="Udhar *7*" size={116} />
    <Big from={a(33)} to={a(37)} text="Idhar *3*" size={116} />
    <Big from={a(37)} to={a(39)} text="Kul *10!*" size={150} />
    <Big from={a(39)} to={a(43)} text="Kal ka jawab:|*Vidur!*" size={104} />
    <Big from={a(43)} to={END} text="Pandavon ki taraf|*kaun lada?*" size={96} />
  </WorldReel>
);
