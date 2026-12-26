// 3D quiz reel: why did Yudhishthira take off the armour just before the war? (Bhishma Parva XLIII)
// Only human characters are shown. Armies, colours, clothes and the night camp are our own drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, clamp, crowd, cyl, fire, flag, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q26-kavach-kyun-utaara/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.1, 29);
const END = durationInFrames;
type Person = ReturnType<typeof person>;

const YUD = { cloth: "#fff6e0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;
const BHISHMA = { cloth: "#f4f1e8", armour: "#c9d3dc", trim: "#f2b632", crown: true, beard: "#f4f2ee", hair: "#e8e6e0", skin: "#b9804f" } as const;

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = 0; p.group.rotation.order = "YXZ"; put(p.group, [x, 0, z], ry, s); p.group.rotation.x = 0;
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};
/** Knees down, bent forward, hands reaching out. */
const kneel = (p: Person, x: number, z: number, ry: number, q: number) => {
  stand(p, x, z, ry);
  p.group.position.y = -0.4 * q; p.group.rotation.x = 0.42 * q;
  p.legL.rotation.x = 0.95 * q; p.legR.rotation.x = 0.95 * q; p.armL.rotation.x = -1.15 * q; p.armR.rotation.x = -1.15 * q;
};
const bless = (p: Person, q: number) => { p.armR.rotation.x = -1.9 * q; p.armR.rotation.z = -0.15 * q; };

