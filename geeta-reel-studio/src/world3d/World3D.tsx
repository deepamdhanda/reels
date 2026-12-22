// Draws a list of 3D shots into one canvas, one frame at a time, exactly in step with the voice.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { brand as myBrand } from "../brand";
import { useBrand } from "../brand-context";
import { ReelFrame, type ReelProps } from "../components";
import { CAPTION_BOTTOM, HEIGHT, SAFE_BOX, WIDTH } from "../layout";
import type { Word } from "../timing";
import type { Stage, V3 } from "./kit";

/** A tag pinned to a point in the 3D world. */
export type Pin = { text: string; at: V3 | (() => V3); show?: number; color?: string; size?: number; dot?: boolean };
export type Shot = {
  name: string; from: number; to: number;
  /** The world. Two shots that return the same key share one world (it is built once). */
  world: string;
  /** s = seconds since this shot began, p = 0..1 through it, t = seconds since the reel began. */
  draw: (w: any, s: number, p: number, t: number) => Pin[] | void;
};
export type Worlds = Record<string, () => { stage: Stage } & Record<string, any>>;

const MAX_PINS = 8;

export const World3D: React.FC<{ worlds: Worlds; shots: Shot[] }> = ({ worlds, shots }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef<(HTMLDivElement | null)[]>([]);
  const gl = useRef<THREE.WebGLRenderer | null>(null);
  const built = useMemo(() => new Map<string, any>(), []);
  useLayoutEffect(() => {
    if (!gl.current) {
      const r = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      gl.current = r;
    }
    const shot = shots.find((s) => frame >= s.from && frame < s.to) ?? shots[shots.length - 1];
    if (!built.has(shot.world)) built.set(shot.world, worlds[shot.world]());
    const w = built.get(shot.world), s = (frame - shot.from) / fps;
    const list = shot.draw(w, s, (frame - shot.from) / Math.max(1, shot.to - shot.from), frame / fps) || [];
    gl.current.render(w.stage.scene, w.stage.camera);
    gl.current.getContext().finish();
    for (let i = 0; i < MAX_PINS; i++) {
      const el = pins.current[i], pin = list[i];
      if (!el) continue;
      const show = pin ? pin.show ?? 1 : 0;
      if (!pin || show <= 0.01) { el.style.display = "none"; continue; }
      const v = new THREE.Vector3(...(typeof pin.at === "function" ? pin.at() : pin.at)).project(w.stage.camera);
      const left = (v.x * 0.5 + 0.5) * WIDTH, top = (-v.y * 0.5 + 0.5) * HEIGHT;
      el.style.display = v.z < 1 ? "block" : "none";
      el.textContent = pin.text;
      const half = (Math.min(1, show) * 0.3 + 0.7) * (pin.text.length * (pin.size ?? 46) * 0.29 + 22); // keep the whole tag inside the safe area
      el.style.left = `${Math.min(SAFE_BOX.x + SAFE_BOX.width - half, Math.max(SAFE_BOX.x + half, left))}px`; el.style.top = `${top}px`; el.style.fontSize = `${pin.size ?? 46}px`;
      el.style.color = pin.color ?? "#fff"; el.style.opacity = String(Math.min(1, show)); el.style.transform = `translate(-50%,-50%) scale(${0.7 + 0.3 * Math.min(1, show)})`;
    }
  });
  return (
    <AbsoluteFill>
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} style={{ width: WIDTH, height: HEIGHT }} />
      {Array.from({ length: MAX_PINS }, (_, i) => (
        <div key={i} ref={(e) => { pins.current[i] = e; }} style={{ position: "absolute", display: "none", whiteSpace: "nowrap", fontFamily: "Mukta", fontWeight: 800, background: "rgba(16,12,20,0.72)", padding: "2px 22px 0", borderRadius: 16, lineHeight: 1.35 }} />
      ))}
    </AbsoluteFill>
  );
};

const pop = (f: number, at: number) => { const x = (f - at) / 9; if (x <= 0) return 0; if (x >= 1) return 1; return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };

