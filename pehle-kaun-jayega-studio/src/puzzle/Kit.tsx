// The repeatable parts of a @pehlekaunjayega puzzle reel, so each reel only describes its own story.
//   HookStage   challenge stamp + Gyaanu with "?" + "5 second mein batao!" (frame 0 is the cover)
//   OptionCards 2 or 3 picture cards (A/B/C) that pop on their spoken word, light up and cross out on the reveal
//   CountdownStage  ring + "comment" banner during the silence
//   EndStage    end card + Gyaanu waving + "X bolne wala dost" tag
import React from "react";
import { useCurrentFrame } from "remotion";
import { useBrand } from "../brand-context";
import { EndCard, SceneBlock, Sticker, usePop } from "../components";
import { SAFE, SAFE_BOX } from "../layout";
import { DrawMark, RayBurst } from "../motion";
import { NameTag, Person } from "../characters";
import { ChallengeStamp } from "./Challenge";
import { CommentBanner, Countdown, LETTERS } from "./Puzzle";
import { Between, QMark } from "./Stage";

const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

/** Hook scene: the challenge stamp from frame 0, Gyaanu with a "?", then "5 second mein batao!". */
export const HookStage: React.FC<{ to: number; paanchAt: number; backdrop?: React.ReactNode }> = ({ to, paanchAt, backdrop }) => (
  <>
    <Between from={0} to={to}>
      {backdrop}
      <div style={{ position: "absolute", left: 80, top: 800 }}>
        <Person who="gyaanu" size={440} at={-30} talk={[[0, to]]} raiseAt={paanchAt} />
      </div>
      <QMark x={80 + 133} y={680} />
    </Between>
    <SceneBlock name="hook" from={0} to={to}>
      <div style={box(SAFE.top + 30)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 900 }}>
        <Sticker text="5 second mein batao!" at={paanchAt} rotate={-4} />
      </div>
    </SceneBlock>
  </>
);

export type Option = { label: string; icon: React.ReactNode; at: number; labelSize?: number };

/**
 * 2 or 3 picture cards in a row at `top`. From `revealAt` the right one glows and the others fade;
 * from `crossAt` a cross draws over `crossIndex`.
 */
export const OptionCards: React.FC<{ options: Option[]; top: number; correct: number; revealAt?: number; crossAt?: number; crossIndex?: number; height?: number; marks?: string[] }> = ({ options, top, correct, revealAt, crossAt, crossIndex = 0, height = 330, marks }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const n = options.length;
  const gap = 24;
  const width = Math.floor((SAFE_BOX.width - gap * (n - 1)) / n);
  const lit = revealAt !== undefined && frame >= revealAt;
  return (
    <>
      {lit ? <RayBurst at={revealAt!} x={SAFE_BOX.x + correct * (width + gap) + width / 2} y={top + height / 2} /> : null}
      {options.map((o, i) => (
        <Card key={o.label} i={i} mark={marks?.[i]} o={o} left={SAFE_BOX.x + i * (width + gap)} top={top} width={width} height={height} right={lit && i === correct} dim={lit && i !== correct} />
      ))}
      {crossAt !== undefined && frame >= crossAt ? (
        <div aria-hidden style={{ position: "absolute", left: SAFE_BOX.x + crossIndex * (width + gap) + width / 2 - 85, top: top + height / 2 - 85 }}>
          <DrawMark kind="cross" at={crossAt} size={170} />
        </div>
      ) : null}
      {/* keeps the brand colour in scope for the cards */}
      <span style={{ display: "none", color: b.colors.text }} />
    </>
  );
};

const Card: React.FC<{ i: number; mark?: string; o: Option; left: number; top: number; width: number; height: number; right: boolean; dim: boolean }> = ({ i, mark, o, left, top, width, height, right, dim }) => {
  const b = useBrand();
  const pop = usePop(o.at);
  return (
    <div
      data-el="card"
      data-kind="content"
      style={{
        ...pop.style,
        position: "absolute",
        left,
        top,
        width,
        height,
        boxSizing: "border-box",
        padding: "18px 14px",
        borderRadius: b.radius,
        background: right ? b.colors.accent : b.colors.surface,
        color: right ? b.colors.surface : b.colors.text,
        boxShadow: right ? `0 0 50px ${b.colors.gold}` : b.boxShadow,
        opacity: Number(pop.style.opacity ?? 1) * (dim ? 0.4 : 1),
        fontFamily: b.fontFamily,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: 60, height: 60, flex: "0 0 60px", borderRadius: 99, background: right ? b.colors.surface : b.colors.accent, color: right ? b.colors.accent : b.colors.surface, fontSize: 38, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{mark ?? LETTERS[i]}</div>
      <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{o.icon}</div>
      <div style={{ fontSize: o.labelSize ?? 48, fontWeight: 800, lineHeight: 1 }}>{o.label}</div>
    </div>
  );
};

/** Countdown ring and the comment banner, for the silence after the question. */
export const CountdownStage: React.FC<{ from: number; to: number; countAt: number; ringTop: number; bannerTop: number; text?: string; sub?: string }> = ({ from, to, countAt, ringTop, bannerTop, text = "Comment mein A, B ya C", sub = "Time shuru!" }) => (
  <SceneBlock name="countdown-extras" from={from} to={to}>
    <div style={{ position: "absolute", left: 540 - 85, top: ringTop }}>
      <Countdown at={countAt - 6} size={170} />
    </div>
    <div style={box(bannerTop)}>
      <CommentBanner at={from} text={text} sub={sub} />
    </div>
  </SceneBlock>
);

/** End: "Sahi tha? Comment DHAMAKA", Gyaanu waving, and the "X bolne wala dost" tag. */
export const EndStage: React.FC<{ from: number; to: number; waveAt: number; wrong: string; sub?: string; tag?: string }> = ({ from, to, waveAt, wrong, sub, tag }) => (
  <>
    <Between from={from} to={to}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="gyaanu" size={380} at={from + 6} raiseAt={waveAt} talk={[[from, to]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={from} to={to}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="DHAMAKA" lead="Sahi tha?" sub={sub ?? `Us dost ko bhejo jo bolega ${wrong}`} at={from} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name={tag ?? `${wrong} bolne wala dost`} at={waveAt} tone="accent" />
      </div>
    </SceneBlock>
  </>
);