const motes = (n: number, r: number, h: number) => {
  const g = new THREE.Group(), rn = rng(11);
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(ball(0.028, 0), glow("#fff0b0")); g.add(m); return { m, an: rn() * 6.28, d: 0.2 + rn() * r, o: rn() * h, v: 0.15 + rn() * 0.3 }; });
  return { group: g, tick(T: number) { for (const q of list) q.m.position.set(Math.cos(q.an + T * 0.4) * q.d, (q.o + T * q.v) % h, Math.sin(q.an + T * 0.4) * q.d); } };
};

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#3f7fc8", "#f7b97c", "#ffe1a8"], fog: ["#f3c68c", 40, 110], sun: [-12, 22, 14], sunColor: "#ffe6b8", sunPower: 2.7, ambient: "#fff0d8", groundLight: "#a9744a", ambientPower: 1.55, shadow: 16 });
    S.add(ground(220, 220, 70, ["#d8a765", "#d29f5c", "#dcae6e"], { bump: 0.08 }));
    const rn = rng(5);
    const army = (geo: THREE.BufferGeometry, cols: number, rows: number, z0: number, dir: number, ry: number) => {
      const c = crowd(geo, cols * rows, false); S.add(c.mesh);
      const j = Array.from({ length: cols * rows }, () => [rn() - 0.5, rn() - 0.5, rn() * 9]);
      return (T: number) => { for (let i = 0; i < cols * rows; i++) { const k = i % cols, r = Math.floor(i / cols); c.set(i, (k - (cols - 1) / 2) * 0.95 + j[i][0] * 0.2, Math.abs(Math.sin(T * 3 + j[i][2])) * 0.035, z0 + dir * (r * 1.05 + j[i][1] * 0.2), ry); } };
    };
    const red = army(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), 26, 15, -10, -1, 0);
    const blue = army(soldierGeo({ cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" }), 26, 11, 10.5, 1, Math.PI);
    const banners = Array.from({ length: 14 }, (_, i) => { const far = i < 8; const f = flag(1.5, 0.9, far ? (i % 2 ? "#a3232b" : "#5b1f2b") : (i % 2 ? "#f29a2e" : "#2f6fd0"), 4.2); f.group.position.set(far ? (i - 3.5) * 2.9 : (i - 10.5) * 3.4, 0, far ? -12 - (i % 3) * 4 : 13 + (i % 3) * 3); S.add(f.group); return f; });
    // Yudhishthira's chariot, left behind
    const car = mesh(chariotGeo("#2f6fd0", "#f29a2e")); put(car, [-3.1, 0, 8.6], Math.PI); S.add(car);
    const armed = person({ ...YUD, armour: "#e8a21f", bow: true }), bare = person(YUD);
    const bhishma = person(BHISHMA);
    const drona = person({ cloth: "#f6efe0", top: "#e07b2a", trim: "#f2b632", beard: "#cfccc6", hair: "#8d8a86", turban: "#fff3d6", skin: "#c08552", bow: true });
    const kripa = person({ cloth: "#e8e2d2", top: "#8a5a35", trim: "#e0a93a", beard: "#6a625c", hair: "#4a4440", turban: "#b9512f", skin: "#b9774a" });
    const shalya = person({ cloth: "#fff3d6", armour: "#2f8f5b", trim: "#f2b632", crown: true, beard: "#241610", skin: "#c08552" });
    S.add(armed.group, bare.group, bhishma.group, drona.group, kripa.group, shalya.group);
    // Bhishma's chariot behind the grandsire
    const bcar = mesh(chariotGeo("#d8dee6", "#fff6df")); put(bcar, [2.6, 0, -8.6], 0); S.add(bcar);
    // what was taken off: breastplate, bow, spear
    const plate = mesh([P(cyl(0.3, 0.23, 0.6, 9), "#e8a21f", [0, 0, 0], [0, 0, 0], [1.15, 1, 0.7]), P(box(0.2, 0.22, 0.05), "#fff0a8", [0, 0.06, 0.2]), P(cyl(0.11, 0.11, 0.1, 8), "#c98a2c", [-0.34, 0.24, 0]), P(cyl(0.11, 0.11, 0.1, 8), "#c98a2c", [0.34, 0.24, 0])]);
    const arms = mesh([
      P(new THREE.TorusGeometry(0.62, 0.035, 6, 22, Math.PI * 0.86), "#a8641f", [0, 0.05, 0], [Math.PI / 2, 0, 0.25]),
      P(cyl(0.028, 0.028, 2.1, 5), "#6b4423", [0.25, 0.06, 0.35], [Math.PI / 2, 0, 1.15]), P(new THREE.ConeGeometry(0.08, 0.3, 4), "#e8eef4", [-0.78, 0.06, 0.82], [Math.PI / 2, 0, 1.15]),
    ]);
    S.add(plate, arms);
    const sparkle = motes(34, 0.9, 2.8); S.add(sparkle.group);
    const people = [armed, bare, bhishma, drona, kripa, shalya];
    const tick = (T: number) => {
      red(T); blue(T); banners.forEach((f, i) => f.tick(T + i));
      people.forEach((p) => { p.group.visible = false; });
      plate.visible = false; arms.visible = false; sparkle.group.visible = false; sparkle.tick(T); bcar.visible = true; car.visible = true;
    };
    /** the armour and weapons lying on the ground; fall = 0 in the air, 1 landed */
    const dropped = (x: number, z: number, fall: number) => {
      plate.visible = true; arms.visible = true;
      plate.position.set(x + 0.75, lerp(1.2, 0.14, fall), z); plate.rotation.set(-1.45 * fall, 0.3 * fall, 0);
      arms.position.set(x - 0.45, lerp(0.9, 0, fall), z - 0.5);
    };
    return { stage: S, armed, bare, bhishma, drona, kripa, shalya, tick, dropped, sparkle, bcar, car };
  },
  night: () => {
    const S = stage({ sky: ["#141a45", "#35316b", "#6b4a7a"], fog: ["#3a3060", 26, 70], sun: [-6, 16, 8], sunColor: "#aab8ff", sunPower: 1.5, ambient: "#b9b4ee", groundLight: "#6a4a3a", ambientPower: 1.35, shadow: 12 });
    S.add(ground(90, 90, 40, ["#8a6a4a", "#80603f", "#907050"], { bump: 0.08 }));
    const tent = (x: number, z: number, s: number, c: string) => { const m = mesh([P(new THREE.ConeGeometry(2.2, 1.9, 8), c, [0, 3.0, 0]), P(cyl(1.9, 2.0, 2.1, 8), "#e9d3a2", [0, 1.05, 0]), P(box(1.1, 1.6, 0.1), "#3a2430", [0, 0.8, 1.96]), P(ball(0.14, 1), "#ffd35c", [0, 4.0, 0])]); put(m, [x, 0, z], 0, s); S.add(m); };
    tent(0, -4.4, 1.25, "#f0e6d0"); tent(-5.5, -9, 1, "#a3232b"); tent(5.5, -10, 1, "#5b1f2b"); tent(-2, -15, 1, "#a3232b");
    const fires = [-1.9, 1.9].map((x) => { const f = fire(12, 0.3, 0.3, 0.75, x > 0 ? 4 : 9); f.group.position.set(x, 0.45, -0.9); S.add(f.group); S.add(at3(mesh([P(cyl(0.3, 0.12, 0.45, 8), "#c98a2c", [0, 0.22, 0])]), x, -0.9)); const l = new THREE.PointLight("#ffa040", 14, 9); l.position.set(x, 1.5, -0.5); S.add(l); return f; });
    const bhishma = person(BHISHMA); S.add(bhishma.group);
    const five = [0, 1, 2, 3, 4].map((i) => { const p = person({ cloth: ["#fff6e0", "#e07b2a", "#f3e3bd", "#8fc0e8", "#c6e29a"][i], trim: "#f2b632", crown: true, skin: "#b97a4c" }); S.add(p.group); return p; });
    const stars: THREE.BufferGeometry[] = [], rn = rng(21);
    for (let i = 0; i < 90; i++) stars.push(P(ball(0.09, 0), "#fff", [(rn() - 0.5) * 60, 8 + rn() * 26, -30]));
    S.add(new THREE.Mesh(mesh(stars).geometry, new THREE.MeshBasicMaterial({ color: "#fff6cf", fog: false })));
    const tick = (T: number) => fires.forEach((f) => f.tick(T));
    return { stage: S, bhishma, five, tick };
  },
};
function at3<T extends THREE.Object3D>(o: T, x: number, z: number) { o.position.set(x, 0, z); return o; }

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 48) => ({ text, at, show, color, size });

