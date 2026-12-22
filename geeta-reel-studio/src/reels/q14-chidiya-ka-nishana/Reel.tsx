// 3D quiz reel: in Drona's archery test, what did Arjuna see? The bird's head (Adi Parva, Ganguli), not "the eye". No deity is shown.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, ground, join, lerp, mesh, mix3, P, person, ramp, rng, rockGeo, smooth, stage, THREE, treeGeo, water, type Look, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q14-chidiya-ka-nishana/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.38);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

const DRONA: Look = { cloth: "#f6efdc", top: "#efe6cc", hair: "#d9d5cc", trim: "#c8771f" };
const ARJUN: Look = { cloth: "#fff4d8", armour: "#2f63b5", turban: "#ff8a1f", trim: "#f2b632", bow: true };
const YUDHI: Look = { cloth: "#f7f0dc", armour: "#e6b23c", turban: "#f7f0dc", trim: "#a83224", bow: true };
const BHEEM: Look = { cloth: "#efe3c6", armour: "#b3261e", turban: "#5a1d18", trim: "#f2b632" };
const DURYO: Look = { cloth: "#4a1a2a", armour: "#7d2b34", turban: "#2a1020", trim: "#f2b632", bow: true };

const BIRD_AT: V3 = [0, 5.64, 0.25];

/** A painted wooden bird; the head is separate so it can be shown alone. Faces +x (seen side-on). */
const makeBird = () => {
  const g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  body.add(mesh([
    P(ball(0.5, 1), "#1f8f5f", [0, 0, 0], [0, 0, 0.15], [1.25, 0.85, 0.8]), P(ball(0.36, 1), "#ffd35c", [0.2, -0.12, 0], [0, 0, 0], [1, 0.8, 0.95]),
    P(new THREE.ConeGeometry(0.24, 1.0, 4), "#d2263b", [-0.95, -0.05, 0], [0, 0, Math.PI / 2 - 0.1], [1, 1, 0.4]),
    P(ball(0.34, 1), "#146b8a", [-0.12, 0.08, 0.36], [0, 0, 0.25], [1.4, 0.65, 0.3]), P(ball(0.34, 1), "#146b8a", [-0.12, 0.08, -0.36], [0, 0, 0.25], [1.4, 0.65, 0.3]),
    P(cyl(0.035, 0.035, 0.35, 5), "#8a5a20", [-0.05, -0.45, 0.14]), P(cyl(0.035, 0.035, 0.35, 5), "#8a5a20", [0.15, -0.45, -0.14]),
  ]));
  head.add(mesh([
    P(ball(0.31, 2), "#27a86f"), P(new THREE.ConeGeometry(0.13, 0.42, 5), "#ff8a1f", [0.44, -0.04, 0], [0, 0, -Math.PI / 2]),
    P(ball(0.095, 1), "#fff8e6", [0.1, 0.08, 0.26]), P(ball(0.05, 1), "#120c08", [0.12, 0.08, 0.34]), P(ball(0.095, 1), "#fff8e6", [0.1, 0.08, -0.26]), P(ball(0.05, 1), "#120c08", [0.12, 0.08, -0.34]),
    P(new THREE.ConeGeometry(0.07, 0.3, 4), "#d2263b", [-0.08, 0.36, 0], [0, 0, 0.5]),
  ]));
  head.position.set(0.62, 0.42, 0); g.add(body, head);
  return { group: g, body, head };
};
const arrowGeo = () => join([P(cyl(0.035, 0.035, 1.3, 6), "#7a4d28", [0, 0, 0], [Math.PI / 2, 0, 0]), P(new THREE.ConeGeometry(0.1, 0.28, 5), "#e8eef2", [0, 0, 0.76], [Math.PI / 2, 0, 0]), P(box(0.02, 0.22, 0.28), "#d2263b", [0, 0, -0.55]), P(box(0.22, 0.02, 0.28), "#d2263b", [0, 0, -0.55])]);

