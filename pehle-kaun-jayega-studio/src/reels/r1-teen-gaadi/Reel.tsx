// r1-teen-gaadi: three cars at an uncontrolled, equal four-way junction. Answer: peeli (North), neeli (East), laal (South).
// Rule: Driving Regulations 2017, 9(2) and 15(2). North = -z, east = +x. India keeps left.
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand } from "../../brand";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, cyl, ground, lerp, mesh, mix3, P, path3, person, ramp, rng, smooth, stage, treeGeo, type V3 } from "../../world3d/kit";
import { buildingGeo, carGeo } from "../../world3d/city";
import words from "../../../public/reels/r1-teen-gaadi/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;
const FPS = 30;
const REVEAL = a(27);
const COUNT_AT = REVEAL - 150;

const LANE = 1.9;
const WAIT = 7; // car centre while waiting: nose 1.9 ahead, behind the stop line

type Path = { from: V3; ry: number; dir: V3 };
const PATHS: Record<"laal" | "neeli" | "peeli", Path> = {
  laal: { from: [-LANE, 0, WAIT], ry: Math.PI, dir: [0, 0, -1] }, // from South, going north
  neeli: { from: [WAIT, 0, LANE], ry: -Math.PI / 2, dir: [-1, 0, 0] }, // from East, going west
  peeli: { from: [LANE, 0, -WAIT], ry: 0, dir: [0, 0, 1] }, // from North, going south
};
/** Seconds after REVEAL at which each car starts, in the order it goes. */
const GO = { peeli: (a(27) - REVEAL) / FPS, neeli: (a(29) - REVEAL) / FPS, laal: (a(31) - REVEAL) / FPS };
const carPos = (k: keyof typeof PATHS, T: number): V3 => {
  const p = PATHS[k], u = Math.max(0, T - REVEAL / FPS - GO[k]);
  const d = Math.min(30, u < 1 ? 6 * u * u : 6 + 12 * (u - 1));
  return [p.from[0] + p.dir[0] * d, 0, p.from[2] + p.dir[2] * d];
};

const worlds: Worlds = {
  junction: () => {
    const S = stage({ sky: ["#1b6fc0", "#7cc4ee", "#ffe6b8"], fog: ["#e9dcbc", 70, 170], sun: [-14, 26, 12], shadow: 24 });
    S.add(ground(260, 260, 60, ["#8fbf5a", "#86b552", "#98c763"], { bump: 0 }));
    const road = (w: number, d: number, x: number, z: number, c: string, y = 0.03) => P(box(w, 0.04, d), c, [x, y, z]);
    const marks = [];
    marks.push(road(7.6, 200, 0, 0, "#4a4d57"), road(200, 7.6, 0, 0, "#4a4d57", 0.035));
    for (let d = 7; d < 70; d += 3.4) for (const s of [-1, 1]) marks.push(road(0.16, 1.8, 0, s * d, "#f2f0e6", 0.06), road(1.8, 0.16, s * d, 0, "#f2f0e6", 0.06));
    // stop lines, each across the incoming (left-hand) lane only
    marks.push(road(3.5, 0.3, -LANE, 4.6, "#ffffff", 0.065), road(3.5, 0.3, LANE, -4.6, "#ffffff", 0.065), road(0.3, 3.5, 4.6, LANE, "#ffffff", 0.065), road(0.3, 3.5, -4.6, -LANE, "#ffffff", 0.065));
    // kerbs
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) marks.push(P(box(0.35, 0.2, 60), "#d9d2c0", [sx * 3.97, 0.08, sz * 34]), P(box(60, 0.2, 0.35), "#d9d2c0", [sx * 34, 0.08, sz * 3.97]));
    S.add(mesh(marks, { shadow: false }));
    const r = rng(11);
    ([[-12, -13], [13, -15], [-14, -28], [15, -30], [-28, -12], [28, -13]] as const).forEach(([x, z], i) => S.add(put(mesh(buildingGeo(i + 1, 7, 6 + r() * 5, 7)), [x, 0, z])));
    ([[-7, -7], [7, -7.5], [-7.5, 7.5], [8, 8], [-9, 15], [9, 17], [-6.5, -20], [6.5, -22], [-20, 7], [20, 8], [-13, 11], [14, 12], [-7, 26], [8, 29]] as const).forEach(([x, z], i) => S.add(put(mesh(treeGeo(i)), [x, 0, z], i, 0.75 + r() * 0.3)));
    const cars = { laal: mesh(carGeo("#e3342f")), neeli: mesh(carGeo("#1f6fe0")), peeli: mesh(carGeo("#ffc61a")) };
    S.add(cars.laal, cars.neeli, cars.peeli);
    const walker = person({ cloth: "#2f4a7a", top: "#f3efe6" }); S.add(walker.group);
    // arrows: from each car towards its driver's RIGHT
    const arrows = {
      peeli: path3([[LANE - 1.2, 0.3, -5], [-1.5, 0.3, -5], [-7.5, 0.3, -3]], "#b8f23a", 0.2), // to West (empty)
      neeli: path3([[5.6, 0.3, 0.6], [4.4, 0.3, -2.2], [2.8, 0.3, -5]], "#ffffff", 0.16), // to North (peeli)
      laal: path3([[-0.6, 0.3, 5.6], [2.2, 0.3, 4.4], [5, 0.3, 2.8]], "#ffffff", 0.16), // to East (neeli)
    };
    S.add(arrows.peeli.group, arrows.neeli.group, arrows.laal.group);
    return { stage: S, cars, walker, arrows };
  },
};