const F = "field";
const PI = Math.PI;
/** Yudhishthira alone between the armies, seen from the front. drop: the armour comes off. */
const hero = (w: any, T: number, drop: number, dist: number, yaw: number) => {
  w.tick(T);
  if (drop <= 0) { stand(w.armed, 0, 4, PI); }
  else { stand(w.bare, 0, 4, PI); w.dropped(0, 3.4, drop); }
  w.car.visible = false; w.bcar.visible = false;
  w.stage.follow([0, 0, 4]); w.stage.orbit([0, 1.55, 4], dist, PI + yaw, 0.12, 40);
};
const atBhishma = (w: any, T: number) => {
  w.tick(T); stand(w.bhishma, 0, -6.4, 0); w.bcar.visible = false;
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: F, draw: (w, s, p, T) => {
    const drop = ramp(T, a(7) / 30 - 0.1, a(7) / 30 + 0.3);
    hero(w, T, drop, lerp(5.6, 4.8, smooth(p)), lerp(0.2, 0.05, p));
  } },
  { name: "walk", from: a(8), to: a(16), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.dropped(0, 3.4, 1);
    const q = ramp(p, 0.2, 1), z = lerp(2.4, -0.8, q);
    stand(w.bare, 0, z, PI);
    if (q > 0) { w.bare.walk(T * 6.5); w.bare.armL.rotation.x = -0.95; w.bare.armR.rotation.x = -0.95; w.bare.armL.rotation.z = 0.45; w.bare.armR.rotation.z = -0.45; }
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 5.0, 10.4], [0.8, 3.6, 6.6], smooth(p)), [0, 1.6, z - 3], 0, 48);
    return [tag("Dushman sena", [0, 0.6, -8.6], ramp(s, 1.6, 1.9), "#ff9a86", 52)];
  } },
  { name: "think", from: a(16), to: a(17), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.bare, 0, lerp(-0.8, -1.8, p), PI); w.bare.walk(T * 6);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([10, 24, 22], [6, 25, 21], smooth(p)), [0, 0, -1], 0, 46);
    return [tag("Akele", [0, 2.6, lerp(-0.8, -1.8, p)], 1, "#ffe08a", 50), tag("Kaurav", [0, 0.5, -9], 1, "#ff9a86", 46)];
  } },
  { name: "scared", from: a(17), to: a(22), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.bcar.visible = false;
    const z = lerp(-4.4, -5.4, p);
    stand(w.bare, 0, z, PI); w.bare.walk(T * 6);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([2.2, 3.5, -14.5], [1.2, 3.1, -13.6], smooth(p)), [0, 0.9, -5], 0, 42);
    return [tag("Darr gaya!", [-1.5, 2.5, -10], ramp(s, 0.2, 0.45), "#ff9a86", 54)];
  } },
  { name: "reach", from: a(22), to: a(32), world: F, draw: (w, s, p, T) => {
    atBhishma(w, T);
    const z = lerp(-2.8, -5.45, ramp(p, 0, 0.5));
    if (p < 0.5) { stand(w.bare, 0, z, PI); w.bare.walk(T * 6.5); } else kneel(w.bare, 0, -5.45, PI, ramp(p, 0.55, 0.75));
    w.stage.follow([0, 0, -5]); w.stage.look(mix3([7.4, 3.0, -2.6], [4.2, 1.9, -4.3], smooth(p)), [0, 1.05, -5.7], 0, 44);
    return [tag("Bhishma", [0, 2.35, -6.4], 1, "#ffe08a", 48), tag("Pair pakde", [0, 0.35, -4.4], ramp(p, 0.75, 0.85), "#ffe08a", 46)];
  } },
  { name: "bless", from: a(32), to: a(41), world: F, draw: (w, s, p, T) => {
    atBhishma(w, T); kneel(w.bare, 0, -5.45, PI, 1); bless(w.bhishma, ramp(s, 0, 0.4) * (1 - 0.7 * ramp(T, a(36) / 30, a(36) / 30 + 0.4)));
    w.sparkle.group.visible = true; w.sparkle.group.position.set(0, 0, -5.8);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([3.0, 1.7, -2.6], [-2.8, 2.0, -3.8], smooth(p)), [0, 1.7, -6.05], 0, 45);
  } },
  { name: "three", from: a(41), to: a(51), world: F, draw: (w, s, p, T) => {
    w.tick(T); w.bcar.visible = false; w.car.visible = false;
    const up = (k: number) => ramp(T, a(k) / 30, a(k) / 30 + 0.35);
    stand(w.drona, -1.15, -6.2, 0.15); bless(w.drona, up(41));
    stand(w.kripa, 0, -6.9, 0); bless(w.kripa, up(42));
    stand(w.shalya, 1.15, -6.2, -0.15); bless(w.shalya, up(44));
    kneel(w.bare, 0, -4.7, PI, 1);
    w.sparkle.group.visible = true; w.sparkle.group.position.set(0, 0, -6);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([0.9, 3.0, 1.2], [-0.5, 2.6, 0.2], smooth(p)), [0, 2.05, -6], 0, 40);
    return [tag("Drona", [-1.25, 2.5, -6.2], up(41), "#ffb15c", 46), tag("Kripa", [0, 3.0, -6.9], up(42), "#ffe08a", 46), tag("Shalya", [1.25, 2.5, -6.2], up(44), "#9ff0c0", 46)];
  } },
  { name: "you", from: a(51), to: a(58), world: F, draw: (w, s, p, T) => {
    atBhishma(w, T); kneel(w.bare, 0, -5.35, PI, 1 - 0.0 * p); bless(w.bhishma, 0.8);
    w.stage.follow([0, 0, -6]); w.stage.look(mix3([-5.6, 2.5, -3.2], [-4.9, 2.3, -3.7], smooth(p)), [0, 1.5, -5.9], 0, 44);
  } },
  { name: "next", from: a(58), to: a(71), world: "night", draw: (w, s, p, T) => {
    w.tick(T);
    stand(w.bhishma, 0, -1.5, 0); w.bhishma.idle(T);
    const z = lerp(3.6, 1.0, smooth(p));
    w.five.forEach((q: Person, i: number) => { const x = [0, -0.85, 0.85, -1.65, 1.65][i]; stand(q, x, z + Math.abs(x) * 0.55, PI); if (p < 0.92) q.walk(T * 6 + i); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.6, 4.4, 9.4], [0.3, 3.4, 7.8], smooth(p)), [0, 1.2, -0.8], 0, 46);
    return [tag("Bhishma", [0, 2.35, -1.5], 1, "#ffe08a", 46)];
  } },
  { name: "loop", from: a(71), to: END, world: F, draw: (w, s, p, T) => {
    hero(w, T, 0, lerp(6.2, 5.6, smooth(clamp(p))), lerp(0.05, 0.2, p));
  } },
];

