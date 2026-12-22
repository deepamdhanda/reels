// 3D reel "__ID__". A small WORKING example: replace the worlds, shots, headlines and sounds with your own.
// How to: .claude/skills/world3d-reels/SKILL.md. Times come from spoken words: a(5) = the frame where word 5 starts.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, flag, ground, lerp, mesh, mix3, person, puffs, ramp, rng, smooth, stage, treeGeo } from "../../world3d/kit";
import words from "../../../public/reels/__ID__/captions.words.json";

export const t = timing(words);
/** Frame where word n is spoken. The second number is only a guess used before the voice exists. */
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 28);
const END = durationInFrames;

// A world is built ONCE, then moved every frame by draw(). Never use Math.random() or Date: use rng(seed) and the time passed in.
const worlds: Worlds = {
  field: () => {
    const S = stage({ sky: ["#1b5fb0", "#66b2ea", "#ffe6b8"], fog: ["#e6dcc0", 40, 130], sun: [-14, 22, 12], shadow: 16 });
    S.add(ground(260, 260, 60, ["#8fae5a", "#86a552", "#98b763"], { bump: 0.12 }));
    const r = rng(4);
    for (let i = 0; i < 40; i++) { const an = r() * 6.28, d = 12 + r() * 45; S.add(put(mesh(treeGeo(i)), [Math.sin(an) * d, 0, Math.cos(an) * d], an, 0.9 + r() * 0.8)); }
    const hero = person({ cloth: "#efe3c6", top: "#d9822b", turban: "#a83224" }); S.add(hero.group);
    const banner = flag(1.6, 1, "#ff8a1f", 3.6); banner.group.position.set(1.6, 0, -1); S.add(banner.group);
    const dust = puffs(10, "#e2c88d", { spread: 1.2, rise: 1, size: 0.35, life: 1.2, opacity: 0.4 }); S.add(dust.group);
    return { stage: S, hero, banner, dust };
  },
};

// One shot per idea, 2.5 to 5 s each. s = seconds in this shot, p = 0..1 through it, T = seconds since the reel began.
const shots: Shot[] = [
  { name: "hook", from: 0, to: a(12), world: "field", draw: (w, s, p, T) => {
    const z = lerp(-4, 0, p);
    w.hero.group.userData.y = 0; put(w.hero.group, [0, 0, z]); w.hero.walk(T * 8); w.banner.tick(T);
    w.dust.group.visible = true; w.dust.group.position.set(0, 0, z - 0.4); w.dust.tick(T);
    w.stage.follow([0, 0, z]);
    w.stage.look(mix3([2.2, 1.0, z + 3.4], [-1.6, 1.5, z + 4.4], smooth(p)), [0, 1.0, z], 0, 48); // camera position, what it looks at, roll, lens
  } },
  { name: "wide", from: a(12), to: a(30), world: "field", draw: (w, s, p, T) => {
    put(w.hero.group, [0, 0, 0]); w.hero.idle(T); w.hero.armR.rotation.x = -2.4 * ramp(s, 0.2, 0.7); w.banner.tick(T); w.dust.group.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.orbit([0, 1.1, 0], lerp(5, 13, smooth(p)), lerp(-0.5, 0.6, p), lerp(0.15, 0.5, p));
    return [{ text: "Tag", at: [0, 2.3, 0], show: ramp(s, 0.6, 0.9), color: "#ffe08a" }];
  } },
  { name: "ask", from: a(30), to: END, world: "field", draw: (w, s, p, T) => {
    put(w.hero.group, [0, 0, 0]); w.hero.idle(T); w.hero.armR.rotation.x = 0; w.banner.tick(T); w.dust.group.visible = false; // set everything in every shot
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.4, 1.6, 6], [2.2, 1.0, 3.4], smooth(p)), [0, 1.1, 0], 0, 48); // ends near the first picture, so it loops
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
