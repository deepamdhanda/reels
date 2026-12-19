// The repeatable parts of a @scalexdeep money-leak teardown, so each reel only describes its own numbers.
//   DiaryTag     "RTO LOSS DIARY · DAY 3" stamp (series)
//   HookLine     the loss/number hook, big, from frame 0
//   Ledger       a calculation card: rows appear one by one, the last row is the total (counts up, red for a loss)
//   FixList      "3 fixes" with numbers popping in
//   AskBanner    "Comment RTO → checklist DM" + "Follow @scalexdeep for Day N+1"
// Use them inside PuzzleReelShell (frame, backdrop, captions, sound): see src/reels/preview/Reel.tsx.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { usePop } from "../components/pop";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export const DiaryTag: React.FC<{ day: number; series?: string; at?: number }> = ({ day, series = "RTO LOSS DIARY", at = 0 }) => {
  const b = useBrand();
  const { style } = usePop(at);
  return (
    <div data-el="sticker" data-kind="content" style={{ ...style, transformOrigin: "left center", display: "inline-flex", gap: 14, alignItems: "center", fontFamily: b.fontFamily }}>
      <div style={{ background: b.colors.accent, color: "#fff", fontSize: 38, fontWeight: 800, padding: "8px 20px", borderRadius: 12, letterSpacing: 1 }}>{series}</div>
      <div style={{ background: b.colors.onBg, color: b.colors.bg, fontSize: 38, fontWeight: 800, padding: "8px 18px", borderRadius: 12 }}>DAY {day}</div>
    </div>
  );
};

/** Big hook text. Wrap the scary part in `highlight` to colour it red. */
export const HookLine: React.FC<{ text: string; highlight?: string; at?: number; size?: number }> = ({ text, highlight, at = 0, size = 104 }) => {
  const b = useBrand();
  const { style } = usePop(at);
  const parts = highlight && text.includes(highlight) ? text.split(highlight) : [text];
  return (
    <div data-el="title" data-kind="content" style={{ ...style, transformOrigin: "left center", fontFamily: b.fontFamily, fontSize: size, fontWeight: 800, lineHeight: 1.05, color: b.colors.onBg }}>
      {parts.length === 2 ? <>{parts[0]}<span style={{ color: b.colors.accent }}>{highlight}</span>{parts[1]}</> : text}
    </div>
  );
};

export type LedgerRow = {
  label: string;
  /** A number (shown as ₹ unless `unit` says otherwise) or free text like "30%". */
  value: number | string;
  unit?: "₹" | "%" | "x" | "";
  /** Operator shown before the row: "−", "+", "×", "÷". */
  op?: string;
  at: number;
  /** The final row: bigger, counts up, red (loss) or green (saving). */
  total?: "loss" | "saving";
};

const show = (r: LedgerRow, v: number) => (typeof r.value === "string" ? r.value : r.unit === "%" ? `${Math.round(v)}%` : r.unit === "x" ? `${v.toFixed(1)}x` : r.unit === "" ? Math.round(v).toLocaleString("en-IN") : rupees(v));

export const Ledger: React.FC<{ title?: string; rows: LedgerRow[]; at?: number }> = ({ title, rows, at = 0 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const card = usePop(at);
  return (
    <div data-el="card" data-kind="content" style={{ ...card.style, background: b.colors.surface, color: b.colors.text, fontFamily: b.fontFamily, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "40px 44px" }}>
      {title ? <div style={{ fontSize: 40, fontWeight: 800, color: `${b.colors.text}99`, marginBottom: 18, textTransform: "uppercase", letterSpacing: 1 }}>{title}</div> : null}
      {rows.map((r, i) => {
        const p = interpolate(frame - r.at, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const v = typeof r.value === "number" ? interpolate(frame - r.at, [0, r.total ? 24 : 10], [0, r.value], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
        const color = r.total === "loss" ? b.colors.accent : r.total === "saving" ? b.colors.accent2 : b.colors.text;
        return (
          <div key={i} style={{ opacity: p, transform: `translateX(${(1 - p) * 30}px)`, display: "flex", alignItems: "baseline", gap: 18, padding: r.total ? "24px 0 0" : "14px 0", marginTop: r.total ? 14 : 0, borderTop: r.total ? `4px solid ${b.colors.text}` : i ? `2px dashed ${b.colors.text}22` : "none" }}>
            <span style={{ width: 44, fontSize: 52, fontWeight: 800, color: `${b.colors.text}88` }}>{r.op || ""}</span>
            <span style={{ flex: 1, fontSize: r.total ? 50 : 44, fontWeight: r.total ? 800 : 600, lineHeight: 1.15 }}>{r.label}</span>
            <span style={{ fontSize: r.total ? 84 : 56, fontWeight: 800, color, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{show(r, v)}</span>
          </div>
        );
      })}
    </div>
  );
};

export const FixList: React.FC<{ title?: string; fixes: { text: string; at: number }[]; at?: number }> = ({ title = "3 FIXES", fixes, at = 0 }) => {
  const b = useBrand();
  const head = usePop(at);
  return (
    <div style={{ fontFamily: b.fontFamily }}>
      <div data-el="title" data-kind="content" style={{ ...head.style, transformOrigin: "left center", fontSize: 72, fontWeight: 800, color: b.colors.accent2, marginBottom: 26 }}>{title}</div>
      {fixes.map((f, i) => <Fix key={i} n={i + 1} {...f} />)}
    </div>
  );
};
const Fix: React.FC<{ n: number; text: string; at: number }> = ({ n, text, at }) => {
  const b = useBrand();
  const { style } = usePop(at);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, transformOrigin: "left center", display: "flex", gap: 24, alignItems: "center", background: b.colors.surface, color: b.colors.text, borderRadius: b.radius, padding: "26px 30px", marginBottom: 20, boxShadow: b.boxShadow }}>
      <div style={{ width: 76, height: 76, flex: "none", borderRadius: 38, background: b.colors.accent2, color: "#fff", display: "grid", placeItems: "center", fontSize: 44, fontWeight: 800 }}>{n}</div>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

export const AskBanner: React.FC<{ keyword?: string; offer?: string; next?: string; at?: number }> = ({ keyword = "RTO", offer = "Free RTO checklist DM karunga", next, at = 0 }) => {
  const b = useBrand();
  const { style } = usePop(at);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: b.colors.accent2, color: "#fff", borderRadius: b.radius, padding: "34px 40px", fontFamily: b.fontFamily, boxShadow: b.boxShadow }}>
      <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.1 }}>Comment <span style={{ background: "#fff", color: b.colors.accent2, padding: "0 16px", borderRadius: 12 }}>{keyword}</span></div>
      <div style={{ fontSize: 42, fontWeight: 700, marginTop: 12 }}>{offer}</div>
      {next ? <div style={{ fontSize: 36, fontWeight: 700, marginTop: 16, opacity: 0.9 }}>{next}</div> : null}
    </div>
  );
};
