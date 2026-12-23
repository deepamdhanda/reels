// 3D puzzle reel c40: Mauna Kea is taller than Everest from base to peak (over 10,000 m), mostly under the sea.
// 1 unit = 1,000 m. Sea floor y = 0, sea level y = 6, Mauna Kea's top y = 10.2, Everest 8.85 on the same base line.
// Heights are to scale; widths and slopes are an artist's drawing.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { ball, box, cyl, glow, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, vmat, water, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c40-everest-se-ooncha/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(0.5, 28);
const END = durationInFrames;
const REVEAL = a(13), COUNT_AT = REVEAL - 150;
const GOLD = "#ffd21f";
const SEA = 6, MK_TOP = 10.2, EV_TOP = 8.85;
const MK: V3 = [-2.3, 0, 0], EV: V3 = [3.5, 0, -1.6];

/** A low-poly peak. band(y) gives the colour at height y. */
const peak = (R: number, H: number, seed: number, band: (y: number, r: number) => string) => {
  const g = new THREE.CylinderGeometry(0.16, R, H, 15, 14, false).translate(0, H / 2, 0).toNonIndexed();
  const p = g.attributes.position, r = rng(seed), memo = new Map<string, [number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
    if (!memo.has(k)) {
      const inner = y > 0.01 && y < H - 0.01, s = inner ? 0.84 + r() * 0.3 : 1;
      memo.set(k, [x * s, y + (inner ? (r() - 0.5) * 0.3 : 0), z * s]);
    }
    p.setXYZ(i, ...memo.get(k)!);
  }
  const col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, q = r();
    c.set(band(y, q)).multiplyScalar(0.9 + r() * 0.2);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.deleteAttribute("uv"); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, vmat(true));
};

/** A measuring pole from y0 to y1 with a tick every 1,000 m. */
const pole = (color: string) => {
  const g = new THREE.Group();
  const stick = mesh(P(box(0.14, 1, 0.14), color, [0, 0.5, 0]), { material: glow(color), shadow: false });
  const caps = [0, 1].map(() => mesh(P(box(0.8, 0.14, 0.14), color), { material: glow(color), shadow: false }));
  g.add(stick, ...caps);
  return { group: g, set(x: number, z: number, y0: number, y1: number, k: number) { g.visible = k > 0.01; g.position.set(x, y0, z); const h = Math.max(0.01, (y1 - y0) * k); stick.scale.y = h; caps[1].position.y = h; } };
};

const cloud = (seed: number) => { const r = rng(seed); return mesh(Array.from({ length: 5 }, (_, i) => P(ball(0.45 + r() * 0.35, 1), "#ffffff", [(i - 2) * 0.55, r() * 0.25, r() * 0.4], [0, 0, 0], [1, 0.65, 1])), { shadow: false }); };
const fish = (c: string) => mesh([P(ball(0.22, 1), c, [0, 0, 0], [0, 0, 0], [1.6, 0.9, 0.6]), P(new THREE.ConeGeometry(0.18, 0.3, 4), c, [-0.45, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.3]), P(ball(0.04, 0), "#10141c", [0.2, 0.05, 0.13])], { shadow: false });

