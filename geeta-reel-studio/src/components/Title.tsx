import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

type Props = {
  text: string;
  /** Part of `text` to colour with the accent, e.g. "3 seconds". */
  highlight?: string;
  at?: number;
  size?: number;
  showHandle?: boolean;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const STAGGER = 2;

/** One word that rises into place. Highlighted words also get a gold bar that sweeps in under them. */
const Word: React.FC<{ word: string; at: number; on: boolean; size: number }> = ({ word, at, on, size }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 190, mass: 0.7 } });
  const bar = interpolate(frame - at, [5, 13], [0, 1], clamp);
  return (
    <span style={{ position: "relative", display: "inline-block", opacity: interpolate(frame - at, [0, 3], [0, 1], clamp), transform: `translateY(${(1 - p) * size * 0.55}px)`, color: on ? b.colors.accent : undefined }}>
      {word}
      {on ? <span style={{ position: "absolute", left: 0, right: 0, bottom: size * 0.02, height: Math.max(6, size * 0.07), borderRadius: 99, background: b.colors.gold, transformOrigin: "left center", transform: `scaleX(${bar})` }} /> : null}
    </span>
  );
};

export const Title: React.FC<Props> = ({ text, highlight, at = 0, size = 96, showHandle = true }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const start = highlight ? text.indexOf(highlight) : -1;
  const end = start >= 0 ? start + (highlight?.length ?? 0) : -1;
  let cursor = 0;
  const words = text.split(" ").map((word) => {
    const from = cursor;
    cursor += word.length + 1;
    return { word, on: start >= 0 && from >= start && from < end };
  });
  return (
    <div data-el="title" data-kind="content" style={{ opacity: interpolate(frame - at, [0, 2], [0, 1], clamp), fontFamily: b.fontFamily, color: b.colors.onBg }}>
      {showHandle ? <div style={{ fontSize: 34, fontWeight: 600, opacity: 0.6, marginBottom: 12 }}>{b.handle}</div> : null}
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>
        {words.map(({ word, on }, i) => (
          <React.Fragment key={`${word}-${i}`}>
            <Word word={word} at={at + i * STAGGER} on={on} size={size} />
            {i < words.length - 1 ? " " : null}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
