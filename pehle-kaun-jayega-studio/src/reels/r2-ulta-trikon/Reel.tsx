// r2-ulta-trikon: what does the inverted red triangle (Give Way) say? Answer: B.
// Rule: Driving Regulations 2017, 7(2); sign shape IRC:67-2012, 14.6. North = -z, east = +x. India keeps left.
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand } from "../../brand";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, cyl, ground, mesh, mix3, P, ramp, rng, smooth, stage, treeGeo, type V3 } from "../../world3d/kit";
import { autoGeo, buildingGeo, carGeo } from "../../world3d/city";
import words from "../../../public/reels/r2-ulta-trikon/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;
const FPS = 30;
const REVEAL = a(32);
const COUNT_AT = REVEAL - 150;
const sec = (n: number) => a(n) / FPS;

const MAJOR = 1.9; // lane centres of the big road (east-west)
const MINOR = 1.6; // lane centres of the small road (north-south)

/** Distance covered u seconds after starting. */
const run = (u: number) => (u <= 0 ? 0 : Math.min(34, u < 1 ? 6 * u * u : 6 + 12 * (u - 1)));
/** The yellow car: waits far back, rolls up to the give way line, then crosses when the road is clear. */
const peeliZ = (T: number) => {
  const creep = ramp(T, REVEAL / FPS + 0.2, sec(36));
  return 10.5 - 3.1 * creep - run(T - (sec(44) - 0.15));
};
const neeliX = (T: number) => 6 - run(T - (sec(36) - 0.5));
const autoX = (T: number) => -6.2 + run(T - sec(37));

/** Inverted triangle: red border, white middle. Centre at y = 0, faces +z. */
const giveWay = (r: number) => [
  P(cyl(r, r, 0.14, 3), "#d81f2a", [0, 0, 0], [Math.PI / 2, 0, 0]),
  P(cyl(r * 0.62, r * 0.62, 0.18, 3), "#ffffff", [0, 0, 0], [Math.PI / 2, 0, 0]),
];
/** Block letters for STOP, each on a 3 x 5 grid. */
const GLYPHS: Record<string, string[]> = {
  S: ["111", "100", "111", "001", "111"],
  T: ["111", "010", "010", "010", "010"],
  O: ["111", "101", "101", "101", "111"],
  P: ["111", "101", "111", "100", "100"],
};
const stopSign = (r: number) => {
  const out = [
    P(cyl(r * 1.08, r * 1.08, 0.1, 8), "#ffffff", [0, 0, -0.03], [Math.PI / 2, Math.PI / 8, 0]),
    P(cyl(r, r, 0.14, 8), "#d81f2a", [0, 0, 0], [Math.PI / 2, Math.PI / 8, 0]),
  ];
  const c = r * 0.115;
  "STOP".split("").forEach((ch, i) => GLYPHS[ch].forEach((row, y) => row.split("").forEach((v, x) => {
    if (v === "1") out.push(P(box(c, c, 0.05), "#ffffff", [(i * 4 - 7 + x) * c, (2 - y) * c, 0.09]));
  })));
  return out;
};

