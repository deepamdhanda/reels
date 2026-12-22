// 3D story reel: why Abhimanyu could enter the Chakravyuh but not leave. No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, chariotGeo, clamp, crowd, elephantGeo, flag, ground, lerp, mesh, mix3, path3, person, puffs, ramp, rng, rockGeo, smooth, soldierGeo, stage, THREE, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/3d1-chakravyuh/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 36);
const END = durationInFrames;

const RINGS = [9.4, 12, 14.6, 17.2, 19.8, 22.5];
const GAP = (k: number) => Math.sin(k * 1.35) * 0.34; // where ring k opens (angle from +z)
const polar = (r: number, an: number): V3 => [Math.sin(an) * r, 0, Math.cos(an) * r];
const wrap = (x: number) => { let y = (x + Math.PI) % (Math.PI * 2); if (y < 0) y += Math.PI * 2; return y - Math.PI; };
const ROUTE: V3[] = [[1.5, 0, 34], [0, 0, 27], ...RINGS.map((r, k) => polar(r, GAP(k))).reverse(), [0, 0, 2.5], [0, 0, 0]];

const HERO = { cloth: "#fff4d8", armour: "#f0b429", trim: "#c8371f", crown: true, skin: "#c08552", bow: true } as const;
const KAU = { cloth: "#5b1f2b", armour: "#7d2b34", turban: "#3b1220", trim: "#c99a3a", shield: "#3a2230" } as const;
const KAU2 = { cloth: "#6e2a22", armour: "#94402c", turban: "#2a1420", trim: "#c99a3a", shield: "#6b1d24" } as const;

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#5d8fc4", "#f0c489", "#ffdfa6"], fog: ["#eec48d", 45, 150], sun: [-16, 24, 20], sunColor: "#ffe2ae", sunPower: 2.9, ambient: "#ffe9cf", groundLight: "#9a6a42", ambientPower: 1.45, shadow: 32 });
    S.add(ground(260, 260, 70, ["#d8a765", "#d29f5c", "#dcae6e", "#cb9753"], { bump: 0.16, height: (x, z) => Math.max(0, Math.hypot(x, z) - 60) * 0.11 * (0.6 + 0.6 * Math.sin(x * 0.07) * Math.cos(z * 0.06)) }));
    const r = rng(4);
    for (let i = 0; i < 46; i++) { const d = 42 + r() * 55, an = r() * 6.28; const m = i % 3 ? mesh(treeGeo(i, "#7d8f3a")) : mesh(rockGeo(i, "#a7835a")); S.add(put(m, [Math.sin(an) * d, 0, Math.cos(an) * d], an, 0.9 + r() * 1.1)); }
    const geoA = soldierGeo(KAU), geoB = soldierGeo(KAU2);
    const rings = RINGS.map((R, k) => { const n = Math.round((2 * Math.PI * R) / 1.05), c = crowd(k % 2 ? geoB : geoA, n); S.add(c.mesh); return { R, k, n, c }; });
    // open: how wide each gap is (metres / 2); fall: soldiers near the breaking chariot are thrown back
    const setRings = (time: number, open: (k: number) => number, speed = 0.07, face = 0) => {
      for (const { R, k, n, c } of rings) {
        const g = GAP(k), half = open(k) / R, dir = k % 2 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const raw = (i / n) * Math.PI * 2 + time * speed * dir * (10 / R) * 1.6;
          const d = wrap(raw - g), an = g + Math.sign(d) * (half + (Math.PI - half) * (Math.abs(d) / Math.PI));
          const bob = Math.abs(Math.sin(time * 6 + i * 1.7)) * 0.05 * (speed ? 1 : 0.3);
          c.set(i, Math.sin(an) * R, bob, Math.cos(an) * R, an + face + Math.sin(i * 12.9) * 0.12, 0.97 + 0.08 * Math.sin(i * 7.7));
        }
      }
    };
    const flags = RINGS.flatMap((R, k) => [0.9, 2.4, 3.9, 5.4].map((o) => { const f = flag(1.5, 0.85, k % 2 ? "#b3261e" : "#4a1626", 4.4); S.add(f.group); return { f, R: R + 0.6, o: o + k * 0.5, dir: k % 2 ? 1 : -1 }; }));
    const heroCar = new THREE.Group(); heroCar.add(mesh(chariotGeo("#f2e3bd", "#ff8a1f", HERO))); S.add(heroCar);
    const heroFlag = flag(1.6, 0.9, "#ff8a1f", 4.2); heroFlag.group.position.set(-0.4, 0, -0.6); heroCar.add(heroFlag.group);
    const hero = person(HERO); S.add(hero.group);
    const pandavGeo = chariotGeo("#2f63b5", "#4aa3ff", { cloth: "#e9f0ff", armour: "#3e7ad1", crown: true, trim: "#f2b632" });
    const pandav = [-4.6, -1.6, 1.6, 4.6].map((x, i) => { const m = mesh(pandavGeo); S.add(m); return { m, x, i }; });
    const jay = mesh(elephantGeo("#a3171e", { cloth: "#2a0f16", armour: "#b3261e", crown: true, beard: "#17100d" })); S.add(jay);
    const guard = crowd(geoB, 26); S.add(guard.mesh);
    const mahaGeo = chariotGeo("#5b1f2b", "#b3261e", { cloth: "#2a1420", armour: "#8d2b2b", crown: true, beard: "#1b120e", trim: "#f2b632" }, "#5a4336");
    const maha = Array.from({ length: 6 }, (_, i) => { const m = mesh(mahaGeo); S.add(m); return { m, an: (i / 6) * Math.PI * 2 + 0.5 }; });
    const dust = puffs(26, "#e3b981", { spread: 3, rise: 1.4, size: 0.75, life: 1.5, opacity: 0.6 }); S.add(dust.group);
    const wall = puffs(30, "#e3b981", { spread: 7, rise: 1.6, size: 1.0, life: 1.8, opacity: 0.55, seed: 9 }); S.add(wall.group);
    const route = path3(ROUTE.map(([x, , z]) => [x, 0.5, z] as V3), "#ffd21f", 0.2); S.add(route.group);
    const curve = new THREE.CatmullRomCurve3(ROUTE.map((p) => new THREE.Vector3(...p)));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 40), new THREE.MeshBasicMaterial({ color: "#ff2d1a", transparent: true })); halo.rotation.x = Math.PI / 2; S.add(halo);
    const drive = (p: number) => { const q = clamp(p, 0, 0.999), v = curve.getPointAt(q), d = curve.getTangentAt(q); heroCar.position.copy(v); heroCar.position.y = Math.abs(Math.sin(p * 90)) * 0.06; heroCar.rotation.y = Math.atan2(d.x, d.z); return { v, d }; };
    const reset = () => { for (const o of [heroCar, hero.group, jay, guard.mesh, dust.group, wall.group, route.group, halo]) o.visible = false; pandav.forEach((q) => (q.m.visible = false)); maha.forEach((q) => (q.m.visible = false)); };
    const wave = (time: number) => { heroFlag.tick(time); for (const q of flags) { const an = q.o + time * 0.07 * q.dir * (10 / q.R) * 1.6; q.f.group.position.set(...polar(q.R, an)); q.f.tick(time + q.o); } };
    const setPandav = (z: number) => pandav.forEach((q) => { q.m.visible = true; q.m.position.set(q.x * 1.15, 0, z + Math.abs(q.x) * 0.55); q.m.rotation.y = Math.PI; });
    const setMaha = (r: number, time: number) => maha.forEach((q) => { q.m.visible = true; const an = q.an + time * 0.05; q.m.position.set(...polar(r, an)); q.m.rotation.y = an + Math.PI; });
    return { stage: S, setRings, reset, wave, heroCar, hero, setPandav, jay, guard, setMaha, dust, wall, route, halo, drive };
  },
};

