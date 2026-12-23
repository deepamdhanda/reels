// 3D puzzle reel c39: dominoes, each 1.5 times the last, from 5 mm. The 29th is about 426 m, taller than the Empire State roof.
// The view zooms so the newest domino is always H units tall; hand, person and buildings are drawn to that same scale.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { box, cyl, lerp, mesh, mix3, P, person, ramp, rng, smooth, stage, THREE, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c39-domino/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(1.0, 29);
const END = durationInFrames;
const REVEAL = a(23), COUNT_AT = REVEAL - 150;
const GOLD = "#ffd21f";

const H = 4; // the focus domino's height in world units
const YAW = 0.62; // the chain runs from front-left to back-right
const lights = { sun: [-9, 18, 12] as V3, sunColor: "#fff1d0", sunPower: 2.4, ambient: "#fff6e6", groundLight: "#9a6a4a", ambientPower: 1.6, shadow: 14 };
/** Real height of domino number n (1-based), in metres. */
const metres = (n: number) => 0.005 * Math.pow(1.5, n - 1);

/** A domino 1 unit tall, pivot on its front bottom edge. */
const domino = (i: number) => {
  const c = i % 2 ? "#e8432f" : "#fff4da", dot = i % 2 ? "#fff4da" : "#241a2c";
  const parts = [P(box(0.2, 1, 0.5), c, [-0.1, 0.5, 0])];
  for (const x of [0.004, -0.204]) {
    parts.push(P(box(0.008, 0.02, 0.4), dot, [x, 0.5, 0]));
    for (const [y, z] of [[0.86, -0.13], [0.75, 0], [0.64, 0.13], [0.36, -0.13], [0.36, 0.13], [0.14, -0.13], [0.14, 0.13]]) parts.push(P(cyl(0.048, 0.048, 0.01, 10), dot, [x, y, z], [0, 0, Math.PI / 2]));
  }
  return mesh(parts);
};

/** A hand 1 unit tall = 18 cm. */
const hand = () => {
  const c = "#f0b994";
  return mesh([P(box(0.4, 0.2, 0.24), "#2f5fd0", [0, -0.02, 0]), P(box(0.42, 0.45, 0.16), c, [0, 0.32, 0]), P(box(0.3, 0.14, 0.15), c, [0, 0.1, 0]),
    ...[[-0.158, 0.36], [-0.053, 0.45], [0.053, 0.42], [0.158, 0.32]].map(([x, h]) => P(cyl(0.046, 0.052, h, 8), c, [x, 0.54 + h / 2, 0])),
    P(cyl(0.055, 0.07, 0.34, 8), c, [-0.28, 0.4, 0], [0, 0, 0.7])]);
};

/** A 12 floor block 1 unit tall = 36 m. */
const flats = () => {
  const parts = [P(box(0.46, 0.98, 0.36), "#e9b36a", [0, 0.49, 0]), P(box(0.5, 0.025, 0.4), "#8a4a2a", [0, 0.99, 0])];
  for (let f = 0; f < 12; f++) for (let c = 0; c < 4; c++) parts.push(P(box(0.07, 0.045, 0.01), "#2c4a6e", [-0.155 + c * 0.103, 0.05 + f * 0.078, 0.183]));
  return mesh(parts);
};

/** Empire State, 1 unit = 443 m: roof at 0.86, antenna tip at 1. */
const empire = () => {
  const stone = "#d9d3c4", win = "#54708c";
  const tiers: [number, number, number][] = [[0.3, 0, 0.09], [0.22, 0.09, 0.25], [0.17, 0.25, 0.7], [0.13, 0.7, 0.8], [0.08, 0.8, 0.86]];
  const parts = tiers.flatMap(([w, y0, y1]) => {
    const h = y1 - y0, out = [P(box(w, h, w * 0.8), stone, [0, y0 + h / 2, 0])];
    for (let i = 0; i < 4; i++) out.push(P(box(w * 0.09, h * 0.92, 0.004), win, [(i - 1.5) * w * 0.22, y0 + h / 2, w * 0.4 + 0.002]), P(box(0.004, h * 0.92, w * 0.07), win, [-w / 2 - 0.002, y0 + h / 2, (i - 1.5) * w * 0.17]));
    return out;
  });
  parts.push(P(cyl(0.018, 0.032, 0.05, 8), "#aab4c0", [0, 0.885, 0]), P(cyl(0.004, 0.012, 0.09, 6), "#8a94a0", [0, 0.955, 0]));
  return mesh(parts);
};