const n0 = a(16);
const step = Math.round((a(17) - n0) / 3);

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q26-kavach-kyun-utaara/vo.wav" worlds={worlds} shots={shots} flashes={[a(7)]} keywords={["Yudhishthir", "kavach", "dushman", "Darr", "Bhishma", "ijaazat", "Jeeto", "shaap", "aashirwaad", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="clang" at={a(7)} volume={0.4} /><Sfx name="whoosh" at={a(8)} /><Sfx name="whoosh" at={a(11)} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} /><Sfx name="boom" at={a(17)} volume={0.5} />
      <Sfx name="whoosh" at={a(22)} /><Sfx name="dhol" at={a(28)} volume={0.45} /><Sfx name="shankh" at={a(35)} volume={0.3} /><Sfx name="boom" at={a(39)} volume={0.5} />
      <Sfx name="dhol" at={a(41)} volume={0.5} /><Sfx name="dhol" at={a(42)} volume={0.5} /><Sfx name="dhol" at={a(44)} volume={0.5} /><Sfx name="whoosh" at={a(51)} /><Sfx name="whoosh" at={a(58)} /><Sfx name="whoosh" at={a(71)} />
    </>}>
    <Big from={0} to={a(8)} text="Yudhishthir ne|*kavach kyun utaara?*" size={84} />
    <Big from={a(8)} to={a(11)} text="Hathiyar bhi|*rakh diye!*" size={104} />
    <Big from={a(11)} to={a(16)} text="Paidal, *dushman*|ki taraf!" size={96} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(17)} text="Socho!|*1*" size={130} />
    <Big from={a(17)} to={a(22)} text="Sainik bole:|*Darr gaya!*" size={104} />
    <Big from={a(22)} to={a(28)} text="Par woh gaye|*Bhishma* ke paas" size={90} />
    <Big from={a(28)} to={a(32)} text="Ladne ki|*ijaazat* maangne" size={96} />
    <Big from={a(32)} to={a(36)} text="Bhishma:|*Jeeto!*" size={120} />
    <Big from={a(36)} to={a(41)} text="Na aate,|to *shaap!*" size={112} />
    <Big from={a(41)} to={a(51)} text="Teeno ne diya|*aashirwaad*" size={96} />
    <Big from={a(51)} to={a(58)} text="Tum hote,|to *jhukte?*" size={112} />
    <Big from={a(58)} to={a(62)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(62)} to={a(71)} text="Kal: Bhishma ne|*haar ka raaz*|kyun bataya?" size={82} />
    <Big from={a(71)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
