import React from "react";
import { useBrand } from "../brand-context";
import { LotusDivider } from "../symbols/Lotus";
import { usePop } from "./pop";

type Props = {
  /** Short line above the button, e.g. "Roz ek reel". */
  lead: string;
  /** Text inside the big button. */
  action?: string;
  /** Line under the button. */
  sub?: string;
  at: number;
  subAt?: number;
  /** Closing line and the frame it appears, e.g. "Jai Shri Krishna". */
  closing?: string;
  closingAt?: number;
};

/** Closing card that asks for a follow, for reels with no comment keyword. */
export const FollowCard: React.FC<Props> = ({ lead, action = "FOLLOW KARO", sub, at, subAt, closing, closingAt }) => {
  const b = useBrand();
  const card = usePop(at);
  const button = usePop(at + 6);
  const subPop = usePop(subAt ?? at + 12);
  const closePop = usePop(closingAt ?? at + 18);
  return (
    <div
      data-el="endcard"
      data-kind="content"
      style={{
        ...card.style,
        background: b.colors.surface,
        color: b.colors.text,
        fontFamily: b.fontFamily,
        borderRadius: b.radius,
        boxShadow: b.boxShadow,
        border: `4px solid ${b.colors.gold}`,
        padding: "44px 40px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 60, fontWeight: 800 }}>{lead}</div>
      <div style={{ ...button.style, display: "inline-block", marginTop: 24 }}>
        <div style={{ background: b.colors.accent2, color: "#FFFFFF", fontSize: 84, fontWeight: 800, lineHeight: 1.1, padding: "20px 44px", borderRadius: Math.max(12, b.radius), letterSpacing: 1 }}>
          {action}
        </div>
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 22, color: b.colors.accent }}>{b.handle}</div>
      {sub ? <div style={{ ...subPop.style, fontSize: 56, fontWeight: 700, marginTop: 20 }}>{sub}</div> : null}
      <LotusDivider color={b.colors.gold} width={380} style={{ margin: "18px auto 10px" }} />
      {closing ? <div style={{ ...closePop.style, fontSize: 58, fontWeight: 800, color: b.colors.accent2 }}>{closing}</div> : null}
    </div>
  );
};