const worlds: Worlds = {
  junction: () => {
    const S = stage({ sky: ["#1b6fc0", "#7cc4ee", "#ffe6b8"], fog: ["#e9dcbc", 70, 170], sun: [-14, 26, 14], shadow: 24 });
    S.add(ground(260, 260, 60, ["#8fbf5a", "#86b552", "#98c763"], { bump: 0 }));
    const flat = (w: number, d: number, x: number, z: number, c: string, y = 0.03) => P(box(w, 0.04, d), c, [x, y, z]);
    const marks = [];
    marks.push(flat(6.4, 200, 0, 0, "#565a66"), flat(200, 7.6, 0, 0, "#40434c", 0.035));
    for (let d = 7; d < 70; d += 3.4) {
      for (const s of [-1, 1]) marks.push(flat(0.16, 1.8, 0, s * d, "#f2f0e6", 0.06), flat(1.8, 0.16, s * d, 0, "#f2f0e6", 0.06));
    }
    // double broken give way line, across the incoming (left-hand) lane of the small road on both sides
    for (let i = 0; i < 4; i++) for (const dz of [4.5, 5.15]) {
      marks.push(flat(0.55, 0.28, -0.45 - i * 0.78, dz, "#ffffff", 0.066), flat(0.55, 0.28, 0.45 + i * 0.78, -dz, "#ffffff", 0.066));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      marks.push(P(box(0.3, 0.2, 60), "#d9d2c0", [sx * 3.36, 0.08, sz * 34]), P(box(60, 0.2, 0.3), "#d9d2c0", [sx * 33.4, 0.08, sz * 3.96]));
    }
    S.add(mesh(marks, { shadow: false }));
    const r = rng(23);
    ([[-12, -13], [12, -14], [-14, -28], [15, -30], [-28, -12], [28, -13]] as const).forEach(([x, z], i) => S.add(put(mesh(buildingGeo(i + 2, 7, 6 + r() * 5, 7)), [x, 0, z])));
    ([[-7, -7], [7, -7.5], [-8.5, 9], [7.5, 8], [-9, 16], [8, 17], [-6.5, -20], [6.5, -22], [-20, 7], [20, 8], [13, 12], [-12, 25], [9, 29]] as const).forEach(([x, z], i) => S.add(put(mesh(treeGeo(i + 3)), [x, 0, z], i, 0.75 + r() * 0.3)));
    // the sign, on the left of the yellow car's road
    const sign = mesh([P(cyl(0.11, 0.11, 2.6, 8), "#8a8f98", [0, 1.3, -0.12]), ...giveWay(1.5).map((g) => g.translate(0, 3.3, 0))]);
    put(sign, [-4.3, 0, 6.3]);
    const peeli = mesh(carGeo("#ffc61a")), neeli = mesh(carGeo("#1f6fe0")), auto = mesh(autoGeo());
    S.add(sign, peeli, neeli, auto);
    return { stage: S, peeli, neeli, auto };
  },
  signs: () => {
    const S = stage({ sky: ["#1b6fc0", "#7cc4ee", "#ffe6b8"], fog: ["#e9dcbc", 60, 150], sun: [-10, 20, 16], shadow: 14 });
    S.add(ground(200, 200, 40, ["#8fbf5a", "#86b552", "#98c763"], { bump: 0 }));
    S.add(mesh([P(box(60, 0.04, 5), "#40434c", [0, 0.03, 2.5]), ...[-8, -4.6, -1.2, 2.2, 5.6].map((x) => P(box(1.7, 0.04, 0.18), "#f2f0e6", [x, 0.06, 2.5]))], { shadow: false }));
    const pole = () => P(cyl(0.12, 0.12, 3, 8), "#8a8f98", [0, 1.5, -0.15]);
    const give = mesh([pole(), ...giveWay(2.05).map((g) => g.translate(0, 4, 0))]);
    const stop = mesh([pole(), ...stopSign(1.5).map((g) => g.translate(0, 4, 0))]);
    put(give, [-1.85, 0, -0.6]); put(stop, [1.85, 0, -0.6]);
    S.add(give, stop);
    ([[-7, -8], [7, -9], [-3, -16], [4, -18], [-12, -14], [12, -15]] as const).forEach(([x, z], i) => S.add(put(mesh(treeGeo(i + 9)), [x, 0, z], i, 1.1)));
    return { stage: S, give, stop };
  },
};

/** Sets everything that can move in the junction, in every shot. */
const scene = (w: any, T: number) => {
  const bob = (i: number) => Math.abs(Math.sin(T * 9 + i * 2)) * 0.025;
  put(w.peeli, [-MINOR, bob(0), peeliZ(T)], Math.PI);
  put(w.neeli, [neeliX(T), bob(1), MAJOR], -Math.PI / 2);
  put(w.auto, [autoX(T), bob(2), -MAJOR], Math.PI / 2);
  w.stage.follow([0, 0, 0]);
};
const peeliTag = (T: number, text: string, show = 1): Pin => ({ text, color: "#ffe27a", at: [-MINOR, 2.6, peeliZ(T)], show, size: 56 });

const OPTIONS = [
  { text: "A: Poora rukna zaroori", from: 13, at: [0, 0.3, -7] as V3 },
  { text: "B: Dheere, raasta do", from: 17, at: [0, 0.3, -3] as V3 },
  { text: "C: Horn bajao, niklo", from: 23, at: [0, 0.3, 0.8] as V3 },
];
const options = (T: number): Pin[] => OPTIONS.map((o) => ({ text: o.text, at: o.at, size: 56, show: ramp(T, sec(o.from) - 0.1, sec(o.from) + 0.2) }));