const worlds: Worlds = {
  ground: () => {
    const S = stage({ sky: ["#1b5fb0", "#6db6ec", "#ffe3b0"], fog: ["#ecd9ae", 40, 140], sun: [-12, 22, 16], sunColor: "#fff0c8", sunPower: 2.7, ambient: "#fff2dc", groundLight: "#a07a4a", ambientPower: 1.5, shadow: 18 });
    S.add(ground(300, 300, 70, ["#d9ab69", "#d3a35f", "#dfb474", "#cc9c58"], { bump: 0.1 }));
    const r = rng(8);
    for (let i = 0; i < 70; i++) { const an = r() * 6.28, d = 24 + r() * 50; S.add(put(mesh(treeGeo(i, i % 2 ? "#4f8a38" : "#6a9a3a"), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 1 + r())); }
    for (let i = 0; i < 9; i++) S.add(put(mesh(rockGeo(i, "#a98a62")), [(i % 2 ? 1 : -1) * (4 + r() * 6), 0.1, -4 + r() * 14], r() * 6, 0.3 + r() * 0.4));
    // the test tree: trunk, one bare branch on top for the bird, leaves below it
    const trunk = mesh([P(cyl(0.26, 0.48, 4.9, 7), "#6f4a2a", [-0.45, 2.45, -0.2]), P(cyl(0.09, 0.14, 2.2, 6), "#7c5431", [0.1, 4.95, 0.1], [0, 0, -1.37]), P(cyl(0.1, 0.17, 1.6, 6), "#6f4a2a", [-1.2, 4.3, -0.2], [0, 0, 0.85])]); S.add(trunk);
    const leaves = new THREE.Group();
    ([[-1.7, 4.7, -0.5, 1.05], [-0.8, 4.0, -1.0, 1.15], [0.6, 3.9, -0.9, 0.85], [-1.9, 3.8, 0.1, 0.8], [-1.2, 5.6, -0.9, 0.8]] as const).forEach(([x, y, z, s], i) => { const m = mesh(P(ball(s, 1), i % 2 ? "#3f8f3f" : "#5fa646")); m.position.set(x, y, z); leaves.add(m); });
    S.add(leaves);
    const bird = makeBird(); S.add(bird.group);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 6, 36), new THREE.MeshBasicMaterial({ color: "#ff2d1a" })); S.add(ring);
    const man = (l: Look, s = 1) => { const m = person(l); m.group.scale.setScalar(s); S.add(m.group); return { ...m, s }; };
    const beardOn = (g: THREE.Group) => g.add(mesh([P(new THREE.ConeGeometry(0.12, 0.38, 6), "#f4f1ea", [0, 1.31, 0.15], [Math.PI - 0.12, 0, 0], [1, 1, 0.55])]));
    const drona = man(DRONA, 1.15), arjun = man(ARJUN, 1.08), yudhi = man(YUDHI, 1.08), bheem = man(BHEEM, 1.25), duryo = man(DURYO, 1.1);
    const extra = [0, 1, 2, 3].map((i) => man(i % 2 ? DURYO : BHEEM, 0.95));
    const arrow = mesh(arrowGeo()); S.add(arrow);
    beardOn(drona.group);
    const all = [drona, arjun, yudhi, bheem, duryo, ...extra];
    const noTree = () => { trunk.visible = leaves.visible = bird.group.visible = false; };
    /** put everything back to its normal place; every shot starts from this */
    const reset = (T: number) => {
      trunk.visible = leaves.visible = true; trunk.scale.setScalar(1); leaves.scale.setScalar(1); leaves.position.set(0, 0, 0);
      bird.group.visible = bird.body.visible = bird.head.visible = true; bird.group.position.set(BIRD_AT[0], BIRD_AT[1] + Math.sin(T * 2) * 0.015, BIRD_AT[2]); bird.group.rotation.set(0, 0, 0); bird.head.position.set(0.62, 0.42, 0); bird.head.rotation.set(0, Math.sin(T * 1.3) * 0.12, 0);
      ring.visible = false; arrow.visible = false;
      all.forEach((m) => { m.group.visible = false; m.group.scale.setScalar(m.s); m.idle(T); m.armL.rotation.set(0, 0, 0); m.armR.rotation.set(0, 0, 0); });
    };
    const stand = (m: typeof drona, x: number, z: number, ry = Math.PI, s = 1) => { m.group.visible = s > 0.02; put(m.group, [x, 0, z], ry, m.s * Math.max(0.001, s)); };
    const aim = (m: typeof drona, pull = 1) => { m.armL.rotation.x = -1.75 * pull; m.armR.rotation.x = -1.35 * pull; };
    const ringAt = (p: V3, s: number, T: number) => { ring.visible = s > 0.02; ring.position.set(...p); ring.scale.setScalar(Math.max(0.001, s * (1 + Math.sin(T * 7) * 0.06))); };
    return { stage: S, noTree, reset, stand, aim, ringAt, drona, arjun, yudhi, bheem, duryo, extra, trunk, leaves, bird, arrow };
  },
  river: () => {
    const S = stage({ sky: ["#245a96", "#77b6dc", "#ffd9a0"], fog: ["#e8cfa0", 40, 130], sun: [-12, 22, 14], sunColor: "#ffe8c0", sunPower: 2.6, ambient: "#fff0da", groundLight: "#5a7a6a", ambientPower: 1.5, shadow: 16 });
    const river = water(70, 90, 80, "#1f93b0", { amp: 0.09 }); S.add(river.mesh);
    const r = rng(15);
    for (let i = 0; i < 50; i++) { const side = i % 2 ? 1 : -1, z = -30 + r() * 45; S.add(put(mesh(i % 3 ? treeGeo(i, "#4f8a38") : rockGeo(i, "#9a8262"), { shadow: false }), [side * (8 + r() * 8), 0.2, z], r() * 6, 0.8 + r() * 0.7)); }
    const drona = person(DRONA); put(drona.group, [0, -0.85, 5.2], 0.2, 1.25); S.add(drona.group);
    drona.group.add(mesh([P(new THREE.ConeGeometry(0.12, 0.38, 6), "#f4f1ea", [0, 1.31, 0.15], [Math.PI - 0.12, 0, 0], [1, 1, 0.55])]));
    const croc = new THREE.Group(); croc.add(mesh([
      P(ball(0.45, 1), "#4c7a34", [0, 0, -0.1], [0, 0, 0], [2, 0.75, 1]), P(box(0.95, 0.2, 0.42), "#5d8c3c", [1.25, 0.02, 0]), P(box(0.9, 0.1, 0.36), "#c9c27a", [1.2, -0.14, 0]),
      P(new THREE.ConeGeometry(0.3, 1.4, 5), "#4c7a34", [-1.5, -0.02, -0.1], [0, 0, Math.PI / 2]),
      P(ball(0.12, 1), "#ffe066", [0.72, 0.3, 0.18]), P(ball(0.12, 1), "#ffe066", [0.72, 0.3, -0.18]), P(ball(0.05, 0), "#111", [0.78, 0.32, 0.27]), P(ball(0.05, 0), "#111", [0.78, 0.32, -0.27]),
      ...[0, 1, 2, 3, 4].map((i) => P(new THREE.ConeGeometry(0.09, 0.22, 4), "#2f5222", [-0.8 + i * 0.3, 0.36, -0.1])),
      ...[0, 1, 2, 3].map((i) => P(new THREE.ConeGeometry(0.035, 0.1, 4), "#fff8e6", [1.0 + i * 0.2, -0.08, 0.2], [Math.PI, 0, 0])),
    ])); S.add(croc);
    const snake = new THREE.Group(); const coils = Array.from({ length: 16 }, (_, i) => { const m = mesh(P(ball(0.24 - i * 0.008, 1), i % 2 ? "#e0a52c" : "#8a3b20")); snake.add(m); return m; });
    snake.add(mesh([P(ball(0.3, 1), "#e0a52c", [1.28, 0.3, 0], [0, 0, 0], [1.3, 0.8, 1]), P(ball(0.06, 0), "#111", [1.45, 0.42, 0.2]), P(ball(0.06, 0), "#111", [1.45, 0.42, -0.2]), P(box(0.3, 0.03, 0.06), "#d2263b", [1.75, 0.28, 0])])); S.add(snake);
    const turtle = new THREE.Group(); turtle.add(mesh([
      P(new THREE.SphereGeometry(0.75, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), "#7a5a26", [0, 0, 0], [0, 0, 0], [1.15, 0.85, 1]), P(cyl(0.9, 0.9, 0.1, 9), "#c9a23a", [0, 0, 0], [0, 0, 0], [1.1, 1, 0.95]),
      P(ball(0.27, 1), "#8fb356", [1.08, 0.14, 0]), P(ball(0.055, 0), "#111", [1.22, 0.24, 0.2]), P(ball(0.055, 0), "#111", [1.22, 0.24, -0.2]),
      ...([[0.6, 0.75], [0.6, -0.75], [-0.6, 0.75], [-0.6, -0.75]] as const).map(([x, z]) => P(ball(0.22, 0), "#8fb356", [x, -0.02, z], [0, 0, 0], [1.3, 0.5, 1])),
    ])); S.add(turtle);
    const ripple = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 5, 32), new THREE.MeshBasicMaterial({ color: "#eafcff", transparent: true })); m.rotation.x = Math.PI / 2; S.add(m); return m; });
    const shadow = new THREE.Mesh(ball(1, 1), new THREE.MeshBasicMaterial({ color: "#082f3c", transparent: true, opacity: 0.75 })); shadow.scale.set(1.5, 0.12, 0.6); S.add(shadow);
    const tick = (T: number) => {
      river.tick(T);
      coils.forEach((m, i) => m.position.set(1.1 - i * 0.17, 0.12 + (i < 2 ? 0.12 : 0), Math.sin(i * 0.75 - T * 5) * 0.28 * Math.min(1, i / 4)));
      ripple.forEach((m, i) => { const q = (T * 0.55 + i / 3) % 1; m.position.set(0, 0.14, 5.2); m.scale.setScalar(0.5 + q * 2.2); (m.material as THREE.MeshBasicMaterial).opacity = (1 - q) * 0.8; });
    };
    return { stage: S, tick, drona, croc, snake, turtle, shadow };
  },
};

