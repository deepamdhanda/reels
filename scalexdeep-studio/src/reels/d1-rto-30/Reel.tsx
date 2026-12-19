// Reel "d1-rto-30" for @scalexdeep: RTO Loss Diary Day 1. The numbers are a worked EXAMPLE (labelled on screen):
// 1,000 COD orders, 30% RTO = 300; per RTO 60 + 60 + 20 = 140; 300 x 140 = 42,000 a month.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { AskBanner, DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d1-rto-30/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d1-rto-30/vo.wav";
const est = (n: number) => n * 0.55;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(74) + 1);

const S = {
  hook: [0, at(9)],
  calc: [at(9), at(42)],
  fixes: [at(42), at(60)],
  end: [at(60), durationInFrames],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(35)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={["30%", "RTO", "RTO,", "COD", "300", "140", "140,", "42,000", "60", "20", "Comment"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(35)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={1} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="30% RTO 'normal' hai?" highlight="30% RTO" at={-10} size={120} /></div>
      <div style={box(SAFE.top + 560)}><HookLine text="Chalo profit calculate karte hain." at={at(4)} size={72} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: 1,000 COD orders / month"
          at={at(9)}
          rows={[
            { label: "RTO 30%", value: 300, unit: "", at: at(13) },
            { label: "Forward shipping", value: 60, op: "", at: at(21) },
            { label: "Return shipping", value: 60, op: "+", at: at(24) },
            { label: "Packing, wasted", value: 20, op: "+", at: at(27) },
            { label: "Har RTO ka loss", value: 140, op: "=", at: at(30) },
            { label: "Har mahine", value: 42000, op: "", at: at(35), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList at={S.fixes[0]} fixes={[
          { text: "COD order pe WhatsApp confirmation", at: at(44) },
          { text: "Repeat-RTO pincodes pe sirf prepaid", at: at(49) },
          { text: "Prepaid pe chhota discount", at: at(56) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai?" highlight="kitna" at={S.end[0]} size={88} /></div>
      <div style={box(SAFE.top + 330)}><AskBanner at={S.end[0] + 12} next="Day 2 kal · Follow @scalexdeep" /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
