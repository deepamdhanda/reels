// 3D quiz reel: Bheem takes the rakshasa Vaka's food and eats it himself (Adi Parva). No deity is shown, no gore.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, clamp, cyl, ground, lerp, mesh, mix3, P, person, puffs, ramp, rng, rockGeo, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q23-bheem-ki-thali/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(1.3, 26);
const END = durationInFrames;

const BHEEM = { cloth: "#f4e2b8", top: "#e0862a", turban: "#c8371f", trim: "#f2b632", skin: "#b9774a" } as const;
const VAKA = { cloth: "#4a2338", skin: "#6f7f6a", hair: "#b3261e", beard: "#b3261e", trim: "#c99a3a", bare: true } as const;

/** A buffalo facing +z. */
const buffalo = () => {
  const c = "#3d3a42", d = "#2c2a31", h = "#e8dcc0";
  return mesh([
    P(ball(0.6, 1), c, [0, 0.95, 0], [0, 0, 0], [0.85, 0.85, 1.4]), P(box(0.45, 0.5, 0.55), c, [0, 1.15, 0.95], [0.25, 0, 0]), P(box(0.3, 0.22, 0.25), "#6a5f66", [0, 0.96, 1.24]),
    P(ball(0.04, 0), "#ffffff", [-0.16, 1.24, 1.2]), P(ball(0.04, 0), "#ffffff", [0.16, 1.24, 1.2]),
    P(torus(0.3, 0.055, 14, 5), h, [-0.3, 1.5, 0.9], [0, 0, 0.5], [1, 0.7, 1]), P(torus(0.3, 0.055, 14, 5), h, [0.3, 1.5, 0.9], [0, 0, -0.5], [1, 0.7, 1]),
    ...[[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]].map(([x, z]) => P(cyl(0.11, 0.09, 0.75, 6), d, [x, 0.37, z])),
  ]);
};
const cartBody = () => mesh([
  P(box(2.1, 0.18, 1.4), "#8a5530", [0, 0.72, 0]), P(box(2.1, 0.3, 0.1), "#a86a36", [0, 0.94, 0.66]), P(box(2.1, 0.3, 0.1), "#a86a36", [0, 0.94, -0.66]),
  ...[-1.18, 1.18].flatMap((x) => [P(torus(0.52, 0.09, 18, 6), "#5a3420", [x, 0.6, 0], [0, Math.PI / 2, 0]), P(box(0.07, 1.0, 0.07), "#c98a2c", [x, 0.6, 0]), P(box(0.07, 0.07, 1.0), "#c98a2c", [x, 0.6, 0]), P(ball(0.11, 0), "#f2b632", [x, 0.6, 0])]),
]);
/** A heap of rice with grains, sitting at y = 0. */
const riceHeap = () => {
  const r = rng(9), out = [P(new THREE.ConeGeometry(0.85, 0.75, 14), "#fff6dd", [0, 0.37, 0])];
  for (let i = 0; i < 90; i++) { const an = r() * 6.28, q = r(), rad = 0.83 * (1 - q); out.push(P(ball(0.07, 0), i % 3 ? "#fffaf0" : "#ffe9a8", [Math.sin(an) * rad, q * 0.74 + 0.03, Math.cos(an) * rad])); }
  return mesh(out);
};
const pot = (c: string) => mesh([P(ball(0.34, 1), c, [0, 0.3, 0]), P(cyl(0.2, 0.17, 0.16, 8), c, [0, 0.64, 0]), P(torus(0.2, 0.04, 14, 5), "#f2b632", [0, 0.72, 0], [Math.PI / 2, 0, 0])]);

type Man = ReturnType<typeof person>;
const stand = (m: Man, pos: V3, ry = 0, s = 1) => { m.group.userData.y = pos[1]; put(m.group, pos, ry, s); m.group.rotation.x = 0; m.legL.rotation.x = m.legR.rotation.x = 0; m.armL.rotation.set(0, 0, 0); m.armR.rotation.set(0, 0, 0); };
/** Cross-legged enough: legs forward, hips on the ground. */
const sit = (m: Man, x: number, z: number, s: number) => { stand(m, [x, -0.74 * s, z], 0, s); m.legL.rotation.x = m.legR.rotation.x = -1.5; m.legL.rotation.y = -0.35; m.legR.rotation.y = 0.35; };