const G = "ground", R = "river";
/** Drona by the tree, princes waiting. */
const line = (w: any) => { w.stand(w.drona, -1.7, 4.2, Math.PI * 0.72); w.stand(w.yudhi, 0.1, 7.6); w.stand(w.arjun, 1.5, 8.4); w.stand(w.bheem, -1.5, 8.2); w.stand(w.duryo, 2.2, 6.8); w.extra.forEach((m: any, i: number) => w.stand(m, -2.4 + i * 1.6, 10.2)); };
const headAt: V3 = [BIRD_AT[0] + 0.62, BIRD_AT[1] + 0.42, BIRD_AT[2]];
/** Arjuna drawing the bow, low in the picture, bird high above. */
const hero = (w: any, p: number, T: number) => {
  w.stand(w.arjun, -0.55, 8.0, Math.PI * 0.97); w.aim(w.arjun); w.stage.follow([0, 0, 4]);
  w.stage.look(mix3([0.9, 2.0, 13.4], [0.55, 2.3, 12.6], smooth(p)), [0.1, 3.95, 0], 0, 45);
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.stage.follow([0, 0, 0]); w.ringAt([headAt[0] + 0.1, headAt[1] + 0.08, headAt[2] + 0.4], 0.42, T);
    w.stage.look(mix3([1.3, 5.3, 7.0], [0.9, 5.6, 5.8], smooth(p)), [0.25, 5.85, 0], 0, 44);
  } },
  { name: "doubt", from: a(7), to: a(12), world: G, draw: (w, s, p, T) => {
    w.reset(T); hero(w, p, T);
  } },
  { name: "place", from: a(12), to: a(19), world: G, draw: (w, s, p, T) => {
    w.reset(T); const q = ramp(p, 0.1, 0.7); w.bird.group.position.set(lerp(2.6, BIRD_AT[0], q), lerp(7.6, BIRD_AT[1], q) + Math.sin(q * Math.PI) * 0.4, BIRD_AT[2]);
    w.stand(w.drona, -1.0, 4.0, 0.35); w.drona.armR.rotation.x = -2.5 * ramp(p, 0, 0.25); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([3.4, 2.4, 14.5], [2.0, 2.8, 13.0], smooth(p)), [-0.3, 3.8, 0], 0, 46);
    return [{ text: "Drona", at: [-1.0, 2.55, 4.0], show: ramp(p, 0.05, 0.2), color: "#ffe08a", size: 52 }, { text: "nakli pakshi", at: [w.bird.group.position.x, w.bird.group.position.y - 0.95, 0.3], show: ramp(p, 0.55, 0.75), color: "#fff", size: 48 }];
  } },
  { name: "ask", from: a(19), to: a(23), world: G, draw: (w, s, p, T) => {
    w.reset(T); line(w); w.stand(w.drona, -1.3, 4.6, 0.3); w.drona.armR.rotation.x = -1.2 + Math.sin(s * 5) * 0.2; w.stage.follow([0, 0, 6]);
    w.stage.look(mix3([2.6, 3.0, 13.6], [1.7, 2.5, 12.4], smooth(p)), [-0.6, 1.3, 6], 0, 48);
  } },
  { name: "yudhi", from: a(23), to: a(30), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.stand(w.yudhi, 0.2, 8.6); w.aim(w.yudhi); w.stand(w.drona, -1.7, 4.0, 0.5); w.stand(w.bheem, 1.5, 4.6, -0.3); w.stand(w.duryo, 2.3, 3.2, -0.3); w.stage.follow([0, 0, 4]);
    w.stage.look(mix3([0.9, 3.4, 16.2], [0.4, 3.6, 15.4], smooth(p)), [0.1, 2.1, 0], 0, 48);
    const f = T * 30, tag = (text: string, at: V3, n: number): Pin => ({ text, at, show: ramp(f, a(n) - 3, a(n) + 5), color: "#ffe08a", size: 56 });
    return [tag("ped", [-1.3, 5.3, 0], 25), tag("aap", [-1.7, 2.7, 4.0], 26), tag("bhai", [1.8, 2.8, 4.2], 27), tag("pakshi", [0.6, 6.7, 0.2], 29), { text: "Yudhishthir", at: [0.2, 0.35, 8.6], show: 1, size: 44 }];
  } },
  { name: "away", from: a(30), to: a(38), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.noTree(); const q = ramp(T * 30, a(30), a(30) + 20), b = ramp(T * 30, a(33) + 6, a(37) + 8);
    w.stand(w.yudhi, lerp(0, -2.0, q), 6.5, lerp(Math.PI, 0.4, q)); w.stand(w.duryo, lerp(-0.75, -1.7, b), 8.2, lerp(0, -0.6, b)); w.stand(w.bheem, lerp(0.8, 1.7, b), 8.2, lerp(0, 0.6, b)); w.stand(w.drona, 1.3, 5.0, -0.35); w.drona.armL.rotation.x = -1.5 * ramp(T * 30, a(30) - 2, a(30) + 6); w.stage.follow([0, 0, 7]);
    w.stage.look(mix3([0.2, 2.6, 16.5], [-0.2, 2.3, 15.4], smooth(p)), [0, 1.0, 7], 0, 46);
    const h = (m: any, y: number): V3 => [m.group.position.x, y, m.group.position.z];
    return [{ text: "Duryodhan", at: h(w.duryo, 2.55), show: ramp(T * 30, a(31) - 3, a(31) + 5), color: "#ff9a8a", size: 44 }, { text: "Bheem", at: h(w.bheem, 2.9), show: ramp(T * 30, a(33) - 3, a(33) + 5), color: "#ff9a8a", size: 44 }];
  } },
  { name: "arjun", from: a(38), to: a(41), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.noTree(); w.stand(w.arjun, 0, 8.0, lerp(-0.35, 0.05, p)); w.aim(w.arjun, ramp(p, 0.1, 0.8)); w.stand(w.drona, -2.0, 5.4, 0.6); w.stage.follow([0, 0, 7]);
    w.stage.look(mix3([1.5, 1.6, 13.2], [0.6, 1.8, 12.2], smooth(p)), [0, 1.15, 8], 0, 44);
    return [{ text: "Arjun", at: [0, 0.35, 8], show: 1, color: "#9cd0ff", size: 60 }];
  } },
  { name: "focus", from: a(41), to: a(53), world: G, draw: (w, s, p, T) => {
    w.reset(T); const f = T * 30, gone = (n: number) => 1 - ramp(f, a(n) - 2, a(n) + 12);
    const bro = gone(41), ped = gone(43), guru = gone(45);
    w.stand(w.yudhi, -1.3, 3.0, 0.2, bro); w.stand(w.bheem, 1.4, 2.6, -0.2, bro); w.stand(w.duryo, 2.0, 1.0, -0.3, bro); w.stand(w.drona, -1.7, 1.2, 0.5, guru);
    w.leaves.scale.setScalar(Math.max(0.001, ped)); w.leaves.position.set((1 - ped) * -1, (1 - ped) * 4.5, 0); w.trunk.scale.setScalar(Math.max(0.001, ped)); w.leaves.visible = w.trunk.visible = ped > 0.02;
    const z = ramp(f, a(48) - 6, a(52)); w.ringAt([headAt[0] + 0.1, headAt[1] + 0.08, headAt[2] + 0.4], 0.45 * ramp(f, a(52) - 4, a(52) + 6), T); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([0.6, 3.6, 16], [1.0, 5.3, 8.2], smooth(p)), mix3([0.1, 3.3, 0], [0.35, 5.9, 0], Math.max(z, ramp(p, 0.3, 0.8))), 0, lerp(46, 36, z));
  } },
  { name: "head", from: a(53), to: a(58), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.trunk.visible = w.leaves.visible = false; const gone = 1 - ramp(T * 30, a(55) - 2, a(55) + 12); w.bird.body.scale.setScalar(Math.max(0.001, gone)); w.bird.body.visible = gone > 0.02;
    w.ringAt([headAt[0] + 0.1, headAt[1] + 0.08, headAt[2] + 0.4], 0.62, T); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([1.5, 6.0, 5.6], [0.95, 6.15, 4.2], smooth(p)), [headAt[0], headAt[1] - 0.05, 0], 0, 38);
  } },
  { name: "shot", from: a(58), to: a(62), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.bird.body.scale.setScalar(1); const f = T * 30, hit = a(60) - 2, fly = ramp(f, a(58) + 4, hit), off = ramp(f, hit, hit + 24);
    const from: V3 = [1.0, 4.4, 8], to: V3 = [headAt[0], headAt[1], headAt[2] + 0.4], at = mix3(from, to, fly);
    w.arrow.visible = true; w.arrow.position.set(...at); w.arrow.lookAt(...to); if (fly >= 1) { w.arrow.position.set(to[0], to[1] - off * 1.6, to[2]); }
    w.bird.head.position.set(0.62 + off * 0.5, 0.42 + Math.sin(off * 2.2) * 0.9 - off * off * 1.4, -off * 0.8); w.bird.head.rotation.z = -off * 4;
    w.stand(w.arjun, 0.6, 9.0, Math.PI); w.aim(w.arjun); w.stage.follow([0, 0, 3]);
    w.stage.look(mix3([5.2, 5.0, 11], [4.6, 5.2, 9.6], p), [0.6, 5.0, 2.5], 0, 44);
  } },
  { name: "yesterday", from: a(62), to: a(66), world: G, draw: (w, s, p, T) => {
    w.reset(T); w.noTree(); w.stand(w.drona, 0, 7.0, lerp(-0.2, 0.15, p)); w.drona.armR.rotation.x = -2.3 * ramp(p, 0.3, 0.7); w.stand(w.arjun, -1.6, 5.4, 0.6); w.stage.follow([0, 0, 7]);
    w.stage.look(mix3([1.0, 1.9, 12.6], [0.5, 2.0, 11.6], smooth(p)), [0, 1.25, 7], 0, 44);
    return [{ text: "Senapati Drona", at: [0, 0.35, 7], show: ramp(p, 0.2, 0.4), color: "#ffe08a", size: 56 }];
  } },
  { name: "river", from: a(66), to: a(80), world: R, draw: (w, s, p, T) => {
    w.tick(T); const f = T * 30, show = (n: number) => ramp(f, a(n) - 3, a(n) + 7);
    const A = show(74), B = show(76), C = show(78);
    const pop = (o: THREE.Group, x: number, z: number, q: number, ry: number, y = 0.3) => { o.visible = q > 0.02; put(o, [x, y - (1 - q) * 1.2, z], ry, Math.max(0.001, q) * 1.6); };
    pop(w.croc, -0.2, -3.4, A, 0.25); pop(w.snake, 0.2, -0.3, B, -0.15); pop(w.turtle, -0.3, 2.6, C, 0.3);
    // before the options: a dark shape circling near Drona, so the answer stays hidden
    w.shadow.visible = f < a(74) - 3; w.shadow.position.set(lerp(-4, -0.9, ramp(f, a(68), a(73))), 0.14, 3.4); w.shadow.rotation.y = -0.4 + Math.sin(T * 2) * 0.15;
    w.drona.armL.rotation.x = -1.6 * ramp(f, a(71), a(73)); w.drona.armR.rotation.x = -2.2 * ramp(f, a(71), a(73));
    const zoom = ramp(f, a(73) - 8, a(74) + 4); w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([3.0, 4.6, 13.5], [0.3, 11, 11.6], zoom), mix3([-0.6, 1.2, 3], [0, 0, -0.9], zoom), 0, 46);
    const tag = (text: string, at: V3, q: number): Pin => ({ text, at, show: q, color: "#ffe08a", size: 60 });
    return [{ text: "Drona", at: [0, 2.0, 5.2], show: 1 - zoom, color: "#fff", size: 52 }, tag("A: magarmachh", [-0.2, 1.6, -3.4], A), tag("B: saanp", [0.2, 1.6, -0.3], B), tag("C: kachhua", [-0.2, 1.8, 2.6], C)];
  } },
  { name: "aim", from: a(80), to: END, world: G, draw: (w, s, p, T) => {
    w.reset(T); w.stage.follow([0, 0, 0]); w.ringAt([headAt[0] + 0.1, headAt[1] + 0.08, headAt[2] + 0.4], 0.42, T);
    w.stage.look(mix3([1.0, 5.0, 9.0], [1.3, 5.3, 7.0], smooth(p)), [0.25, 5.85, 0], 0, 44);
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q14-chidiya-ka-nishana/vo.wav" worlds={worlds} shots={shots} flashes={[a(60) - 2]} keywords={["aankh", "Mahabharat", "Drona", "Arjun", "sir", "Sirf", "magarmachh", "saanp", "kachhua", "Hato"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} /><Sfx name="whoosh" at={a(7)} /><Sfx name="whoosh" at={a(12)} /><Sfx name="dhol" at={a(25)} volume={0.5} /><Sfx name="dhol" at={a(26)} volume={0.5} /><Sfx name="dhol" at={a(27)} volume={0.5} /><Sfx name="dhol" at={a(29)} volume={0.5} /><Sfx name="clang" at={a(30)} volume={0.4} /><Sfx name="whoosh" at={a(38)} /><Sfx name="riser" at={a(48)} /><Sfx name="boom" at={a(53)} /><Sfx name="whoosh" at={a(58)} /><Sfx name="clang" at={a(60) - 2} volume={0.5} /><Sfx name="shankh" at={a(62)} volume={0.3} /><Sfx name="whoosh" at={a(66)} /><Sfx name="dhol" at={a(74)} /><Sfx name="dhol" at={a(76)} /><Sfx name="dhol" at={a(78)} /><Sfx name="whoosh" at={a(80)} />
    </>}>
    <Big from={0} to={a(7)} text="Chidiya ki *aankh*|dikhi thi?" size={100} />
    <Big from={a(7)} to={a(12)} text="Mahabharat kuch|*aur* kehti hai" size={96} />
    <Big from={a(12)} to={a(23)} text="Drona ki|*pariksha*" size={104} />
    <Big from={a(23)} to={a(29) - 3} text="Sab kuch *dikha*" size={92} />
    <Big from={a(30)} to={a(38)} text="*HATO!*" size={140} color="#ff6a4a" />
    <Big from={a(41)} to={a(53)} text="Sirf *pakshi*" size={104} />
    <Big from={a(53)} to={a(58)} text="*SIRF SIR!*" size={146} />
    <Big from={a(60)} to={a(62)} text="*NISHANA!*" size={130} />
    <Big from={a(62)} to={a(66)} text="Kal ka jawab:|*DRONA*" size={108} />
    <Big from={a(66)} to={a(80)} text="Drona ko kisne|*pakda?*" size={100} />
    <Big from={a(80)} to={END} text="Nishana lagao:|*A, B ya C?*" size={102} />
  </WorldReel>
);
