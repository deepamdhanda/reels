// Small helpers shared by puzzle reels with characters.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { Person } from "../characters";
import { SAFE_BOX } from "../layout";
import { RayBurst } from "../motion/Graphics";
import { CommentBanner, Countdown } from "./Puzzle";

/** Shows children only between two frames, without naming a scene (for backdrops and characters). */
export const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

/** A bobbing gold "?" centred on x. */
export const QMark: React.FC<{ x: number; y: number; delay?: number; size?: number }> = ({ x, y, delay = 0, size = 96 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const dy = Math.sin((frame + delay) / 6) * 10;
  return <div aria-hidden style={{ position: "absolute", left: x - size * 0.3, top: y + dy, fontSize: size, fontWeight: 800, color: b.colors.gold, fontFamily: b.fontFamily, transform: `rotate(${Math.sin((frame + delay) / 9) * 10}deg)` }}>?</div>;
};

/** A big decorative number or word that pops in at a frame. */
export const BigMark: React.FC<{ text: string; at: number; x: number; y: number; size?: number }> = ({ text, at, x, y, size = 150 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0) return null;
  const s = Math.min(1, 0.4 + f / 8);
  return <div aria-hidden style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${s})`, fontFamily: b.fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1, color: b.colors.gold, textShadow: `0 0 30px ${b.colors.gold}88` }}>{text}</div>;
};

// ---------- the guess opening for verse reels (STRATEGY.md section 0) ----------
// Arjun fills the middle of frame 0 with a bobbing "?". He comes back for the countdown and raises a hand on the reveal.
// The verse shell hides the diya until the verse intro (`diyaFrom`), so Arjun has the middle to himself.
export const GUESS = { size: 560, top: 700, ring: { left: 770, top: 760, size: 180 }, bannerTop: 450 };

export const GuessStage: React.FC<{ show: readonly (readonly [number, number])[]; revealAt: number; calm?: boolean }> = ({ show, revealAt, calm }) => {
  const frame = useCurrentFrame();
  const on = show.find(([a, z]) => frame >= a && frame < z);
  if (!on) return null;
  const w = (GUESS.size * 200) / 330;
  const revealed = frame >= revealAt;
  return (
    <>
      {revealed && !calm ? <RayBurst at={revealAt} x={540} y={GUESS.top + 220} /> : null}
      <div style={{ position: "absolute", left: 540 - w / 2, top: GUESS.top }}>
        <Person who="arjun" size={GUESS.size} at={on[0] - 12} raiseAt={revealed ? revealAt : undefined} />
      </div>
      {!revealed ? <QMark x={790} y={GUESS.top - 30} size={130} /> : null}
    </>
  );
};

/** Countdown ring beside Arjun plus the comment banner. Put it inside the guess SceneBlock. */
export const GuessCountdown: React.FC<{ countAt: number; bannerAt: number; seconds?: number; text?: string }> = ({ countAt, bannerAt, seconds = 3, text = "Comment mein likho" }) => (
  <>
    <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top: GUESS.bannerTop }}>
      <CommentBanner at={bannerAt} text={text} sub={`${seconds} second!`} />
    </div>
    <div style={{ position: "absolute", left: GUESS.ring.left, top: GUESS.ring.top }}>
      <Countdown at={countAt - 6} seconds={seconds} size={GUESS.ring.size} />
    </div>
  </>
);
