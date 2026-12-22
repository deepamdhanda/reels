// 3D puzzle reel c33: a rope round the Earth, made 1 metre longer, lifts about 16 cm everywhere. A cat can get under.
// The globe shots are an artist's drawing (the gap is hugely exaggerated there). The cat shot is to scale: 1 unit = 10 cm.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, glow, ground, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, treeGeo } from "../../world3d/kit";
import words from "../../../public/reels/c33-dharti-rassi/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;
const PI = Math.PI, ROPE = "#ffc53a", EXTRA = "#ff3d2e";
const REVEAL = a(23), COUNT_AT = REVEAL - 150;
const R = 2.6;

/** A cat about 27 cm tall (1 unit = 10 cm). Faces +z. */
const cat = () => {
  const g = new THREE.Group(), c = "#f08a2c", d = "#c9651a", w = "#fff2dc";
  g.add(mesh([P(ball(0.6, 1), c, [0, 1.15, -0.1], [0, 0, 0], [0.9, 0.85, 1.5]), P(ball(0.4, 1), w, [0, 0.98, 0.35], [0, 0, 0], [0.9, 0.9, 1.1]), ...[-0.5, -0.1, 0.3].map((z) => P(box(0.75, 0.07, 0.14), d, [0, 1.64, z]))]));
  const head = new THREE.Group(); head.position.set(0, 1.7, 0.85); g.add(head);
  head.add(mesh([P(ball(0.52, 2), c), P(ball(0.22, 1), w, [0, -0.17, 0.38], [0, 0, 0], [1.3, 0.85, 0.9]), P(ball(0.06, 0), "#e05a70", [0, -0.08, 0.57]),
    ...[-1, 1].flatMap((s) => [P(new THREE.ConeGeometry(0.2, 0.4, 4), c, [s * 0.3, 0.52, 0], [0, 0, -s * 0.3]), P(ball(0.11, 1), "#fdfdf0", [s * 0.2, 0.09, 0.44]), P(ball(0.065, 1), "#1d120c", [s * 0.2, 0.09, 0.53]), P(box(0.55, 0.016, 0.016), w, [s * 0.45, -0.15, 0.45], [0, -s * 0.3, s * 0.12])])]));
  const legs = [[-0.3, 0.5], [0.3, 0.5], [-0.3, -0.65], [0.3, -0.65]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.95, z); l.add(mesh([P(cyl(0.15, 0.12, 0.85, 7), c, [0, -0.45, 0]), P(ball(0.15, 1), w, [0, -0.85, 0.05], [0, 0, 0], [1, 0.7, 1.3])])); g.add(l); return l; });
  const tail = new THREE.Group(); tail.position.set(0, 1.25, -0.95); g.add(tail);
  tail.add(mesh([P(cyl(0.11, 0.14, 0.7, 6), c, [0, 0.12, -0.3], [-1.15, 0, 0]), P(cyl(0.1, 0.11, 0.55, 6), c, [0, 0.45, -0.66], [-0.5, 0, 0]), P(ball(0.13, 1), w, [0, 0.73, -0.8])]));
  return {
    group: g, head,
    /** walk = step phase (0 = still), low 0..1 = crouched */
    pose(T: number, walk: number, low = 0) { legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(walk + (i === 0 || i === 3 ? 0 : PI)) * 0.45 : 0; }); tail.rotation.set(-low * 0.9, Math.sin(T * 3) * 0.35, 0); head.position.y = 1.7 - low * 0.35; head.rotation.z = Math.sin(T * 1.7) * 0.06 * (1 - low); g.scale.y = 1 - low * 0.3; },
  };
};

const earth = () => {
  const g = new THREE.Group();
  g.add(mesh(P(ball(R, 4), "#2483d6"), { shadow: false }));
  const r = rng(11), parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 16; k++) {
    const c = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    for (let i = 0; i < 9; i++) {
      const v = c.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v), e = new THREE.Euler().setFromQuaternion(q), s = 0.2 + r() * 0.3;
      parts.push(P(ball(s, 1), i % 3 ? "#4fae4a" : "#d9b25a", [v.x * (R - 0.07), v.y * (R - 0.07), v.z * (R - 0.07)], [e.x, e.y, e.z], [1, 0.3, 1]));
    }
  }
  g.add(mesh(parts, { shadow: false }));
  return g;
};