/** Sets everything that can move, in every shot. */
const scene = (w: any, T: number, arrow: Partial<Record<"laal" | "neeli" | "peeli", number>> = {}) => {
  (Object.keys(PATHS) as (keyof typeof PATHS)[]).forEach((k, i) => {
    const p = carPos(k, T);
    put(w.cars[k], [p[0], Math.abs(Math.sin(T * 9 + i * 2)) * 0.025, p[2]], PATHS[k].ry);
    w.arrows[k].tick(arrow[k] ?? 0);
  });
  put(w.walker.group, [-5.2, 0, 8 + ((T * 0.5) % 9)]); w.walker.group.userData.y = 0; w.walker.walk(T * 5);
  w.stage.follow([0, 0, 0]);
};
const over = (k: keyof typeof PATHS, T: number): V3 => { const p = carPos(k, T); return [p[0], 2.7, p[2]]; };
const TAGS = { laal: ["A: Laal", "#ff9d96"], neeli: ["B: Neeli", "#9cc8ff"], peeli: ["C: Peeli", "#ffe27a"] } as const;
const tag = (k: keyof typeof PATHS, T: number, show = 1, text?: string): Pin => ({ text: text ?? TAGS[k][0], color: TAGS[k][1], at: over(k, T), show, size: 60 });

