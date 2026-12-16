// The parts every verse reel shares, so each reel only has to describe its own topic.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../brand";
import { EndCard, Karaoke, Line, ReelFrame, SceneBlock, ShlokaCard, Sticker, Title, useImpact, type ReelProps } from "../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../layout";
import type { ShlokaId } from "../shlokas/library";
import { Diya } from "../symbols/Diya";
import { useVoice } from "../symbols/useVoice";
import type { Word } from "../timing";
import { MotionBackdrop } from "./Backdrop";
import { DrawMark, Feather, RayBurst, SendPlane } from "./Graphics";
import { SceneWipes } from "./SceneWipes";

export const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

/** A card line with a mark that draws itself as it is spoken. */
export const Marked: React.FC<{ kind: "tick" | "cross" | "dot"; at: number; first?: boolean; size?: number; children: React.ReactNode }> = ({ kind, at, first, size = 60, children }) => (
  <Line first={first} at={at}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <DrawMark kind={kind} at={at} />
      <span style={{ fontSize: size }}>{children}</span>
    </div>
  </Line>
);

export const IntroScene: React.FC<{ from: number; to: number; reference: string; number: string; speakerAt: number; speaker?: string; speakerHighlight?: string; size?: number }> = ({ from, to, reference, number, speakerAt, speaker = "Shri Krishna kehte hain", speakerHighlight = "Shri Krishna", size = 170 }) => (
  <SceneBlock name="intro" from={from} to={to}>
    <RayBurst at={from} x={480} y={410} />
    <Feather at={from + 6} x={700} y={730} size={210} rotate={12} />
    <div style={box(SAFE.top + 100)}>
      <Title text={reference} highlight={number} at={from} size={size} showHandle={false} />
    </div>
    <div style={box(620)}>
      <Title text={speaker} highlight={speakerHighlight} at={speakerAt} size={84} showHandle={false} />
    </div>
  </SceneBlock>
);

export const ShlokaScene: React.FC<{ from: number; to: number; id: ShlokaId; lineAt: number; size?: number }> = ({ from, to, id, lineAt, size }) => (
  <SceneBlock name="shloka" from={from} to={to}>
    <div style={box(SAFE_BOX.y + 20)}>
      <ShlokaCard id={id} at={from} lineAt={[lineAt]} size={size} />
    </div>
  </SceneBlock>
);

export const MeriSamajh: React.FC<{ at: number }> = ({ at }) => (
  <div style={box(SAFE.top + 20)}>
    <Sticker text="Meri samajh mein" at={at} rotate={-2} style={{ width: "fit-content" }} />
  </div>
);

export const EndScene: React.FC<{ from: number; to: number; keyword: string }> = ({ from, to, keyword }) => (
  <SceneBlock name="end" from={from} to={to}>
    <div style={box(SAFE.top + 20)}>
      <EndCard keyword={keyword} lead="Us dost ko bhejo" sub="Vasudev Ki Gita follow karo" at={from} />
    </div>
    <SendPlane at={from + 6} />
  </SceneBlock>
);

type ShellProps = ReelProps & {
  words: Word[];
  levels: number[];
  audio: string;
  hits: number[];
  calm: readonly (readonly [number, number])[];
  cuts: number[];
  soft: number[];
  /** Hide the diya before this frame (the guess opening uses the middle of the screen). */
  diyaFrom?: number;
  keywords: string[];
  sounds: React.ReactNode;
  children: React.ReactNode;
};

/** Frame, backdrop, sounds, diya, scene wipes and captions around a reel's scenes. */
export const VerseReelShell: React.FC<ShellProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe, words, levels, audio, hits, calm, cuts, soft, diyaFrom = 0, keywords, sounds, children }) => {
  const frame = useCurrentFrame();
  const voice = useVoice(levels, words);
  const impact = useImpact(hits, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? audio : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      {sounds}
      <MotionBackdrop calm={calm} />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        {children}
        {diya && frame >= diyaFrom ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
        <SceneWipes cuts={cuts} soft={soft} />
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} hideDevanagari perChunk={4} keywords={keywords} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
