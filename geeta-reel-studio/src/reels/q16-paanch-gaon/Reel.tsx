// 3D quiz reel: the Pandavas ask for just five villages (Udyoga Parva). No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, clamp, crowd, cyl, flag, ground, join, lerp, mesh, miniSoldier, mix3, P, person, puffs, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q16-paanch-gaon/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.53);
export const durationInFrames = t.duration(2.1, 28);
const END = durationInFrames;

/** A small village: three huts, a well and a tree, about 2 units across. */
const hut = (x: number, z: number, s: number, wall: string, roof: string) => [
  P(cyl(0.36, 0.4, 0.5, 8), wall, [x, 0.25 * s, z], [0, 0, 0], s),
  P(new THREE.ConeGeometry(0.56, 0.52, 8), roof, [x, 0.74 * s, z], [0, 0, 0], s),
  P(box(0.16, 0.28, 0.05), "#4a2a1a", [x, 0.14 * s, z + 0.39 * s], [0, 0, 0], s),
];
const village = () => join([
  ...hut(-0.55, -0.1, 1.15, "#f0d6a6", "#c2452d"), ...hut(0.5, -0.35, 0.95, "#f6e3bd", "#e0902c"), ...hut(0.15, 0.55, 0.8, "#e9c58e", "#a83224"),
  P(cyl(0.16, 0.18, 0.2, 10), "#9a8f86", [-0.5, 0.1, 0.65]), P(cyl(0.1, 0.1, 0.02, 10), "#2aa7c9", [-0.5, 0.21, 0.65]),
  P(cyl(0.06, 0.09, 0.7, 6), "#6f4a2a", [0.85, 0.35, 0.3]), P(ball(0.36, 1), "#4b8f3c", [0.85, 0.95, 0.3]),
]);