// The high view from the south used for the hook, the timer and the ending.
const wide = (w: any, p: number) => w.stage.look(mix3([3, 34, 33], [-2, 32, 31], smooth(p)), [0.6, 0, 2.8], 0, 38);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(5), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([4, 38, 37], [2.5, 33, 33], smooth(p)), [0.6, 0, 2.8], 0, 38);
  } },
  { name: "nosignal", from: a(5), to: a(11), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-10, 12, 24], [-4, 13, 25], smooth(p)), [0.5, 0.5, 0], 0, 48);
  } },
  { name: "equal", from: a(11), to: a(19), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([0.5, 46, 17], [-0.5, 41, 15], smooth(p)), [0, 0, 2.5], 0, 40);
  } },
  { name: "choices", from: a(19), to: a(23), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-5, 29, 33], [-2, 28, 31], smooth(p)), [0.6, 0, 2.6], 0, 42);
    return [tag("laal", T, ramp(T, a(19) / FPS, a(19) / FPS + 0.2)), tag("neeli", T, ramp(T, a(20) / FPS - 0.05, a(20) / FPS + 0.2)), tag("peeli", T, ramp(T, a(22) / FPS - 0.15, a(22) / FPS + 0.1))];
  } },
  { name: "timer", from: a(23), to: REVEAL, world: "junction", draw: (w, s, p, T) => {
    scene(w, T); wide(w, p);
    // peeli's tag sits under its car here, clear of the countdown circle
    return [tag("laal", T), tag("neeli", T), { ...tag("peeli", T), at: [LANE, 0, -WAIT + 3.4] as V3 }];
  } },
  { name: "peeli", from: REVEAL, to: a(29), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-8, 28, 29], [-6, 27, 28], smooth(p)), [0.5, 0, 1.5], 0, 43);
    return [tag("peeli", T, 1, "1: Peeli")];
  } },
  { name: "neeli", from: a(29), to: a(31), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([4, 30, 30], [2, 29, 29], smooth(p)), [0.6, 0, 2], 0, 43);
    return [tag("neeli", T, 1, "2: Neeli")];
  } },
  { name: "laal", from: a(31), to: a(34), world: "junction", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([9, 26, 30], [7, 26, 28], smooth(p)), [-0.5, 0, 0.5], 0, 43);
    return [tag("laal", T, 1, "3: Laal")];
  } },
  // "Why": the same junction rewound to the waiting positions.
  { name: "why", from: a(34), to: a(45), world: "junction", draw: (w, s, p, T) => {
    scene(w, 0, { neeli: ramp(s, 0.4, 1.3), laal: ramp(s, 1.1, 2.0) });
    w.stage.look(mix3([3, 34, 30], [1, 31, 28], smooth(p)), [0.6, 0, 2.6], 0, 40);
  } },
  { name: "empty", from: a(45), to: a(51), world: "junction", draw: (w, s, p, T) => {
    scene(w, 0, { peeli: ramp(s, 0.1, 0.9) });
    w.stage.look(mix3([-3, 22, 9], [-4, 19, 8], smooth(p)), [-1.6, 0, -4.5], 0, 48);
    return [tag("peeli", 0, 1, "Peeli"), { text: "Daayan raasta khaali", at: [-6.2, 0.6, -2.2], show: ramp(s, 0.7, 1.0), color: "#b8f23a", size: 50 }];
  } },
  { name: "slow", from: a(51), to: a(56), world: "junction", draw: (w, s, p, T) => {
    scene(w, 0); w.stage.look(mix3([-12, 21, 25], [-8, 20, 24], smooth(p)), [0.6, 0, 1], 0, 44);
  } },
  { name: "ask", from: a(56), to: END, world: "junction", draw: (w, s, p, T) => {
    scene(w, 0); w.stage.look(mix3([-6, 29, 33], [3.5, 37, 36], smooth(p)), [0.6, 0, 2.8], 0, 38);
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
      <div style={{ position: "absolute", left: 90, width: 840, top: 1330 }}>
        <CommentBanner at={COUNT_AT} text="Comment karo: A, B ya C?" sub="Pehle kaun niklega?" />
      </div>
    </>
  );
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/r1-teen-gaadi/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["pehle", "Laal", "neeli", "peeli", "daayin", "haq"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(11)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} volume={0.4} />
      <Sfx name="whoosh" at={a(29)} />
      <Sfx name="whoosh" at={a(31)} />
      <Sfx name="whoosh" at={a(56)} volume={0.4} />
    </>}>
    <Big from={0} to={a(5)} text="Teen gaadi.|*Pehle kaun?*" size={120} color={brand.colors.gold} />
    <Big from={a(5)} to={a(11)} text="Na signal|*na sign*" color={brand.colors.gold} />
    <Big from={a(11)} to={a(19)} text="Barabar sadkein|*sab seedhe*" size={96} color={brand.colors.gold} />
    <Big from={a(19)} to={a(23)} text="*A, B* ya *C?*" size={120} color={brand.colors.gold} />
    <Big from={a(23)} to={COUNT_AT} text="*5 second*" size={120} color={brand.colors.gold} />
    <Big from={REVEAL} to={a(29)} text="1. *Peeli*" size={120} color="#ffd21f" />
    <Big from={a(29)} to={a(31)} text="2. *Neeli*" size={120} color="#7fb8ff" />
    <Big from={a(31)} to={a(34)} text="3. *Laal*" size={120} color="#ff8078" />
    <Big from={a(34)} to={a(45)} text="Daayein waale|ka *haq pehle*" size={96} color={brand.colors.gold} />
    <Big from={a(45)} to={a(51)} text="Peeli ke daayein|*koi nahin*" size={92} color={brand.colors.gold} />
    <Big from={a(51)} to={a(56)} text="Phir bhi|*dheere*" color={brand.colors.gold} />
    <Big from={a(56)} to={END} text="Aap *rukte?*" size={120} color={brand.colors.gold} />
    <Source />
    <Timer />
  </WorldReel>
);

/** The rule's source, on screen while the reason is spoken. */
const Source: React.FC = () => {
  const f = useCurrentFrame();
  if (f < a(34) || f >= a(51)) return null;
  return (
    <div data-el="source" data-kind="content" style={{ position: "absolute", left: 100, width: 840, top: 1285, textAlign: "center", fontFamily: brand.font, fontWeight: 700, fontSize: 36, lineHeight: 1.3, color: brand.colors.text, background: brand.colors.surface, borderRadius: 18, padding: "6px 0 2px" }}>
      Driving Regulations 2017, niyam 9(2), 15(2)
    </div>
  );
};
