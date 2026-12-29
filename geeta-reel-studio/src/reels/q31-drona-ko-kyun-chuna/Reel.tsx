// 3D quiz reel: why did Karna advise making Drona the commander? (Drona Parva, Sections V-VII)
// Only human characters are shown. Faces, clothes, tents, sky and camera views are our own drawing. No blood.
import React from "react";
import { Sfx, type ReelProps } from "../../components";
import { timing } from "../../timing";
import { Big, WorldReel, type Shot, type Worlds } from "../../world3d/World3D";
import { at as put, ball, box, chariotGeo, crowd, cyl, flag, ground, lerp, mesh, mix3, P, person, ramp, rng, smooth, soldierGeo, stage, THREE, torus, type V3 } from "../../world3d/kit";
import words from "../../../public/reels/q31-drona-ko-kyun-chuna/captions.words.json";

export const t = timing(words);
const a = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(1.0, 34);
const END = durationInFrames;
type Person = ReturnType<typeof person>;
const PI = Math.PI;
const sec = (n: number) => a(n) / 30;

const KARNA = { cloth: "#c23a2b", armour: "#ffb52e", trim: "#fff0b0", crown: true, skin: "#b97a4c" } as const;
const DRONA = { cloth: "#fbf7ee", top: "#fbf7ee", trim: "#d9772b", beard: "#f4f2ee", hair: "#e9e6e0", bow: true, skin: "#b97a4c" } as const;
const DURYO = { cloth: "#4a1f63", armour: "#8d2b8a", trim: "#ffd35c", crown: true, skin: "#b97a4c" } as const;
const YUDHI = { cloth: "#f3e3bd", armour: "#2f6fd0", trim: "#f2b632", crown: true, skin: "#b97a4c" } as const;

/** A marigold garland, hanging as a ring facing +z. */
const garlandGeo = () => Array.from({ length: 30 }, (_, i) => {
  const q = (i / 30) * PI * 2;
  return P(ball(i % 2 ? 0.075 : 0.065, 0), i % 3 ? "#ff9a1f" : "#ffd21f", [Math.sin(q) * 0.3, Math.cos(q) * 0.36, 0]);
});

const stand = (p: Person, x: number, z: number, ry: number, s = 1) => {
  p.group.visible = true; p.group.userData.y = 0; p.group.rotation.order = "YXZ"; p.group.rotation.x = 0; put(p.group, [x, 0, z], ry, s);
  for (const l of [p.legL, p.legR, p.armL, p.armR]) l.rotation.set(0, 0, 0);
};

