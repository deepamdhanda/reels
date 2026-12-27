// 3D quiz reel: why did Bhishma tell the Pandavas how Bhishma could be brought down? (Bhishma Parva XLIII, CVIII)
// Only human characters are shown. Armies, clothes, colours, the tent and the camera views are our own drawing.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, crowd, cyl, fire, flag, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q27-bhishma-ka-raaz/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 29);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;

const BHISHMA = { cloth: "#f4f1e8", armour: "#c9d3dc", trim: "#f2b632", crown: true, beard: "#f4f2ee", hair: "#e8e6e0", skin: "#b9804f" } as const;
const ARJUN = { cloth: "#fff3d6", trim: "#f2b632", crown: true, skin: "#a96c43" } as const;
const SHIKHANDI = { cloth: "#f3e3bd", armour: "#2f8f5b", trim: "#f2b632", helmet: "#d9a02b", skin: "#c08552" } as const;

const stand = (p: Person, x: number, z: number, ry: number, s = 1, y = 0) => {
  p.group.visible = true; p.group.userData.y = y; put(p.group, [x, y, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};
const aim = (p: Person, q: number) => { p.armL.rotation.x = -1.5 * q; p.armR.rotation.x = -1.15 * q; p.armR.rotation.z = -0.5 * q; };

const arrowGeo = () => [P(cyl(0.022, 0.022, 1.3, 5), "#7a4d28", [0, 0.65, 0]), P(new THREE.ConeGeometry(0.06, 0.2, 4), "#e8eef4", [0, -0.02, 0], [PI, 0, 0]), P(box(0.16, 0.24, 0.015), "#f4ecd6", [0, 1.24, 0]), P(box(0.015, 0.24, 0.16), "#d2463b", [0, 1.24, 0])];

const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#3a72bd", "#f4b071", "#ffe3ac"], fog: ["#f1c288", 36, 100], sun: [-10, 20, 16], sunColor: "#ffe6b8", sunPower: 2.7, ambient: "#fff0d8", groundLight: "#a9744a", ambientPower: 1.6, shadow: 16 });
    S.add(ground(220, 220, 70, ["#d8a765", "#d29f5c", "#dcae6e"], { bump: 0.08 }));
    const rn = rng(5);
    const army = (geo: THREE.BufferGeometry, cols: number, rows: number, z0: number, dir: number, ry: number) => {
      const c = crowd(geo, cols * rows, false); S.add(c.mesh);
      const j = Array.from({ length: cols * rows }, () => [rn() - 0.5, rn() - 0.5, rn() * 9]);
      return (T: number, back = 0) => { for (let i = 0; i < cols * rows; i++) { const k = i % cols, r = Math.floor(i / cols); c.set(i, (k - (cols - 1) / 2) * 0.95 + j[i][0] * (0.2 + back * 0.4), Math.abs(Math.sin(T * (3 + back * 2) + j[i][2])) * (0.035 + back * 0.04), z0 + dir * (r * 1.05 + j[i][1] * 0.2 + back * (1 + Math.abs(j[i][0]) * 2)), ry); } };
    };
    const red = army(soldierGeo({ cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), 24, 13, -7.5, -1, 0);
    const blue = army(soldierGeo({ cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" }), 24, 11, 7.5, 1, PI);
    const banners = Array.from({ length: 14 }, (_, i) => { const far = i < 8; const f = flag(1.5, 0.9, far ? (i % 2 ? "#a3232b" : "#5b1f2b") : (i % 2 ? "#f29a2e" : "#2f6fd0"), 4.2); f.group.position.set(far ? (i - 3.5) * 2.7 : (i - 10.5) * 3.4, 0, far ? -9 - (i % 3) * 3 : 10 + (i % 3) * 3); S.add(f.group); return f; });
    const car = mesh(chariotGeo("#d8dee6", "#fff6df")); S.add(car);
    const bhishma = person({ ...BHISHMA, bow: true }), shikhandi = person({ ...SHIKHANDI, bow: true }), arjun = person({ ...ARJUN, armour: "#e8a21f", bow: true });
    S.add(bhishma.group, shikhandi.group, arjun.group);
    // fallen shields and spears where the Pandava line stood
    const litter = new THREE.Group();
    for (let i = 0; i < 26; i++) {
      const m = i % 2 ? mesh([P(cyl(0.34, 0.34, 0.06, 12), "#f2b632"), P(ball(0.09, 0), "#2f6fd0", [0, 0.06, 0])]) : mesh([P(cyl(0.025, 0.025, 2.0, 5), "#6b4423", [0, 0, 0], [PI / 2, 0, 0]), P(new THREE.ConeGeometry(0.07, 0.24, 4), "#e8eef4", [0, 0, 1.1], [PI / 2, 0, 0])]);
      put(m, [(rn() - 0.5) * 11, 0.05, 1.5 + rn() * 5.5], rn() * 6); litter.add(m);
    }
    S.add(litter);
    const arrows = crowd(mesh(arrowGeo()).geometry, 46, false); S.add(arrows.mesh);
    const seeds = Array.from({ length: 46 }, () => ({ x: (rn() - 0.5) * 10, z: 2 + rn() * 7, o: rn() }));
    /** arrows fly in arcs from z0 and stick in the ground */
    const volley = (T: number, z0: number, on: boolean) => {
      arrows.mesh.visible = on;
      seeds.forEach((q, i) => {
        const p = Math.min(1, ((T * 0.75 + q.o) % 1) * 1.45);
        const x = lerp(q.x * 0.15, q.x, p), z = lerp(z0, q.z, p), y = p < 1 ? 1.6 * (1 - p) + Math.sin(p * PI) * 2.6 : 0;
        const vy = p < 1 ? -1.6 + Math.cos(p * PI) * PI * 2.6 : -8;
        arrows.set(i, x, y, z, 0, 0.8, Math.atan2(-(q.z - z0), -vy) + 0); // tail points back along the flight
      });
    };
    const people = [bhishma, shikhandi, arjun];
    const tick = (T: number, back = 0) => {
      red(T); blue(T, back); banners.forEach((f, i) => f.tick(T + i));
      people.forEach((p) => { p.group.visible = false; });
      car.visible = false; litter.visible = false; arrows.mesh.visible = false;
    };
    return { stage: S, bhishma, shikhandi, arjun, car, litter, volley, tick };
  },
  night: () => {
    const S = stage({ sky: ["#151c4e", "#3b3676", "#8a5580"], fog: ["#453568", 26, 70], sun: [-6, 16, 10], sunColor: "#b4c0ff", sunPower: 1.7, ambient: "#cbc6f4", groundLight: "#7a5640", ambientPower: 1.55, shadow: 12 });
    S.add(ground(90, 90, 40, ["#8a6a4a", "#80603f", "#907050"], { bump: 0.08 }));
    const tent = (x: number, z: number, s: number, c: string) => { const m = mesh([P(new THREE.ConeGeometry(2.2, 1.9, 8), c, [0, 3.0, 0]), P(cyl(1.9, 2.0, 2.1, 8), "#e9d3a2", [0, 1.05, 0]), P(box(1.1, 1.6, 0.1), "#3a2430", [0, 0.8, 1.96]), P(ball(0.14, 1), "#ffd35c", [0, 4.0, 0])]); put(m, [x, 0, z], 0, s); S.add(m); };
    tent(0, -5.2, 1.25, "#a3232b"); tent(-5.5, -9, 1, "#5b1f2b"); tent(5.5, -10, 1, "#a3232b"); tent(-2, -15, 1, "#5b1f2b");
    const fires = [-2.1, 2.1].map((x) => { const f = fire(12, 0.3, 0.3, 0.75, x > 0 ? 4 : 9); f.group.position.set(x, 0.45, -1.4); S.add(f.group); const bowl = mesh([P(cyl(0.3, 0.12, 0.45, 8), "#c98a2c", [0, 0.22, 0])]); put(bowl, [x, 0, -1.4]); S.add(bowl); const l = new THREE.PointLight("#ffa040", 16, 10); l.position.set(x, 1.6, -0.8); S.add(l); return f; });
    const stars: THREE.BufferGeometry[] = [], rn = rng(21);
    for (let i = 0; i < 100; i++) stars.push(P(ball(0.09, 0), "#fff", [(rn() - 0.5) * 60, 7 + rn() * 26, -30]));
    S.add(new THREE.Mesh(mesh(stars).geometry, new THREE.MeshBasicMaterial({ color: "#fff6cf", fog: false })));
    const bhishma = person(BHISHMA); S.add(bhishma.group);
    const five = [0, 1, 2, 3, 4].map((i) => { const p = person({ cloth: ["#fff6e0", "#e07b2a", "#f3e3bd", "#8fc0e8", "#c6e29a"][i], trim: "#f2b632", crown: true, skin: "#b97a4c" }); S.add(p.group); return p; });
    // weapons and armour left behind
    const pile = mesh([
      ...[-0.5, -0.2, 0.15, 0.45].map((x, i) => P(cyl(0.028, 0.028, 2.2, 5), "#8a5a35", [x, 0.08 + i * 0.03, 0], [PI / 2, 0, 0.7 - i * 0.45])),
      P(new THREE.TorusGeometry(0.7, 0.04, 6, 22, PI * 0.86), "#e0a93a", [-0.2, 0.12, 0.2], [PI / 2, 0, 0.25]), P(cyl(0.34, 0.34, 0.08, 14), "#f2b632", [0.6, 0.1, 0.4]), P(cyl(0.3, 0.23, 0.55, 9), "#c9d3dc", [-0.7, 0.2, 0.45], [-1.45, 0, 0]),
    ]);
    S.add(pile);
    const tick = (T: number) => { fires.forEach((f) => f.tick(T)); pile.visible = true; five.forEach((p) => (p.group.visible = false)); stand(bhishma, 0, -2.4, 0); bhishma.idle(T); };
    return { stage: S, bhishma, five, pile, tick };
  },
  memory: () => {
    const S = stage({ sky: ["#f29a5a", "#ffcf7d", "#fff0c0"], fog: ["#ffdc9a", 18, 60], sun: [-6, 14, 12], sunColor: "#ffe2a8", sunPower: 2.4, ambient: "#fff3d8", groundLight: "#b9844e", ambientPower: 1.6, shadow: 8 });
    S.add(ground(80, 80, 36, ["#c9a35c", "#bd9a55", "#d3ae68"], { bump: 0.05 }));
    const pillars = [-2.4, 2.4].flatMap((x) => [-1.6, -5].map((z) => mesh([P(cyl(0.22, 0.28, 3.6, 8), "#e9d3a2", [x, 1.8, z]), P(box(0.8, 0.25, 0.8), "#c9652e", [x, 3.7, z]), P(box(0.8, 0.25, 0.8), "#c9652e", [x, 0.12, z])])));
    S.add(...pillars, mesh([P(box(1.3, 0.45, 0.8), "#a3232b", [0, 0.23, -0.15]), P(box(1.4, 0.1, 0.9), "#f2b632", [0, 0.48, -0.15]), P(box(1.4, 1.5, 0.14), "#8a3b20", [0, 1.2, -0.62]), P(ball(0.18, 1), "#ffd35c", [0, 2.1, -0.62])]));
    // Bhishma seated: the standing legs are hidden and replaced by bent ones
    const bhishma = person({ ...BHISHMA, armour: undefined, top: "#f4f1e8" });
    bhishma.legL.visible = false; bhishma.legR.visible = false;
    const lap = mesh([-0.13, 0.13].flatMap((x) => [P(cyl(0.11, 0.1, 0.55, 7), "#f4f1e8", [x, 0.6, 0.2], [PI / 2, 0, 0]), P(cyl(0.075, 0.055, 0.56, 6), "#b9804f", [x, 0.3, 0.46]), P(box(0.11, 0.07, 0.22), "#5a3420", [x, 0.04, 0.5])]));
    S.add(bhishma.group, lap);
    const child = person({ cloth: "#2f8fd0", trim: "#f2b632", skin: "#a96c43" }); S.add(child.group);
    return { stage: S, bhishma, child };
  },
  dusk: () => {
    const S = stage({ sky: ["#20285e", "#8a4a78", "#ffab5c"], fog: ["#b06a6a", 24, 70], sun: [-10, 10, 10], sunColor: "#ffc078", sunPower: 2.4, ambient: "#ffd9c0", groundLight: "#7a5640", ambientPower: 1.55, shadow: 10 });
    S.add(ground(100, 100, 40, ["#9a7248", "#8e6942", "#a67c50"], { bump: 0.08 }));
    const three = [-0.12, 0.22, 0.56].map((x) => { const m = mesh([P(cyl(0.035, 0.035, 1.3, 6), "#7a4d28", [0, 0.65, 0]), P(new THREE.ConeGeometry(0.09, 0.28, 4), "#e8eef4", [0, 0.02, 0], [PI, 0, 0]), P(new THREE.ConeGeometry(0.11, 0.34, 4), "#d2463b", [0, 1.22, 0]), P(ball(0.05, 0), "#f2b632", [0, 1.42, 0])]); put(m, [x, 0, 0]); m.scale.setScalar(1.15); S.add(m); return m; });
    const arjun = person({ ...ARJUN, armour: "#e8a21f", bow: true }); S.add(arjun.group);
    const glowL = new THREE.PointLight("#ffd36a", 10, 7); glowL.position.set(0, 1.6, 1); S.add(glowL);
    return { stage: S, three, arjun };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 52) => ({ text, at, show, color, size });
const F = "field", N = "night";

/** Bhishma alone in front of the Kaurava army, facing the camera. */
const hero = (w: any, T: number, dist: number, yaw: number) => {
  w.tick(T);
  stand(w.bhishma, 0, 0, 0); w.bhishma.idle(T);
  w.car.visible = true; put(w.car, [1.9, 0, -5.6], -0.25);
  w.stage.follow([0, 0, 0]); w.stage.orbit([0, 1.45, 0], dist, yaw, 0.09, 40);
};
/** Shikhandi in front, Arjuna behind, both facing Bhishma. */
const lineUp = (w: any, T: number) => {
  w.tick(T);
  stand(w.bhishma, 0, -2.6, 0); stand(w.shikhandi, 0, 1.0, PI); stand(w.arjun, 0, 2.6, PI);
  w.stage.follow([0, 0, 0]);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(9), world: F, draw: (w, s, p, T) => {
    hero(w, T, lerp(5.0, 4.0, smooth(p)), lerp(0.3, 0.08, p));
  } },
  { name: "nine", from: a(9), to: a(15), world: F, draw: (w, s, p, T) => {
    w.tick(T, p * 2.2);
    stand(w.bhishma, 0, -1.2, 0, 1.15, 0.95); w.car.visible = true; put(w.car, [0, 0, -1.3], 0);
    aim(w.bhishma, 1); w.litter.visible = true; w.volley(T, -0.5, true);
    w.stage.follow([0, 0, 2]); w.stage.look(mix3([4.6, 4.8, -7.4], [3.2, 4.2, -6.2], smooth(p)), [0, 1.7, 1.2], 0, 50);
    return [tag(`Din ${Math.min(9, 1 + Math.floor(ramp(p, 0, 0.6) * 8.01))}`, [-1.6, 2.2, -1.2], 1, "#ffffff", 72), tag("Pandav sena", [0, 0.4, 8.5], ramp(s, 0.5, 0.8), "#9fd0ff", 52)];
  } },
  { name: "think", from: a(15), to: a(16), world: F, draw: (w, s, p, T) => {
    w.tick(T, 2.2); stand(w.bhishma, 0, -1.2, 0, 1.6);
    w.litter.visible = true; w.car.visible = true; put(w.car, [0, 0, -5], 0);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.5, 3.0, 7.0], [0.6, 2.4, 4.4], smooth(p)), [0, 1.8, -1.2], 0, 46);
    return [tag("Inhe kaise rokein?", [0, 0.95, -0.6], ramp(s, 0.3, 0.6), "#9fd0ff", 56)];
  } },
  { name: "walk", from: a(16), to: a(25), world: N, draw: (w, s, p, T) => {
    w.tick(T); put(w.pile, [0, 0, 3.4]);
    const z = lerp(3.0, 0.1, smooth(p));
    w.five.forEach((q: Person, i: number) => { const x = [0, -0.8, 0.8, -1.5, 1.5][i]; stand(q, x, z + Math.abs(x) * 0.6, PI); if (p < 0.92) q.walk(T * 6.5 + i); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([2.4, 5.0, 9.6], [0.8, 3.6, 7.4], smooth(p)), [0, 1.0, 0], 0, 46);
    return [tag("Pandav", [-1.7, 2.6, z + 1], 1, "#9fd0ff", 52), tag("Hathiyar peeche", [-1.3, 1.7, 3.4], ramp(T, a(19) / 30, a(19) / 30 + 0.3), "#ffe08a", 50)];
  } },
  { name: "vow", from: a(25), to: a(29), world: N, draw: (w, s, p, T) => {
    w.tick(T); w.pile.visible = false;
    stand(w.five[0], 0.2, -0.5, PI); w.five[0].armL.rotation.x = -0.9; w.five[0].armR.rotation.x = -0.9; w.five[0].armL.rotation.z = 0.45; w.five[0].armR.rotation.z = -0.45;
    w.bhishma.armR.rotation.x = -1.8 * ramp(s, 0.1, 0.5);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([5.6, 2.6, 1.6], [4.6, 2.3, 1.0], smooth(p)), [0, 1.3, -1.45], 0, 46);
    return [tag("Bhishma", [0, 2.35, -2.4], 1, "#ffe08a", 50), tag("Yudhishthir", [0.2, 0.75, -0.5], 1, "#9fd0ff", 50)];
  } },
  { name: "sides", from: a(29), to: a(36), world: N, draw: (w, s, p, T) => {
    w.tick(T); w.pile.visible = false;
    stand(w.five[0], 0, -0.2, PI);
    const q = ramp(T, a(33) / 30, a(33) / 30 + 0.4);
    w.bhishma.armR.rotation.x = -1.8 * q; w.bhishma.armL.rotation.x = -1.5 * (1 - q);
    w.stage.follow([0, 0, -1]); w.stage.look(mix3([-1.9, 2.5, 3.6], [-1.3, 2.2, 2.8], smooth(p)), [0, 1.35, -2.0], 0, 44);
    return [tag("Ladai: Duryodhan", [-0.5, 0.55, -2.4], ramp(T, a(29) / 30, a(29) / 30 + 0.3), "#ff9a86", 54), tag("Salah: Pandav", [0.3, 1.0, -0.4], q, "#9fd0ff", 56)];
  } },
  { name: "shikhandi", from: a(36), to: a(41), world: F, draw: (w, s, p, T) => {
    lineUp(w, T); w.arjun.group.visible = false;
    w.stage.look(mix3([2.2, 2.4, -3.4], [1.0, 2.1, -2.5], smooth(p)), [0, 1.35, 1.0], 0, 40);
    return [tag("Shikhandi", [0.8, 1.5, 0.9], 1, "#9ff0c0", 54)];
  } },
  { name: "nobow", from: a(41), to: a(46), world: F, draw: (w, s, p, T) => {
    lineUp(w, T); w.arjun.group.visible = false;
    aim(w.bhishma, 1 - ramp(T, a(43) / 30, a(43) / 30 + 0.6));
    w.stage.look(mix3([2.3, 2.9, 5.4], [1.7, 2.6, 4.4], smooth(p)), [0, 1.3, -1.0], 0, 42);
    return [tag("Bhishma", [0, 0.5, -2.6], 1, "#ffe08a", 50), tag("Shikhandi", [-1.0, 1.9, 1.0], 1, "#9ff0c0", 50)];
  } },
  { name: "front", from: a(46), to: a(49), world: F, draw: (w, s, p, T) => {
    lineUp(w, T);
    w.stage.look(mix3([3.4, 4.8, 9.0], [2.8, 4.3, 8.2], smooth(p)), [-0.1, 1.3, 0], 0, 42);
    return [tag("Bhishma", [1.2, 1.3, -2.6], 1, "#ffe08a", 48), tag("Shikhandi", [-1.2, 1.3, 1.0], 1, "#9ff0c0", 48), tag("Arjun", [-1.1, 1.1, 2.6], 1, "#ffb15c", 48)];
  } },
  { name: "memory", from: a(49), to: a(59), world: "memory", draw: (w, s, p, T) => {
    stand(w.bhishma, 0, -0.15, 0, 1, -0.24); w.bhishma.armL.rotation.x = -0.8; w.bhishma.armR.rotation.x = -0.8;
    const q = ramp(p, 0.05, 0.5);
    stand(w.child, lerp(0.75, 0.05, q), lerp(1.35, 0.28, q), lerp(PI + 0.5, PI + 0.15, q), 0.6, lerp(0, 0.3, q));
    w.child.armL.rotation.x = -1.7; w.child.armR.rotation.x = -1.7; if (q < 1) w.child.walk(T * 7, 0.5); else { w.child.legL.rotation.x = -1.2; w.child.legR.rotation.x = -1.2; }
    w.stage.look(mix3([3.6, 2.2, 3.6], [1.9, 1.9, 4.0], smooth(p)), [0, 1.6, 0.2], 0, 42);
    return [tag("Nanha Arjun", [-0.8, 0.95, 0.4], ramp(s, 0.4, 0.7), "#ffb15c", 50), tag("Bhishma", [0.85, 1.55, -0.15], 1, "#ffe08a", 48)];
  } },
  { name: "debate", from: a(59), to: a(63), world: F, draw: (w, s, p, T) => {
    w.tick(T); stand(w.bhishma, 0, 0, 0); w.car.visible = true; put(w.car, [2.8, 0, -4.4], -0.3);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.0, 2.0, 4.1], [-1.1, 2.0, 3.7], smooth(p)), [0, 1.8, 0], 0, 40);
  } },
  { name: "next", from: a(63), to: a(77), world: "dusk", draw: (w, s, p, T) => {
    stand(w.arjun, -0.85, -0.8, 0.25); w.arjun.idle(T);
    w.three.forEach((m: THREE.Mesh, i: number) => { const q = ramp(T, a(68 + i * 2) / 30 - 0.2, a(68 + i * 2) / 30 + 0.15); m.visible = q > 0.01; m.position.y = lerp(3.5, 0, q); });
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.2, 2.5, 4.9], [0.2, 2.2, 4.0], smooth(p)), [0, 1.5, -0.5], 0, 44);
    return [tag("Arjun", [-0.8, 2.3, -0.7], 1, "#ffb15c", 46), tag("Teeron ka takiya?", [0.35, 2.05, 0], ramp(T, a(72) / 30, a(72) / 30 + 0.3), "#ffe08a", 54)];
  } },
  { name: "loop", from: a(77), to: END, world: F, draw: (w, s, p, T) => {
    hero(w, T, lerp(5.6, 5.0, smooth(p)), lerp(0.45, 0.3, p));
  } },
];

