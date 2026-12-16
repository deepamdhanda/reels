// Worked example with no voice or captions, so the look can be previewed without any API key.
// Not for posting. A real reel takes its frames from spoken words: see templates/reel/Reel.tsx.
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, ReelFrame, SceneBlock, ShlokaCard, ShlokaMeaning, Title, type ReelProps } from "../../components";
import { DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { Diya } from "../../symbols/Diya";
import { sec } from "../../timing";
import { useCurrentFrame } from "remotion";

const S = {
  hook: [0, sec(4)],
  shloka: [sec(4), sec(13)],
  meaning: [sec(13), sec(21)],
  end: [sec(21), sec(26)],
} as const;

export const durationInFrames = sec(26);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const frame = useCurrentFrame();
  const stand = 0.35 + 0.25 * Math.abs(Math.sin(frame * 0.09));
  return (
    <ReelFrame brand={brand} debugSafeZones={debugSafeZones} probe={probe}>
      <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE.top + 60, width: SAFE_BOX.width }}>
          <Title text="Phal ki chinta se thak gaye?" highlight="chinta" at={0} size={112} />
        </div>
      </SceneBlock>

      <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 20, width: SAFE_BOX.width }}>
          <ShlokaCard id="2.47" at={S.shloka[0]} lineAt={[sec(8)]} />
        </div>
      </SceneBlock>

      <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 40, width: SAFE_BOX.width }}>
          <ShlokaMeaning id="2.47" at={S.meaning[0]} />
        </div>
      </SceneBlock>

      <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 40, width: SAFE_BOX.width }}>
          <EndCard keyword="GEETA" lead="Roz ek shloka?" sub="Link DM mein milega" at={S.end[0]} />
        </div>
      </SceneBlock>

      {diya ? <Diya voice={stand} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
    </ReelFrame>
  );
};