const stars = (n: number, seed: number) => { const r = rng(seed); return mesh(Array.from({ length: n }, () => P(ball(0.05 + r() * 0.08, 0), "#fff6c8", [(r() - 0.5) * 50, (r() - 0.5) * 70, -18 - r() * 20])), { material: glow("#fff6c8"), shadow: false }); };
const ring = (radius: number, tube: number, color: string, arc = PI * 2) => new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 120, arc), glow(color));

const football = () => {
  const g = new THREE.Group(), r = 1.35;
  g.add(mesh(P(ball(r, 3), "#f6f6f2")));
  const ico = new THREE.IcosahedronGeometry(1, 0), p = ico.attributes.position, seen = new Set<string>(), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(), k = v.toArray().map((x) => x.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); parts.push(P(cyl(0.38, 0.38, 0.08, 5), "#1c1c24", [v.x * r * 0.97, v.y * r * 0.97, v.z * r * 0.97], [e.x, e.y, e.z])); }
  g.add(mesh(parts));
  return g;
};

const worlds: Worlds = {
  globe: () => {
    const S = stage({ sky: ["#140d45", "#3b2590", "#a04fb0"], sun: [-10, 12, 14], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#dfe8ff", groundLight: "#6a5aa0", ambientPower: 1.6, shadow: 6 });
    S.add(stars(150, 5));
    const E = earth(); S.add(E);
    const rope = ring(1, 0.028, ROPE); S.add(rope);
    const extra = ring(1, 0.045, EXTRA, 0.55); S.add(extra);
    const kitty = cat(); S.add(kitty.group);
    const fb = football(); S.add(fb);
    const fr = ring(1, 0.055, ROPE); S.add(fr);
    /** gap in drawing units */
    const set = (T: number, gap: number) => { E.visible = rope.visible = true; extra.visible = kitty.group.visible = fb.visible = fr.visible = false; E.rotation.set(0.35, T * 0.25, 0); E.position.set(0, 0, 0); rope.scale.set(R + gap, R + gap, 1); };
    return { stage: S, E, rope, extra, kitty, fb, fr, set };
  },
  ground: () => {
    const S = stage({ sky: ["#1b6fd0", "#72c2f2", "#ffe9bd"], fog: ["#f1e2bb", 40, 120], sun: [-8, 18, 12], sunColor: "#fff3d6", sunPower: 2.7, ambient: "#fff3dd", groundLight: "#8a7a50", ambientPower: 1.6, shadow: 10 });
    S.add(ground(200, 200, 70, ["#9fc24f", "#93b848", "#abcc5a"], { bump: 0.06 }));
    const r = rng(8);
    for (let i = 0; i < 50; i++) { const an = r() * 6.28, d = 28 + r() * 40; S.add(put(mesh(treeGeo(i), { shadow: false }), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 2 + r() * 2)); }
    const flowers: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 24, z = (r() - 0.5) * 24; if (Math.abs(x) < 2) continue; flowers.push(P(ball(0.11, 0), ["#fff", "#ffd21f", "#ff6a8a"][i % 3], [x, 0.14, z]), P(cyl(0.02, 0.02, 0.14, 4), "#4f8a3a", [x, 0.07, z])); }
    S.add(mesh(flowers, { shadow: false }));
    const rope = mesh([P(cyl(0.11, 0.11, 90, 8), ROPE, [0, 0, 0], [0, 0, PI / 2]), ...Array.from({ length: 80 }, (_, i) => P(torus(0.115, 0.025, 8, 4), "#b5791c", [-20 + i * 0.5, 0, 0], [0, PI / 2 - 0.4, 0]))]); S.add(rope);
    const coil = mesh(Array.from({ length: 4 }, (_, i) => P(torus(0.75 - i * 0.07, 0.11, 28, 6), EXTRA, [0, 0.12 + i * 0.16, 0], [PI / 2, 0, 0]))); coil.position.set(-2.9, 0, 0.5); S.add(coil);
    const ruler = mesh([P(box(0.14, 1.6, 0.34), "#fdf6e0", [0, 0.8, 0]), ...Array.from({ length: 17 }, (_, i) => P(box(0.16, 0.022, i % 5 ? 0.14 : 0.24), "#2a1a12", [0, i * 0.1, 0.11]))]); ruler.position.set(1.4, 0, -0.7); S.add(ruler);
    const kitty = cat(); S.add(kitty.group);
    const set = (lift: number) => { rope.position.set(0, 0.12 + lift * 1.6, 0); coil.visible = lift < 0.05; ruler.visible = lift > 0.6; ruler.scale.y = ramp(lift, 0.6, 1) || 0.01; };
    return { stage: S, rope, coil, ruler, kitty, set };
  },
  math: () => {
    const S = stage({ sky: ["#0e2a5e", "#1d5fa8", "#48b0c8"], sun: [-5, 8, 12], sunPower: 2.4, ambient: "#eef6ff", groundLight: "#5a6a9a", ambientPower: 1.8, shadow: 8 });
    S.add(stars(60, 9));
    const circle = new THREE.Group(); S.add(circle);
    const rr = 2.1;
    circle.add(ring(rr, 0.05, "#ffffff"));
    const spoke = mesh(P(box(rr, 0.13, 0.13), "#ff3d2e", [rr / 2, 0, 0]), { material: glow("#ff3d2e") }); circle.add(spoke);
    circle.add(mesh(P(ball(0.14, 1), "#fff"), { material: glow("#ffffff") }));
    const COL = ["#ff3d2e", "#ffd21f", "#ff8a1f", "#7ee05a", "#5be0ff", "#ff6ad0", "#ffffff"];
    const arcs = COL.map((c, i) => { const span = i < 6 ? 1 : PI * 2 - 6; const m = ring(rr, 0.17, c, span - 0.035); m.rotation.z = i; circle.add(m); return m; });
    // 100 cm cut into pieces of 16 cm: six whole and one quarter
    const bar = new THREE.Group(); S.add(bar);
    const H = 0.8, blocks = Array.from({ length: 7 }, (_, i) => { const h = i < 6 ? H : H / 4; const m = mesh([P(box(1.5, h - 0.07, 0.8), i < 6 ? COL[i] : "#b9c6d8")]); m.position.set(0, -2.6 + Math.min(i, 6) * H + h / 2, 0); bar.add(m); return m; });
    return { stage: S, circle, spoke, arcs, bar, blocks };
  },
};

/** The cat sitting on top of the globe (not to scale). */
const onTop = (w: any, T: number) => { w.kitty.group.visible = true; w.kitty.group.position.set(0.05, R - 0.03, 0.12); w.kitty.group.rotation.set(0, -0.9, 0); w.kitty.pose(T, 0, 0); w.kitty.group.scale.setScalar(0.62); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "globe", draw: (w, s, p, T) => {
    w.set(T, 0.05); onTop(w, T); w.stage.look(mix3([1.4, 2.6, 13.4], [0.3, 2.2, 12.2], smooth(p)), [0, 1.55, 0], 0, 42);
  } },
  { name: "add", from: a(5), to: a(8), world: "globe", draw: (w, s, p, T) => {
    w.set(T, 0.05); onTop(w, T); const k = ramp(s, 0, 0.35); w.extra.visible = true; const rr = R + 0.05 + (1 - k) * 1.2; w.extra.scale.set(rr, rr, 1); w.extra.rotation.z = 0.25; w.stage.look(mix3([-0.6, 2.8, 13], [0.2, 2.6, 11.8], smooth(p)), [0.2, 1.7, 0], 0, 42);
    return [{ text: "+1 meter", at: [2.3, 2.45, 0], show: ramp(s, 0.2, 0.4), size: 56, color: "#ffd21f" }];
  } },
  { name: "ask", from: a(8), to: a(14), world: "ground", draw: (w, s, p, T) => {
    w.set(0); w.kitty.group.visible = true; const z = lerp(5.2, 2.5, smooth(p)); put(w.kitty.group, [0, 0, z], PI); w.kitty.pose(T, p < 0.92 ? T * 9 : 0); w.stage.look(mix3([9.6, 5.4, 11.4], [8.6, 4.2, 9.6], p), [0, 1.1, 2.4], 0, 42);
    return [{ text: "+1 meter", at: [-2.9, 1.3, 0.5], show: ramp(s, 0.2, 0.5), size: 46, color: "#ffd21f" }];
  } },
  { name: "dare", from: a(14), to: COUNT_AT, world: "ground", draw: (w, s, p, T) => {
    w.set(0); put(w.kitty.group, [0, 0, 1.9], lerp(2.5, 0.6, ramp(p, 0, 0.5))); w.kitty.pose(T, 0); w.stage.look(mix3([3.6, 2.6, 9.8], [2.0, 2.5, 9.2], smooth(p)), [0, 1.3, 1], 0, 42);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "ground", draw: (w, s, p, T) => {
    w.set(0); put(w.kitty.group, [0, 0, 1.9], 0.5 + Math.sin(T * 1.4) * 0.35); w.kitty.pose(T, 0); w.stage.look(mix3([-4.5, 3.8, 11.5], [2.5, 3.0, 10.2], p), [0, 1.3, 0.8], 0, 42);
  } },
  { name: "haan", from: REVEAL, to: a(30), world: "ground", draw: (w, s, p, T) => {
    const lift = ramp(s, 0.05, 0.7); w.set(lift); const go = ramp(p, 0.3, 1); const z = lerp(2.2, -1.8, go); put(w.kitty.group, [0, 0, z], PI);
    // crouch only while passing under the rope
    const low = ramp(z, 2.9, 1.9) * (1 - ramp(z, -1.6, -2.4)); w.kitty.pose(T, go > 0 && go < 1 ? T * 10 : 0, low);
    // the camera follows the cat, so it never leaves the frame
    const aim = lerp(1.0, -0.8, smooth(go)); w.stage.look(mix3([11.4, 3.0, 7.0], [12.0, 2.6, 3.0], smooth(p)), [0, 1.1, aim], 0, 42);
    return [{ text: "16 cm", at: [1.4, 2.3, -0.7], show: ramp(s, 0.6, 0.9), size: 64, color: "#ffd21f" }];
  } },
  { name: "big", from: a(30), to: a(35), world: "globe", draw: (w, s, p, T) => {
    w.set(T, 0.32); w.E.rotation.y = T * 0.9; w.stage.look(mix3([0.4, 1.8, 13], [-2.4, 3.4, 16], smooth(p)), [0, 0.6, 0], 0, 42);
  } },
  { name: "six", from: a(35), to: a(42), world: "math", draw: (w, s, p, T) => {
    w.bar.visible = false; w.circle.visible = true; w.circle.position.set(0, -0.05, 0); const n = ramp(p, 0.08, 0.8) * 7;
    w.arcs.forEach((m: THREE.Mesh, i: number) => { m.visible = n > i + 0.3; }); w.spoke.rotation.z = Math.min(2 * PI, n);
    w.stage.look(mix3([-1.2, 0.4, 15.8], [0.8, 0, 15.2], smooth(p)), [0, 0, 0], 0, 42);
    const pins = [0, 1, 2, 3, 4, 5].map((i) => ({ text: `${i + 1}`, at: [Math.cos(i + 0.5) * 2.65, -0.05 + Math.sin(i + 0.5) * 2.65, 0] as [number, number, number], show: n > i + 0.3 ? 1 : 0, size: 50, color: "#fff" }));
    return [...pins, { text: "radius", at: [0.9, -0.4, 0.2], show: n < 0.5 ? 1 : 0, size: 44, color: "#ffd21f" }];
  } },
  { name: "divide", from: a(42), to: a(50), world: "math", draw: (w, s, p, T) => {
    w.circle.visible = false; w.bar.visible = true; w.bar.position.set(-0.7, 0.15, 0); w.bar.rotation.y = lerp(-0.5, 0.25, p);
    w.blocks.forEach((m: THREE.Mesh, i: number) => { const k = ramp(s, i * 0.11, i * 0.11 + 0.3); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k)); });
    w.stage.look(mix3([0.6, 1.0, 15.4], [-0.4, 0.4, 14.8], smooth(p)), [0, 0, 0], 0, 42);
    return [0, 1, 2, 3, 4, 5, 6].map((i) => ({ text: i < 6 ? "16 cm" : "¼", at: [0.95, -1.7 + i * 0.8 + (i < 6 ? 0.4 : 0.1), 0] as [number, number, number], show: ramp(s, i * 0.11 + 0.15, i * 0.11 + 0.4), size: 44, color: i < 6 ? "#fff" : "#ffd21f" }));
  } },
  { name: "kal", from: a(50), to: a(55), world: "globe", draw: (w, s, p, T) => {
    w.set(T, 0.32); w.stage.look(mix3([2.5, -1, 14], [1, -0.4, 13], p), [0, 0, 0], 0, 42);
  } },
  { name: "football", from: a(55), to: END, world: "globe", draw: (w, s, p, T) => {
    w.set(T, 0.05); w.E.visible = w.rope.visible = false; w.fb.visible = w.fr.visible = true; const y = 0.5;
    w.fb.position.set(0, y, 0); w.fb.rotation.set(0.3, T * 0.8, 0.15); const rr = 1.75 + 0.22 * Math.sin(T * 4); w.fr.position.set(0, y, 0); w.fr.scale.set(rr, rr, 1);
    w.stage.look(mix3([-1.6, 1.0, 12.6], [0.3, 1.4, 13], smooth(p)), [0, -0.05, 0], 0, 42);
    const f = T * 30, q = (text: string, i: number, n: number) => ({ text, at: [(i - 1) * 1.55, -1.75, 0] as [number, number, number], show: ramp(f, n - 2, n + 6), size: 42, color: "#fff" });
    return [q("A) Zyaada", 0, a(61)), q("B) Kam", 1, a(62)), q("C) Utna hi", 2, a(63)), { text: "?", at: [1.55, y + 1.45, 0], show: 1, size: 84, color: "#ffd21f" }];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode; narrow?: number }> = ({ from, to, top, name, children, narrow = 0 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x + narrow, width: SAFE_BOX.width - narrow * 2, top, display: "flex", justifyContent: "center" }}><div style={{ width: "100%", display: "flex", justifyContent: "center" }}>{children}</div></div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c33-dharti-rassi/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["rassi", "meter", "billi", "percent", "Haan", "solah", "radius", "das", "football"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="clang" at={a(5) + 8} volume={0.4} /><Sfx name="whoosh" at={a(8)} /><Sfx name="boom" at={a(15)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} /><Sfx name="whoosh" at={a(30)} /><Sfx name="whoosh" at={a(35)} /><Sfx name="dhol" at={a(49)} /><Sfx name="clang" at={a(53)} volume={0.4} /><Sfx name="whoosh" at={a(55)} /><Sfx name="riser" at={a(66) - 20} volume={0.3} />
    </>}>
    <Big from={0} to={a(5)} text="Dharti pe|*rassi!*" size={132} />
    <Big from={a(5)} to={a(8)} text="Sirf *1 meter*|jodo" size={112} />
    <Big from={a(8)} to={a(14)} text="Billi neeche se|*niklegi?*" size={104} />
    <Big from={a(14)} to={COUNT_AT} text="Sirf *2%* log|sahi bolte hain!" size={96} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={420}><Countdown at={COUNT_AT} size={260} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1190}><CommentBanner at={COUNT_AT} text="Haan ya Nahi?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(30)} text="*HAAN!*|Har jagah 16 cm" size={104} />
    <Big from={a(30)} to={a(35)} text="40,000 km?|*Bhool jao!*" size={104} />
    <Big from={a(35)} to={a(42)} text="Ghera = radius|× *lagbhag 6¼*" size={92} />
    <Big from={a(42)} to={a(50)} text="100 ÷ 6¼ = *16*" size={108} />
    <Slot name="kal-card" from={a(50)} to={a(55)} top={560}><AnswerCard at={a(50)} label="Kal ka jawab" answer="A) 10" why="Paanch dost, 10 handshake" /></Slot>
    <Big from={a(55)} to={a(66)} text="*Football* pe|1 meter jodo?" size={104} />
    <Big from={a(66)} to={END} text="*Jawab kal!*" size={128} />
  </WorldReel>
);