/** The high view from the south used for the choices, the timer and the ending. */
const wide = (w: any, p: number) => w.stage.look(mix3([2.5, 30, 33], [-2, 29, 32], smooth(p)), [-0.3, 0, 1.5], 0, 40);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-1.5, 6.5, 25], [-2.6, 5.6, 20], smooth(p)), [-2.4, 2.9, 6], 0, 40);
  } },
  { name: "you", from: a(6), to: a(13), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([6, 13, 30], [0, 37, 26], smooth(p)), mix3([-1.8, 1, 6], [0, 0, 2], smooth(p)), 0, 40);
    return [peeliTag(T, "Aap"), { text: "Badi sadak", at: [0, 0.5, -3.2], size: 56, show: ramp(T, sec(10) - 0.1, sec(10) + 0.2) }];
  } },
  { name: "choices", from: a(13), to: a(28), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); wide(w, p);
    return options(T);
  } },
  { name: "timer", from: a(28), to: REVEAL, world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-2, 29, 32], [2, 31, 34], smooth(p)), [-0.3, 0, 1.5], 0, 40);
    return options(T);
  } },
  { name: "answer", from: REVEAL, to: a(36), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([7, 17, 28], [5, 16, 26], smooth(p)), [-1.8, 1, 5], 0, 42);
    return [peeliTag(T, "Dheere", ramp(s, 0.7, 1))];
  } },
  { name: "move", from: a(36), to: a(48), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-3, 30, 29], [5, 24, 27], smooth(p)), [0, 0, 4.3], 0, 43);
    return [
      { text: "1: Neeli", color: "#9cc8ff", at: [Math.max(-6, neeliX(T)), 2.4, MAJOR], size: 56, show: neeliX(T) > -8 ? 1 : 0 },
      { text: "2: Auto", color: "#b8f23a", at: [Math.min(6, autoX(T)), 2.6, -MAJOR], size: 56, show: autoX(T) < 8 ? 1 : 0 },
      peeliTag(T, "3: Peeli", ramp(T, sec(42), sec(42) + 0.3)),
    ];
  } },
  { name: "signs", from: a(48), to: a(55), world: "signs", draw: (w, s, p, T) => {
    put(w.give, [-1.85, 0, -0.6], Math.sin(T * 1.3) * 0.06); put(w.stop, [1.85, 0, -0.6], -Math.sin(T * 1.3) * 0.06);
    w.stage.follow([0, 0, 0]);
    w.stage.look(mix3([-1.5, 4.5, 23], [1, 4.2, 20.5], smooth(p)), [0, 3.4, 0], 0, 40);
    return [
      { text: "Give Way: dheere", at: [-1.9, 1.3, 0], size: 42 },
      { text: "STOP: ruko", at: [1.9, 1.3, 0], size: 42, color: "#ff9d96", show: ramp(s, 0.4, 0.7) },
    ];
  } },
  { name: "ask", from: a(55), to: END, world: "junction", draw: (w, s, p, T) => {
    scene(w, 0); w.stage.look(mix3([4, 24, 34], [-1.5, 6.5, 25], smooth(p)), mix3([-0.5, 0, 2], [-2.4, 2.9, 6], smooth(p)), 0, 40);
  } },
];

const Timer: React.FC = () => {
  const f = useCurrentFrame();
  if (f < COUNT_AT || f >= REVEAL) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 420, top: 232 }}>
        <Countdown at={COUNT_AT} size={220} />
      </div>
      <div style={{ position: "absolute", left: 90, width: 840, top: 1235 }}>
        <CommentBanner at={COUNT_AT} text="Comment karo: A, B ya C?" sub="Yeh sign kya kehta hai?" />
      </div>
    </>
  );
};

/** The rules' source, on screen while the reason is spoken. */
const Source: React.FC = () => {
  const f = useCurrentFrame();
  if (f < a(36) || f >= a(55)) return null;
  return (
    <div data-el="source" data-kind="content" style={{ position: "absolute", left: 100, width: 840, top: 1285, textAlign: "center", fontFamily: brand.font, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: brand.colors.text, background: brand.colors.surface, borderRadius: 18, padding: "6px 0 2px" }}>
      Driving Regulations 2017, niyam 7 · IRC 67: 14.6
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/r2-ulta-trikon/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["trikon", "peeli", "badi", "Dheere", "STOP", "B,", "B."]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(6)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} volume={0.4} />
      <Sfx name="whoosh" at={a(36)} />
      <Sfx name="clang" at={a(48)} volume={0.3} />
      <Sfx name="whoosh" at={a(55)} volume={0.4} />
    </>}>
    <Big from={0} to={a(6)} text="Ulta laal trikon|*matlab?*" size={104} color={brand.colors.gold} />
    <Big from={a(6)} to={a(10)} text="Aap *peeli*|gaadi mein" color={brand.colors.gold} />
    <Big from={a(10)} to={a(13)} text="Aage|*badi sadak*" color={brand.colors.gold} />
    <Big from={a(13)} to={a(28)} text="*A, B* ya *C?*" size={120} color={brand.colors.gold} />
    <Big from={a(28)} to={COUNT_AT} text="*5 second*" size={120} color={brand.colors.gold} />
    <Big from={REVEAL} to={a(36)} text="Jawab: *B*" size={130} color={brand.colors.gold} />
    <Big from={a(36)} to={a(42)} text="Pehle unko|*jaane do*" color={brand.colors.gold} />
    <Big from={a(42)} to={a(48)} text="Zaroorat ho|*toh ruko*" color={brand.colors.gold} />
    <Big from={a(48)} to={a(55)} text="Har haal mein rukna?|*STOP sign par*" size={84} color={brand.colors.gold} />
    <Big from={a(55)} to={END} text="Aap *dheere*|hote ho?" color={brand.colors.gold} />
    <Source />
    <Timer />
  </WorldReel>
);
