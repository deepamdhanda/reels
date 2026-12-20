// Reel "d4-prepaid-discount" for @scalexdeep: RTO Loss Diary Day 4. The numbers are a worked EXAMPLE (labelled on screen):
// 500 orders: COD RTO 30% x 120 = 18,000; prepaid RTO 5% x 120 = 3,000; saved 15,000; discount 500 x 20 = 10,000; net 5,000.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { AskBanner, DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d4-prepaid-discount/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d4-prepaid-discount/vo.wav";
const est = (n: number) => n * 0.45;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(71) + 1);

const S = {
  hook: [0, at(11)],
  calc: [at(11), at(40)],
  fixes: [at(40), at(56)],
  end: [at(56), durationInFrames],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(39)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={["20", "5,000", "5,000.", "18,000", "3,000", "15,000,", "10,000,", "500", "150", "120", "30", "5", "COD", "RTO", "RTO,", "Prepaid", "prepaid", "Comment"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(39)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={4} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="Prepaid par ₹20 discount do?" highlight="₹20" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 560)}><HookLine text="Mahine ke 5,000 bachte hain." highlight="5,000" at={at(6)} size={80} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: 500 orders prepaid gaye"
          at={at(11)}
          rows={[
            { label: "Orders prepaid gaye", value: 500, unit: "", at: at(12) },
            { label: "COD RTO 30% = returns", value: 150, unit: "", at: at(21) },
            { label: "150 x ₹120 = COD loss", value: 18000, op: "=", at: at(26) },
            { label: "Prepaid RTO 5% x ₹120", value: 3000, op: "-", at: at(32) },
            { label: "RTO loss bacha", value: 15000, op: "=", at: at(35) },
            { label: "Discount 500 x ₹20", value: 10000, op: "-", at: at(37) },
            { label: "Net saving / mahina", value: 5000, op: "=", at: at(39), total: "saving" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList at={S.fixes[0]} fixes={[
          { text: "Chhota prepaid discount", at: at(40) },
          { text: "Checkout par prepaid pehle", at: at(45) },
          { text: "COD par confirm call", at: at(51) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara prepaid share kitna hai?" highlight="prepaid" at={S.end[0]} size={80} /></div>
      <div style={box(SAFE.top + 330)}><AskBanner at={S.end[0] + 12} next="Day 5 kal · Follow @scalexdeep" /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
