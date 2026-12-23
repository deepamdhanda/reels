// 3D reel "__ID__". A small space example: replace the worlds, shots, headlines and sounds with your own.
// How to: 3D-STYLE.md. Times come from spoken words: a(5) = the frame where word 5 starts.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, glow, lerp, mesh, mix3, P, rng, smooth, stage, THREE } from "../../world3d/kit";
import words from "../../../public/reels/__ID__/captions.words.json";

export const t = timing(words);
/** Frame where word n is spoken. The second number is only a guess used before the voice exists. */
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

/** Fixed field of stars around the scene (same every frame: seeded). */
const stars = (n: number, seed: number) => {
  const m = new THREE.InstancedMesh(ball(1, 0), glow("#ffffff"), n), r = rng(seed), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(120 + r() * 80), s = 0.12 + r() * 0.3;
    m.setMatrixAt(i, M.makeScale(s, s, s).setPosition(v));
  }
  return m;
};

// A world is built ONCE, then moved every frame by draw(). Never use Math.random() or Date: use rng(seed) and the time passed in.
const worlds: Worlds = {
  space: () => {
    // Dark sky, one hard "sunlight" from the side, a little blue fill so night sides stay visible on a phone.
    const S = stage({ sky: ["#03040f", "#0a1233", "#14235a"], sun: [-30, 8, 14], sunPower: 2.8, ambient: "#8fa6ff", groundLight: "#1a1f3d", ambientPower: 0.9, shadow: 12 });
    S.add(stars(900, 7));
    const sun = mesh([P(ball(3, 3), "#ffffff")], { shadow: false, material: glow("#ffb021") }); S.add(sun);
    const halo = mesh([P(ball(3.35, 3), "#ffffff")], { shadow: false, material: glow("#ff7a1a", 0.25) }); S.add(halo);
    const earth = mesh([P(ball(0.8, 3), "#2a7fd4"), P(ball(0.3, 1), "#3fae5a", [0.35, 0.2, 0.5]), P(ball(0.25, 1), "#3fae5a", [-0.45, -0.1, 0.5])], { shadow: false }); S.add(earth);
    return { stage: S, sun, halo, earth };
  },
};

const place = (w: any, T: number) => {
  put(w.sun, [-3.4, 0, -4]); put(w.halo, [-3.4, 0, -4]); w.halo.scale.setScalar(1 + Math.sin(T * 2) * 0.02);
  put(w.earth, [1.6, 0, 0], T * 0.4);
};

// One shot per idea, 2.5 to 5 s each. s = seconds in this shot, p = 0..1 through it, T = seconds since the reel began.
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(12), world: "space", draw: (w, s, p, T) => {
    place(w, T);
    w.stage.look(mix3([0.5, 0.6, 12], [-0.5, 1, 14], smooth(p)), [-0.6, 0, -1], 0, 48);
  } },
  { name: "close", from: a(12), to: a(30), world: "space", draw: (w, s, p, T) => {
    place(w, T);
    w.stage.orbit([1.6, 0, 0], lerp(4.5, 6.5, smooth(p)), lerp(-0.4, 0.5, p), 0.15, 48);
    return [{ text: "Prithvi", at: [1.6, 1.2, 0], show: smooth(s), color: "#9fd8ff" }];
  } },
  { name: "ask", from: a(30), to: END, world: "space", draw: (w, s, p, T) => {
    place(w, T);
    w.stage.look(mix3([-0.5, 1, 14], [0.5, 0.6, 12], smooth(p)), [-0.6, 0, -1], 0, 48); // ends on the first picture, so it loops
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/__ID__/vo.wav" worlds={worlds} shots={shots} flashes={[a(12)]} keywords={[]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.4} />
      <Sfx name="whoosh" at={a(12)} />
      <Sfx name="whoosh" at={a(30)} />
    </>}>
    <Big from={0} to={a(12)} text="Hook *yahan*" size={112} />
    <Big from={a(12)} to={a(30)} text="Ek *baat*" />
    <Big from={a(30)} to={END} text="Tumhara *jawab?*" size={112} />
  </WorldReel>
);