const worlds: Worlds = {
  camp: () => {
    const S = stage({ sky: ["#233a86", "#d9719a", "#ffbe6e"], fog: ["#e09a78", 26, 75], sun: [-6, 11, 11], sunColor: "#ffdcae", sunPower: 2.7, ambient: "#f1eaff", groundLight: "#a9744a", ambientPower: 1.7, shadow: 10 });
    S.add(ground(220, 160, 80, ["#c08c58", "#b5824f", "#c99661"], { bump: 0.04 }));
    const rn = rng(31);
    // tents, banners and the army, behind each of the three places
    const banners: ReturnType<typeof flag>[] = [];
    for (const [cx, c1, c2] of [[0, "#a3232b", "#e8d3a6"], [40, "#7d5a8f", "#e8d3a6"], [-40, "#2f6fd0", "#f4ecd6"]] as const) {
      for (let i = 0; i < 7; i++) {
        const x = cx + (i - 3) * 3.6 + rn(), z = -15 - (i % 2) * 3;
        S.add(put(mesh([P(cyl(1.5, 1.6, 1.2, 8), c2, [0, 0.6, 0]), P(new THREE.ConeGeometry(1.8, 1.7, 8), c1, [0, 2.05, 0]), P(ball(0.14, 0), "#ffd35c", [0, 2.95, 0])]), [x, 0, z], rn()));
      }
      for (let i = 0; i < 6; i++) { const f = flag(1.2, 0.75, i % 2 ? c1 : "#f29a2e", 4); f.group.position.set(cx + (i - 2.5) * 2.3, 0, -10.5); S.add(f.group); banners.push(f); }
      const c = crowd(soldierGeo(cx === -40 ? { cloth: "#f3e3bd", armour: "#2f6fd0", turban: "#f29a2e", shield: "#f2b632" } : { cloth: "#5b1f2b", armour: "#a3232b", turban: "#3b1220", shield: "#e0a93a" }), 60, false); S.add(c.mesh);
      for (let i = 0; i < 60; i++) c.set(i, cx + (i % 20 - 9.5) * 0.8 + rn() * 0.2, 0, -6.5 - Math.floor(i / 20) * 1.2, 0, 1);
    }
    const karna = person(KARNA), drona = person(DRONA), duryo = person(DURYO), yudhi = person(YUDHI);
    const others = ["#2f8f5b", "#2f6fd0", "#b3541e", "#7a4a9e"].map((c, i) => person({ cloth: ["#fff1d0", "#f3e3bd", "#e9d3a2", "#f7ead0"][i], armour: c, trim: "#f2b632", crown: true, skin: "#b97a4c", beard: i === 1 ? "#2a1a12" : undefined }));
    for (const p of [karna, drona, duryo, yudhi, ...others]) S.add(p.group);
    const garland = mesh(garlandGeo()); S.add(garland);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 3.0, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); S.add(beam);
    const ring = new THREE.Mesh(torus(1, 0.05, 40, 6), new THREE.MeshBasicMaterial({ color: "#ffe45c" })); ring.rotation.x = PI / 2; S.add(ring);
    // war drums
    const drums = [-1.75, 1.75].map((x) => { const m = mesh([P(cyl(0.34, 0.28, 0.6, 12), "#8a3b20", [0, 0.45, 0]), P(cyl(0.36, 0.36, 0.06, 12), "#f4e4c0", [0, 0.77, 0]), P(torus(0.33, 0.03, 16, 5), "#f2b632", [0, 0.72, 0], [PI / 2, 0, 0])]); m.position.set(x, 0, 0.2); S.add(m); return m; });
    const petals = Array.from({ length: 70 }, (_, i) => { const m = mesh([P(box(0.07, 0.015, 0.1), i % 3 ? "#ff9a1f" : "#ffe45c")], { shadow: false }); S.add(m); return { m, x: (rn() - 0.5) * 4, z: (rn() - 0.5) * 2.4, o: rn() * 4 }; });
    // Bhishma on the bed of arrows, far to the right
    const bed: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 12; i++) for (const z of [-0.18, 0, 0.18]) {
      const len = 0.84, x = -0.98 + i * 0.165 + (rn() - 0.5) * 0.08;
      bed.push(P(cyl(0.022, 0.022, len, 6), "#5a3a24", [x, len / 2, z]), P(box(0.14, 0.2, 0.012), "#f4ecd6", [x, 0.25 + rn() * 0.25, z]));
    }
    S.add(put(mesh(bed), [40, 0, 0]));
    const bhishma = person({ cloth: "#f4f2ee", armour: "#c9d3dc", trim: "#f2b632", crown: true, beard: "#f4f2ee", hair: "#e9e6e0", skin: "#b97a4c" }); S.add(bhishma.group);
    bhishma.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
    bhishma.group.position.set(39.0, 1.08, 0); bhishma.group.scale.setScalar(1.15);
    // Yudhishthira's chariot, far to the left
    const car = mesh(chariotGeo("#2f63b5", "#ffb52e")); car.position.set(-41.6, 0, -2.6); car.rotation.y = 0.9; S.add(car);

    const all = [karna, drona, duryo, yudhi, ...others];
    const tick = (T: number) => {
      banners.forEach((f, i) => f.tick(T + i));
      all.forEach((p) => (p.group.visible = false));
      garland.visible = false; beam.visible = false; ring.visible = false; drums.forEach((d) => (d.visible = false)); petals.forEach((q) => (q.m.visible = false));
    };
    const shower = (T: number) => petals.forEach((q) => { const y = 3.6 - ((T * 1.1 + q.o) % 3.6); q.m.visible = true; q.m.position.set(q.x + Math.sin(T * 2 + q.o) * 0.1, y, q.z); q.m.rotation.set(T * 3 + q.o, q.o, T * 2); });
    return { stage: S, karna, drona, duryo, yudhi, others, garland, beam, ring, drums, car, tick, shower };
  },
};

const tag = (text: string, at: V3, show: number, color = "#ffe08a", size = 56) => ({ text, at, show, color, size });
const C = "camp";

