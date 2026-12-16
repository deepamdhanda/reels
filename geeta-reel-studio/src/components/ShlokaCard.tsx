import React from "react";
import { useBrand } from "../brand-context";
import { FONTS, SHLOKA_FONT } from "../fonts";
import { SHLOKAS, type ShlokaId } from "../shlokas/library";
import { LotusDivider } from "../symbols/Lotus";
import { usePop } from "./pop";

const toDevanagari = (n: number) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const { style: pop } = usePop(at);
  return <div style={{ ...style, ...pop }}>{children}</div>;
};

type CardProps = {
  /** Verse id from src/shlokas/library.ts. The text always comes from there and is never typed in a reel. */
  id: ShlokaId;
  /** Frame the card and its first line appear. */
  at: number;
  /** Frame for each further line, so lines appear as they are recited. Default: one every 2.5 s. */
  lineAt?: number[];
  /** Show the Roman transliteration under the Sanskrit. */
  showRoman?: boolean;
  /** Sanskrit font size. Default fits the verse length. */
  size?: number;
  /** Show only these line indexes (0-based), for a reel that recites one line. Default: every line. */
  only?: number[];
};

/** The Sanskrit of a verse with its chapter and verse number. */
export const ShlokaCard: React.FC<CardProps> = ({ id, at, lineAt, showRoman = true, size, only }) => {
  const b = useBrand();
  const s = SHLOKAS[id];
  const card = usePop(at);
  const fontSize = size ?? (s.lines.length > 2 ? 54 : 62);
  const shown = only ?? s.lines.map((_, i) => i);
  const lineFrame = (i: number) => {
    const k = shown.indexOf(i);
    return k <= 0 ? at : lineAt?.[k - 1] ?? at + k * 75;
  };
  return (
    <div
      data-el="card"
      data-kind="content"
      style={{
        ...card.style,
        background: b.colors.surface,
        color: b.colors.text,
        borderRadius: b.radius,
        boxShadow: b.boxShadow,
        border: `4px solid ${b.colors.gold}`,
        padding: "32px 40px 36px",
        textAlign: "center",
      }}
    >
      <div style={{ fontFamily: SHLOKA_FONT, fontWeight: 700, fontSize: 34, color: b.colors.accent2 }}>
        श्रीमद्भगवद्गीता · अध्याय {toDevanagari(s.chapter)}, श्लोक {toDevanagari(s.verse)}
      </div>
      <LotusDivider color={b.colors.gold} width={380} style={{ margin: "10px auto 18px" }} />
      {s.lines.map((line, i) => !shown.includes(i) ? null : (
        <Pop key={line} at={lineFrame(i)} style={{ marginTop: shown.indexOf(i) ? 14 : 0 }}>
          <div lang="sa" style={{ fontFamily: SHLOKA_FONT, fontWeight: 700, fontSize, lineHeight: 1.42 }}>
            {line}
          </div>
          {showRoman ? (
            <div lang="sa-Latn" style={{ fontFamily: FONTS[b.font], fontWeight: 500, fontSize: 32, lineHeight: 1.25, marginTop: 4, opacity: 0.72 }}>
              {s.roman[i]}
            </div>
          ) : null}
        </Pop>
      ))}
    </div>
  );
};

/** The plain meaning of a verse with its reference. Always shown as a meaning, never as a word-for-word quote. */
export const ShlokaMeaning: React.FC<{ id: ShlokaId; at: number; lang?: "hi" | "en"; size?: number }> = ({ id, at, lang = "hi", size = 56 }) => {
  const b = useBrand();
  const s = SHLOKAS[id];
  const card = usePop(at);
  return (
    <div
      data-el="card"
      data-kind="content"
      style={{
        ...card.style,
        background: b.colors.surface,
        color: b.colors.text,
        fontFamily: b.fontFamily,
        borderRadius: b.radius,
        boxShadow: b.boxShadow,
        borderLeft: `14px solid ${b.colors.gold}`,
        padding: "40px 44px",
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 700, color: b.colors.accent2, marginBottom: 14 }}>
        {lang === "hi" ? "Arth" : "Meaning"} · Gita {s.chapter}.{s.verse}
      </div>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.22 }}>{lang === "hi" ? s.meaningHi : s.meaningEn}</div>
    </div>
  );
};
