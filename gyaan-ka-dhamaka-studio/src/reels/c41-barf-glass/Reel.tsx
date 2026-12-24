// 3D puzzle reel c41: ice floating in a brim-full glass of fresh water melts and not one drop spills.
// The glass, ice, scale and boat are an artist's drawing. To scale inside the drawing: 91.7% of the floating cube is
// under water (ice density 0.917, fresh water 1.0), and the 10 g water block has 91.7% of the 10 g ice block's volume.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Sfx, type ReelProps } from "../../components";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks } from "../../puzzle";
import { SAFE_BOX } from "../../layout";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, cyl, glow, ground, lerp, mesh, mix3, P, person, ramp, rng, rockGeo, smooth, stage, THREE, torus, treeGeo, water } from "../../world3d/kit";
import words from "../../../public/reels/c41-barf-glass/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(1.1, 28);
const END = durationInFrames;
const REVEAL = a(15), COUNT_AT = REVEAL - 150;

/** glass radius, water height (= brim), ice cube side, share of floating ice under water */
const R = 1.5, H = 3.2, A = 1.9, SUB = 0.917;

const see = (color: string, opacity: number) => new THREE.MeshLambertMaterial({ color, transparent: true, opacity, depthWrite: false });
const edges = (w: number, h: number, d: number, color: string, r = 0.022) => {
  const g = new THREE.Group(), m = glow(color);
  const add = (sx: number, sy: number, sz: number, x: number, y: number, z: number) => { const e = new THREE.Mesh(box(sx, sy, sz), m); e.position.set(x, y, z); g.add(e); };
  for (const i of [-1, 1]) for (const j of [-1, 1]) { add(w + r, r, r, 0, (i * h) / 2, (j * d) / 2); add(r, h + r, r, (i * w) / 2, 0, (j * d) / 2); add(r, r, d + r, (i * w) / 2, (j * h) / 2, 0); }
  return g;
};
const iceCube = (s: number) => {
  const g = new THREE.Group();
  g.add(mesh(box(s, s, s), { material: new THREE.MeshLambertMaterial({ color: "#e4fbff", emissive: "#6a9cae", emissiveIntensity: 0.55 }), shadow: false }));
  g.add(edges(s, s, s, "#ffffff", 0.045));
  const r = rng(6);
  g.add(mesh(Array.from({ length: 9 }, () => P(ball(0.03 + r() * 0.05, 0), "#ffffff", [(r() - 0.5) * s * 0.8, (r() - 0.5) * s * 0.8, s / 2 + 0.01])), { shadow: false }));
  return g;
};

const table = (S: ReturnType<typeof stage>) => {
  S.add(mesh([P(box(14, 0.4, 9), "#a9632c", [0, -0.2, -1]), ...Array.from({ length: 9 }, (_, i) => P(box(0.04, 0.02, 9), "#7c451d", [-6 + i * 1.5, 0.005, -1]))]));
  const tiles: THREE.BufferGeometry[] = [];
  for (let i = -9; i <= 9; i++) for (let j = -3; j <= 9; j++) tiles.push(P(box(1.56, 1.56, 0.1), (i + j) % 2 ? "#ffd58a" : "#ffc766", [i * 1.6, j * 1.6, -9]));
  S.add(mesh(tiles, { shadow: false }));
  const lemon = (x: number, z: number) => S.add(mesh([P(ball(0.45, 2), "#ffd21f", [x, 0.4, z], [0, x, 0], [1.25, 0.9, 0.9]), P(ball(0.09, 0), "#7fae2a", [x + 0.56, 0.42, z])]));
  lemon(-2.5, -1.4); lemon(-3.2, -0.3); lemon(2.9, -2.2);
};