const sky = (S: ReturnType<typeof stage>, r: () => number, n: number, min: number) => {
  for (let i = 0; i < n; i++) { const an = r() * 6.28, d = min + r() * 40; S.add(put(mesh(treeGeo(i, "#4d7a3a"), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1 + r())); }
};

/** Where the five villages stand: a zig-zag going back, so all fit a tall picture. */
const FIVE: V3[] = [[-1.45, 0, 3.6], [1.45, 0, 1.5], [-1.45, 0, -0.9], [1.45, 0, -3.5], [-0.5, 0, -6.6]];

const worlds: Worlds = {
  // one village between two armies (the hook)
  stand: () => {
    const S = stage({ sky: ["#1f3a7a", "#8a62a8", "#ffae55"], fog: ["#e0a070", 28, 90], sun: [-9, 14, 12], sunColor: "#ffd9a8", sunPower: 2.6, ambient: "#ffe6cc", groundLight: "#8a5a45", ambientPower: 1.55, shadow: 12 });
    S.add(ground(200, 200, 70, ["#b9a25a", "#a89a50", "#c2ab63", "#9c9a4a"], { bump: 0.05 }));
    sky(S, rng(4), 30, 22);
    S.add(mesh([P(cyl(2.0, 2.2, 0.16, 24), "#7fae48", [0, 0.06, 0]), P(torus(2.1, 0.08, 36, 6), "#ffd35c", [0, 0.16, 0], [Math.PI / 2, 0, 0])]));
    S.add(put(mesh(village()), [0, 0.14, 0], 0, 1.25));
    const armies = [["#c2452d", -1], ["#2f63b5", 1]].map(([c, side]) => { const m = crowd(miniSoldier(c as string), 120, false); S.add(m.mesh); return { m, side: side as number }; });
    const march = (T: number) => armies.forEach(({ m, side }) => { for (let i = 0; i < 120; i++) { const col = i % 15, row = Math.floor(i / 15); m.set(i, side * (2.9 + row * 0.55), Math.abs(Math.sin(T * 5 + i)) * 0.07, 1.2 - col * 0.75, -side * Math.PI / 2, 1); } });
    const flags = [[-3, -3.5, "#ff8a1f"], [3, -3.5, "#4aa3ff"], [-3.4, -9, "#d2263b"], [3.4, -9, "#f2b632"]].map(([x, z, c]) => { const f = flag(1.3, 0.8, c as string, 3.4); f.group.position.set(x as number, 0, z as number); S.add(f.group); return f; });
    const dust = puffs(18, "#eecb98", { spread: 4, rise: 1.6, size: 0.7, life: 2, opacity: 0.4 }); dust.group.position.set(0, 0, -8); S.add(dust.group);
    const tick = (T: number) => { march(T); flags.forEach((f, i) => f.tick(T + i)); dust.tick(T, 1); };
    return { stage: S, tick };
  },
  // the land: a hundred villages, or only five
  land: () => {
    const S = stage({ sky: ["#2a7fc4", "#8cc8ee", "#ffe6b8"], fog: ["#e6d9b4", 45, 130], sun: [-10, 20, 10], sunPower: 2.6, ambientPower: 1.55, shadow: 14 });
    S.add(ground(220, 220, 80, ["#9dbb55", "#8fb04c", "#b0c562", "#a5a84a"], { bump: 0.05 }));
    sky(S, rng(8), 40, 24);
    const many = crowd(village(), 100, false); S.add(many.mesh);
    // ten in the middle first, then fifty, then all hundred
    const spots = Array.from({ length: 100 }, (_, i) => [((i % 10) - 4.5) * 2.3, (Math.floor(i / 10) - 4.5) * 2.5]).sort((u, v) => Math.hypot(u[0] * 1.6, u[1]) - Math.hypot(v[0] * 1.6, v[1]));
    const grid = (n: number) => { spots.forEach(([x, z], i) => many.set(i, x, 0, z - 4, 0, clamp(n - i))); };
    const five = FIVE.map((p) => { const g = new THREE.Group(); g.add(mesh([P(cyl(1.2, 1.35, 0.18, 22), "#7a9c3c", [0, 0.08, 0]), P(torus(1.28, 0.07, 30, 6), "#ffd35c", [0, 0.19, 0], [Math.PI / 2, 0, 0])])); const v = mesh(village()); v.position.y = 0.17; g.add(v); g.position.set(...p); S.add(g); return g; });
    const path = mesh(FIVE.slice(1).flatMap((p, i) => Array.from({ length: 9 }, (_, k) => P(cyl(0.13, 0.13, 0.04, 8), "#f2e2b0", [lerp(FIVE[i][0], p[0], (k + 0.5) / 9), 0.04, lerp(FIVE[i][2], p[2], (k + 0.5) / 9)])))); S.add(path);
    return { stage: S, many, grid, five, path };
  },
  // Hastinapur: the king on a throne, the five brothers, a needle
  court: () => {
    const S = stage({ sky: ["#2b1a55", "#7a3f7a", "#f08a5a"], fog: ["#9a5a70", 30, 90], sun: [-8, 16, 14], sunColor: "#ffd9b0", sunPower: 2.3, ambient: "#ffe0d0", groundLight: "#7a4a50", ambientPower: 1.65, shadow: 12 });
    S.add(ground(120, 120, 40, ["#c2976a", "#b88c62", "#cca274"], { bump: 0.02 }));
    const wall: THREE.BufferGeometry[] = [P(box(18, 5, 1), "#d9a86c", [0, 2.5, -8])];
    for (let i = 0; i < 7; i++) { const x = -6 + i * 2; wall.push(P(box(1.0, 2.4, 0.2), "#3a2450", [x, 2.4, -7.45]), P(ball(0.5, 1), "#3a2450", [x, 3.6, -7.45], [0, 0, 0], [1, 1, 0.2]), P(cyl(0.18, 0.22, 4.2, 8), "#f0cf94", [x + 1, 2.1, -7.3])); }
    for (let i = 0; i < 5; i++) { const x = -6 + i * 3; wall.push(P(ball(0.9, 1), "#e0a52c", [x, 5.3, -8], [0, 0, 0], [1, 1.1, 1]), P(new THREE.ConeGeometry(0.16, 0.8, 6), "#ffd35c", [x, 6.6, -8])); }
    S.add(mesh(wall));

    // throne and king
    const throne = new THREE.Group(); S.add(throne);
    throne.add(mesh([P(box(2.6, 0.5, 2), "#8c3a44", [0, 0.25, 0]), P(box(1.2, 0.5, 0.9), "#f2b632", [0, 0.75, -0.2]), P(box(1.3, 2.0, 0.2), "#f2b632", [0, 1.9, -0.65]), P(box(1.0, 1.7, 0.1), "#a83224", [0, 1.9, -0.52]), P(ball(0.18, 1), "#ffd35c", [-0.65, 3.0, -0.65]), P(ball(0.18, 1), "#ffd35c", [0.65, 3.0, -0.65])]));
    const king = person({ cloth: "#f4ead2", top: "#5a2a8a", crown: true }); throne.add(king.group);

    // five brothers
    const cl = ["#f4ead2", "#c2452d", "#2f63b5", "#3f8f5a", "#e0902c"];
    const bro = cl.map((c, i) => { const p = person({ cloth: "#f4ead2", top: c, turban: cl[(i + 2) % 5], beard: i === 0 ? "#2a1a12" : undefined }); S.add(p.group); return p; });

    // a needle with one crumb of earth on its tip
    const needle = new THREE.Group(); S.add(needle);
    needle.add(mesh([P(cyl(0.11, 0.11, 2.6, 12), "#e8eef4", [0, 2.0, 0]), P(new THREE.ConeGeometry(0.11, 0.9, 12), "#e8eef4", [0, 3.75, 0]), P(torus(0.17, 0.07, 18, 8), "#e8eef4", [0, 0.62, 0], [0, 0, 0], [1, 1.7, 1]), P(cyl(0.9, 1.05, 0.3, 20), "#8c3a44", [0, 0.15, 0])]));
    const crumb = mesh([P(ball(0.13, 0), "#7a4a22", [0, 4.27, 0]), P(ball(0.07, 0), "#4b8f3c", [0, 4.4, 0])]); needle.add(crumb);

    const hide = () => { throne.visible = false; needle.visible = false; bro.forEach((b) => (b.group.visible = false)); };
    return { stage: S, throne, king, bro, needle, hide };
  },
  // a street with three houses and the envoy's chariot (the seat is left empty on purpose)
  street: () => {
    const S = stage({ sky: ["#24397a", "#7d63a8", "#ffae62"], fog: ["#d99a6e", 30, 100], sun: [-9, 15, 13], sunColor: "#ffdcae", sunPower: 2.5, ambient: "#ffe6cc", groundLight: "#8a5a45", ambientPower: 1.65, shadow: 12 });
    S.add(ground(120, 120, 40, ["#c9a170", "#bd9566", "#d2ab7a"], { bump: 0.02 }));
    sky(S, rng(11), 24, 18);
    const house = (p: V3, wall: string, roof: string) => { S.add(put(mesh([
      P(box(1.9, 1.25, 1.3), wall, [0, 0.62, 0]), P(box(2.15, 0.16, 1.55), "#f4ead8", [0, 1.32, 0]), P(new THREE.ConeGeometry(1.4, 0.8, 4), roof, [0, 1.8, 0], [0, Math.PI / 4, 0], [1, 1, 0.75]),
      P(box(0.46, 0.8, 0.08), "#4a2a1a", [0, 0.4, 0.66]), P(box(0.34, 0.34, 0.08), "#ffe59a", [-0.6, 0.75, 0.66]), P(box(0.34, 0.34, 0.08), "#ffe59a", [0.6, 0.75, 0.66]),
    ]), p)); };
    house([-0.9, 0, -4.2], "#f0d6a6", "#3f8f5a"); house([0.9, 0, -0.9], "#e8b48a", "#2f63b5"); house([-0.9, 0, 2.2], "#d9c3e0", "#a83224");
    const car = mesh(chariotGeo("#a53a24", "#ffd21f")); S.add(car);
    return { stage: S, car };
  },
};

/** The hook picture: also the last frame, so the reel loops. */
const hook = (w: any, p: number, T: number): Pin[] => {
  w.tick(T); w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.6, 5.6, 9.4], [0, 4.9, 8.4], smooth(p)), [0, 1.05, -0.6], 0, 46);
  return [{ text: "? ? ?", at: [0, 2.35, 0], show: 1, color: "#ffe08a", size: 70 }];
};