/** Big headline over the 3D world. *word* is shown in the accent colour. */
export const Big: React.FC<{ from: number; to: number; text: string; size?: number; top?: number; color?: string }> = ({ from, to, text, size = 104, top = 250, color = "#FFD24A" }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const s = pop(f, from - (from === 0 ? 12 : 0));
  return (
    <div data-scene={`big-${from}`}>
      <div data-el="title" data-kind="content" style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top, textAlign: "center", fontFamily: "Mukta", fontWeight: 800, fontSize: size, lineHeight: 1.06, color: "#fff", transform: `scale(${s})`, opacity: Math.min(1, s * 1.5), WebkitTextStroke: "14px #14101c", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(20,16,28,.55)" }}>
        {text.split("|").map((line, i) => (
          <div key={i}>{line.split(/(\*[^*]+\*)/).map((x, k) => (x.startsWith("*") ? <span key={k} style={{ color }}>{x.slice(1, -1)}</span> : x))}</div>
        ))}
      </div>
    </div>
  );
};

/** Word-by-word captions that never run past the end of a sentence. */
const Captions: React.FC<{ words: Word[]; keywords: string[] }> = ({ words, keywords }) => {
  const b = useBrand(), f = useCurrentFrame(), { fps } = useVideoConfig(), s = f / fps;
  const chunks = useMemo(() => {
    const out: Word[][] = []; let c: Word[] = [], len = 0;
    for (const w of words) { if (c.length && (c.length >= 4 || len + w.word.length > 21)) { out.push(c); c = []; len = 0; } c.push(w); len += w.word.length + 1; if (/[.!?:]$/.test(w.word)) { out.push(c); c = []; len = 0; } }
    if (c.length) out.push(c); return out;
  }, [words]);
  const c = chunks.filter((x) => x[0].start <= s + 0.03).pop();
  if (!c || (s > c[c.length - 1].end + 0.6)) return null;
  const clean = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ""), keys = new Set(keywords.map(clean).filter(Boolean));
  const p = Math.min(1, Math.max(0, (s - c[0].start + 0.07) / 0.12));
  return (
    <div data-el="captions" data-kind="caption" style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: "0 0.28em", background: b.colors.surface, borderRadius: 22, padding: "0.24em 0.6em 0.16em", fontFamily: b.fontFamily, fontWeight: 800, fontSize: 62, lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: "0 8px 24px rgba(0,0,0,.35)", transform: `scale(${0.92 + 0.08 * p})` }}>
        {c.map((w, i) => <span key={i} style={{ color: keys.has(clean(w.word)) ? b.colors.accent : b.colors.text, opacity: w.start <= s ? 1 : 0.32 }}>{w.word}</span>)}
      </div>
    </div>
  );
};

/** Whole reel: voice, music, 3D world, headlines, captions. */
export const WorldReel: React.FC<ReelProps & { words: Word[]; audio: string; worlds: Worlds; shots: Shot[]; keywords?: string[]; sounds?: React.ReactNode; flashes?: number[]; children?: React.ReactNode }> = ({ brand = myBrand, debugSafeZones, probe, words, audio, worlds, shots, keywords = [], sounds, flashes = [], children }) => {
  const f = useCurrentFrame();
  const flash = Math.max(0, ...flashes.map((x) => (f >= x && f < x + 9 ? (1 - (f - x) / 9) * 0.55 : 0)));
  const shot = shots.find((s) => f >= s.from && f < s.to);
  return (
    <ReelFrame brand={brand} audio={audio} debugSafeZones={debugSafeZones} probe={probe}>
      {sounds}
      <div data-scene={shot?.name}><World3D worlds={worlds} shots={shots} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,20,.38) 0%, transparent 24%, transparent 66%, rgba(10,8,20,.35) 100%)" }} />
      {children}
      <div style={{ position: "absolute", top: 172, left: 0, width: WIDTH, textAlign: "center", fontFamily: "Mukta", fontWeight: 700, fontSize: 32, color: "#fff", opacity: 0.8, textShadow: "0 2px 6px rgba(0,0,0,.6)" }}>{brand.handle}</div>
      <Captions words={words} keywords={keywords} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