/** Frame 0: Karna points away from himself, at the old teacher, who gets the garland. */
const hookPicture = (w: any, T: number) => {
  w.tick(T);
  stand(w.karna, -0.62, 0.5, 0.25, 1.05); w.karna.armR.rotation.z = 1.45 + Math.sin(T * 3) * 0.04;
  stand(w.drona, 0.72, -0.25, -0.25, 1.05); w.drona.idle(T);
  w.garland.visible = true; w.garland.position.set(0.74, 2.38 + Math.sin(T * 2.5) * 0.05, -0.2); w.garland.rotation.set(0.15, Math.sin(T * 1.4) * 0.35, 0); w.garland.scale.setScalar(1);
  w.beam.visible = true; w.beam.position.set(0.72, 1.5, -0.25);
  w.stage.follow([0, 0, 0]);
};
const names = (show = 1) => [tag("Karna", [-0.65, 0.62, 0.9], show, "#ffcf5c"), tag("Drona", [0.75, 0.62, 0.2], show, "#ffffff")];

/** Five equal warriors in a shallow arc. front = how far the middle-right one steps out, angry = the others turn away. */
const line = (w: any, T: number, front: number, angry: number) => {
  const five: Person[] = [w.others[0], w.others[1], w.karna, w.others[2], w.others[3]];
  five.forEach((p, i) => {
    const x = (i - 2) * 0.66, z = Math.abs(i - 2) * 0.28 - 0.3, chosen = i === 3;
    stand(p, x, z + (chosen ? front * 1.1 : 0), chosen ? 0 : (i < 3 ? -1 : 1) * angry * 1.5);
    p.idle(T + i);
    if (!chosen) { p.armL.rotation.set(-0.9 * angry, 0, 0.5 * angry); p.armR.rotation.set(-0.9 * angry, 0, -0.5 * angry); }
  });
};

/** Drona in front, the others behind in two rows. m = metres marched forward. */
const behindDrona = (w: any, T: number, m: number) => {
  stand(w.drona, 0, 0.8 + m, 0, 1.12);
  const back: Person[] = [w.others[0], w.duryo, w.karna, w.others[2], w.others[3]];
  back.forEach((p, i) => stand(p, [-1.2, -0.62, 0.62, 1.2, 0][i], [-0.5, -0.1, -0.1, -0.5, -1.0][i] + m, 0));
  if (m > 0.01) [w.drona, ...back].forEach((p, i) => p.walk(T * 7 + i));
  else [w.drona, ...back].forEach((p, i) => p.idle(T + i));
};

const n0 = a(23) + 18;
const step = Math.floor((a(24) - n0) / 3);