const worlds: Worlds = {
  forest: () => {
    const S = stage({ sky: ["#2f5f9e", "#e99a62", "#ffd58f"], fog: ["#e8a86c", 30, 90], sun: [8, 18, 16], sunColor: "#ffe0ae", sunPower: 2.8, ambient: "#ffe9cf", groundLight: "#8a6a3a", ambientPower: 1.55, shadow: 14 });
    S.add(ground(200, 200, 60, ["#8f9a48", "#85903f", "#9da654", "#a8934e"], { bump: 0.1 }));
    const r = rng(6); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 60, z = -10 - r() * 40; S.add(put(mesh(treeGeo(i, i % 2 ? "#3f7a36" : "#4f8a34"), { shadow: false }), [x, 0, z], r() * 6, 1.1 + r())); }
    for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1; S.add(put(mesh(rockGeo(i)), [side * (3.6 + r() * 4), 0.1, -6 + r() * 8], r() * 6, 0.4 + r() * 0.7)); }
    const cart = new THREE.Group(); cart.add(cartBody()); const load = riceHeap(); load.position.y = 0.8; cart.add(load);
    const p1 = pot("#b4552d"), p2 = pot("#a8462a"); p1.position.set(-0.8, 0.82, 0.25); p2.position.set(0.8, 0.82, 0.25); cart.add(p1, p2); S.add(cart);
    const b1 = buffalo(), b2 = buffalo(); S.add(b1, b2);
    const bheem = person(BHEEM), vaka = person(VAKA); S.add(bheem.group, vaka.group);
    const meal = riceHeap(); S.add(meal); const leaf = mesh([P(cyl(1, 1, 0.04, 20), "#3f8a3a")]); S.add(leaf);
    const mpot = pot("#b4552d"); S.add(mpot);
    const bite = mesh([P(ball(0.09, 0), "#fffaf0")], { shadow: false }); S.add(bite);
    const dust = puffs(18, "#f0d29a", { spread: 1.8, rise: 1.6, size: 0.45, life: 1, opacity: 0.6 }); S.add(dust.group);
    /** Set everything, then each shot moves what it needs. */
    const reset = () => {
      cart.visible = b1.visible = b2.visible = true; put(cart, [0, 0, 0]); put(b1, [-1.65, 0, -1.1], 0.25); put(b2, [1.65, 0, -1.1], -0.25);
      meal.visible = leaf.visible = mpot.visible = bite.visible = dust.group.visible = false;
      stand(bheem, [0, 0.75, -0.55], 0, 1.3); stand(vaka, [0, 0, -5.4], 0, 2.35); vaka.group.visible = bheem.group.visible = true;
    };
    /** Bheem on the ground, eating. amount = how much rice is left. */
    const eat = (T: number, amount: number) => {
      cart.visible = b1.visible = b2.visible = false;
      sit(bheem, 0, 0, 1.55); const lift = 0.5 + 0.5 * Math.sin(T * 11);
      bheem.armR.rotation.set(-0.7 - 1.45 * lift, 0, -0.45 * lift); bheem.armL.rotation.set(-0.6, 0, 0.1);
      meal.visible = leaf.visible = mpot.visible = true; put(leaf, [0, 0.04, 1.85], 0, 1); put(meal, [0, 0.06, 1.85], 0, 1); meal.scale.set(0.85, 0.75 * amount, 0.85); put(mpot, [1.3, 0, 1.0], 0, 1.1);
      bite.visible = lift > 0.25; bite.position.set(0.26 - 0.16 * lift, 0.45 + 0.85 * lift, 0.95 - 0.55 * lift);
    };
    return { stage: S, cart, load, b1, b2, bheem, vaka, reset, eat, dust, meal };
  },
  town: () => {
    const S = stage({ sky: ["#2f74c0", "#8cc8ee", "#ffe8bc"], fog: ["#ecd9b0", 35, 110], sun: [-10, 20, 16], sunColor: "#fff0c8", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 16 });
    S.add(ground(200, 200, 60, ["#d2b075", "#c9a66a", "#dcbc82"], { bump: 0.06 }));
    const hut = (x: number, z: number, c: string, roof: string, s = 1) => { const m = mesh([P(box(2.6, 2.1, 2.2), c, [0, 1.05, 0]), P(new THREE.ConeGeometry(2.25, 1.5, 4), roof, [0, 2.85, 0], [0, Math.PI / 4, 0]), P(box(0.8, 1.35, 0.1), "#5a3420", [0, 0.68, 1.12]), P(box(0.45, 0.45, 0.1), "#ffe59a", [-0.85, 1.35, 1.12]), P(box(0.45, 0.45, 0.1), "#ffe59a", [0.85, 1.35, 1.12])]); S.add(put(m, [x, 0, z], 0, s)); return m; };
    const house = new THREE.Group(); house.add(hut(0, -3.4, "#f2d9a8", "#b4552d", 1.35)); S.add(house);
    const r = rng(8); for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); hut(side * (4.4 + r() * 1.5), -3 - k * 3.4, ["#e8b988", "#e6c98a", "#d9a07a"][i % 3], ["#8a4a2a", "#a5612f"][i % 2], 0.9 + r() * 0.3); }
    for (let i = 0; i < 20; i++) S.add(put(mesh(treeGeo(i), { shadow: false }), [(r() - 0.5) * 50, 0, -30 - r() * 20], 0, 1.4 + r()));
    const looks = [{ cloth: "#efe3c6", top: "#c9a15a" }, { cloth: "#efe3c6", top: "#d9822b" }, { cloth: "#efe3c6", top: "#b98a4a" }, { cloth: "#efe3c6", top: "#a9793a" }, { cloth: "#efe3c6", top: "#caa56a" }];
    const five = looks.map((l) => person(l)); const kunti = person({ woman: true, cloth: "#f1ead8", top: "#f1ead8" }); five.forEach((m) => S.add(m.group)); S.add(kunti.group);
    const marker = mesh([P(new THREE.ConeGeometry(0.4, 0.8, 4), "#ffd24a", [0, 0, 0], [Math.PI, 0, 0])], { shadow: false }); S.add(marker);
    // yesterday's answer: a balance with a mother on one side and the earth on the other
    const scale = new THREE.Group(); scale.add(mesh([P(cyl(0.12, 0.2, 3.4, 8), "#c98a2c", [0, 1.7, 0]), P(cyl(0.7, 0.85, 0.2, 10), "#8a5530", [0, 0.1, 0]), P(ball(0.2, 1), "#ffd35c", [0, 3.5, 0])]));
    const beam = mesh([P(box(3.0, 0.14, 0.14), "#f2b632")]); beam.position.set(0, 3.3, 0); beam.rotation.z = 0.26; scale.add(beam);
    const pan = () => mesh([P(cyl(0.75, 0.6, 0.14, 16), "#d9a02b"), P(cyl(0.015, 0.015, 1.9, 4), "#8a6a34", [-0.36, 0.9, 0], [0, 0, -0.38]), P(cyl(0.015, 0.015, 1.9, 4), "#8a6a34", [0.36, 0.9, 0], [0, 0, 0.38])]);
    const panL = pan(), panR = pan(); panL.position.set(-1.45, 1.1, 0); panR.position.set(1.45, 1.9, 0); scale.add(panL, panR);
    const mum = person({ woman: true, cloth: "#c2383a" }); put(mum.group, [-1.45, 1.17, 0], 0, 0.82); scale.add(mum.group);
    const earth = mesh([P(ball(0.55, 2), "#2f7fd0"), ...[[0.2, 0.25, 0.42], [-0.3, -0.05, 0.4], [0.3, -0.25, 0.35], [-0.1, 0.45, 0.2]].map((q) => P(ball(0.2, 0), "#4fa34a", q as V3, [0, 0, 0], [1.2, 0.9, 0.7]))]); earth.position.set(1.45, 2.52, 0); scale.add(earth);
    S.add(scale);
    // tomorrow's question: a swayamvara pavilion with a great bow
    const hall = new THREE.Group(); hall.add(mesh([
      P(box(5, 0.35, 2.6), "#f4ead8", [0, 0.18, 0]), ...[-2.1, 2.1].flatMap((x) => [P(cyl(0.2, 0.26, 4.6, 10), "#e0a52c", [x, 2.6, 0]), P(ball(0.3, 1), "#ffd35c", [x, 5.0, 0])]),
      P(box(4.8, 0.4, 0.5), "#c2383a", [0, 4.7, 0]), ...[-1.6, -0.8, 0, 0.8, 1.6].map((x) => P(new THREE.ConeGeometry(0.3, 0.55, 4), "#ff8a1f", [x, 4.25, 0], [Math.PI, 0, 0])),
      P(box(1.5, 0.45, 0.8), "#8a3b20", [0, 0.57, 0.3]), P(new THREE.TorusGeometry(1.15, 0.09, 6, 24, Math.PI), "#8a5530", [0, 0.95, 0.3]), P(cyl(0.012, 0.012, 2.3, 4), "#f5ecd2", [0, 0.95, 0.3], [0, 0, Math.PI / 2]),
    ])); S.add(hall);
    const reset = () => { house.visible = false; marker.visible = false; scale.visible = false; hall.visible = false; five.forEach((m) => (m.group.visible = false)); kunti.group.visible = false; };
    return { stage: S, house, five, kunti, marker, scale, hall, reset };
  },
};

