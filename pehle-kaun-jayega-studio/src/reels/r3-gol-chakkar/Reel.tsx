// r3-gol-chakkar: an auto is already inside the roundabout, a red car waits to enter. Answer: auto first.
// Rule: Driving Regulations 2017, 10(1). North = -z, east = +x. India keeps left, so the ring runs clockwise seen from above.
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand } from "../../brand";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { timing } from "../../timing";
import { Big, WorldReel, type Pin, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, box, cyl, ground, mesh, mix3, P, path3, person, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import { autoGeo, buildingGeo, carGeo } from "../../world3d/city";
import words from "../../../public/reels/r3-gol-chakkar/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(1.0, 30);
const END = durationInFrames;
const FPS = 30;
const REVEAL = a(30);
const COUNT_AT = REVEAL - 150;
const SECOND = a(33) + 8; // the car starts to move

const OUT = 8.6; // outer edge of the ring
const ISLAND = 3.6;
const R = 6.1; // the line vehicles drive on inside the ring
const LANE = 1.9;

/** A point on the ring. q in degrees: 0 = east, 90 = south, 180 = west. q increasing = clockwise from above. */
const ring = (q: number, r = R, y = 0): V3 => [r * Math.cos((q * Math.PI) / 180), y, r * Math.sin((q * Math.PI) / 180)];
const curve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
// Auto: already on the ring east of the car's entry, goes clockwise past it and leaves by the West arm (z > 0 going west).
const AUTO = curve([ring(35), ring(55), ring(75), ring(95), ring(115), ring(135), ring(150), [-7.8, 0, 2.2], [-11, 0, LANE], [-25, 0, LANE], [-45, 0, LANE]]);
// Car: from the South arm (x < 0 going north), turns left onto the ring, leaves by the North arm (x < 0 going north).
const CAR = curve([[-LANE, 0, 11], [-LANE, 0, 9], ring(114), ring(135), ring(160), ring(180), ring(200), ring(225), ring(246), [-LANE, 0, -8.6], [-LANE, 0, -12], [-LANE, 0, -28], [-LANE, 0, -48]]);

const travel = (u: number) => (u <= 0 ? 0 : u < 1 ? 5 * u * u : 5 + 10 * (u - 1));
/** Seconds after REVEAL at which each one starts. The car only starts when the auto is past its entry. */
const CAR_GO = (a(33) - REVEAL) / FPS + 0.25;
const autoDist = (T: number) => travel(T - REVEAL / FPS);
const carDist = (T: number) => travel(T - REVEAL / FPS - CAR_GO);

const drive = (o: any, c: any, d: number, bob: number) => {
  const u = Math.min(0.999, d / c.getLength()), p = c.getPointAt(u), v = c.getTangentAt(u);
  put(o, [p.x, bob, p.z], Math.atan2(v.x, v.z));
};

const worlds: Worlds = {
  chakkar: () => {
    const S = stage({ sky: ["#1b6fc0", "#7cc4ee", "#ffe6b8"], fog: ["#e9dcbc", 75, 180], sun: [-14, 26, 12], shadow: 24 });
    S.add(ground(260, 260, 60, ["#8fbf5a", "#86b552", "#98c763"], { bump: 0 }));
    const marks = [];
    const road = (w: number, d: number, x: number, z: number, c: string, y = 0.03) => P(box(w, 0.04, d), c, [x, y, z]);
    marks.push(road(7.6, 200, 0, 0, "#4a4d57"), road(200, 7.6, 0, 0, "#4a4d57", 0.035));
    marks.push(P(cyl(OUT, OUT, 0.05, 72), "#4a4d57", [0, 0.045, 0]));
    for (let d = 11; d < 70; d += 3.4) for (const s of [-1, 1]) marks.push(road(0.16, 1.8, 0, s * d, "#f2f0e6", 0.08), road(1.8, 0.16, s * d, 0, "#f2f0e6", 0.08));
    // painted arrows on the ring, showing the clockwise direction
    for (const q of [20, 160, 222, 318]) {
      const k = (q * Math.PI) / 180, tri = new THREE.ConeGeometry(0.55, 1.1, 3);
      tri.rotateX(Math.PI / 2); tri.scale(1, 0.08, 1); tri.rotateY(Math.atan2(-Math.sin(k), Math.cos(k)));
      marks.push(P(tri, "#f2f0e6", ring(q, 7.6, 0.09)));
    }
    // island in the middle
    marks.push(P(cyl(ISLAND, ISLAND, 0.4, 48), "#d9d2c0", [0, 0.2, 0]), P(cyl(ISLAND - 0.4, ISLAND - 0.4, 0.2, 48), "#6fae4a", [0, 0.45, 0]), P(cyl(0.9, 1.1, 0.5, 12), "#e6c98a", [0, 0.75, 0]), P(cyl(0.3, 0.4, 1.6, 8), "#f4ead8", [0, 1.7, 0]));
    for (let i = 0; i < 18; i++) marks.push(P(cyl(0.22, 0.22, 0.2, 6), ["#e85d9a", "#ffd21f", "#ff7a3c"][i % 3], ring(i * 20, 2.3, 0.65)));
    // kerbs along the four arms
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) marks.push(P(box(0.35, 0.2, 60), "#d9d2c0", [sx * 3.97, 0.08, sz * 37.8]), P(box(60, 0.2, 0.35), "#d9d2c0", [sx * 37.8, 0.08, sz * 3.97]));
    S.add(mesh(marks, { shadow: false }));
    const r = rng(23);
    ([[-13, -14], [14, -16], [-15, -29], [15, -31], [-29, -13], [29, -14]] as const).forEach(([x, z], i) => S.add(put(mesh(buildingGeo(i + 2, 7, 6 + r() * 5, 7)), [x, 0, z])));
    ([[-8.5, -8.5], [8.5, -9], [-9, 8.5], [9, 9], [-8, 16], [9, 18], [-6.5, -21], [6.5, -23], [-21, 7], [21, 8], [-12, 12], [13, 13], [-7, 27], [8, 30]] as const).forEach(([x, z], i) => S.add(put(mesh(treeGeo(i)), [x, 0, z], i, 0.75 + r() * 0.3)));
    const car = mesh(carGeo("#e3342f")), auto = mesh(autoGeo());
    car.scale.setScalar(1); S.add(car, auto);
    const walker = person({ cloth: "#2f4a7a", top: "#f3efe6" }); S.add(walker.group);
    // the auto's way round the ring, past the car's entry
    const way = path3([ring(48, R, 0.3), ring(70, R, 0.3), ring(95, R, 0.3), ring(120, R, 0.3), ring(142, R, 0.3)], "#b8f23a", 0.22);
    const edge = mesh([P(torus(OUT, 0.16, 90, 6), "#b8f23a", [0, 0.12, 0], [Math.PI / 2, 0, 0])], { shadow: false });
    S.add(way.group, edge);
    return { stage: S, car, auto, walker, way, edge };
  },
};