const worlds: Worlds = {
  glass: () => {
    const S = stage({ sky: ["#ff9d4d", "#ffc977", "#ffe7b0"], sun: [-7, 12, 10], sunColor: "#fff3d6", sunPower: 2.2, ambient: "#fff3e4", groundLight: "#9a6a4a", ambientPower: 1.7, shadow: 7 });
    table(S);
    const ice = iceCube(A); S.add(ice);
    const wat = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.08, H, 48), see("#0f84e0", 0.52)); wat.position.y = H / 2 + 0.02; wat.renderOrder = 2; S.add(wat);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R - 0.02, H + 0.03, 48, 1, true), see("#ffffff", 0.13)); wall.position.y = H / 2; wall.renderOrder = 3; S.add(wall);
    S.add(mesh(P(torus(R + 0.03, 0.04, 56, 8), "#ffffff", [0, H + 0.02, 0], [Math.PI / 2, 0, 0]), { material: glow("#ffffff"), shadow: false }));
    S.add(mesh(P(torus(R - 0.05, 0.07, 48, 8), "#eafaff", [0, 0.07, 0], [Math.PI / 2, 0, 0])));
    for (const [an, wd] of [[-0.75, 0.09], [-0.55, 0.04]]) { const m = new THREE.Mesh(box(wd, H * 0.8, 0.02), glow("#ffffff", 0.6)); m.position.set(Math.sin(an) * (R + 0.05), H * 0.5, Math.cos(an) * (R + 0.05)); m.rotation.y = an; S.add(m); }
    S.add(mesh(P(torus(R + 0.07, 0.035, 72, 6), "#ff2a1e", [0, H + 0.02, 0], [Math.PI / 2, 0, 0]), { material: glow("#ff2a1e"), shadow: false }));
    /** the space the ice takes up under water */
    const hole = edges(A + 0.03, A * SUB, A + 0.03, "#ff9a00", 0.07); hole.position.y = H - (A * SUB) / 2; S.add(hole);
    const fill = new THREE.Mesh(box(A, A * SUB, A), see("#0a5fd0", 0.8)); S.add(fill);
    /** melt 0..1: the cube gets smaller, still floating; the water stays at the brim */
    const set = (T: number, melt = 0, bob = 1) => {
      const k = Math.max(0.001, 1 - melt), s = A * k;
      ice.visible = melt < 0.995; ice.scale.setScalar(k); ice.position.set(0, H - SUB * s + s / 2 + Math.sin(T * 2.4) * 0.012 * bob, 0); ice.rotation.y = 0.45 + Math.sin(T * 0.7) * 0.07;
      hole.visible = fill.visible = false;
    };
    return { stage: S, ice, hole, fill, set };
  },
  scale: () => {
    const S = stage({ sky: ["#123a7a", "#2a78c8", "#8fd6e8"], sun: [-6, 10, 12], sunColor: "#fff3d6", sunPower: 2.3, ambient: "#eef8ff", groundLight: "#6a6aa0", ambientPower: 1.7, shadow: 7 });
    S.add(mesh(P(box(30, 0.4, 20), "#8a4f9a", [0, -0.2, -3])));
    S.add(mesh([P(cyl(1.0, 1.2, 0.3, 20), "#c98a2c", [0, 0.15, 0]), P(cyl(0.14, 0.18, 2.3, 10), "#f2b632", [0, 1.4, 0]), P(box(3.4, 0.14, 0.2), "#f2b632", [0, 2.55, 0]), P(ball(0.22, 1), "#ffd35c", [0, 2.62, 0]),
      ...[-1.45, 1.45].flatMap((x) => [P(cyl(0.07, 0.07, 0.5, 8), "#c98a2c", [x, 2.82, 0]), P(cyl(0.95, 0.75, 0.16, 28), "#e9edf2", [x, 3.1, 0])])]));
    const S1 = 1.3, base = 3.18;
    const ice = iceCube(S1); S.add(ice);
    const block = (x: number) => { const g = new THREE.Group(); const m = new THREE.Mesh(box(S1, S1 * SUB, S1), see("#0f7fe0", 0.85)); m.position.y = (S1 * SUB) / 2; g.add(m); const e = edges(S1, S1 * SUB, S1, "#bfeaff", 0.04); e.position.y = (S1 * SUB) / 2; g.add(e); g.position.set(x, base, 0); g.rotation.y = 0.35; S.add(g); return g; };
    const right = block(1.45), melted = block(-1.45);
    const set = (melt: number) => {
      const k = Math.max(0.001, 1 - melt); ice.visible = melt < 0.99; ice.scale.set(1, k, 1); ice.position.set(-1.45, base + (S1 * k) / 2, 0); ice.rotation.y = 0.35;
      melted.visible = melt > 0.01; melted.scale.y = Math.max(0.01, melt);
    };
    return { stage: S, set, right };
  },
  pond: () => {
    const S = stage({ sky: ["#1b6fd0", "#72c2f2", "#ffe9bd"], fog: ["#e8e4c4", 30, 90], sun: [-8, 16, 10], sunColor: "#fff3d6", sunPower: 2.6, ambient: "#fff3dd", groundLight: "#6a8a50", ambientPower: 1.6, shadow: 9 });
    const pool = water(60, 36, 60, "#1f95c4", { amp: 0.07 }); pool.mesh.position.z = 4; S.add(pool.mesh);
    const bank = ground(80, 30, 40, ["#8fbf48", "#82b33f", "#9cc952"], { bump: 0.2 }); bank.position.set(0, 0.3, -28); S.add(bank);
    const r = rng(12);
    for (let i = 0; i < 34; i++) S.add(put(mesh(treeGeo(i), { shadow: false }), [(r() - 0.5) * 40, 0.3, -15 - r() * 12], r() * 6, 1.2 + r()));
    const lily: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (2.6 + r() * 4), z = -7 + r() * 12; lily.push(P(cyl(0.35, 0.35, 0.05, 9), "#4fa348", [x, 0.12, z])); if (i % 3 === 0) lily.push(P(ball(0.14, 1), "#ff7ab0", [x, 0.24, z])); }
    S.add(mesh(lily, { shadow: false }));
    const boat = new THREE.Group(); S.add(boat);
    boat.add(mesh([P(box(2.7, 0.18, 1.3), "#7a4a22", [0, 0.16, 0]), P(box(2.8, 0.55, 0.14), "#b9692c", [0, 0.45, 0.7], [0.22, 0, 0]), P(box(2.8, 0.55, 0.14), "#b9692c", [0, 0.45, -0.7], [-0.22, 0, 0]),
      ...[-1, 1].flatMap((s) => [P(box(0.14, 0.55, 0.92), "#a85a24", [s * 1.62, 0.45, 0.35], [0, -s * 0.66, 0]), P(box(0.14, 0.55, 0.92), "#a85a24", [s * 1.62, 0.45, -0.35], [0, s * 0.66, 0])]),
      P(box(2.9, 0.08, 0.14), "#ffd35c", [0, 0.72, 0.77]), P(box(2.9, 0.08, 0.14), "#ffd35c", [0, 0.72, -0.77])]));
    const man = person({ cloth: "#2c4a8a", top: "#f2a12b", turban: "#c2303a" }); man.group.position.set(-0.45, 0.25, 0); boat.add(man.group);
    const stone = mesh(rockGeo(5, "#5e5a66")); boat.add(stone);
    /** lift 0..1: the stone goes from the chest to high over the side */
    const set = (T: number, lift: number) => {
      pool.tick(T); boat.position.y = Math.sin(T * 1.8) * 0.04; boat.rotation.z = Math.sin(T * 1.3) * 0.02;
      man.group.rotation.y = lerp(0.2, 1.25, lift); man.armL.rotation.x = man.armR.rotation.x = lerp(-1.3, -2.45, lift);
      stone.position.set(lerp(-0.3, 0.5, lift), lerp(1.45, 2.3, lift), lerp(0.6, 0.2, lift)); stone.scale.setScalar(0.5);
    };
    return { stage: S, set };
  },
};

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(8), world: "glass", draw: (w, s, p, T) => {
    w.set(T); w.stage.look(mix3([1.4, 5.6, 9.6], [-2.4, 4.0, 8.6], smooth(p)), [0, 2.2, 0], 0, 42);
    return [{ text: "upar tak bhara", at: [0, H - 1.25, R + 0.2], show: ramp(s, a(4) / 30, a(4) / 30 + 0.25), size: 52, color: "#ffd21f" }];
  } },
  { name: "dare", from: a(8), to: COUNT_AT, world: "glass", draw: (w, s, p, T) => {
    w.set(T); w.stage.look(mix3([2.4, 7.2, 7.0], [1.6, 6.6, 6.4], smooth(p)), [0, 2.7, 0], 0, 42);
  } },
  { name: "count", from: COUNT_AT, to: REVEAL, world: "glass", draw: (w, s, p, T) => {
    w.set(T); w.stage.look(mix3([-4.2, 5.2, 10.8], [3.6, 4.8, 11.0], p), [0, 2.1, 0], 0, 42);
  } },
  { name: "melt", from: REVEAL, to: a(20), world: "glass", draw: (w, s, p, T) => {
    w.set(T, ramp(p, 0.08, 0.85)); w.stage.look(mix3([1.6, 4.3, 9.4], [0.2, 4.0, 8.4], smooth(p)), [0, 2.25, 0], 0, 42);
    return [{ text: "level wahi!", at: [0, H - 1.3, R + 0.2], show: ramp(p, 0.55, 0.75), size: 64, color: "#ffd21f" }];
  } },
  { name: "ten", from: a(20), to: a(32), world: "scale", draw: (w, s, p, T) => {
    const n = (a(27) - a(20)) / 30;
    w.set(0); w.right.visible = s > n - 0.4; w.stage.look(mix3([-1.3, 5.6, 13.6], [0.5, 5.0, 12.8], smooth(p)), [0, 2.6, 0], 0, 42);
    return [
      { text: "barf 10 g", at: [-1.45, 4.95, 0], show: ramp(s, 0.4, 0.7), size: 50, color: "#fff" },
      { text: "hataya paani 10 g", at: [1.35, 4.95, 0], show: ramp(s, n - 0.2, n + 0.1), size: 40, color: "#ffd21f" },
    ];
  } },
  { name: "pighal", from: a(32), to: a(40), world: "scale", draw: (w, s, p, T) => {
    const m = ramp(p, 0.05, 0.75); w.set(m); w.right.visible = true; w.stage.look(mix3([1.6, 4.6, 12.6], [0.2, 4.8, 12.0], smooth(p)), [0, 2.8, 0], 0, 42);
    return [
      { text: m < 0.6 ? "barf 10 g" : "paani 10 g", at: [-1.45, 4.9, 0], size: 50, color: "#fff" },
      { text: "paani 10 g", at: [1.45, 4.9, 0], size: 50, color: "#ffd21f" },
    ];
  } },
  { name: "fit", from: a(40), to: a(49), world: "glass", draw: (w, s, p, T) => {
    const m = ramp(p, 0.1, 0.6); w.set(T, m, 0); w.hole.visible = true; w.fill.visible = m > 0.01;
    w.fill.scale.y = Math.max(0.01, m); w.fill.position.y = H - A * SUB + (A * SUB * Math.max(0.01, m)) / 2; w.fill.rotation.y = w.hole.rotation.y = w.ice.rotation.y;
    w.stage.look(mix3([-1.8, 4.6, 8.8], [-0.4, 4.0, 8.4], smooth(p)), [0, 2.2, 0], 0, 42);
    return [{ text: m < 0.95 ? "barf ki doobi jagah" : "poori bhar gayi!", at: [0, H - 1.15, R + 0.3], show: ramp(s, 0.2, 0.45), size: 52, color: "#ffd21f" }];
  } },
  { name: "kal", from: a(49), to: a(52), world: "glass", draw: (w, s, p, T) => {
    w.set(T, 1); w.stage.look(mix3([1.0, 4.6, 11], [2.0, 4.6, 11], p), [0, 2.0, 0], 0, 42);
  } },
  { name: "boat", from: a(52), to: a(59), world: "pond", draw: (w, s, p, T) => {
    w.set(T, ramp(p, 0.55, 1) * 0.5); w.stage.look(mix3([3.6, 4.2, 10.4], [1.8, 3.6, 9.2], smooth(p)), [0, 1.2, 0], 0, 42);
    return [{ text: "bhaari patthar", at: [-0.2, 0.3, 1.4], show: ramp(s, 0.6, 0.9), size: 50, color: "#ffd21f" }];
  } },
  { name: "ask", from: a(59), to: END, world: "pond", draw: (w, s, p, T) => {
    w.set(T, 0.5 + ramp(s, 0, 0.6) * 0.5); w.stage.look(mix3([-1.6, 3.6, 10.0], [0.6, 3.8, 10.4], smooth(p)), [0, 1.35, 0], 0, 42);
    return [
      { text: "A) Upar", at: [-1.0, 0.35, 1.4], show: ramp(s, 0.15, 0.35), size: 62, color: "#fff" },
      { text: "B) Neeche", at: [1.0, 0.35, 1.4], show: ramp(s, 0.45, 0.65), size: 62, color: "#fff" },
    ];
  } },
];

