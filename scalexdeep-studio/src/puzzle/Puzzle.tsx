// Pieces for interactive puzzle reels (Format B in STRATEGY.md).
// QuestionCard, Countdown, CommentBanner, AnswerCard, HeldBackCard and CountdownTicks.
// Every piece takes absolute frames, like the rest of the studio. Colours come from the brand.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";
import { Sfx } from "../components/Sfx";
import { usePop } from "../components/pop";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const LETTERS = ["A", "B", "C", "D"] as const;

const cardStyle = (b: ReturnType<typeof useBrand>): React.CSSProperties => ({
  background: b.colors.surface,
  color: b.colors.text,
  fontFamily: b.fontFamily,
  borderRadius: b.radius,
  boxShadow: b.boxShadow,
  border: b.shadow ? "none" : `2px solid ${b.colors.text}22`,
});

type QuestionProps = {
  /** Series label, e.g. "Gita Quiz #1". */
  label: string;
  /** The real reference or topic beside the label, e.g. "Gita 1.1". Leave empty when there is none. */
  reference?: string;
  question: string;
  /** A/B/C options. Leave out for an open answer (one word or number). */
  options?: string[];
  /** Frame where each option pops in, usually when it is spoken. */
  optionsAt?: number[];
  /** Index of the right option. Used only from `revealAt`. */
  correct?: number;
  /** From this frame the right option lights up and the others fade. Leave out to keep the answer hidden. */
  revealAt?: number;
  at?: number;
  size?: number;
};

/** The question, with optional A/B/C options that pop in as they are spoken and light up on the reveal. */
export const QuestionCard: React.FC<QuestionProps> = ({ label, reference, question, options = [], optionsAt = [], correct, revealAt, at = 0, size = 64 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = usePop(at);
  const revealed = revealAt !== undefined && frame >= revealAt;
  const reveal = revealAt === undefined ? 0 : spring({ frame: frame - revealAt, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <div data-el="card" data-kind="content" style={{ ...pop.style, ...cardStyle(b), padding: "40px 44px" }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 22, flexWrap: "wrap" }}>
        <div style={{ background: b.colors.accent2, color: "#FFFFFF", fontSize: 36, fontWeight: 800, padding: "8px 22px", borderRadius: Math.max(8, b.radius) }}>{label}</div>
        {reference ? <div style={{ color: b.colors.accent, fontSize: 36, fontWeight: 800 }}>{reference}</div> : null}
      </div>
      <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }}>{question}</div>
      {options.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
          {options.map((o, i) => (
            <Option key={o} letter={LETTERS[i]} text={o} at={optionsAt[i] ?? at + 10 + i * 6} right={revealed && i === correct} dim={revealed && i !== correct} reveal={reveal} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const Option: React.FC<{ letter: string; text: string; at: number; right: boolean; dim: boolean; reveal: number }> = ({ letter, text, at, right, dim, reveal }) => {
  const b = useBrand();
  const pop = usePop(at);
  return (
    <div
      style={{
        // Slide in from the left with no scale, so the row never grows wider than the card.
        transform: `translateX(${Math.min(0, (pop.progress - 1) * 60)}px)`,
        opacity: Number(pop.style.opacity ?? 1) * (dim ? 0.35 : 1),
        boxShadow: right ? `0 0 ${30 * reveal}px ${b.colors.accent}` : "none",
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "16px 22px",
        borderRadius: Math.max(10, b.radius - 8),
        background: right ? b.colors.accent : `${b.colors.text}0D`,
        color: right ? b.colors.surface : b.colors.text,
      }}
    >
      <div style={{ width: 72, height: 72, flex: "0 0 72px", borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42, fontWeight: 800, background: right ? b.colors.surface : b.colors.accent, color: right ? b.colors.accent : b.colors.surface }}>
        {letter}
      </div>
      <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.1 }}>{text}</div>
      {right ? (
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ marginLeft: "auto", flex: "0 0 64px" }}>
          <path d="M12 34 L26 48 L52 16" fill="none" stroke={b.colors.surface} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={70 * (1 - reveal)} />
        </svg>
      ) : null}
    </div>
  );
};

/** A ring that empties over `seconds`, with the number counting down in the middle. Starts at `at`. */
export const Countdown: React.FC<{ at: number; seconds?: number; size?: number }> = ({ at, seconds = 5, size = 300 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = usePop(at);
  const f = Math.max(0, frame - at);
  const left = Math.max(0, seconds - f / fps);
  const shown = Math.ceil(left);
  // Each new number punches in.
  const intoSecond = (f % fps) / fps;
  const punch = shown > 0 ? 1 + 0.18 * Math.max(0, 1 - intoSecond * 4) : 1;
  const r = size / 2 - 16;
  const c = 2 * Math.PI * r;
  const urgent = shown <= 2;
  return (
    <div data-el="countdown" data-kind="content" style={{ ...pop.style, width: size, height: size, position: "relative" }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill={b.colors.surface} stroke={`${b.colors.text}22`} strokeWidth={22} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={urgent ? b.colors.accent2 : b.colors.accent} strokeWidth={22} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / seconds)} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: b.fontFamily, fontWeight: 800, fontSize: size * 0.5 * punch, color: urgent ? b.colors.accent2 : b.colors.text }}>
        {shown}
      </div>
    </div>
  );
};