const shut = () => 0.05;
const F = "field";
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(11), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); w.setRings(T, shut, 0.09, Math.PI); w.setMaha(7.5, T); w.hero.group.visible = true; w.hero.group.position.set(0, 0, 0); w.hero.group.scale.setScalar(1.25);
    w.hero.group.rotation.y = Math.sin(s * 1.6) * 0.5; w.hero.idle(T); w.hero.armL.rotation.x = -1.35; w.hero.armR.rotation.x = -0.9 + Math.sin(s * 5) * 0.12; w.stage.follow([0, 0, 0]);
    const q = smooth(p); w.stage.orbit([0, lerp(1.35, 1.2, q), 0], lerp(4.3, 12, q * q), T * 0.05 - 0.02 + Math.sin(p * 3) * 0.1, lerp(0.07, 0.62, q * q), 46);
  } },
  { name: "top", from: a(11), to: a(21), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); w.setRings(T, shut, 0.12); w.hero.group.visible = true; w.setMaha(7.5, T); w.stage.follow([0, 0, 0]);
    const q = smooth(p); w.stage.look(mix3([0, 9, 17], [0.01, 74, 9], q), [0, 0, lerp(-2, 0, q)], q * 0.35, 46);
  } },
  { name: "fill", from: a(21), to: a(30), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); const close = ramp(T, a(27) / 30 - 0.15, a(29) / 30); w.setRings(T, (k: number) => (k === 5 ? lerp(2.9, 0.05, close) : 0.05), 0.2);
    w.wall.group.visible = close > 0.02; w.wall.group.position.set(...polar(RINGS[5], GAP(5))); w.wall.tick(s, Math.sin(Math.PI * clamp(close * 0.9)) + 0.15); w.stage.follow([0, 0, 18]);
    const g = polar(RINGS[5], GAP(5)); w.stage.look([g[0] + lerp(-9, -2.5, p), lerp(6.5, 3.2, p), g[2] + lerp(13, 9, p)], [g[0], 1.1, g[2]], 0, 44);
  } },
  { name: "skill", from: a(30), to: a(37), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); w.setRings(T, shut, 0.09); w.heroCar.visible = true; w.heroCar.position.set(0, 0, 30); w.heroCar.rotation.y = Math.PI; w.stage.follow([0, 0, 26]);
    w.stage.look([lerp(3.8, 2.3, p), lerp(1.5, 2.1, p), lerp(23.5, 25.2, p)], [0, 1.9, 30], 0, 44);
  } },
  { name: "plan", from: a(37), to: a(47), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); const o = ramp(p, 0.15, 0.6); w.setRings(T, (k: number) => 0.05 + 1.9 * clamp(o * 7 - (5 - k)), 0.03); w.heroCar.visible = true; w.heroCar.position.set(1.5, 0, 34); w.heroCar.rotation.y = Math.PI; w.setPandav(42 - ramp(p, 0.6, 1) * 4); w.route.group.visible = true; w.route.tick(ramp(p, 0.1, 0.72)); w.stage.follow([0, 0, 12]);
    w.stage.look(mix3([0, 46, 52], [0, 54, 44], p), [0, 0, 17], 0, 48);
  } },
  { name: "break", from: a(47), to: a(51), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); const q = lerp(0.14, 0.93, p), { v, d } = w.drive(q); const rr = Math.hypot(v.x, v.z); w.heroCar.visible = true; w.setPandav(41);
    w.setRings(T, (k: number) => 0.05 + 2.5 * ramp(RINGS[k] - rr, -5.5, -1.5) , 0.05); w.dust.group.visible = true; w.dust.group.position.set(v.x - d.x * 1.6, 0, v.z - d.z * 1.6); w.dust.tick(s * 1.4); w.stage.follow([v.x, 0, v.z]);
    w.stage.look([v.x - d.x * 8.5 + 1.6, 4.3, v.z - d.z * 8.5], [v.x + d.x * 5, 1.2, v.z + d.z * 5], Math.sin(s * 9) * 0.012, 54);
  } },
  { name: "shut", from: a(51), to: a(63), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); const c = ramp(T, a(53) / 30, a(56) / 30), g = polar(RINGS[5], GAP(5)); w.setRings(T, (k: number) => (k === 5 ? lerp(3.1, 0.9, c) : 0.05), 0.02);
    w.jay.visible = true; w.jay.position.set(g[0] + lerp(-5, 0, c), Math.abs(Math.sin(s * 7)) * 0.07 * (1 - c), g[2] + 1.6); w.jay.rotation.y = lerp(Math.PI / 2, 0, ramp(c, 0.55, 1));
    w.guard.mesh.visible = true; for (let i = 0; i < 26; i++) w.guard.set(i, g[0] + (i % 13 - 6) * 1.0 + (i % 13 < 6 ? -1.3 : 1.3) * (1 - c * 0.35), 0, g[2] + 1.2 + Math.floor(i / 13) * 1.0, 0, c > 0.02 ? c : 0.001);
    w.setPandav(lerp(44, 33.5, ramp(p, 0.1, 0.72))); w.wall.group.visible = c > 0.05; w.wall.group.position.set(g[0], 0, g[2] + 2.5); w.wall.tick(s, (1 - ramp(p, 0.55, 0.95)) * c); w.stage.follow([0, 0, 28]);
    const q = ramp(T, a(57) / 30, a(60) / 30); w.stage.look(mix3([g[0] + 5.5, 2.6, g[2] + 11], [11, 8.5, 48], q), mix3([g[0], 2.2, g[2]], [0, 1.0, 28], q), 0, 46);
    const h = w.jay.position; return [{ text: "Jayadratha", at: [h.x, 5.1, h.z], show: ramp(p, 0.02, 0.08) * (1 - q), color: "#ff8f7a" }, { text: "Pandav", at: [3.5, 4.8, 33], show: q, color: "#9cd0ff" }];
  } },
  { name: "alone", from: a(63), to: a(73), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); w.setRings(T, shut, 0.08, Math.PI); w.setMaha(lerp(9.0, 6.4, ramp(p, 0.45, 0.95)), T); w.hero.group.visible = true; w.hero.group.position.set(0, 0, 0); w.hero.group.scale.setScalar(1.25); w.hero.group.rotation.y = T * 0.05 + 1.027 + Math.sin(s * 1.5) * 0.55; w.hero.idle(T); w.hero.armL.rotation.x = -1.4; w.hero.armR.rotation.x = -1.0 + Math.sin(s * 6) * 0.15; w.stage.follow([0, 0, 0]);
    w.stage.orbit([0, 1.3, 0], lerp(5.2, 11, smooth(p)), T * 0.05 + 1.027 + lerp(-0.12, 0.1, p), lerp(0.1, 0.62, p * p), 46); return [{ text: "Abhimanyu, 16 saal", at: [0, 2.95, 0], show: ramp(p, 0.08, 0.16), color: "#ffe08a", size: 44 }];
  } },
  { name: "trap", from: a(73), to: a(81), world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); const c = ramp(T, a(77) / 30 - 0.1, a(79) / 30), g = polar(RINGS[5], GAP(5)); w.setRings(T, (k: number) => (k === 5 ? lerp(3.4, 0.05, c) : 0.05), 0.05); w.hero.group.visible = true; w.setMaha(7.5, T); w.setPandav(35); w.stage.follow([0, 0, 12]);
    w.halo.visible = true; w.halo.position.set(g[0], 0.6, g[2]); w.halo.scale.setScalar(1.15 + Math.sin(s * 9) * 0.12); w.stage.look(mix3([0, 58, 38], [g[0], 24, g[2] + 19], smooth(p)), mix3([0, 0, 13], [g[0], 0, g[2] + 1], smooth(p)), 0, 46);
  } },
  { name: "ask", from: a(81), to: END, world: F, draw: (w, s, p, T) => {
    w.reset(); w.wave(T); w.setRings(T, shut, 0.09, Math.PI); w.setMaha(7.5, T); w.hero.group.visible = true; w.hero.group.position.set(0, 0, 0); w.hero.group.scale.setScalar(1.25); w.hero.group.rotation.y = T * 0.05 - 0.02 + (1 - smooth(p)) * 0.8; w.hero.idle(T); w.hero.armL.rotation.x = -1.35; w.hero.armR.rotation.x = -0.9; w.stage.follow([0, 0, 0]);
    const q = smooth(p); w.stage.orbit([0, lerp(1.2, 1.35, q), 0], lerp(12, 4.3, q), T * 0.05 - 0.02 + (1 - q) * 0.1, lerp(0.62, 0.07, q), 46);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/3d1-chakravyuh/vo.wav" worlds={worlds} shots={shots} flashes={[a(49), a(55)]} keywords={["Chakravyuh", "Abhimanyu", "ghere", "sirf", "daraar", "Jayadratha", "akela", "maharathi", "band"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.35} /><Sfx name="whoosh" at={a(11)} /><Sfx name="dhol" at={a(14)} /><Sfx name="dhol" at={a(17)} /><Sfx name="clang" at={a(28)} volume={0.4} /><Sfx name="riser" at={a(44)} /><Sfx name="whoosh" at={a(47)} /><Sfx name="boom" at={a(49)} /><Sfx name="clang" at={a(50)} volume={0.35} /><Sfx name="boom" at={a(55)} /><Sfx name="clang" at={a(59)} volume={0.35} /><Sfx name="dhol" at={a(68)} /><Sfx name="dhol" at={a(70)} /><Sfx name="dhol" at={a(72)} /><Sfx name="boom" at={a(79)} volume={0.6} /><Sfx name="whoosh" at={a(81)} />
    </>}>
    <Big from={0} to={a(11)} text="Andar gaya…|*nikla kyun nahi?*" size={100} />
    <Big from={a(11)} to={a(21)} text="*CHAKRAVYUH*" size={122} />
    <Big from={a(26)} to={a(30)} text="Jagah *turant* bandh" size={86} />
    <Big from={a(32)} to={a(37)} text="Sirf *andar* jaana|aata tha" size={92} />
    <Big from={a(37)} to={a(47)} text="Plan: *daraar* banao" size={88} />
    <Big from={a(54)} to={a(58)} text="*DARAAR BAND!*" size={112} color="#ff5a3c" />
    <Big from={a(74)} to={a(81)} text="Asli jaal =|*band hui daraar*" size={96} color="#ff6a4a" />
    <Big from={a(81)} to={END} text="Tum *akele*|andar jaate?" size={106} />
  </WorldReel>
);