const court = (w: any, T: number) => { w.hide(); w.stage.follow([0, 0, 0]); w.king.idle(T); w.bro.forEach((b: any) => b.idle(T)); };

const NAMES = ["Kushasthal", "Vrikasthal", "Makandi", "Varanavat", "Koi ek aur"];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "stand", draw: (w, s, p, T) => hook(w, p, T) },
  { name: "count", from: a(8), to: a(12), world: "land", draw: (w, s, p, T) => {
    const f = T * 30, n = lerp(0, 10, ramp(f, a(8), a(8) + 8)) + 40 * ramp(f, a(9), a(9) + 9) + 50 * ramp(f, a(11) - 2, a(11) + 6);
    w.grid(n); w.many.mesh.visible = true; w.path.visible = false; w.five.forEach((g: any) => (g.visible = false));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0, 14, 16], [0, 27, 29], ramp(p, 0.1, 0.9)), [0, 0, -4], 0, 48);
  } },
  { name: "outside", from: a(12), to: a(18), world: "court", draw: (w, s, p, T) => {
    court(w, T); w.throne.visible = true; put(w.throne, [0, 0, -4.5]); put(w.king.group, [0, 0.5, 0.1]);
    w.bro.forEach((b: any, i: number) => { b.group.visible = true; put(b.group, [(i - 2) * 0.72, 0, 1.6 - Math.abs(i - 2) * -0.35], Math.PI); });
    w.stage.look(mix3([1.0, 4.0, 10.4], [0.2, 3.7, 9.6], smooth(p)), [0, 1.5, -1.6], 0, 48);
  } },
  { name: "asks", from: a(18), to: a(24), world: "court", draw: (w, s, p, T) => {
    court(w, T); w.bro.forEach((b: any, i: number) => { b.group.visible = true; });
    put(w.bro[0].group, [0, 0, 1.4], 0); w.bro.slice(1).forEach((b: any, i: number) => put(b.group, [[-0.9, -0.45, 0.45, 0.9][i], 0, i === 0 || i === 3 ? -0.1 : -0.8], 0));
    w.bro[0].armR.rotation.x = -2.2 * ramp(T * 30, a(21) - 4, a(22)); w.bro[0].armR.rotation.z = 0.15;
    w.stage.look(mix3([-1.4, 2.4, 6.4], [0.2, 2.1, 5.2], smooth(p)), [0, 1.35, 0.4], 0, 46);
  } },
  { name: "five", from: a(24), to: a(31), world: "land", draw: (w, s, p, T) => {
    const f = T * 30, when = [24, 25, 26, 27, 29];
    w.many.mesh.visible = false; w.path.visible = true;
    w.five.forEach((g: any, i: number) => { const k = ramp(f, a(when[i]) - 6, a(when[i]) + 4); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.001, k)); g.position.y = Math.sin(k * Math.PI) * 0.5; });
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([0.4, 12.4, 14.4], [-0.3, 13.0, 15.0], smooth(p)), [0, 0, -0.3], 0, 50);
    return FIVE.map((q, i): Pin => ({ text: NAMES[i], at: [q[0], 1.75, q[2]], show: ramp(f, a(when[i]) - 2, a(when[i]) + 6), color: "#ffe08a", size: 50 }));
  } },
  { name: "duryodhan", from: a(31), to: a(34), world: "court", draw: (w, s, p, T) => {
    court(w, T); w.throne.visible = true; put(w.throne, [0, 0, -1]); put(w.king.group, [0, 0.5, 0.1]); w.king.armR.rotation.x = -1.5 * ramp(p, 0.1, 0.5);
    w.stage.look(mix3([-2.6, 2.6, 5.4], [-0.8, 2.4, 4.6], smooth(p)), [0, 1.75, -1], 0, 46);
  } },
  { name: "needle", from: a(34), to: a(41), world: "court", draw: (w, s, p, T) => {
    court(w, T); w.needle.visible = true; put(w.needle, [0, 0, 0], T * 0.4);
    // start wide on the whole needle, then go close to the crumb on its tip
    const q = ramp(T * 30, a(36) - 4, a(38) + 6);
    w.stage.look(mix3([1.4, 3.2, 8.2], [0.35, 4.8, 2.8], q), mix3([0, 2.6, 0], [0, 4.5, 0], q), 0, 46);
  } },
  { name: "shantanu", from: a(41), to: a(45), world: "court", draw: (w, s, p, T) => {
    court(w, T); w.throne.visible = true; put(w.throne, [0, 0, -1]); put(w.king.group, [0, 0.5, 0.1]); w.king.armR.rotation.x = -1.1; w.king.armR.rotation.z = -0.2;
    w.bro[0].group.visible = true; put(w.bro[0].group, [1.15, 0, 0.9], -0.9);
    w.stage.look(mix3([2.4, 2.9, 7.0], [1.2, 2.7, 6.3], smooth(p)), [0.3, 1.5, -0.6], 0, 46);
  } },
  { name: "envoy", from: a(45), to: a(55), world: "street", draw: (w, s, p, T) => {
    const go = ramp(p, 0, 0.85); w.car.visible = true; put(w.car, [1.0, Math.abs(Math.sin(go * 40)) * 0.03, lerp(8.0, 4.6, go)], Math.PI);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-5.2, 6.2, 16.5], [-3.2, 5.8, 15.0], smooth(p)), [0.8, 0.6, 3.8], 0, 48);
  } },
  { name: "houses", from: a(55), to: END - 21, world: "street", draw: (w, s, p, T) => {
    w.car.visible = false; w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.8, 7.8, 11.4], [0.2, 7.3, 10.6], smooth(p)), [0, 0.9, -0.8], 0, 46);
    const f = T * 30, tag = (text: string, at: V3, n: number): Pin => ({ text, at, show: ramp(f, a(n) - 4, a(n) + 4), color: "#ffe08a", size: 60 });
    return [tag("A: Vidur", [-0.9, 2.55, -4.2], 55), tag("B: Bheeshm", [0.9, 2.55, -0.9], 56), tag("C: Drona", [-0.9, 2.55, 2.2], 58)];
  } },
  { name: "loop", from: END - 21, to: END, world: "stand", draw: (w, s, p, T) => hook(w, 1 - p, T) },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q16-paanch-gaon/vo.wav" worlds={worlds} shots={shots} flashes={[a(22)]} keywords={["kitne", "paanch", "gaon", "Kushasthal", "Vrikasthal", "Makandi", "Varanavat", "sui", "nok", "Shantanu", "Vidur", "Bheeshm", "Drona"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(8)} /><Sfx name="tick" at={a(9)} /><Sfx name="tick" at={a(11)} /><Sfx name="whoosh" at={a(12)} /><Sfx name="dhol" at={a(18)} /><Sfx name="riser" at={a(20)} volume={0.3} /><Sfx name="boom" at={a(22)} />{[24, 25, 26, 27, 29].map((n) => <Sfx key={n} name="tick" at={a(n)} />)}<Sfx name="whoosh" at={a(31)} /><Sfx name="clang" at={a(36)} volume={0.3} /><Sfx name="boom" at={a(40)} volume={0.4} /><Sfx name="whoosh" at={a(41)} /><Sfx name="dhol" at={a(44)} /><Sfx name="whoosh" at={a(45)} />{[55, 56, 58].map((n) => <Sfx key={n} name="tick" at={a(n)} />)}<Sfx name="shankh" at={END - 24} volume={0.2} />
    </>}>
    <Big from={0} to={a(8)} text="Yuddh rokne ko|*kitne gaon?*" size={108} />
    <Big from={a(8)} to={a(9)} text="*10?*" size={150} />
    <Big from={a(9)} to={a(11)} text="*50?*" size={150} />
    <Big from={a(11)} to={a(12)} text="*100?*" size={150} />
    <Big from={a(12)} to={a(18)} text="Rajya wapas|*nahi mila*" size={104} />
    <Big from={a(18)} to={a(21)} text="Yudhishthir|ne kaha:" size={96} />
    <Big from={a(21)} to={a(24)} text="Bas *5 gaon!*" size={120} />
    <Big from={a(24)} to={a(31)} text="Paanch *gaon*" size={104} />
    <Big from={a(31)} to={a(34)} text="*Duryodhan*|ka jawab:" size={96} />
    <Big from={a(34)} to={a(41)} text="*Sui ki nok*|jitni bhi nahi!" size={100} />
    <Big from={a(41)} to={a(44)} text="Kal ka jawab:" size={96} />
    <Big from={a(44)} to={a(45)} text="*Shantanu!*" size={130} />
    <Big from={a(45)} to={a(51)} text="Doot bankar|*Krishna*" size={104} />
    <Big from={a(51)} to={a(55)} text="Kiske ghar|*bhojan kiya?*" size={104} />
    <Big from={a(55)} to={END - 21} text="Aapka *jawab?*" size={104} />
    <Big from={END - 21} to={END} text="Yuddh rokne ko|*kitne gaon?*" size={108} />
  </WorldReel>
);