const shots: Shot[] = [
  { name: "hook", from: 0, to: a(10), world: C, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.5, 2.0, 6.6], [-0.1, 1.75, 5.7], smooth(p)), [0.05, 1.45, 0], 0, 44);
    return names();
  } },
  { name: "fallen", from: a(10), to: a(14), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.duryo, 39.1, -1.0, 0.25); w.duryo.group.rotation.x = 0.22; stand(w.karna, 40.5, -1.0, -0.25); w.karna.group.rotation.x = 0.22;
    w.stage.follow([40, 0, 0]); w.stage.look(mix3([40.7, 3.7, 4.8], [40.3, 3.3, 4.3], p), [39.9, 1.1, -0.2], 0, 46);
    return [tag("Bhishma", [39.9, 2.05, -0.3], 1, "#cfe6ff")];
  } },
  { name: "asks", from: a(14), to: a(23), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.duryo, -0.65, 0, 0.75); stand(w.karna, 0.65, 0, -0.75); w.duryo.idle(T); w.karna.idle(T);
    w.duryo.armL.rotation.x = -1.1 * ramp(s, 0.1, 0.6) + Math.sin(s * 5) * 0.08;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-0.6, 2.0, 6.0], [0.4, 1.85, 5.2], smooth(p)), [0, 1.35, 0], 0, 45);
    return [tag("Duryodhan", [-0.75, 0.62, 0.4], 1, "#e7a6ff"), tag("Karna", [0.75, 0.62, 0.4], 1, "#ffcf5c")];
  } },
  { name: "guess", from: a(23), to: a(24), world: C, draw: (w, s, p, T) => {
    w.tick(T); line(w, T, 0, 0);
    w.garland.visible = true; w.garland.position.set(Math.sin(T * 2.6) * 1.1, 2.45, 0.2); w.garland.rotation.set(0.15, T * 1.5, 0); w.garland.scale.setScalar(1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0, 2.4, 7.9], [0, 2.1, 7.0], p), [0, 1.45, 0], 0, 45);
    return [tag("Kaun?", [0, 0.45, 0.8], 1, "#ffe45c", 72)];
  } },
  { name: "equal", from: a(24), to: a(33), world: C, draw: (w, s, p, T) => {
    w.tick(T); line(w, T, 0, 0);
    w.ring.visible = false;
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.3, 2.5, 7.6], [0.5, 2.3, 7.2], smooth(p)), [0, 1.25, 0], 0, 45);
    return [tag("Sab barabar", [0, 2.35, -0.3], ramp(T, sec(30), sec(30) + 0.3), "#aef2ff", 64)];
  } },
  { name: "angry", from: a(33), to: a(41), world: C, draw: (w, s, p, T) => {
    w.tick(T); const f = ramp(s, 0.05, 0.55); line(w, T, f, ramp(T, sec(39) - 0.3, sec(39) + 0.15));
    w.beam.visible = f > 0.5; w.beam.position.set(0.66, 1.5, -0.02 + f * 1.1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.8, 3.0, 7.6], [0.1, 2.8, 7.0], smooth(p)), [0, 1.15, 0.2], 0, 45);
    return [tag("Ek chuna", [0.66, 2.35, 0.8], ramp(s, 0.4, 0.6), "#ffe45c"), tag("Naaraz!", [-0.9, 2.45, -0.2], ramp(T, sec(39), sec(39) + 0.2), "#ff8f7a", 64)];
  } },
  { name: "guru", from: a(41), to: a(46), world: C, draw: (w, s, p, T) => {
    w.tick(T); behindDrona(w, T, 0);
    w.beam.visible = true; w.beam.position.set(0, 1.5, 0.8);
    w.drona.armR.rotation.x = -2.1 * ramp(s, 0.2, 0.7);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([1.6, 2.3, 6.4], [0.5, 2.1, 5.8], smooth(p)), [0, 1.35, 0.3], 0, 45);
  } },
  { name: "follow", from: a(46), to: a(51), world: C, draw: (w, s, p, T) => {
    w.tick(T); const m = s * 0.8; behindDrona(w, T, m);
    w.stage.follow([0, 0, m]); w.stage.look([lerp(-2.6, -1.8, p), 4.0, 7.2 + m], [0, 0.95, m], 0, 45);
  } },
  { name: "install", from: a(51), to: a(59), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.drona, 0, 0, 0, 1.15); w.drona.idle(T);
    stand(w.duryo, -0.95, 0.45, 0.8); stand(w.karna, 0.95, 0.45, -0.8);
    const q = ramp(T, sec(54), sec(57));
    for (const who of [w.duryo, w.karna]) { who.armL.rotation.x = -1.9 * q; who.armR.rotation.x = -1.9 * q; }
    const y = lerp(2.55, 1.45, q);
    w.garland.visible = true; w.garland.position.set(0, y, lerp(0.05, 0.27, q)); w.garland.rotation.set(-0.12 * q, 0, 0); w.garland.scale.setScalar(1.05);
    w.beam.visible = true; w.beam.position.set(0, 1.5, 0); w.drums.forEach((d: THREE.Mesh, i: number) => { d.visible = true; d.scale.y = 1 - Math.abs(Math.sin(T * 9 + i * 1.6)) * 0.08 * q; });
    if (q > 0.9) w.shower(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([0.7, 2.3, 6.9], [0, 1.9, 5.9], smooth(p)), [0, 1.35, 0], 0, 46);
  } },
  { name: "debate", from: a(59), to: a(67), world: C, draw: (w, s, p, T) => {
    w.tick(T); stand(w.karna, -0.55, 0.7, 0.3, 1.05); w.karna.idle(T); w.karna.armR.rotation.x = -2.3 * ramp(T, sec(63), sec(65)) ; w.karna.armR.rotation.z = -0.35 * ramp(T, sec(63), sec(65));
    stand(w.drona, 0.8, -0.8, -0.3, 1.05); w.drona.idle(T);
    w.garland.visible = true; w.garland.position.set(0.8, 1.35, -0.5); w.garland.rotation.set(-0.12, -0.3, 0); w.garland.scale.setScalar(1);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-1.2, 2.2, 6.4], [-0.3, 2.0, 5.6], smooth(p)), [0.05, 1.35, 0], 0, 45);
    return names();
  } },
  { name: "series", from: a(67), to: a(71), world: C, draw: (w, s, p, T) => {
    w.tick(T); behindDrona(w, T, 0); w.shower(T);
    w.stage.follow([0, 0, 0]); w.stage.look(mix3([-2.4, 3.4, 7.2], [-1.0, 3.0, 6.6], smooth(p)), [0, 1.2, 0], 0, 46);
  } },
  { name: "next", from: a(71), to: a(80), world: C, draw: (w, s, p, T) => {
    w.tick(T); const q = ramp(T, sec(72), sec(77));
    w.ring.visible = T > sec(75); w.ring.position.set(-40, 0.1, 0.4); w.ring.scale.setScalar(lerp(1.6, 0.85, ramp(T, sec(75), sec(79))));
    stand(w.yudhi, -40, 0.4, 0.15, 1.15); w.yudhi.idle(T);
    stand(w.drona, lerp(-38.6, -39.15, q), lerp(2.2, 1.5, q), -2.3, 1.05); if (q > 0.02 && q < 0.98) w.drona.walk(T * 6); else w.drona.idle(T);
    w.stage.follow([-40, 0, 0.5]); w.stage.look(mix3([-40.9, 2.9, 8.0], [-40.3, 2.6, 7.0], smooth(p)), [-39.7, 1.35, 0.4], 0, 46);
    return [tag("Yudhishthir", [-40, 2.5, 0.4], ramp(T, sec(74), sec(74) + 0.3), "#9cd0ff")];
  } },
  { name: "loop", from: a(80), to: END, world: C, draw: (w, s, p, T) => {
    hookPicture(w, T);
    w.stage.look(mix3([0.6, 2.1, 7.0], [0.5, 2.0, 6.6], smooth(p)), [0.05, 1.45, 0], 0, 44);
    return names();
  } },
];