const Slot: React.FC<{ from: number; to: number; top: number; name: string; children: React.ReactNode }> = ({ from, to, top, name, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div data-scene={name}><div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, display: "flex", justifyContent: "center" }}>{children}</div></div>;
};

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/c41-barf-glass/vo.wav" worlds={worlds} shots={shots} flashes={[REVEAL]} keywords={["barf", "girega", "percent", "boond", "10", "gram", "Chimborazo", "patthar", "upar", "neeche"]}
    sounds={<>
      <Sfx name="boom" at={0} volume={0.45} /><Sfx name="whoosh" at={a(4)} /><Sfx name="boom" at={a(9)} volume={0.4} />
      <CountdownTicks at={COUNT_AT} />
      <Sfx name="boom" at={REVEAL} /><Sfx name="whoosh" at={a(20)} /><Sfx name="clang" at={a(27)} volume={0.35} /><Sfx name="whoosh" at={a(40)} /><Sfx name="dhol" at={a(51)} volume={0.4} /><Sfx name="whoosh" at={a(52)} /><Sfx name="riser" at={a(59) - 20} volume={0.3} />
    </>}>
    <Big from={0} to={a(4)} text="Labalab glass|mein *barf!*" size={112} />
    <Big from={a(4)} to={a(8)} text="Pighli to paani|*girega?*" size={104} />
    <Big from={a(8)} to={COUNT_AT} text="*Haan?* Sirf 2%|sahi batate hain!" size={92} />
    <Slot name="ring" from={COUNT_AT} to={REVEAL} top={270}><Countdown at={COUNT_AT} size={240} /></Slot>
    <Slot name="ask-banner" from={COUNT_AT} to={REVEAL} top={1200}><CommentBanner at={COUNT_AT} text="Girega ya nahi?" sub="Comment mein likho!" /></Slot>
    <Big from={REVEAL} to={a(20)} text="*Ek boond*|bhi nahi!" size={128} />
    <Big from={a(20)} to={a(32)} text="Jitna *wazan,*|utna paani hataya" size={88} />
    <Big from={a(32)} to={a(40)} text="10 g barf =|*10 g paani*" size={108} />
    <Big from={a(40)} to={a(49)} text="Usi jagah mein|*bilkul fit!*" size={104} />
    <Slot name="kal-card" from={a(49)} to={a(52)} top={430}><AnswerCard at={a(49)} label="Pichhla jawab" answer="Chimborazo" why="Dharti ke center se sabse door" /></Slot>
    <Big from={a(52)} to={a(59)} text="Naav se patthar|*talab mein!*" size={104} />
    <Big from={a(59)} to={END} text="Paani *upar*|ya *neeche?*" size={116} />
  </WorldReel>
);