const chainWorld = () => {
  const S = stage({ sky: ["#1b3f9a", "#4f9be0", "#ffd79a"], fog: ["#f0cf9c", 40, 120], ...lights });
  const floor = mesh([P(box(400, 0.4, 400), "#c98a52", [0, -0.21, 0])]); floor.castShadow = false; S.add(floor);
  const r = rng(11);
  // flat stripes and blocks far behind, so the floor is not one plain colour
  const tiles = mesh(Array.from({ length: 260 }, () => P(box(1 + r() * 1.6, 0.02, 1 + r() * 1.6), r() > 0.5 ? "#b97a46" : "#d99c62", [(r() - 0.5) * 44, 0, (r() - 0.5) * 50]))); tiles.castShadow = false; S.add(tiles);
  const city = mesh(Array.from({ length: 70 }, (_, i) => {
    const h = 0.8 + r() * 2.6, x = (r() - 0.5) * 46, z = -14 - r() * 22;
    return P(box(1 + r(), h, 1 + r()), ["#8d5fa8", "#d9685a", "#4a7fb8", "#e3a94f"][i % 4], [x, h / 2, z]);
  }), { shadow: false }); S.add(city);
  const chain = new THREE.Group(); chain.rotation.y = YAW; S.add(chain);
  const dom = Array.from({ length: 29 }, (_, i) => { const m = domino(i); chain.add(m); return m; });
  const myHand = hand(), man = person({ cloth: "#2f4a7a", top: "#ffb21f" }), block = flats(), esb = empire();
  S.add(myHand, man.group, block, esb);

  /** k = focus domino (1-based, may be between two). fall = the number of the domino now tipping over (0 = none). */
  const set = (k: number, fall = 0) => {
    const last = Math.min(29, Math.max(1, Math.round(k)));
    dom.forEach((m, i) => {
      const n = i + 1, h = H * Math.pow(1.5, n - k);
      m.visible = n <= last && h > 0.02;
      if (!m.visible) return;
      m.scale.setScalar(h);
      m.position.set(6.4 * (Math.pow(1.5, n - k) - 1) + 0.1 * h, 0, 0);
      const q = Math.min(1, Math.max(0, fall - i));
      m.rotation.z = -(n === last ? 0.0 : 0.58) * q * q;
    });
    myHand.visible = man.group.visible = block.visible = esb.visible = false;
  };
  /** Stand a real thing of `m` metres beside domino k, to scale. `unit` = the metres the model's 1 unit stands for. */
  const beside = (o: THREE.Object3D, k: number, unit: number, pos: V3) => { o.visible = true; o.position.set(...pos); o.scale.setScalar((H * unit) / metres(k)); };
  return { stage: S, set, beside, myHand, man, block, esb, chain };
};

const priceWorld = () => {
  const S = stage({ sky: ["#2a1066", "#7a2fa0", "#e8765a"], ...lights });
  const floor = mesh([P(box(200, 0.4, 200), "#4a2a80", [0, -0.21, 0])]); floor.castShadow = false; S.add(floor);
  const note = (x: number, y: number, z: number, ry: number) => [P(box(1.7, 0.14, 0.85), "#8fd08a", [x, y, z], [0, ry, 0]), P(cyl(0.24, 0.24, 0.02, 14), "#3f8a4a", [x, y + 0.075, z])];
  const r = rng(5);
  const pile = mesh(Array.from({ length: 10 }, (_, i) => note(0, 0.08 + i * 0.15, 0, (r() - 0.5) * 0.3)).flat()); S.add(pile);
  const coins = mesh(Array.from({ length: 40 }, () => { const x = (r() - 0.5) * 14, z = -1 - r() * 12; return P(cyl(0.35, 0.35, 0.12, 14), "#ffc52a", [x, 0.06, z]); })); S.add(coins);
  const arrow = (c: string) => { const m = mesh([P(box(0.42, 1.1, 0.3), c, [0, -0.2, 0]), P(new THREE.ConeGeometry(0.55, 0.7, 4), c, [0, 0.68, 0], [0, Math.PI / 4, 0])]); S.add(m); return m; };
  const up = arrow("#3ee06a"), down = arrow("#ff4a3a"); down.rotation.z = Math.PI;
  return { stage: S, pile, up, down };
};

