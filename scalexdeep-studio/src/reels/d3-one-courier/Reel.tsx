// Reel "d3-one-courier" for @scalexdeep: RTO Loss Diary Day 3. The numbers are a worked EXAMPLE (labelled on screen):
// 40 orders/day x 3 days = 120 orders; x 800 = 96,000 stuck; 25% cancel = 24,000 lost.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { AskBanner, DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d3-one-courier/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d3-one-courier/vo.wav";
const est = (n: number) => n * 0.45;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(81) + 1);

const S = {
  hook: [0, at(13)],
  calc: [at(13), at(48)],
  fixes: [at(48), at(67)],
  end: [at(67), durationInFrames],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(45)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={["3", "24,000", "96,000", "120", "40", "800", "25", "COD", "RTO", "RTO,", "courier", "Comment"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(45)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={3} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="Ek hi courier par depend ho?" highlight="ek hi courier" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 560)}><HookLine text="3 din mein 24,000 ka loss." highlight="24,000" at={at(6)} size={80} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: roz 40 orders"
          at={at(13)}
          rows={[
            { label: "Orders / din", value: 40, unit: "", at: at(15) },
            { label: "Pickup band (din)", value: 3, unit: "", op: "x", at: at(23) },
            { label: "Orders atke", value: 120, unit: "", op: "=", at: at(26) },
            { label: "Order value", value: 800, op: "x", at: at(31) },
            { label: "Sales atki", value: 96000, op: "=", at: at(34) },
            { label: "25% cancel = loss", value: 24000, op: "=", at: at(45), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList at={S.fixes[0]} fixes={[
          { text: "Backup courier ready rakho", at: at(50) },
          { text: "Pincode ke hisaab se courier", at: at(55) },
          { text: "Har hafte courier performance", at: at(62) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara backup courier hai?" highlight="backup" at={S.end[0]} size={80} /></div>
      <div style={box(SAFE.top + 330)}><AskBanner at={S.end[0] + 12} next="Day 4 kal · Follow @scalexdeep" /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
