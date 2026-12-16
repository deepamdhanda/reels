// The challenge stamp every puzzle reel opens with: "SIRF 2% LOG HI iska jawab de sakte hain!"
// It is a dare line in the house style, not a measured statistic. Facts inside the reel still need sources.
// Put it on screen from frame 0 (at={-12}) so it works as the cover. It slams in like a rubber stamp.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Props = {
  at?: number;
  /** The big number. Default 2. */
  percent?: number;
  /** The line under the number. */
  line?: string;
  /** Small label above. */
  label?: string;
  rotate?: number;
};

export const ChallengeStamp: React.FC<Props> = ({ at = -12, percent = 2, line = "log hi iska jawab de sakte hain!", label = "CHALLENGE", rotate = -4 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 220, mass: 0.7 } });
  const scale = 2.2 - 1.2 * slam;
  const pulse = 1 + 0.03 * Math.sin(Math.max(0, frame - at - 12) / 4);
  const glow = 18 + 14 * Math.sin(Math.max(0, frame - at) / 5);
  return (
    <div
      data-el="stamp"
      data-kind="content"
      style={{
        opacity: interpolate(frame - at, [0, 3], [0, 1], clamp),
        transform: `rotate(${rotate}deg) scale(${(scale * pulse).toFixed(4)})`,
        transformOrigin: "50% 50%",
        width: "fit-content",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "0 auto",
        padding: "18px 40px 22px",
        border: `8px solid ${b.colors.accent}`,
        borderRadius: Math.max(16, b.radius),
        background: `${b.colors.bg}E6`,
        boxShadow: `0 0 ${glow}px ${b.colors.accent}`,
        fontFamily: b.fontFamily,
        textAlign: "center",
        color: b.colors.onBg,
      }}
    >
      <div style={{ display: "inline-block", background: b.colors.accent, color: "#FFFFFF", fontSize: 34, fontWeight: 800, letterSpacing: 4, padding: "4px 18px", borderRadius: 10 }}>{label}</div>
      <div style={{ fontSize: 150, fontWeight: 800, lineHeight: 1, letterSpacing: -3, marginTop: 6 }}>
        SIRF <span style={{ color: b.colors.gold }}>{percent}%</span>
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.1, marginTop: 6 }}>{line}</div>
    </div>
  );
};
