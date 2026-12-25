import React from "react";
import { useBrand } from "../brand-context";
import { usePop } from "./pop";

type Props = {
  /** The series position, e.g. "Day 1 · Verse 1". */
  label: string;
  /** The real reference, e.g. "Gita 2.47". */
  reference: string;
  at?: number;
};

/** Series label for the opening scene. The series number is ours, so the Gita reference always sits beside it. */
export const SeriesTag: React.FC<Props> = ({ label, reference, at = 0 }) => {
  const b = useBrand();
  const { style } = usePop(at);
  return (
    <div data-el="sticker" data-kind="content" style={{ ...style, transformOrigin: "left center", display: "flex", gap: 16, alignItems: "center", fontFamily: b.fontFamily }}>
      <div style={{ background: b.colors.accent2, color: "#FFFFFF", fontSize: 40, fontWeight: 800, padding: "10px 24px", borderRadius: Math.max(8, b.radius) }}>{label}</div>
      <div style={{ color: b.colors.gold, fontSize: 40, fontWeight: 800 }}>{reference}</div>
    </div>
  );
};