/** Sets everything that can move, in every shot. ad / cd = distance driven by the auto / car. */
const scene = (w: any, T: number, o: { ad?: number; cd?: number; way?: number; edge?: boolean } = {}) => {
  drive(w.auto, AUTO, o.ad ?? autoDist(T), Math.abs(Math.sin(T * 11)) * 0.035);
  drive(w.car, CAR, o.cd ?? carDist(T), Math.abs(Math.sin(T * 9 + 2)) * 0.022);
  w.way.tick(o.way ?? 0);
  w.edge.visible = !!o.edge;
  put(w.walker.group, [-5.4, 0, 12 + ((T * 0.5) % 8)]); w.walker.group.userData.y = 0; w.walker.walk(T * 5);
  w.stage.follow([0, 0, 0]);
};
const over = (o: any, y = 2.9): V3 => [o.position.x, y, o.position.z];
const autoTag = (w: any, text = "B: Auto", show = 1): Pin => ({ text, color: "#ffe27a", at: over(w.auto, 3.2), show, size: 60 });
const carTag = (w: any, text = "A: Car", show = 1): Pin => ({ text, color: "#ff9d96", at: over(w.car), show, size: 60 });

// The high view from the south used for the hook, the timer and the ending.
const wide = (w: any, p: number, from: V3 = [4, 40, 40], to: V3 = [1.5, 39, 39]) => w.stage.look(mix3(from, to, smooth(p)), [0, 0, 6.2], 0, 41);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(6), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); wide(w, p, [6, 45, 45], [3, 39, 39]);
  } },
  { name: "nosignal", from: a(6), to: a(10), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-19, 17, 25], [-13, 18, 27], smooth(p)), [0, 0.5, 1], 0, 48);
  } },
  { name: "inside", from: a(10), to: a(15), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T, { way: ramp(s, 0.1, 0.8) }); w.stage.look(mix3([14, 17, 20], [10, 16, 20], smooth(p)), [1.6, 0, 3.4], 0, 42);
    return [autoTag(w, "Auto: andar")];
  } },
  { name: "outside", from: a(15), to: a(20), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-13, 16, 28], [-8, 15, 28], smooth(p)), [0, 0, 6], 0, 42);
    return [carTag(w, "Car: bahar")];
  } },
  { name: "choices", from: a(20), to: a(26), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); wide(w, p, [-5, 37, 39], [-1, 39, 39]);
    return [carTag(w, "A: Car", ramp(T, a(23) / FPS - 0.1, a(23) / FPS + 0.15)), autoTag(w, "B: Auto", ramp(T, a(25) / FPS - 0.1, a(25) / FPS + 0.15))];
  } },
  { name: "timer", from: a(26), to: REVEAL, world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); wide(w, p, [-2, 40, 39], [2, 39, 38]);
    return [carTag(w), autoTag(w)];
  } },
  { name: "autogo", from: REVEAL, to: SECOND,world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([6, 33, 36], [4, 32, 35], smooth(p)), [0, 0, 5], 0, 43);
    return [autoTag(w, "1: Auto"), carTag(w, "Ruko")];
  } },
  { name: "cargo", from: SECOND,to: a(38),world: "chakkar", draw: (w, s, p, T) => {
    scene(w, T); w.stage.look(mix3([-9, 33, 35], [-7, 34, 34], smooth(p)), [-1, 0, 4], 0, 45);
    return [carTag(w, "2: Car")];
  } },
  // "Why": rewound to the waiting positions.
  { name: "why", from: a(38),to: a(45), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, 0, { edge: true, way: ramp(s, 0.5, 1.6) });
    w.stage.look(mix3([3, 43, 34], [0, 40, 33], smooth(p)), [0, 0, 6], 0, 41);
    return [autoTag(w, "Andar: pehle haq")];
  } },
  { name: "big", from: a(45), to: a(51), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, 0, { ad: 2.2 * smooth(p), way: 1 });
    w.stage.look(mix3([-17, 16, 27], [-13, 15, 28], smooth(p)), [0.2, 0.3, 7.5], 0, 46);
    return [carTag(w, "Car rukegi"), { ...autoTag(w, "Auto"), show: 1 }];
  } },
  // Auto has gone past: now the car creeps in.
  { name: "slow", from: a(51), to: a(57), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, 0, { ad: 17 + s * 4, cd: Math.min(6.5, s * 2) });
    w.stage.look(mix3([11, 22, 27], [8, 21, 26], smooth(p)), [-1, 0, 3.5], 0, 43);
  } },
  { name: "ask", from: a(57), to: a(64), world: "chakkar", draw: (w, s, p, T) => {
    scene(w, 0); w.stage.look(mix3([-10, 31, 37], [-5, 34, 39], smooth(p)), [0, 0, 5.5], 0, 41);
  } },
  { name: "follow", from: a(64), to: END, world: "chakkar", draw: (w, s, p, T) => {
    scene(w, 0); wide(w, p, [-4, 39, 39], [6, 45, 45]);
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
        <CommentBanner at={COUNT_AT} text="Comment karo: A ya B?" sub="Pehle kaun jayega?" />
      </div>
    </>
  );
};

