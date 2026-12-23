// 3D puzzle reel c35: go at 30, come back at 60, the average is 40 (not 45). Closes on the brick-on-a-balance puzzle.
// The road, hour blocks and balance are an artist's drawing, not to scale. One block = one hour of driving.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { buildingGeo, carGeo } from "../../world3d/city";
import { at as put, ball, box, cyl, ground, lerp, mesh, mix3, P, ramp, rng, smooth, stage, THREE, torus, treeGeo, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/c35-average-speed/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(0.9, 24);
const END = durationInFrames;
const PI = Math.PI;
const REVEAL = a(15), COUNT_AT = REVEAL - 150;
const RED = "#e0452f", YELLOW = "#f2b632", GOLD = "#ffd21f";

const sky = () => {
  const S = stage({ sky: ["#1b63c4", "#6fc0f0", "#ffe7b4"], fog: ["#f3dfb4", 45, 130], sun: [-9, 18, 12], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#fff3dd", groundLight: "#8a7a50", ambientPower: 1.5, shadow: 18 });
  S.add(ground(260, 260, 70, ["#8fbc4a", "#85b044", "#9ac656"], { bump: 0.05 }));
  const r = rng(21);
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1; S.add(put(mesh(treeGeo(i), { shadow: false }), [side * (7 + r() * 16), 0, 6 - r() * 55], r() * 6, 0.9 + r() * 0.9)); }
  return S;
};

/** One hour of driving: a block with a clock face. */
const hour = (c: string) => {
  const clock = [P(cyl(0.55, 0.55, 0.06, 24), "#fffaf0", [0, 0, 1.04], [PI / 2, 0, 0]), P(torus(0.56, 0.06, 24, 6), "#2a1a12", [0, 0, 1.07]), P(box(0.07, 0.4, 0.04), "#2a1a12", [0, 0.18, 1.1]), P(box(0.3, 0.07, 0.04), "#2a1a12", [0.13, 0, 1.1])];
  return mesh([P(box(2.3, 1.62, 2), c), P(box(2.4, 0.1, 2.1), "#fff3d6", [0, 0.82, 0]), ...clock]);
};

const worlds: Worlds = {
  road: () => {
    const S = sky();
    S.add(mesh([P(box(7, 0.08, 90), "#3d404a", [0, 0.04, -30]), P(box(0.18, 0.1, 90), GOLD, [0, 0.05, -30]), P(box(0.14, 0.1, 90), "#fff", [-3.2, 0.05, -30]), P(box(0.14, 0.1, 90), "#fff", [3.2, 0.05, -30]),
      ...Array.from({ length: 30 }, (_, i) => [-1.6, 1.6].map((x) => P(box(0.1, 0.1, 1.2), "#e8e8ee", [x * 1.0 + (x > 0 ? 1.5 : -1.5), 0.05, 10 - i * 3]))).flat()], { shadow: false }));
    // the far town
    S.add(mesh([0, 1, 2, 3, 4, 5].map((i) => buildingGeo(i, 4, 5 + (i % 3) * 2, 4).translate((i < 3 ? -1 : 1) * (6 + (i % 3) * 4.4), 0, -30 - (i % 2) * 4)), { shadow: false }));
    const gate = (z: number) => mesh([P(cyl(0.14, 0.14, 4.4, 8), "#fff", [-3.7, 2.2, z]), P(cyl(0.14, 0.14, 4.4, 8), "#fff", [3.7, 2.2, z]), P(box(7.7, 0.55, 0.2), "#1f7a46", [0, 4.4, z])]);
    S.add(gate(-22));
    const near = gate(11); S.add(near);
    const red = mesh(carGeo(RED)), yellow = mesh(carGeo(YELLOW)); S.add(red, yellow);
    // a measuring line beside the road, for "60 km"
    const line = new THREE.Group(); line.add(mesh([P(box(0.3, 0.3, 30), "#ff3d2e", [0, 0, -15]), P(box(1.4, 0.3, 0.3), "#ff3d2e"), P(box(1.4, 0.3, 0.3), "#ff3d2e", [0, 0, -30])])); line.position.set(4.3, 0.3, 6); S.add(line);
    /** red drives away (right lane), yellow comes back (left lane) */
    const drive = (zr: number, zy: number) => { put(red, [1.7, 0.08, zr], PI); put(yellow, [-1.7, 0.08, zy], 0); };
    return { stage: S, red, yellow, line, near, drive };
  },
  hours: () => {
    const S = sky();
    S.add(mesh([P(box(8.4, 0.3, 4), "#3d404a", [0, 0.15, 0])]));
    const blocks = [hour(RED), hour(RED), hour(YELLOW)]; S.add(...blocks);
    const red = mesh(carGeo(RED)), yellow = mesh(carGeo(YELLOW)); S.add(red, yellow);
    /** merge 0 = two piles, 1 = one tower of three; drop = how many blocks have landed */
    const set = (merge: number, drop: number[]) => {
      blocks.forEach((b, i) => {
        const k = drop[i]; b.visible = k > 0.01;
        const from: V3 = i < 2 ? [-1.55, 1.12 + i * 1.72, 0] : [1.55, 1.12, 0];
        const to: V3 = [0, 1.12 + i * 1.72, 0];
        const p = mix3(from, to, merge);
        b.position.set(p[0], p[1] + (1 - k) * 5 + (i === 2 ? Math.sin(merge * PI) * 3.2 : 0), p[2]);
      });
      red.visible = yellow.visible = true; put(red, [lerp(-2, -1.8, merge), 0.3, 3.2], 0.5, 0.62); put(yellow, [lerp(2, 1.8, merge), 0.3, 3.2], -0.5, 0.62);
    };
    return { stage: S, blocks, red, yellow, set };
  },
  scale: () => {
    const S = sky();
    const WOOD = "#8a5a32";
    S.add(mesh([P(box(9, 0.5, 4.5), "#c98d4f", [0, 0.25, 0]), P(box(9.2, 0.12, 4.7), "#e2ad6c", [0, 0.52, 0])]));
    const bal = new THREE.Group(); S.add(bal);
    bal.add(mesh([P(cyl(0.9, 1.1, 0.3, 20), WOOD, [0, 0.72, 0]), P(cyl(0.16, 0.22, 3.6, 12), "#d9a02b", [0, 2.5, -0.9]), P(ball(0.3, 1), "#ffd35c", [0, 4.4, -0.9])]));
    const beam = mesh([P(box(5, 0.18, 0.18), "#d9a02b"), P(cyl(0.04, 0.04, 0.9, 6), "#d9a02b", [0, -0.45, 0])]); beam.position.set(0, 4.15, -0.9); bal.add(beam);
    const brickParts = (w: number, x: number) => [P(box(w, 0.95, 1.1), "#c4492f", [x, 0, 0]), P(box(w * 0.82, 0.08, 0.75), "#a23822", [x, 0.49, 0])];
    const pan = (x: number) => {
      const g = new THREE.Group(); g.position.set(x, 1.9, 0); bal.add(g);
      g.add(mesh([P(cyl(1.45, 1.3, 0.16, 28), "#d9a02b"), ...[-1.3, 1.3].map((dx) => P(cyl(0.025, 0.025, 2.5, 5), "#7a5a20", [dx / 2, 1.2, -0.45], [-0.3, 0, dx > 0 ? 0.5 : -0.5]))]));
      return g;
    };
    const L = pan(-1.65), R = pan(1.65);
    const whole = mesh(brickParts(2.1, 0)); whole.position.y = 0.56; L.add(whole);
    const half = mesh(brickParts(1.05, 0)); half.position.set(-0.55, 0.56, 0); R.add(half);
    const kilo = mesh([P(cyl(0.45, 0.55, 0.9, 16), "#3d434d", [0, 0, 0]), P(torus(0.2, 0.07, 14, 6), "#3d434d", [0, 0.55, 0])]); kilo.position.set(0.65, 0.54, 0); R.add(kilo);
    // yesterday's watermelon
    const melon = new THREE.Group(); S.add(melon);
    melon.add(mesh([P(ball(1.7, 3), "#2f8f3f", [0, 2.55, 0], [0, 0, 0], [1.12, 0.95, 1]), ...Array.from({ length: 10 }, (_, i) => P(torus(1.69, 0.08, 40, 5), "#1c5e2a", [0, 2.55, 0], [0, (i / 10) * PI, 0], [1.12, 0.95, 1])), P(cyl(0.1, 0.14, 0.4, 6), "#6f4a2a", [0, 4.25, 0], [0, 0, 0.4]), P(box(3, 0.4, 2.4), "#c9ccd2", [0, 0.76, 0])]));
    const set = (isMelon: boolean) => { melon.visible = isMelon; bal.visible = !isMelon; };
    return { stage: S, bal, L, R, beam, melon, set };
  },
};

const carTags = (w: any, show = 1) => [
  { text: "jaana: 30", at: [w.red.position.x + 0.2, 2.5, w.red.position.z] as V3, show, size: 54, color: "#ff8a70" },
  { text: "lautna: 60", at: [w.yellow.position.x - 0.2, 2.5, w.yellow.position.z] as V3, show, size: 54, color: GOLD },
];

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "road", draw: (w, s, p) => {
    w.line.visible = false; w.near.visible = false; w.drive(2.5 - s * 1.6, -7 + s * 3.2); w.stage.look(mix3([1.2, 6.4, 16], [0.2, 5.6, 14.6], smooth(p)), [0, 2.0, -2], 0, 42);
    return carTags(w);
  } },
  { name: "trap", from: a(8), to: COUNT_AT, world: "road", draw: (w, s, p) => {
    w.line.visible = false; w.near.visible = false; w.drive(-1 - s * 1.6, -2 + s * 2); w.stage.look(mix3([-7.5, 4.2, 11], [-6, 3.6, 10], smooth(p)), [0, 1.8, -1.5], 0, 44);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "road", draw: (w, s, p) => {
    w.line.visible = false; w.near.visible = false; w.drive(-1.5 - s * 1.2, -10 + s * 1.4); w.stage.look(mix3([0, 9, 17], [2.0, 8.4, 15.5], p), [0, 2.6, -3], 0, 42);
    return carTags(w);
  } },
  { name: "forty", from: REVEAL, to: a(18), world: "road", draw: (w, s, p) => {
    w.line.visible = false; w.near.visible = false; w.drive(1 - s * 2, 0 + s * 0.8); w.stage.look(mix3([6.5, 3, 10], [4.6, 2.8, 9], smooth(p)), [0, 2.0, 0], 0, 46);
  } },
  { name: "sixty", from: a(18), to: a(22), world: "road", draw: (w, s, p) => {
    w.near.visible = false; w.line.visible = true; w.line.scale.z = Math.max(0.01, ramp(s, 0, 0.9)); w.drive(3 - s * 3.5, -40); w.stage.look(mix3([9, 13, 22], [7, 12, 20], smooth(p)), [1.6, 0, -7], 0, 42);
    return [{ text: "60 km", at: [4.3, 1.4, -8], show: ramp(s, 0.4, 0.7), size: 80, color: GOLD }];
  } },
  { name: "hours", from: a(22), to: a(29), world: "hours", draw: (w, s, p) => {
    const d = [ramp(s, 0, 0.3), ramp(s, 0.3, 0.6), ramp(s, 1.15, 1.45)]; w.set(0, d); w.stage.look(mix3([-2.4, 4.6, 17], [0.6, 4.0, 16], smooth(p)), [0, 2.1, 0], 0, 42);
    return [
      { text: "30 par: 2 ghante", at: [-1.55, 4.7, 0], show: d[1], size: 42, color: "#ff8a70" },
      { text: "60 par: 1 ghanta", at: [1.55, 2.9, 0], show: d[2], size: 42, color: GOLD },
    ];
  } },
  { name: "slow", from: a(29), to: a(35), world: "hours", draw: (w, s, p) => {
    w.set(0, [1, 1, 1]); w.red.visible = w.yellow.visible = false; w.stage.look(mix3([-4.5, 3.4, 16], [-2.6, 4.4, 15.5], smooth(p)), [0, 2.3, 0], 0, 42);
    return [
      { text: "30 par: 2 ghante", at: [-1.55, 4.8, 0], show: ramp(s, 0.1, 0.35), size: 46, color: "#ff8a70" },
      { text: "60 par: 1 ghanta", at: [1.55, 2.9, 0], show: ramp(s, 0.5, 0.8), size: 44, color: GOLD },
    ];
  } },
  { name: "total", from: a(35), to: a(42), world: "hours", draw: (w, s, p) => {
    w.set(ramp(s, 0, 0.7), [1, 1, 1]); w.stage.look(mix3([2.6, 4.6, 18], [0, 4.2, 17], smooth(p)), [0, 2.7, 0], 0, 42);
    const k = ramp(s, 0.6, 0.85);
    return [0, 1, 2].map((i) => ({ text: i < 2 ? "30 km" : "60 km", at: [2.05, 1.12 + i * 1.72, 0.6] as V3, show: k, size: 48, color: i < 2 ? "#ff8a70" : GOLD }));
  } },
  { name: "melon", from: a(42), to: a(47), world: "scale", draw: (w, s, p) => {
    w.set(true); w.melon.rotation.y = lerp(-0.6, 0.5, p); w.stage.look(mix3([-1.5, 4.6, 16], [0.8, 4.0, 14.5], smooth(p)), [0, 2.7, 0], 0, 42);
    return [{ text: "50 kg", at: [0, 1.0, 1.8], show: ramp(s, 0.3, 0.55), size: 80, color: GOLD }];
  } },
  { name: "brick", from: a(47), to: a(57), world: "scale", draw: (w, s, p, T) => {
    w.set(false); const sway = Math.sin(T * 2.4) * 0.03 * (1 - p * 0.6); w.L.position.y = 1.9 + sway * 2; w.R.position.y = 1.9 - sway * 2; w.beam.rotation.z = -sway;
    w.stage.look(mix3([-2.0, 4.8, 15.8], [0.2, 4.2, 14.8], smooth(p)), [0, 2.4, 0], 0, 42);
    return [
      { text: "1 eent", at: [-1.65, 1.35, 1.4], show: ramp(s, 0.2, 0.5), size: 52, color: "#fff" },
      { text: "aadhi + 1 kg", at: [1.65, 1.35, 1.4], show: ramp(s, 1.2, 1.5), size: 52, color: GOLD },
    ];
  } },
  { name: "ask", from: a(57), to: END, world: "scale", draw: (w, s, p, T) => {
    w.set(false); const sway = Math.sin(T * 2.4) * 0.012; w.L.position.y = 1.9 + sway * 2; w.R.position.y = 1.9 - sway * 2; w.beam.rotation.z = -sway;
    w.stage.look(mix3([2.4, 4.2, 15], [0.8, 4.6, 15.4], smooth(p)), [0, 2.4, 0], 0, 42);
    return [
      { text: "? kg", at: [-1.65, 3.75, 0], show: 1, size: 76, color: GOLD },
      { text: "1 kg", at: [2.0, 1.35, 1.4], show: 1, size: 48, color: "#fff" },
    ];
  } },
];

const Slot: React.FC<{ top: number; name: string; children: React.ReactNode }> = ({ top, name, children }) => {
  const f = useCurrentFrame();
  if (f < COUNT_AT || f >= REVEAL) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}>{children}</div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c35-average-speed/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["Average", "45", "percent", "40", "60", "ghante", "Dheemi", "50", "eent"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="clang" at={a(8)} volume={0.35} /><Sfx name="boom" at={a(11)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} /><Sfx name="whoosh" at={a(18)} /><Sfx name="whoosh" at={a(22)} /><Sfx name="whoosh" at={a(35)} /><Sfx name="dhol" at={a(42)} volume={0.5} /><Sfx name="whoosh" at={a(47)} /><Sfx name="riser" at={a(57) - 10} volume={0.3} />
    </>}>
    <Big from={0} to={a(8)} text="Jaao *30*, lauto *60*|Average?" size={96} />
    <Big from={a(8)} to={COUNT_AT} text="*45?*|Sirf *2%* sahi!" size={112} />
    <Slot name="ring" top={420}><Countdown at={COUNT_AT} size={250} /></Slot>
    <Slot name="ask-banner" top={1190}><CommentBanner at={COUNT_AT} text="Average kitni?" sub="Number likho!" /></Slot>
    <Big from={REVEAL} to={a(18)} text="45 nahi,|*40!*" size={136} />
    <Big from={a(18)} to={a(22)} text="Maano raasta|*60 km*" size={104} />
    <Big from={a(22)} to={a(29)} text="*2 ghante* jaana|*1 ghanta* aana" size={92} />
    <Big from={a(29)} to={a(35)} text="Dheemi speed|*zyaada time*" size={100} />
    <Big from={a(35)} to={a(42)} text="120 km ÷ 3|= *40*" size={112} />
    <Big from={a(42)} to={a(47)} text="Kal ka jawab:|*50 kilo*" size={104} />
    <Big from={a(47)} to={a(57)} text="1 eent =|*1 kg + aadhi eent*" size={92} />
    <Big from={a(57)} to={END} text="Poori eent|*kitne kilo?*" size={112} />
  </WorldReel>
);
