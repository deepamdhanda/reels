// Text that belongs to a character: a name tag and a speech bubble. Both are measured by the self-check.
import React from "react";
import { useBrand } from "../brand-context";
import { usePop } from "../components/pop";

/** Small pill with a character's name, placed under or over them. */
export const NameTag: React.FC<{ name: string; at: number; letter?: string; tone?: "accent" | "dark" }> = ({ name, at, letter, tone = "dark" }) => {
  const b = useBrand();
  const pop = usePop(at);
  const bg = tone === "accent" ? b.colors.accent : b.colors.surface;
  const fg = tone === "accent" ? b.colors.surface : b.colors.text;
  return (
    <div data-el="tag" data-kind="content" style={{ ...pop.style, display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 20px 8px 8px", borderRadius: 99, background: bg, color: fg, fontFamily: b.fontFamily, fontWeight: 800, fontSize: 36, boxShadow: b.boxShadow, whiteSpace: "nowrap" }}>
      {letter ? <span style={{ width: 52, height: 52, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", background: tone === "accent" ? b.colors.surface : b.colors.accent, color: tone === "accent" ? b.colors.accent : b.colors.surface, fontSize: 34 }}>{letter}</span> : <span style={{ width: 8 }} />}
      {name}
    </div>
  );
};

/** A speech bubble with a tail pointing down-left or down-right towards the speaker. */
export const SpeechBubble: React.FC<{ text: string; at: number; tail?: "left" | "right"; size?: number; width?: number }> = ({ text, at, tail = "left", size = 50, width }) => {
  const b = useBrand();
  const pop = usePop(at);
  return (
    <div data-el="bubble" data-kind="content" style={{ ...pop.style, transformOrigin: tail === "left" ? "15% 100%" : "85% 100%", position: "relative", width, background: b.colors.surface, color: b.colors.text, fontFamily: b.fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1.12, padding: "26px 32px", borderRadius: 40, boxShadow: b.boxShadow }}>
      {text}
      <svg width={70} height={56} viewBox="0 0 70 56" style={{ position: "absolute", bottom: -50, [tail === "left" ? "left" : "right"]: 60 }}>
        <path d={tail === "left" ? "M4 0 L60 0 L10 54 Z" : "M66 0 L10 0 L60 54 Z"} fill={b.colors.surface} />
      </svg>
    </div>
  );
};
