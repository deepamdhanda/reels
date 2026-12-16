// Reel "q7-uttam-rahasya-4-3". Claude fills this in during the SCENES step (see .claude/skills/geeta-reels/SKILL.md).
// Pick scene frames from SPOKEN WORDS (t.atText / t.at). Shlokas come only from the library, by id.
// Example of the layout: src/reels/preview/Reel.tsx
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, Karaoke, ReelFrame, SceneBlock, ShlokaCard, ShlokaMeaning, Title, type ReelProps } from "../../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/q7-uttam-rahasya-4-3/mouth.json";
import words from "../../../public/reels/q7-uttam-rahasya-4-3/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q7-uttam-rahasya-4-3/vo.wav";
export const durationInFrames = t.duration();

// Replace the verse id and the word numbers once captions.words.json exists.
const S = {
  hook: [0, t.at(8, 4)],
  shloka: [t.at(8, 4), t.at(30, 14)],
  meaning: [t.at(30, 14), t.at(50, 22)],
  end: [t.at(50, 22), t.duration()],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  return (
    <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
      <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE.top + 60, width: SAFE_BOX.width }}>
          <Title text="Your hook, max 7 words" highlight="hook" at={t.at(0)} size={112} />
        </div>
      </SceneBlock>

      <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 20, width: SAFE_BOX.width }}>
          <ShlokaCard id="2.47" at={S.shloka[0]} />
        </div>
      </SceneBlock>

      <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 40, width: SAFE_BOX.width }}>
          <ShlokaMeaning id="2.47" at={S.meaning[0]} />
        </div>
      </SceneBlock>

      <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 40, width: SAFE_BOX.width }}>
          <EndCard keyword="KEYWORD" lead="Your line?" sub="Milega DM mein" at={S.end[0]} />
        </div>
      </SceneBlock>

      {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
      <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
        <Karaoke words={words} perChunk={4} keywords={[]} />
      </div>
    </ReelFrame>
  );
};
