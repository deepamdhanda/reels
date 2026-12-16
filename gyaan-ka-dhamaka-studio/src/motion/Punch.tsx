// The "punch" edit: one short phrase fills the screen at a time, each word lands as it is spoken, and every
// cut changes the whole frame's colour. The type is also the caption, so no separate caption strip is used.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";
import { SAFE_BOX } from "../layout";
import { SHLOKA_FONT } from "../fonts";
import { SHLOKAS, type ShlokaId } from "../shlokas/library";
import type { Word } from "../timing";
import { ICONS } from "./Graphics";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TEXT_WIDTH = 860;
const MAX_TEXT_HEIGHT = 860;

export type Tone = "ink" | "red" | "saffron" | "gold" | "parchment";

export type Beat = {
  /** First word index and the index just after the last word. */
  from: number;
  to: number;
  tone: Tone;
  /** Words shown in the highlight colour, without punctuation. */
  hot?: string[];
  /** Replace a word's on-screen text, by word index. */
  show?: Record<number, React.ReactNode>;
  /** Largest type size for this beat. */
  max?: number;
  /** Graphic above the words. */
  art?: React.ReactNode;
};

const useTones = () => {
  const { colors: c } = useBrand();
  return {
    ink: { bg: c.bg, band: c.bg2, text: c.onBg, hot: c.gold },
    red: { bg: c.accent2, band: c.bg2, text: c.onBg, hot: c.gold },
    saffron: { bg: c.accent, band: c.accent2, text: c.bg, hot: c.surface },
    gold: { bg: c.gold, band: c.accent, text: c.bg, hot: c.accent2 },
    parchment: { bg: c.surface, band: c.gold, text: c.text, hot: c.accent2 },
  } satisfies Record<Tone, { bg: string; band: string; text: string; hot: string }>;
};

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** The largest size where the longest word fits one line and the whole phrase fits the block. */
const fitSize = (labels: string[], max: number) => {
  const charWidth = 0.6;
  const longest = Math.max(...labels.map((l) => l.length));
  let size = Math.min(max, Math.floor(TEXT_WIDTH / (longest * charWidth)));
  while (size > 60) {
    let lines = 1;
    let used = 0;
    for (const label of labels) {
      const width = (label.length + 1) * charWidth * size;
      if (used + width > TEXT_WIDTH + charWidth * size && used > 0) {
        lines++;
        used = 0;
      }
      used += width;
    }
    if (lines * size <= MAX_TEXT_HEIGHT * 0.72) break;
    size -= 6;
  }
  return size;
};

const SlamWord: React.FC<{ startFrame: number; color: string; still?: boolean; children: React.ReactNode }> = ({ startFrame, color, still, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - startFrame;
  const p = spring({ frame: f, fps, config: { damping: 12, stiffness: 320, mass: 0.55 } });
  return <span style={{ display: "inline-block", marginRight: "0.24em", color, opacity: f >= 0 ? 1 : 0, transform: `scale(${still ? 1 : (1.25 - 0.25 * p).toFixed(3)})`, transformOrigin: "left bottom" }}>{children}</span>;
};

/** One full-screen phrase. Its words stay hidden until they are spoken, and the layout never jumps. */
export const PunchBeat: React.FC<{ beat: Beat; words: Word[]; from: number; to: number; first?: boolean; still?: boolean }> = ({ beat, words, from, to, first, still }) => {
  const b = useBrand();
  const tones = useTones();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= to) return null;
  const tone = tones[beat.tone];
  const f = frame - from;
  const picked = words.slice(beat.from, beat.to).map((w, i) => ({ w, i: beat.from + i }));
  const size = fitSize(picked.map(({ w, i }) => (typeof beat.show?.[i] === "string" ? (beat.show[i] as string) : w.word)), beat.max ?? 190);
  const hot = new Set((beat.hot ?? []).map(clean));
  const push = still ? 1 : 1 + 0.028 * ((to - from) > 0 ? f / (to - from) : 0);
  const bandIn = first ? 1 : interpolate(f, [0, 7], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: tone.bg }}>
      <div style={{ position: "absolute", left: -300, right: -300, top: 1180, height: 1100, background: tone.band, opacity: 0.55, transform: `translateX(${(1 - bandIn) * 1500}px) rotate(-11deg)` }} />
      <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 90, width: TEXT_WIDTH, height: SAFE_BOX.height - 90, display: "flex", flexDirection: "column", justifyContent: "center", gap: 36, transform: `scale(${push.toFixed(4)})`, transformOrigin: "left center" }}>
        {beat.art ? <div style={{ color: tone.text, flex: "none" }}>{beat.art}</div> : null}
        <div data-el="title" data-kind="content" style={{ fontFamily: b.fontFamily, fontSize: size, fontWeight: 800, lineHeight: 1, letterSpacing: -3, color: tone.text }}>
          {picked.map(({ w, i }) => (
            <SlamWord key={i} still={still} startFrame={Math.max(from, Math.round(w.start * fps))} color={hot.has(clean(w.word)) ? tone.hot : tone.text}>
              {beat.show?.[i] ?? w.word}
            </SlamWord>
          ))}
        </div>
      </div>
    </div>
  );
};

/** A big outlined icon that kicks in at a frame. */
export const BigIcon: React.FC<{ icon: keyof typeof ICONS; at: number; size?: number }> = ({ icon, at, size = 300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 240, mass: 0.6 } });
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ display: "block", transform: `scale(${p.toFixed(3)}) rotate(${((1 - p) * -14).toFixed(2)}deg)`, transformOrigin: "left center" }}>
      {ICONS[icon]}
    </svg>
  );
};

/** A number that races up to its value. */
export const Counter: React.FC<{ to: number; at: number; frames?: number }> = ({ to, at, frames = 14 }) => {
  const frame = useCurrentFrame();
  return <>{Math.round(interpolate(frame - at, [0, frames], [1, to], clamp))}</>;
};

/** The recited verse: no colour flips and no slams. It is the one still moment in the reel. */
export const ShlokaBig: React.FC<{ id: ShlokaId; at: number; lineAt: number; size?: number }> = ({ id, at, lineAt, size = 84 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const s = SHLOKAS[id];
  return (
    <div data-el="title" data-kind="content" style={{ textAlign: "center", color: b.colors.gold }}>
      {s.lines.map((line, i) => {
        const start = i === 0 ? at : lineAt;
        return (
          <div key={line} style={{ opacity: interpolate(frame - start, [0, 12], [0, 1], clamp), marginBottom: 26 }}>
            <div style={{ fontFamily: SHLOKA_FONT, fontWeight: 700, fontSize: size, lineHeight: 1.25, textShadow: `0 0 34px ${b.colors.gold}66` }}>{line}</div>
            <div style={{ fontFamily: b.fontFamily, fontWeight: 500, fontSize: 36, lineHeight: 1.25, marginTop: 8, color: b.colors.onBg, opacity: 0.75 }}>{s.roman[i]}</div>
          </div>
        );
      })}
    </div>
  );
};