const tag = (text: string, at: V3, show: number, size = 60, color = "#ffe08a") => ({ text, at, show, size, color });

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: "forest", draw: (w, s, p, T) => {
    w.reset(); stand(w.bheem, [-0.55, 0.75, -0.55], 0, 1.35); stand(w.vaka, [0.75, 0, -4.6], -0.12, 2.75); w.bheem.armR.rotation.x = -0.25 - Math.sin(T * 3) * 0.08; w.vaka.armL.rotation.z = -0.55 - Math.sin(T * 2.2) * 0.08; w.vaka.armR.rotation.z = 0.55 + Math.sin(T * 2.2) * 0.08;
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([1.3, 3.2, 10.8], [0.1, 3.0, 9.7], smooth(p)), [0, 2.35, -1.4], 0, 44);
  } },
  { name: "options", from: a(9), to: a(19), world: "forest", draw: (w, s, p, T) => {
    w.reset(); w.vaka.group.visible = w.bheem.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 3.2, 8.6], [1.2, 3.4, 9.4], smooth(p)), [0, 1.9, 0], 0, 44);
    const q = (n: number) => ramp(T * 30, a(n) - 3, a(n) + 4);
    return [tag("A) De diya", [0, 3.7, -0.5], q(9)), tag("B) Kha liya", [0, 2.95, -0.5], q(12)), tag("C) Phenk diya", [0, 2.2, -0.5], q(16))];
  } },
  { name: "food", from: a(19), to: a(28), world: "forest", draw: (w, s, p, T) => {
    w.reset(); w.vaka.group.visible = w.bheem.group.visible = false; const q = ramp(T * 30, a(23), a(26));
    w.stage.follow([0, 0, 0]); w.stage.look(mix3(mix3([1.0, 3.8, 5.2], [-0.6, 3.6, 5.6], p), [0, 5.0, 8.8], q), mix3([0, 1.2, 0], [0, 1.0, -0.6], q), 0, 46);
  } },
  { name: "house", from: a(28), to: a(37), world: "town", draw: (w, s, p, T) => {
    w.reset(); w.house.visible = true;
    const q = ramp(T * 30, a(29), a(32));
    w.five.forEach((m: Man, i: number) => { m.group.visible = q > 0.02; const x = [-1.5, -0.75, 0, 0.75, 1.5][i]; stand(m, [x, 0, -0.4 - (i % 2) * 0.55], 0, 1.15 * clamp(q * 3 - i * 0.3)); m.idle(T + i); });
    w.kunti.group.visible = true; stand(w.kunti, [0.45, 0, 0.7], -0.2, 1.1); w.kunti.idle(T);
    w.marker.visible = true; w.marker.position.set(0, 4.75 + Math.sin(T * 6) * 0.15, -3.4); w.marker.rotation.y = T * 2;
    w.stage.follow([0, 0, -2]); w.stage.look(mix3([-3.6, 4.6, 11.5], [0.6, 3.4, 10.0], smooth(p)), [0, 2.55, -1.8], 0, 46);
    return [tag("Pandav", [0, 2.55, -0.6], ramp(T * 30, a(34), a(35)), 54)];
  } },
  { name: "eat", from: a(37), to: a(44), world: "forest", draw: (w, s, p, T) => {
    w.reset(); w.vaka.group.visible = false; w.eat(T, 1 - 0.3 * p);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 2.6, 7.4], [-0.6, 2.2, 6.4], smooth(p)), [0, 1.15, 0.5], 0, 44);
  } },
  { name: "hit", from: a(44), to: a(52), world: "forest", draw: (w, s, p, T) => {
    w.reset(); w.eat(T, 0.7 - 0.35 * p);
    const hitAt = a(46), f = T * 30, up = ramp(f, a(44), hitAt - 5), down = ramp(f, hitAt - 4, hitAt + 1);
    stand(w.vaka, [0, 0, lerp(-3.4, -1.5, up)], 0, 2.3);
    const arm = lerp(lerp(0, -3.0, up), -1.05, down); w.vaka.armL.rotation.x = w.vaka.armR.rotation.x = arm;
    const shake = f >= hitAt && f < hitAt + 12 ? Math.sin(f * 2.6) * 0.1 * (1 - (f - hitAt) / 12) : 0;
    w.dust.group.visible = f >= hitAt && f < hitAt + 24; w.dust.group.position.set(0, 1.3, -0.3); w.dust.tick((f - hitAt) / 30 + 0.2);
    w.stage.follow([0, 0, -1]); w.stage.look([lerp(2.6, 1.0, p) + shake, lerp(3.4, 2.9, p) + shake, lerp(10.0, 8.7, p)], [0, 2.05, -0.4], 0, 44);
  } },
  { name: "answer", from: a(52), to: a(58), world: "forest", draw: (w, s, p, T) => {
    w.reset(); const f = T * 30, fall = ramp(f, a(54), a(56) + 4);
    cartOff(w);
    stand(w.bheem, [-0.75, 0, 0.4], 0, 1.5); w.bheem.armR.rotation.z = 2.5 * ramp(f, a(52), a(52) + 8); w.bheem.armL.rotation.z = -0.25;
    // the rakshasa goes down backwards and lies still
    stand(w.vaka, [lerp(0.8, 1.9, fall), 0.55 * fall, -2.4], 0, 2.2); w.vaka.group.rotation.z = 1.52 * fall;
    w.dust.group.visible = fall > 0.7; w.dust.group.position.set(-0.2, 0.3, -1.8); w.dust.tick(T, fall);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([-1.4, 3.0, 10.6], [0.6, 4.6, 10.2], smooth(p)), [0, 1.9, -0.8], 0, 46);
  } },
  { name: "yesterday", from: a(58), to: a(62), world: "town", draw: (w, s, p, T) => {
    w.reset(); w.scale.visible = true; put(w.scale, [0, 0, 1]);
    w.stage.follow([0, 0, 1]); w.stage.look(mix3([1.4, 3.0, 12.2], [-0.5, 2.8, 11.2], smooth(p)), [0, 2.2, 1], 0, 44);
  } },
  { name: "ask", from: a(62), to: END, world: "town", draw: (w, s, p, T) => {
    w.reset(); w.hall.visible = true; put(w.hall, [0, 0, 0]);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.6, 3.4, 15.2], [1.0, 3.0, 13.4], smooth(p)), [0, 2.9, 0], 0, 44);
    const q = (n: number) => ramp(T * 30, a(n) - 3, a(n) + 4);
    return [tag("A) Panchal", [0, 3.7, 0.4], q(71), 64), tag("B) Matsya", [0, 2.8, 0.4], q(72), 64), tag("C) Gandhar", [0, 1.9, 0.4], q(74), 64)];
  } },
];
function cartOff(w: any) { w.cart.visible = w.b1.visible = w.b2.visible = false; }

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q23-bheem-ki-thali/vo.wav" worlds={worlds} shots={shots} flashes={[a(46), a(52)]} keywords={["Raakshas", "Bheem", "kha", "chawal", "bhainse", "Pandav", "Jawab", "B", "Bakasur", "Maa", "swayamvar"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="dhol" at={a(9)} /><Sfx name="dhol" at={a(12)} /><Sfx name="dhol" at={a(16)} /><Sfx name="whoosh" at={a(19)} /><Sfx name="whoosh" at={a(28)} /><Sfx name="whoosh" at={a(37)} /><Sfx name="riser" at={a(42)} volume={0.35} /><Sfx name="boom" at={a(46)} /><Sfx name="clang" at={a(52)} volume={0.4} /><Sfx name="boom" at={a(57)} volume={0.4} /><Sfx name="whoosh" at={a(58)} /><Sfx name="shankh" at={a(62)} volume={0.25} />
    </>}>
    <Big from={0} to={a(9)} text="Raakshas ka khana,|*Bheem ne kya kiya?*" size={92} />
    <Big from={a(9)} to={a(19)} text="Socho: *A, B ya C?*" size={96} />
    <Big from={a(19)} to={a(28)} text="Gaadi bhar chawal|*+ 2 bhainse*" size={96} />
    <Big from={a(28)} to={a(37)} text="Is ghar ki *baari*" size={100} />
    <Big from={a(37)} to={a(44)} text="Bheem khud|*khaane baithe!*" size={108} />
    <Big from={a(44)} to={a(52)} text="Vaar hua…|*khana nahi ruka!*" size={96} />
    <Big from={a(52)} to={a(58)} text="Jawab: *B!*" size={130} />
    <Big from={a(58)} to={a(62)} text="Kal ka jawab:|*MAA*" size={108} />
    <Big from={a(62)} to={END} text="Draupadi ka swayamvar|*kis rajya mein?*" size={84} />
  </WorldReel>
);