/** The rule's source, on screen while the reason is spoken. */
const Source: React.FC = () => {
  const f = useCurrentFrame();
  if (f < a(38) || f >= a(51)) return null;
  return (
    <div data-el="source" data-kind="content" style={{ position: "absolute", left: 100, width: 840, top: 1285, textAlign: "center", fontFamily: brand.font, fontWeight: 700, fontSize: 36, lineHeight: 1.3, color: brand.colors.text, background: brand.colors.surface, borderRadius: 18, padding: "6px 0 2px" }}>
      Driving Regulations 2017, niyam 10(1)
    </div>
  );
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/r3-gol-chakkar/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["haq", "auto", "car", "andar", "pehle", "dheere"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(10)} volume={0.4} />
      <Sfx name="whoosh" at={a(15)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} volume={0.4} />
      <Sfx name="whoosh" at={a(33)} />
      <Sfx name="whoosh" at={a(57)} volume={0.4} />
    </>}>
    <Big from={0} to={a(6)} text="Gol chakkar:|*pehle kaun?*" size={116} color={brand.colors.gold} />
    <Big from={a(6)} to={a(10)} text="Na signal|*na sign*" color={brand.colors.gold} />
    <Big from={a(10)} to={a(15)} text="Auto *andar*" color={brand.colors.gold} />
    <Big from={a(15)} to={a(20)} text="Car *bahar*" color={brand.colors.gold} />
    <Big from={a(20)} to={a(26)} text="*A: Car*|*B: Auto*" size={100} color={brand.colors.gold} />
    <Big from={a(26)} to={COUNT_AT} text="*5 second*" size={120} color={brand.colors.gold} />
    <Big from={REVEAL} to={SECOND} text="1. *Auto*" size={120} color="#ffd21f" />
    <Big from={SECOND}to={a(38)} text="2. *Car*" size={120} color="#ff8078" />
    <Big from={a(38)}to={a(45)} text="Andar waale|ka *haq pehle*" size={96} color={brand.colors.gold} />
    <Big from={a(45)} to={a(51)} text="Badi car bhi|*rukegi*" size={96} color={brand.colors.gold} />
    <Big from={a(51)} to={a(57)} text="Ghuso|*dheere*" color={brand.colors.gold} />
    <Big from={a(57)} to={a(64)} text="Aap *rukte?*" size={120} color={brand.colors.gold} />
    <Big from={a(64)} to={END} text="*Follow* karo" size={110} color={brand.colors.gold} />
    <Source />
    <Timer />
  </WorldReel>
);