const worlds: Worlds = { chain: chainWorld, price: priceWorld };

const tag = (text: string, at: V3, show: number, size = 60, color = GOLD) => ({ text, at, show, size, color });
/** Camera on the chain. */
const cam = (w: any, dist: number, yaw: number, pitch: number, aim: V3 = [-1.1, 2.3, 0]) => { w.stage.follow([0, 0, 0]); w.stage.orbit(aim, dist, yaw, pitch, 42); };

/** The hero picture: the 29th domino beside the Empire State. */
const giant = (w: any) => { w.set(29); w.beside(w.esb, 29, 443, [3.0, 0, -0.6]); };

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(4), world: "chain", draw: (w, s, p) => {
    giant(w); cam(w, lerp(16.5, 14.8, smooth(p)), lerp(-0.08, 0.06, p), 0.07, [0.9, 2.7, 0]);
  } },
  { name: "grow", from: a(4), to: a(8), world: "chain", draw: (w, s, p) => {
    const k = lerp(4, 9, smooth(ramp(s, 0, 1.0))); w.set(k); cam(w, lerp(17, 18.5, p), lerp(-0.12, 0.05, p), 0.26);
    return [tag("5 mm se shuru", [-3.6, 2.6, 2.6], ramp(s, 0.15, 0.4), 50, "#fff"), tag("1.5×", [0, 4.6, 0], ramp(s, 0.3, 0.55), 70)];
  } },
  { name: "goal", from: a(8), to: a(16), world: "chain", draw: (w, s, p) => {
    w.set(22); w.beside(w.esb, 29, 443, [3.0, 0, -0.6]); w.esb.scale.setScalar(9);
    w.stage.follow([0, 0, 0]); w.stage.orbit([-0.2, 4.4, 0], lerp(26, 23, smooth(p)), lerp(0.2, -0.05, p), 0.08, 42);
    return [tag("381 m", [3.0, 8.2, -0.6], ramp(s, 0.5, 0.8), 56, "#fff"), tag("kaunsa?", [0, 5.0, 0], ramp(s, 0.2, 0.5), 60)];
  } },
  { name: "trap", from: a(16), to: COUNT_AT, world: "chain", draw: (w, s, p) => {
    w.set(13); cam(w, lerp(15.5, 17, p), lerp(0.25, 0.1, p), 0.2);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "chain", draw: (w, s, p) => {
    // the small ones tip over, one after another
    w.set(10, ramp(s, 0.4, 4.8) * 9.4); cam(w, lerp(17.5, 16, p), lerp(-0.35, 0.05, p), lerp(0.3, 0.2, p), [-1.2, 2.2, 0]);
  } },
  { name: "answer", from: REVEAL, to: a(26), world: "chain", draw: (w, s, p) => {
    const k = lerp(3, 29, smooth(ramp(s, 0, 0.72))); w.set(k); cam(w, lerp(17, 18.5, p), lerp(0.1, -0.05, p), 0.22);
    return [tag(`${Math.round(k)}`, [0, 4.9, 0], 1, 130)];
  } },
  { name: "ten", from: a(26), to: a(31), world: "chain", draw: (w, s, p) => {
    w.set(10); w.beside(w.myHand, 10, 0.18, [1.9, 0, 1.6]); cam(w, lerp(17, 15.5, smooth(p)), lerp(-0.12, 0.1, p), 0.15, [0.4, 2.3, 0]);
    return [tag("10va · 19 cm", [0, 4.9, 0], ramp(s, 0.05, 0.3), 60)];
  } },
  { name: "sixteen", from: a(31), to: a(35), world: "chain", draw: (w, s, p, T) => {
    w.set(16); w.beside(w.man.group, 16, 1, [2.1, 0, 1.3]); w.man.idle(T); w.man.group.rotation.y = -0.5; w.man.armL.rotation.z = 0; w.man.armR.rotation.x = -2.6;
    cam(w, lerp(16, 17.5, p), lerp(0.2, -0.08, p), 0.12, [0.3, 2.2, 0]);
    return [tag("16va · 2.2 m", [0, 4.9, 0], ramp(s, 0.05, 0.3), 60)];
  } },
  { name: "twentythree", from: a(35), to: a(38), world: "chain", draw: (w, s, p) => {
    w.set(23); w.beside(w.block, 23, 36, [2.3, 0, 0.9]); cam(w, lerp(18, 16.5, smooth(p)), lerp(-0.14, 0.06, p), 0.18, [0.5, 2.3, 0]);
    return [tag("23va · 37 m", [0, 4.9, 0], ramp(s, 0.05, 0.3), 60)];
  } },
  { name: "giant", from: a(38), to: a(44), world: "chain", draw: (w, s, p) => {
    giant(w); cam(w, lerp(17.5, 21, smooth(p)), lerp(0.28, -0.1, p), lerp(0.04, 0.16, p), [0.5, 2.4, 0]);
    return [tag("29va · 426 m", [0, 4.8, 0], ramp(s, 0.6, 0.9), 60), tag("chhat 381 m", [3.0, H * 381 / metres(29) - 0.7, -0.6], ramp(s, 1.4, 1.7), 46, "#fff")];
  } },
  { name: "kal", from: a(44), to: a(47), world: "chain", draw: (w, s, p) => {
    giant(w); cam(w, lerp(24, 26, p), lerp(-0.4, -0.55, p), 0.3, [0.3, 2.6, 0]);
  } },
  { name: "price", from: a(47), to: END, world: "price", draw: (w, s, p, T) => {
    const f = a(47) + s * 30, u = ramp(f / 30, a(52) / 30, a(52) / 30 + 0.3), d = ramp(f / 30, a(56) / 30, a(56) / 30 + 0.3);
    w.up.visible = u > 0.01; w.up.position.set(-1.9, 2.0 + Math.sin(T * 5) * 0.1, 0); w.up.scale.setScalar(u);
    w.down.visible = d > 0.01; w.down.position.set(1.9, 2.0 - Math.sin(T * 5) * 0.1, 0); w.down.scale.setScalar(d);
    w.stage.follow([0, 0, 0]); w.stage.orbit([0, 1.7, 0], lerp(14.5, 12.5, smooth(p)), lerp(-0.2, 0.15, p), 0.3, 42);
    return [tag(f >= a(59) ? "₹ ?" : "₹100", [0, 2.6, 0], 1, 110), tag("+50%", [-1.9, 3.7, 0], u, 64, "#7dff9a"), tag("−50%", [1.9, 3.7, 0], d, 64, "#ff8a7a")];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}>{children}</div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c39-domino/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["5", "mm", "dedh", "Empire", "State", "100va", "percent", "29va", "10va", "16va", "23va", "12", "30", "50", "sau"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(4)} /><Sfx name="whoosh" at={a(8)} /><CountdownTicks at={COUNT_AT} /><Sfx name="boom" at={REVEAL} />
      <Sfx name="clang" at={a(26)} volume={0.35} /><Sfx name="clang" at={a(31)} volume={0.35} /><Sfx name="clang" at={a(35)} volume={0.35} />
      <Sfx name="dhol" at={a(38)} /><Sfx name="whoosh" at={a(44)} /><Sfx name="whoosh" at={a(47)} /><Sfx name="riser" at={END - 75} volume={0.3} />
    </>}>
    <Big from={0} to={a(8)} text="Domino *Empire*|*State* jitna?" size={108} />
    <Big from={a(8)} to={a(16)} text="Kaunsa number|*ooncha?*" size={108} />
    <Big from={a(16)} to={a(17)} text="*100va?*" size={150} />
    <Big from={a(17)} to={COUNT_AT} text="Sirf *2%* log|sahi batate!" size={100} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={270}><Countdown at={COUNT_AT} size={240} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1170}><CommentBanner at={COUNT_AT} text="Kaunsa number?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(26)} text="Sirf *29va!*" size={130} />
    <Big from={a(26)} to={a(31)} text="Ek *haath*|jitna" size={112} />
    <Big from={a(31)} to={a(35)} text="Aapse bhi|*ooncha*" size={112} />
    <Big from={a(35)} to={a(38)} text="*12 manzil*" size={120} />
    <Big from={a(38)} to={a(44)} text="Chhat se bhi|*ooncha!*" size={112} />
    <Slot name="kal-card" from={a(44)} to={a(47)} top={270}><AnswerCard at={a(44)} label="Pichhla jawab" answer="30" why="4 by 4 board" /></Slot>
    <Big from={a(47)} to={a(59)} text="Dost se|*poocho!*" size={112} />
    <Big from={a(59)} to={END} text="Ab *kitne?*" size={130} />
  </WorldReel>
);