export const Reel: React.FC<ReelProps> = (props) => (
  <WorldReel {...props} words={words} audio="reels/q31-drona-ko-kyun-chuna/vo.wav" worlds={worlds} shots={shots} flashes={[a(24)]} keywords={["Karna", "Drona", "senapati", "Bhishma", "Duryodhan", "barabar", "naaraz", "guru", "Yudhishthir", "zinda", "Follow"]}
    sounds={<>
      <Sfx name="shankh" at={0} volume={0.3} /><Sfx name="whoosh" at={a(10)} /><Sfx name="whoosh" at={a(14)} />
      <Sfx name="tick" at={n0} /><Sfx name="tick" at={n0 + step} /><Sfx name="tick" at={n0 + 2 * step} />
      <Sfx name="boom" at={a(24)} volume={0.35} /><Sfx name="whoosh" at={a(33)} /><Sfx name="clang" at={a(39)} volume={0.25} />
      <Sfx name="whoosh" at={a(41)} /><Sfx name="dhol" at={a(46)} volume={0.35} /><Sfx name="dhol" at={a(54)} volume={0.4} /><Sfx name="shankh" at={a(57)} volume={0.3} />
      <Sfx name="whoosh" at={a(59)} /><Sfx name="whoosh" at={a(71)} /><Sfx name="whoosh" at={a(80)} />
    </>}>
    <Big from={0} to={a(10)} text="Karna ne khud ko|*kyun nahi chuna?*" size={90} />
    <Big from={a(10)} to={a(14)} text="Bhishma|*gir chuke*" size={100} />
    <Big from={a(14)} to={a(19)} text="Duryodhan ne|*Karna se poocha*" size={90} />
    <Big from={a(19)} to={a(23)} text="Ab sena|*kaun sambhale?*" size={96} />
    <Big from={a(23)} to={n0} text="*Socho!*" size={120} />
    <Big from={n0} to={n0 + step} text="Socho!|*3*" size={130} />
    <Big from={n0 + step} to={n0 + 2 * step} text="Socho!|*2*" size={130} />
    <Big from={n0 + 2 * step} to={a(24)} text="Socho!|*1*" size={130} />
    <Big from={a(24)} to={a(33)} text="Sab yoddha|*barabar ke*" size={100} />
    <Big from={a(33)} to={a(41)} text="Ek chuna to|*baaki naaraz*" size={96} />
    <Big from={a(41)} to={a(46)} text="Par Drona|*sabke guru*" size={100} />
    <Big from={a(46)} to={a(51)} text="Peechhe|*har koi*" size={104} />
    <Big from={a(51)} to={a(59)} text="Drona bane|*senapati*" size={104} />
    <Big from={a(59)} to={a(67)} text="Karna ko khud|*aage aana tha?*" size={90} />
    <Big from={a(67)} to={a(71)} text="Roz ek|*Mahabharat rahasya*" size={84} />
    <Big from={a(71)} to={a(80)} text="Kal: Yudhishthir ko|*zinda kyun pakadna?*" size={82} />
    <Big from={a(80)} to={END} text="*Follow karo*" size={120} />
  </WorldReel>
);