/** One tick a second through the countdown, and a riser into the reveal. */
export const CountdownTicks: React.FC<{ at: number; seconds?: number; riser?: boolean }> = ({ at, seconds = 5, riser = true }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {Array.from({ length: seconds }, (_, i) => (
        <Sfx key={i} name="tick" at={at + i * fps} volume={i >= seconds - 2 ? 0.45 : 0.3} />
      ))}
      {riser ? <Sfx name="riser" at={at + Math.max(0, seconds - 1.5) * fps} volume={0.35} /> : null}
    </>
  );
};

/** "Comment your answer" pill with a bouncing arrow that points down to the comment area. */
export const CommentBanner: React.FC<{ at: number; text?: string; sub?: string }> = ({ at, text = "Comment mein jawab likho", sub = "Reveal se pehle!" }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const pop = usePop(at);
  const bounce = Math.abs(Math.sin(Math.max(0, frame - at) / 5)) * 16;
  return (
    <div data-el="banner" data-kind="content" style={{ ...pop.style, display: "flex", alignItems: "center", gap: 24, padding: "22px 30px", borderRadius: Math.max(12, b.radius), background: b.colors.accent, color: b.colors.surface, fontFamily: b.fontFamily, boxShadow: b.boxShadow }}>
      <svg width={70} height={70} viewBox="0 0 64 64" style={{ flex: "0 0 70px" }}>
        <path d="M8 14 H56 V44 H28 L16 56 V44 H8 Z" fill="none" stroke={b.colors.surface} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.05 }}>{text}</div>
        {sub ? <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.85, marginTop: 4 }}>{sub}</div> : null}
      </div>
      <svg width={56} height={70} viewBox="0 0 56 70" style={{ flex: "0 0 56px", transform: `translateY(${bounce}px)` }}>
        <path d="M28 6 V58 M8 40 L28 62 L48 40" fill="none" stroke={b.colors.surface} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** The reveal: "Jawab" label, the answer big, a one-line why, and where it comes from. */
export const AnswerCard: React.FC<{ answer: string; why?: string; source?: string; at: number; label?: string }> = ({ answer, why, source, at, label = "Sahi jawab" }) => {
  const b = useBrand();
  const pop = usePop(at);
  const ans = usePop(at + 6);
  const line = usePop(at + 14);
  const answerSize = Math.max(64, Math.min(120, Math.floor(1500 / Math.max(8, answer.length))));
  return (
    <div data-el="card" data-kind="content" style={{ ...pop.style, ...cardStyle(b), padding: "44px 44px", textAlign: "center" }}>
      <div style={{ fontSize: 42, fontWeight: 700, opacity: 0.65 }}>{label}</div>
      <div style={{ ...ans.style, fontSize: answerSize, fontWeight: 800, color: b.colors.accent, lineHeight: 1.05, margin: "14px 0 10px" }}>{answer}</div>
      {why ? <div style={{ ...line.style, fontSize: 48, fontWeight: 700, lineHeight: 1.2 }}>{why}</div> : null}
      {source ? <div style={{ ...line.style, fontSize: 34, fontWeight: 700, opacity: 0.6, marginTop: 18 }}>{source}</div> : null}
    </div>
  );
};

/** For puzzles whose answer is held back: where the answer will be, so people come back. */
export const HeldBackCard: React.FC<{ at: number; where?: string; sub?: string }> = ({ at, where = "Jawab kal ki reel mein", sub = "Follow karo, miss mat karna" }) => {
  const b = useBrand();
  const pop = usePop(at);
  const frame = useCurrentFrame();
  const glow = 20 + 16 * Math.sin(Math.max(0, frame - at) / 7);
  return (
    <div data-el="card" data-kind="content" style={{ ...pop.style, ...cardStyle(b), padding: "48px 44px", textAlign: "center" }}>
      <div style={{ fontSize: 44, fontWeight: 700, opacity: 0.65 }}>Abhi nahi batayenge</div>
      <div style={{ display: "inline-block", marginTop: 22, padding: "18px 36px", borderRadius: Math.max(12, b.radius), background: b.colors.accent, color: b.colors.surface, fontSize: 64, fontWeight: 800, boxShadow: `0 0 ${glow}px ${b.colors.accent}` }}>{where}</div>
      <div style={{ fontSize: 44, fontWeight: 700, marginTop: 26, opacity: 0.8 }}>{sub}</div>
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 14, color: b.colors.accent, opacity: interpolate(frame - at, [10, 18], [0, 1], clamp) }}>{b.handle}</div>
    </div>
  );
};
