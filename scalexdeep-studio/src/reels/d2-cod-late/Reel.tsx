// Reel "d2-cod-late" for @scalexdeep: RTO Loss Diary Day 2. The numbers are a worked EXAMPLE (labelled on screen):
// 25 COD orders x 800 = 20,000/day; x 7 days = 1,40,000 stuck; = 14 days of 10,000 ads.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { AskBanner, DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d2-cod-late/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d2-cod-late/vo.wav";
const est = (n: number) => n * 0.45;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(85) + 1);

const S = {
  hook: [0, at(13)],
  calc: [at(13), at(46)],
  fixes: [at(46), at(67)],
  end: [at(67), durationInFrames],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(33)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={["7", "7,", "COD", "RTO", "RTO,", "20,000", "1,40,000", "10,000", "14", "800", "25", "Comment"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(33)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={2} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="COD ka paisa 7 din late?" highlight="7 din" at={-10} size={110} /></div>
      <div style={box(SAFE.top + 560)}><HookLine text="Matlab ads ka budget 7 din late." at={at(6)} size={72} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: roz 25 COD orders"
          at={at(13)}
          rows={[
            { label: "Orders / din", value: 25, unit: "", at: at(15) },
            { label: "Order value", value: 800, op: "x", at: at(20) },
            { label: "COD / din", value: 20000, op: "=", at: at(25) },
            { label: "Delay (din)", value: 7, unit: "", op: "x", at: at(31) },
            { label: "Paisa atka hua", value: 140000, op: "=", at: at(33), total: "loss" },
            { label: "Ads 10,000/din = din", value: 14, unit: "", at: at(42) },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList at={S.fixes[0]} fixes={[
          { text: "Faster remittance cycle maango", at: at(48) },
          { text: "Prepaid pe chhota discount", at: at(54) },
          { text: "Har hafte pending COD ka hisaab", at: at(59) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="COD paisa kitne din mein aata hai?" highlight="kitne din" at={S.end[0]} size={80} /></div>
      <div style={box(SAFE.top + 330)}><AskBanner at={S.end[0] + 12} next="Day 3 kal · Follow @scalexdeep" /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