const n0 = a(15) + Math.round((a(16) - a(15)) * 0.18);
const step = Math.round((a(16) - n0) / 3);

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q27-bhishma-ka-raaz/vo.wav" worlds={worlds} shots={shots} flashes={[a(15)]} keywords={["Bhishma", "haar", "raaz", "Nau", "hathiyar", "vaada", "salah", "Shikhandi", "baan", "Arjun", "teer", "takiya", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(9)} /><Sfx name="boom" at={a(15)} volume={0.45} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="whoosh" at={a(16)} /><Sfx name="dhol" at={a(25)} volume={0.45} /><Sfx name="whoosh" at={a(29)} /><Sfx name="boom" at={a(36)} volume={0.45} />
      <Sfx name="clang" at={a(43)} volume={0.3} /><Sfx name="whoosh" at={a(46)} /><Sfx name="shankh" at={a(59)} volume={0.25} /><Sfx name="whoosh" at={a(63)} />
      <Sfx name="dhol" at={a(68)} volume={0.45} /><Sfx name="dhol" at={a(70)} volume={0.45} /><Sfx name="dhol" at={a(72)} volume={0.45} /><Sfx name="whoosh" at={a(77)} />
    </>}>
    <Big from={0} to={a(9)} text="Bhishma ne apni|*haar ka raaz*|khud kyun bataya?" size={86} />
    <Big from={a(9)} to={a(15)} text="9 din se|*sena katti rahi*" size={96} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(16)} text="Socho!|*1*" size={130} />
    <Big from={a(16)} to={a(25)} text="Raat ko,|*bina hathiyar*" size={100} />
    <Big from={a(25)} to={a(29)} text="Kyunki...|*ek vaada tha!*" size={104} />
    <Big from={a(29)} to={a(36)} text="Ladunga unke liye,|*salah tumhe*" size={90} />
    <Big from={a(36)} to={a(41)} text="Shikhandi|*pehle stri the*" size={100} />
    <Big from={a(41)} to={a(46)} text="Un par|*baan nahi!*" size={112} />
    <Big from={a(46)} to={a(49)} text="Unhe|*aage rakho!*" size={112} />
    <Big from={a(49)} to={a(59)} text="Jinki god mein khele,|*unhi par teer?*" size={84} />
    <Big from={a(59)} to={a(63)} text="Bhishma ne|*sahi kiya?*" size={112} />
    <Big from={a(63)} to={a(67)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(67)} to={a(77)} text="Kal: Arjun ne|*teeron ka takiya*|kyun diya?" size={82} />
    <Big from={a(77)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
