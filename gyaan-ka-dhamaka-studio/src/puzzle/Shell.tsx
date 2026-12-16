// Frame, moving backdrop, sounds, scene wipes and captions around a puzzle reel's scenes.
// Like VerseReelShell, but with no diya by default: puzzle cards need the space above the captions.
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../brand";
import { Karaoke, ReelFrame, useImpact, type ReelProps } from "../components";
import { CAPTION_BOTTOM, SAFE_BOX } from "../layout";
import { MotionBackdrop } from "../motion/Backdrop";
import { SceneWipes } from "../motion/SceneWipes";
import type { Word } from "../timing";

type Props = ReelProps & {
  words: Word[];
  audio: string;
  hits: number[];
  cuts: number[];
  keywords: string[];
  sounds: React.ReactNode;
  children: React.ReactNode;
};

export const PuzzleReelShell: React.FC<Props> = ({ brand = myBrand, debugSafeZones, probe, words, audio, hits, cuts, keywords, sounds, children }) => {
  const impact = useImpact(hits, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? audio : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      {sounds}
      <MotionBackdrop calm={[]} />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        {children}
        <SceneWipes cuts={cuts} />
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} hideDevanagari perChunk={4} keywords={keywords} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
