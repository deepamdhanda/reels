// 3D quiz: why did the Pandavas' uncle Shalya fight for the Kauravas? (Udyoga Parva, Section VIII). No deity is shown.
// Pavilions, food, clothes, faces and the number of soldiers are an artist's drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, crowd, cyl, flag, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, smooth, soldierGeo, stage, THREE, torus, treeGeo, type Look, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q18-shalya-ki-daawat/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.47);
export const durationInFrames = t.duration(0.8, 30);
const END = durationInFrames;

const SHALYA: Look = { cloth: "#f4ead2", armour: "#2f8f5a", trim: "#f2b632", crown: true, beard: "#4a2e1e" };
const DURYO: Look = { cloth: "#8c2f22", armour: "#c98a2c", crown: true, beard: "#1d120c" };
const MEN: Look = { cloth: "#efe3c6", armour: "#2f8f5a", turban: "#f2b632", shield: "#1f5a3a" };
const N = 240;

const thali = (x: number, z: number) => [
  P(cyl(0.32, 0.32, 0.04, 16), "#f2c14e", [x, 0.82, z]), P(ball(0.11, 1), "#fff6df", [x, 0.88, z], [0, 0, 0], [1, 0.6, 1]),
  ...[0, 1, 2, 3, 4].map((i) => P(ball(0.065, 1), ["#e0862a", "#c9452f", "#7cb342", "#f7d046", "#b9653a"][i], [x + Math.sin(i * 1.26) * 0.21, 0.89, z + Math.cos(i * 1.26) * 0.21])),
];
const table = () => mesh([
  P(box(2.0, 0.14, 1.0), "#8a4a22", [0, 0.72, 0]), P(box(2.05, 0.06, 1.05), "#c9302c", [0, 0.78, 0]),
  ...[[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].map(([x, z]) => P(box(0.12, 0.7, 0.12), "#6b3a18", [x, 0.35, z])),
  ...thali(-0.62, 0.05), ...thali(0.1, 0.12), ...thali(0.66, -0.12),
  P(ball(0.22, 1), "#b5562a", [-0.2, 1.0, -0.3]), P(cyl(0.08, 0.1, 0.18, 8), "#b5562a", [-0.2, 1.2, -0.3]),
  ...[0, 1, 2, 3, 4, 5].map((i) => P(ball(0.09, 1), "#f5a623", [0.42 + (i % 3) * 0.14 - (i > 2 ? -0.07 : 0), 0.88 + (i > 2 ? 0.12 : 0), 0.32])),
]);
const pavilion = (c: string) => mesh([
  ...[[-1.2, -1.1], [1.2, -1.1], [-1.2, 1.1], [1.2, 1.1]].map(([x, z]) => P(cyl(0.08, 0.09, 2.4, 6), "#d9a02b", [x, 1.2, z])),
  P(new THREE.ConeGeometry(2.0, 1.2, 4), c, [0, 3.0, 0], [0, Math.PI / 4, 0]), P(box(2.75, 0.22, 2.55), "#f2b632", [0, 2.4, 0]), P(ball(0.16, 1), "#ffd35c", [0, 3.68, 0]),
  ...[-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].flatMap((x, i) => [P(ball(0.11, 0), i % 2 ? "#ff8a1f" : "#ffd35c", [x, 2.2 - Math.sin((i / 6) * Math.PI) * 0.18, 1.22])]),
]);

const worlds: Worlds = {
  road: () => {
    const S = stage({ sky: ["#2a69b0", "#8fc4ea", "#ffe0a0"], fog: ["#eed4a0", 36, 130], sun: [-12, 22, -14], sunColor: "#ffedc0", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.55, shadow: 20 });
    S.add(ground(260, 260, 70, ["#b7b866", "#a9ad5c", "#c2bd70"], { bump: 0.08 }));
    const road = mesh([P(box(4.6, 0.04, 160), "#d9ad72", [0, 0.04, -30])], { shadow: false }); S.add(road);
    const r = rng(5); for (let i = 0; i < 60; i++) S.add(put(mesh(treeGeo(i)), [(i % 2 ? 1 : -1) * (7.5 + r() * 24), 0, -55 + r() * 75], r() * 6, 0.9 + r()));
    const men = crowd(soldierGeo(MEN), N, false); S.add(men.mesh);
    const hero = person(SHALYA); S.add(hero.group);
    const banners = [-1.9, 1.9].map((x) => { const f = flag(1.4, 0.9, "#2f9f62", 3.8); f.group.position.set(x, 0, 2.6); S.add(f.group); return f; });
    const reds = ([[9, -3], [11, 1], [10, 5], [13, -7]] as const).map(([x, z]) => { const f = flag(2.8, 1.8, "#d2263b", 5.5); f.group.position.set(x, 0, z); S.add(f.group); return f; });
    const dust = puffs(18, "#e8cd95", { spread: 3, rise: 1.2, size: 0.6, life: 1.8, opacity: 0.45 }); S.add(dust.group);
    const tents = Array.from({ length: 8 }, (_, i) => { const p = pavilion(["#c9302c", "#e0862a", "#8a3b8f", "#c9302c"][i % 4]); p.position.set(i % 2 ? 3.9 : -3.9, 0, -2.5 - Math.floor(i / 2) * 5.5); S.add(p); return p; });
    const tables = Array.from({ length: 4 }, (_, i) => { const tb = table(); tb.position.set(i % 2 ? 2.2 : -2.2, 0, -2 - i * 3.4); tb.rotation.y = i % 2 ? -1.1 : 1.1; S.add(tb); return tb; });
    const duryo = person(DURYO); S.add(duryo.group);
    /** turn 0 = marching up the road, 1 = turned and marching to the red flags. */
    const army = (T: number, march: number, turn = 0) => {
      for (let i = 0; i < N; i++) {
        const col = i % 8, row = Math.floor(i / 8), k = ramp(turn, (row % 10) * 0.03, 0.6 + (row % 10) * 0.03);
        const z = 2.8 + row * 0.95 - (march > 0 ? (T * march) % 0.95 : 0);
        men.set(i, (col - 3.5) * 0.55 + k * 2 + turn * 4, Math.abs(Math.sin(T * 6 + i)) * 0.05 * (march > 0 ? 1 : 0.3), z, lerp(Math.PI, Math.PI / 2, k));
      }
    };
    const scene = (T: number, o: { tents?: number; march?: number; turn?: number; duryo?: number; reds?: boolean; noMen?: boolean; clear?: boolean } = {}) => {
      army(T, o.march ?? 0, o.turn ?? 0); men.mesh.visible = !o.noMen;
      hero.group.visible = true; hero.group.userData.y = 0; put(hero.group, [0, 0, 0], Math.PI); hero.legL.rotation.x = hero.legR.rotation.x = hero.armR.rotation.x = 0; hero.idle(T);
      banners.forEach((f) => { f.group.visible = !o.noMen && !o.clear; f.tick(T); }); reds.forEach((f) => { f.group.visible = !!o.reds; f.tick(T); });
      tents.forEach((p, i) => { const k = ramp(o.tents ?? 0, i * 0.09, i * 0.09 + 0.3); p.visible = k > 0.01 && !(o.clear && i % 2 === 0); p.scale.setScalar(Math.max(0.001, k)); });
      tables.forEach((p, i) => { const k = ramp(o.tents ?? 0, 0.1 + i * 0.16, 0.4 + i * 0.16); p.visible = k > 0.01 && !(o.clear && i % 2 === 0); p.scale.setScalar(Math.max(0.001, k)); });
      duryo.group.visible = (o.duryo ?? 0) > 0.001; duryo.armR.rotation.x = 0;
      const d = o.duryo ?? 0; duryo.group.userData.y = 0; put(duryo.group, [lerp(3.4, 0.45, d), 0, lerp(-2.4, -1.5, d)], lerp(-1.2, -0.2, d)); if (d > 0.01 && d < 0.99) duryo.walk(T * 9); else { duryo.legL.rotation.x = duryo.legR.rotation.x = 0; duryo.idle(T); }
      dust.group.visible = (o.march ?? 0) > 0; dust.group.position.set(0, 0, 3.4); dust.tick(T);
      S.follow([0, 0, 0]);
    };
    return { stage: S, hero, duryo, scene };
  },

  // the three options and the last question, on a warm courtyard
  court: () => {
    const S = stage({ sky: ["#27508f", "#d98a6a", "#ffd79a"], fog: ["#e3b985", 30, 100], sun: [-10, 20, 14], sunColor: "#ffe3b0", sunPower: 2.6, ambient: "#fff0d8", groundLight: "#a07a4a", ambientPower: 1.55, shadow: 16 });
    S.add(ground(220, 220, 70, ["#cf9d62", "#c69458", "#d8a96e"], { bump: 0.06 }));
    const r = rng(8); for (let i = 0; i < 30; i++) S.add(put(mesh(treeGeo(i, "#4f8a3a")), [(r() < 0.5 ? -1 : 1) * (7 + r() * 18), 0, -6 - r() * 30], r() * 6, 1 + r()));
    const ringAt = (p: V3, rad = 1.1) => { const m = mesh([P(torus(rad, 0.07, 30, 6), "#ffd35c", [0, 0.1, 0], [Math.PI / 2, 0, 0])], { shadow: false }); put(m, p); S.add(m); return m; };
    // A) gold  B) feast  C) crossed maces
    const rg = rng(3);
    const gold = mesh(Array.from({ length: 70 }, (_, i) => { const lay = i < 36 ? 0 : i < 58 ? 1 : 2, rad = [0.75, 0.5, 0.25][lay] * Math.sqrt(rg()), an = rg() * 6.28; return P(cyl(0.17, 0.17, 0.07, 12), i % 3 ? "#ffcb3d" : "#f2a81d", [Math.sin(an) * rad, 0.06 + lay * 0.17 + rg() * 0.08, Math.cos(an) * rad], [rg() * 0.5, 0, rg() * 0.5]); }));
    const feast = table();
    const mace = (s: number) => [P(cyl(0.07, 0.07, 1.7, 8), "#7a4a22", [0, 0.85, 0], [0, 0, s * 0.65]), P(ball(0.3, 1), "#8b949c", [-s * 0.55, 1.57, 0]), P(ball(0.11, 0), "#d9a02b", [-s * 0.67, 1.73, 0])];
    const maces = mesh([...mace(1), ...mace(-1)]);
    const items = [gold, feast, maces], spots: V3[] = [[0, 0, -2.7], [0, 0, 0], [0, 0, 2.6]];
    items.forEach((m, i) => { put(m, spots[i]); S.add(m); });
    const itemRings = spots.map((p) => ringAt(p));
    // the last question: Shalya's chariot and three warriors drawn exactly alike
    const car = mesh(chariotGeo("#2f8f5a", "#2f9f62")); put(car, [0.3, 0, -5.6], -0.75, 1.1); S.add(car);
    const hero = person(SHALYA); put(hero.group, [-0.9, 0, -2.6]); S.add(hero.group);
    const reins = mesh([P(cyl(0.02, 0.02, 0.9, 5), "#5a3420", [-0.9, 0.95, -2.25], [1.3, 0, 0])], { shadow: false }); S.add(reins);
    const at3: V3[] = [[-0.8, 0, 2.4], [0.15, 0, 0.5], [1.0, 0, -1.4]];
    const war = at3.map((p) => { const h = person({ cloth: "#f4ead2", armour: "#b3452a", crown: true, bow: true }); put(h.group, p); S.add(h.group); return { h, ring: ringAt(p, 0.5) }; });
    // yesterday's answer: Yuyutsu walks over with a blue flag
    const yu = person({ cloth: "#f4ead2", armour: "#7b4a9e", trim: "#f2b632", crown: true }); S.add(yu.group);
    const yf = flag(1.3, 0.85, "#2f63b5", 3.0); S.add(yf.group);
    const set = (mode: "items" | "yuyu" | "ask", T: number, lit: number[] = [0, 0, 0]) => {
      items.forEach((m, i) => { const k = mode === "items" ? Math.max(0.001, lit[i]) : 0.001; m.visible = mode === "items" && lit[i] > 0.01; m.scale.setScalar(k * [1.35, 1.05, 1.15][i]); itemRings[i].visible = mode === "items" && lit[i] > 0.01; itemRings[i].scale.setScalar(k * (1 + Math.sin(T * 6 + i) * 0.03)); });
      const q = mode === "ask";
      car.visible = hero.group.visible = reins.visible = q; hero.idle(T); hero.armR.rotation.x = hero.armL.rotation.x = -1.1;
      war.forEach(({ h, ring }, i) => { h.group.visible = q; h.idle(T + i); ring.visible = q && lit[i] > 0.05; ring.scale.setScalar(Math.max(0.001, lit[i] * (1 + Math.sin(T * 6 + i) * 0.04))); });
      yu.group.visible = yf.group.visible = mode === "yuyu"; yf.tick(T);
      S.follow([0, 0, 0]);
    };
    return { stage: S, set, yu, yf };
  },
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { march: 0.8, reds: true }); w.hero.walk(T * 7);
    w.stage.look(mix3([1.7, 2.7, -5.6], [-0.4, 2.4, -5.0], smooth(p)), [0, 1.7, 0.6], 0, 48);
    return [{ text: "Shalya: Pandavon ke mama", at: [0, 2.55, 0], size: 46, color: "#ffe08a" }];
  } },
  { name: "options", from: a(8), to: a(12), world: "court", draw: (w, s, p, T) => {
    const f = T * 30, lit = [a(8), a(9), a(11)].map((x, i) => (i === 0 ? 1 : ramp(f, x - 5, x + 4)));
    w.set("items", T, lit); w.stage.look(mix3([0.8, 7.6, 8.8], [-0.5, 7.1, 8.3], smooth(p)), [0, 0.5, 0], 0, 48);
    return [{ text: "A) Sona", at: [0, 1.45, -2.7], size: 60, color: "#ffe08a" }, { text: "B) Daawat", at: [0, 1.75, 0], show: lit[1], size: 60, color: "#ffe08a" }, { text: "C) Dushmani", at: [0, 2.0, 2.6], show: lit[2], size: 60, color: "#ffe08a" }];
  } },
  { name: "march", from: a(12), to: a(22), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { march: 1.1 }); w.hero.walk(T * 7);
    w.stage.look(mix3([7.5, 7.5, -7], [5, 9.5, -10], smooth(p)), mix3([0, 0.6, 4], [0, 0.6, 6], p), 0, 50);
    return [{ text: "Shalya", at: [0, 2.35, 0], size: 50, color: "#ffe08a" }];
  } },
  { name: "tents", from: a(22), to: a(30), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { tents: ramp(p, 0, 0.8) * 1.1, march: 0.6 }); w.hero.walk(T * 6);
    w.stage.look(mix3([0.6, 6.2, 9.5], [-0.4, 4.6, 6.5], smooth(p)), [0, 1.0, -6], 0, 52);
  } },
  { name: "think", from: a(30), to: a(38), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { tents: 1.3, noMen: true }); put(w.hero.group, [0, 0, 0], Math.sin(s * 2.2) * 0.7);
    w.stage.look(mix3([-0.9, 2.6, 5.4], [0.7, 2.4, 4.8], smooth(p)), [0, 1.5, 0], 0, 48);
    return [{ text: "Yudhishthir ne banwaya?", at: [0, 2.45, 0], show: ramp(T * 30, a(34) - 5, a(34) + 4), size: 54 }];
  } },
  { name: "reward", from: a(38), to: a(45), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { tents: 1.3, noMen: true }); w.hero.group.rotation.y = 0; w.hero.armR.rotation.x = -2.6 * ramp(s, 0.1, 0.6); w.hero.group.position.y = Math.abs(Math.sin(s * 5)) * 0.05;
    w.stage.look(mix3([1.4, 1.7, 5.2], [0.4, 2.0, 4.4], smooth(p)), [0, 1.5, 0], 0, 50);
      } },
  { name: "duryodhan", from: a(45), to: a(55), world: "road", draw: (w, s, p, T) => {
    const f = T * 30, come = ramp(f, a(45), a(47) + 4);
    w.scene(T, { tents: 1.3, duryo: Math.max(0.01, come), clear: true }); w.hero.group.rotation.y = Math.PI - 0.15 * come; w.duryo.armR.rotation.x = -1.3 * ramp(f, a(49), a(49) + 10);
    w.stage.look(mix3([-6.2, 3.0, -3.6], [-5.2, 2.6, -2.8], smooth(p)), [0.3, 1.3, -0.8], 0, 46);
    return [{ text: "Duryodhan", at: [lerp(3.4, 0.45, come), 2.4, lerp(-2.4, -1.5, come)], show: come, size: 52, color: "#ff9a8a" }, { text: "Shalya", at: [0, 0.3, 0], size: 48, color: "#ffe08a" }];
  } },
  { name: "yes", from: a(55), to: a(60), world: "road", draw: (w, s, p, T) => {
    w.scene(T, { turn: ramp(p, 0, 0.95), march: 0, reds: true }); w.hero.group.rotation.y = lerp(Math.PI, Math.PI / 2, ramp(s, 0.1, 0.8)); w.hero.group.position.x = 2.5 * p; w.hero.walk(T * 8);
    w.stage.look(mix3([-7, 7.5, -5], [-5.5, 8, -6], smooth(p)), [3, 0.8, 2.4], 0, 52);
    return [{ text: "Kaurav", at: [9, 2.2, -3], size: 54, color: "#ff9a8a" }];
  } },
  { name: "answer", from: a(60), to: a(62), world: "court", draw: (w, s, p, T) => {
    w.set("items", T, [0, 1, 0]); w.stage.look(mix3([1.2, 3.6, 5.4], [0.2, 3.0, 4.4], smooth(p)), [0, 0.85, 0], 0, 46);
  } },
  { name: "yuyu", from: a(62), to: a(66), world: "court", draw: (w, s, p, T) => {
    w.set("yuyu", T); const x = lerp(-0.9, 0.5, p);
    w.yu.group.userData.y = 0; put(w.yu.group, [x, 0, 0], 0.7); w.yu.walk(T * 8); w.yu.armR.rotation.x = -0.6; w.yf.group.position.set(x + 0.35, 0, 0.1);
    w.stage.look(mix3([0.6, 2.4, 7.2], [0, 2.2, 6.4], smooth(p)), [0.1, 1.7, 0], 0, 48);
  } },
  { name: "ask", from: a(66), to: END, world: "court", draw: (w, s, p, T) => {
    const f = T * 30, lit = [a(74), a(75), a(77)].map((x) => ramp(f, x - 4, x + 5));
    w.set("ask", T, lit);
    w.stage.look(mix3([-1.0, 5.2, 9.0], [0.4, 4.9, 8.4], smooth(p)), [0, 0.9, -0.2], 0, 47);
    return [{ text: "Saarathi: Shalya", at: [-0.9, 2.2, -2.6], size: 42 }, ...(["A) Bheeshm", "B) Karna", "C) Drona"] as const).map((text, i) => ({ text, at: [[-0.8, 2.25, 2.4], [0.15, 2.25, 0.5], [1.0, 2.25, -1.4]][i] as V3, show: lit[i], size: 58, color: "#ffe08a" })), { text: "Jawab kal!", at: [0.75, 0.1, 1.7] as V3, show: ramp(f, a(77) + 3, a(77) + 10), size: 60 }];
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q18-shalya-ki-daawat/vo.wav" worlds={worlds} shots={shots} flashes={[a(47), a(60)]} keywords={["mama", "Sona", "daawat", "dushmani", "Shalya", "Akshauhini", "Duryodhan", "senapati", "haan", "Yuyutsu", "saarathi"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} />{[8, 9, 11].map((n) => <Sfx key={n} name="tick" at={a(n)} />)}<Sfx name="whoosh" at={a(12)} /><Sfx name="dhol" at={a(15)} volume={0.6} /><Sfx name="whoosh" at={a(22)} /><Sfx name="whoosh" at={a(30)} /><Sfx name="riser" at={a(38)} volume={0.35} /><Sfx name="boom" at={a(47)} /><Sfx name="dhol" at={a(55)} /><Sfx name="clang" at={a(60)} volume={0.5} /><Sfx name="whoosh" at={a(62)} /><Sfx name="shankh" at={a(66)} volume={0.25} />{[74, 75, 77].map((n) => <Sfx key={`o${n}`} name="tick" at={a(n)} />)}
    </>}>
    <Big from={0} to={a(8)} text="Mama *Kauravon*|ki taraf kyun?" size={100} />
    <Big from={a(8)} to={a(12)} text="Aapka *guess?*" size={108} />
    <Big from={a(12)} to={a(22)} text="1 *Akshauhini*" size={112} />
    <Big from={a(22)} to={a(30)} text="Raaste mein|*daawat!*" size={108} />
    <Big from={a(30)} to={a(38)} text="Shalya ne|*socha…*" size={108} />
    <Big from={a(38)} to={a(45)} text="Banane wale ko|*inaam!*" size={100} />
    <Big from={a(45)} to={a(50)} text="Saamne…|*Duryodhan!*" size={108} />
    <Big from={a(50)} to={a(55)} text="Mere *senapati*|baniye!" size={104} />
    <Big from={a(55)} to={a(60)} text="Shalya:|*Haan!*" size={124} />
    <Big from={a(60)} to={a(62)} text="Jawab B:|*Daawat!*" size={120} />
    <Big from={a(62)} to={a(66)} text="Kal ka jawab:|*Yuyutsu!*" size={100} />
    <Big from={a(66)} to={END} text="Shalya kiske|*saarathi?*" size={104} />
  </WorldReel>
);