const seaWorld = () => {
  const S = stage({ sky: ["#1769d8", "#6fc4f5", "#ffe2a8"], sun: [-10, 20, 18], sunColor: "#fff2d0", sunPower: 2.6, ambient: "#f2f8ff", groundLight: "#6a8aa0", ambientPower: 1.7, shadow: 14 });
  const floor = mesh([P(box(160, 2, 46), "#d9a860", [0, -1, -17]), P(box(160, 2.6, 46.1), "#a86a3a", [0, -3.3, -17]), P(box(160, 30, 46.2), "#5e3826", [0, -19.6, -17])], { shadow: false });
  S.add(floor);
  const r = rng(4);
  S.add(mesh(Array.from({ length: 60 }, (_, i) => P(ball(0.12 + r() * 0.3, 0), i % 3 ? "#8a6a4a" : "#e0705a", [(r() - 0.5) * 24, 0.05, -4 + r() * 8.6])), { shadow: false }));
  const mk = peak(4.4, MK_TOP, 21, (y, q) => (y > 9.5 ? (q > 0.45 ? "#ffffff" : "#b0603a") : y > 8 ? "#a8562f" : y > SEA - 0.1 ? "#4f9a3c" : y > 3 ? "#6a4a58" : "#4d384c"));
  mk.position.set(...MK); S.add(mk);
  const snowy = (y: number, q: number, from: number) => (y > from + q * 1.1 ? "#ffffff" : y > 4.5 ? "#8d95a8" : "#6c6f84");
  const ev = peak(3.1, EV_TOP, 7, (y, q) => snowy(y, q, 6.3)); ev.position.set(...EV); S.add(ev);
  const chim = peak(3.1, EV_TOP, 33, (y, q) => snowy(y, q, 6.6)); S.add(chim);
  // the sea: a see-through front wall and a moving top
  const wallMat = new THREE.MeshBasicMaterial({ color: "#1f8fd0", transparent: true, opacity: 0.38, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(160, SEA), wallMat); wall.position.set(0, SEA / 2, 5.6); S.add(wall);
  const top = water(100, 45, 90, "#25a9da", { amp: 0.09, opacity: 0.6 });
  top.mesh.position.set(0, SEA, -16.9); S.add(top.mesh);
  const topMat = top.mesh.material as THREE.MeshLambertMaterial;
  const lip = mesh(P(box(160, 0.09, 0.09), "#e9fbff", [0, SEA, 5.6]), { material: glow("#e9fbff"), shadow: false }); S.add(lip);
  const boat = mesh([P(box(1.1, 0.28, 0.5), "#e8432f", [0, 0.14, 0]), P(new THREE.ConeGeometry(0.28, 0.45, 4), "#e8432f", [0.75, 0.14, 0], [0, 0, -Math.PI / 2], [1, 1, 0.9]), P(box(0.42, 0.3, 0.36), "#fff4da", [-0.15, 0.43, 0]), P(cyl(0.08, 0.1, 0.3, 8), "#2c3a5e", [-0.2, 0.72, 0])], { shadow: false }); S.add(boat);
  const clouds = [0, 1, 2, 3].map((i) => { const c = cloud(i + 3); S.add(c); return c; });
  const fishes = Array.from({ length: 7 }, (_, i) => { const f = fish(["#ffb21f", "#ff6a5a", "#ffe04a"][i % 3]); S.add(f); return f; });
  const mine = pole(GOLD), other = pole("#ffffff"); S.add(mine.group, other.group);

  /** Reset everything that any shot changes. opaque = how much the sea hides. */
  const set = (T: number, opaque = 0) => {
    top.tick(T);
    wallMat.opacity = lerp(0.34, 0.97, opaque); topMat.opacity = lerp(0.5, 0.97, opaque);
    mk.position.set(...MK); mk.visible = true; ev.visible = true; ev.position.set(...EV); ev.scale.set(1, 1, 1); chim.visible = false;
    boat.position.set(-5.2 + ((T * 0.35) % 6), SEA + 0.04 + Math.sin(T * 2) * 0.05, 4.3); boat.rotation.z = Math.sin(T * 2.2) * 0.05;
    clouds.forEach((c, i) => { c.position.set([-6, 6.5, -1, 9][i] + Math.sin(T * 0.12 + i) * 1.2 + T * 0.08, [11.6, 10.6, 13.2, 12.4][i], -9 - i); });
    fishes.forEach((f, i) => { const dir = i % 2 ? 1 : -1; f.position.set(dir * (((T * (0.45 + i * 0.07) + i * 2.3) % 14) - 7), 0.9 + ((i * 0.73) % 4.2), 4.6); f.rotation.y = dir > 0 ? 0 : Math.PI; });
    mine.set(0, 0, 0, 1, 0); other.set(0, 0, 0, 1, 0);
  };
  return { stage: S, mk, ev, chim, mine, other, set };
};

const globeWorld = () => {
  const S = stage({ sky: ["#0d0a35", "#2b1a70", "#7a3f98"], sun: [-6, 10, 14], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#dfe8ff", groundLight: "#6a5aa0", ambientPower: 1.7, shadow: 8 });
  const r = rng(9);
  S.add(mesh(Array.from({ length: 140 }, () => P(ball(0.04 + r() * 0.07, 0), "#fff6c8", [(r() - 0.5) * 44, (r() - 0.5) * 70, -16 - r() * 16])), { material: glow("#fff6c8"), shadow: false }));
  const R = 2.8, E = new THREE.Group(); S.add(E);
  E.add(mesh(P(ball(R, 4), "#2483d6"), { shadow: false }));
  E.add(mesh(Array.from({ length: 70 }, (_, i) => { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); return P(ball(0.3 + r() * 0.3, 1), i % 3 ? "#4fae4a" : "#d9b25a", [v.x * (R - 0.08), v.y * (R - 0.08), v.z * (R - 0.08)], [e.x, e.y, e.z], [1, 0.28, 1]); }), { shadow: false }));
  const equator = new THREE.Mesh(new THREE.TorusGeometry(R + 0.05, 0.025, 6, 100), glow("#ffffff")); equator.rotation.x = Math.PI / 2 + 0.14; S.add(equator);
  // the two peaks on the outline of the globe at their latitudes (28° north, 1° south), drawn the same size
  const spots = [180 - 28, -1.5].map((deg) => {
    const an = (deg * Math.PI) / 180, dir: V3 = [Math.cos(an), Math.sin(an), 0];
    const m = peak(0.62, 1.05, deg > 0 ? 7 : 33, (y, q) => (y > 0.4 + q * 0.1 ? "#ffffff" : "#8d95a8"));
    m.position.set(dir[0] * (R - 0.06), dir[1] * (R - 0.06), 0); m.rotation.z = an - Math.PI / 2; S.add(m);
    const line = mesh(P(box(R, 0.06, 0.06), GOLD, [R / 2, 0, 0]), { material: glow(GOLD), shadow: false }); line.rotation.z = an; line.position.z = R + 0.1; S.add(line);
    return { dir, line };
  });
  const core = mesh(P(ball(0.16, 1), "#ff3d2e"), { material: glow("#ff3d2e"), shadow: false }); core.position.z = R + 0.12; S.add(core);
  const halo = new THREE.Mesh(torus(0.32, 0.03, 30, 6), glow("#ffffff")); halo.position.z = R + 0.12; S.add(halo);
  return { stage: S, E, spots, halo, R };
};

const worlds: Worlds = { sea: seaWorld, globe: globeWorld };

const tag = (text: string, at: V3, show: number, size = 54, color = "#fff") => ({ text, at, show, size, color });
const cam = (w: any, from: V3, to: V3) => w.stage.look(from, to, 0, 42);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(7), world: "sea", draw: (w, s, p, T) => {
    w.set(T); cam(w, mix3([2.4, 10.2, 31], [0.6, 9.8, 29], smooth(p)), [0, 7.1, 0]);
    return [tag("?", [MK[0], 11.3, 0], 1, 100, GOLD), tag("Everest", [EV[0], 9.7, EV[2]], 1, 50)];
  } },
  { name: "namumkin", from: a(7), to: a(8), world: "sea", draw: (w, s, p, T) => {
    w.set(T); cam(w, mix3([8.5, 9.8, 18], [7, 9.6, 16], p), [2.9, 7.5, -1.6]);
    return [tag("Everest · 8,849 m", [EV[0], 9.8, EV[2]], 1, 48)];
  } },
  { name: "dare", from: a(8), to: COUNT_AT, world: "sea", draw: (w, s, p, T) => {
    w.set(T, 0.92); w.ev.visible = false; cam(w, mix3([-7, 11, 20], [-5, 10.4, 18], smooth(p)), [-2.3, 7.3, 0]);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "sea", draw: (w, s, p, T) => {
    w.set(T, 0.92); w.ev.visible = false; cam(w, mix3([6, 12.5, 24], [-4, 10.5, 23], smooth(p)), [-2.0, 6.8, 0]);
  } },
  { name: "answer", from: REVEAL, to: a(18), world: "sea", draw: (w, s, p, T) => {
    w.set(T, lerp(0.92, 0.6, p)); w.ev.visible = false; cam(w, mix3([-6, 11, 18], [-1.5, 9.8, 16], smooth(p)), [-2.3, 8.3, 0]);
    return [];
  } },
  { name: "above", from: a(18), to: a(27), world: "sea", draw: (w, s, p, T) => {
    w.set(T, 0.85); w.ev.visible = false; w.mine.set(1.1, 1.5, SEA, MK_TOP, ramp(s, 0.2, 1.3));
    cam(w, mix3([3.5, 8.8, 19], [1.2, 8.4, 17.5], smooth(p)), [-1.2, 7.6, 0]);
    return [tag("4,207 m", [1.1, 8.6, 1.5], ramp(s, 1.0, 1.3), 62, GOLD), tag("samandar", [-3.6, 5.5, 5.6], ramp(s, 0.2, 0.5), 44)];
  } },
  { name: "below", from: a(27), to: a(31), world: "sea", draw: (w, s, p, T) => {
    w.set(T, 0); w.ev.visible = false; const q = smooth(ramp(p, 0, 0.75));
    w.mine.set(2.6, 4.6, 0, SEA, ramp(s, 0.4, 1.3));
    cam(w, mix3([1.2, 9, 19], [-1.5, 5.4, 29], q), mix3([-1.2, 8.2, 0], [-1.3, 5.8, 0], q));
    return [tag("~6,000 m neeche", [1.3, 3.0, 5.0], ramp(s, 0.9, 1.2), 52, GOLD)];
  } },
  { name: "total", from: a(31), to: a(40), world: "sea", draw: (w, s, p, T) => {
    w.set(T); const up = ramp(s, 1.9, 2.6);
    w.ev.visible = up > 0.01; w.ev.scale.y = Math.max(0.01, up);
    w.mine.set(MK[0], 4.8, 0, MK_TOP, ramp(s, 0.1, 1.4)); w.other.set(EV[0], 3.0, 0, EV_TOP, ramp(s, 2.2, 3.0));
    cam(w, mix3([-1.8, 9.2, 32], [1.4, 10, 31], smooth(p)), [0, 6.9, 0]);
    return [tag("10,210 m", [MK[0], 11.2, 0], ramp(s, 1.1, 1.4), 64, GOLD), tag("8,849 m", [EV[0], 9.8, EV[2]], ramp(s, 2.7, 3.0), 54)];
  } },
  { name: "kal", from: a(40), to: a(43), world: "sea", draw: (w, s, p, T) => {
    w.set(T); cam(w, mix3([9, 10, 29], [7, 9.6, 27], p), [0, 5.8, 0]);
  } },
  { name: "centre", from: a(43), to: a(50), world: "globe", draw: (w, s, p, T) => {
    w.E.rotation.y = T * 0.5; w.halo.scale.setScalar(1 + 0.25 * Math.sin(T * 6));
    w.spots.forEach((q: any, i: number) => { const k = ramp(s, 0.9 + i * 0.35, 1.5 + i * 0.35); q.line.visible = k > 0.01; q.line.scale.x = Math.max(0.01, k); });
    cam(w, mix3([0.8, 0.6, 22.5], [-0.5, 0.2, 21], smooth(p)), [0, 0.1, 0]);
    return [tag("center", [0, -0.75, w.R + 0.1], ramp(s, 0.3, 0.6), 46)];
  } },
  { name: "choose", from: a(50), to: END, world: "sea", draw: (w, s, p, T) => {
    w.set(T); w.mk.visible = false; w.chim.visible = true;
    w.ev.position.set(-3.1, 0, 0); w.chim.position.set(3.1, 0, 0);
    cam(w, mix3([-1.6, 10, 30], [0.4, 9.8, 29], smooth(p)), [0, 6.9, 0]);
    return [tag("A) Everest", [-3.1, 10.2, 0], 1, 60, GOLD), tag("B) Chimborazo", [3.1, 10.2, 0], ramp(s, a(52) / 30 - a(50) / 30 - 0.15, a(52) / 30 - a(50) / 30 + 0.1), 60, GOLD)];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}>{children}</div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c40-everest-se-ooncha/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["Everest", "ooncha", "percent", "Mauna", "Kea", "4", "2", "hazaar", "sau", "10", "neeche", "pachhattar", "center", "door", "Chimborazo"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(7)} /><Sfx name="whoosh" at={a(8)} /><CountdownTicks at={COUNT_AT} /><Sfx name="boom" at={REVEAL} />
      <Sfx name="clang" at={a(22)} volume={0.35} /><Sfx name="whoosh" at={a(27)} /><Sfx name="dhol" at={a(35)} /><Sfx name="whoosh" at={a(40)} /><Sfx name="whoosh" at={a(43)} /><Sfx name="whoosh" at={a(50)} />
    </>}>
    <Big from={0} to={a(7)} text="*Everest* se|bhi ooncha?" size={112} />
    <Big from={a(7)} to={a(8)} text="*Namumkin?*" size={130} />
    <Big from={a(8)} to={COUNT_AT} text="Sirf *2%* log|jaante hain!" size={104} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={270}><Countdown at={COUNT_AT} size={240} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1170}><CommentBanner at={COUNT_AT} text="Kaun sa pahaad?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(18)} text="Hawaii ka|*Mauna Kea!*" size={108} />
    <Big from={a(18)} to={a(27)} text="Paani ke upar|*bas 4,200 m*" size={100} />
    <Big from={a(27)} to={a(31)} text="Baaki|*neeche!*" size={120} />
    <Big from={a(31)} to={a(40)} text="Tal se choti|*10,000 m+*" size={108} />
    <Slot name="kal-card" from={a(40)} to={a(43)} top={270}><AnswerCard at={a(40)} label="Pichhla jawab" answer="75" why="+50%, phir −50%" /></Slot>
    <Big from={a(43)} to={a(50)} text="Center se|*sabse door?*" size={112} />
    <Big from={a(50)} to={END} text="Aapka|*jawab?*" size={124} />
  </WorldReel>
);
