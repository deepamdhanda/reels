// Look preview for @scalexdeep, no voice needed: npm run preview  (or npm run check -- Preview)
// A money-leak teardown with the house look. The numbers are a worked EXAMPLE (labelled on screen):
// 1,000 COD orders a month, 30% RTO = 300 returns; each RTO costs forward ₹60 + return ₹60 + packing ₹20 = ₹140;
// 300 × ₹140 = ₹42,000 a month.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { AskBanner, DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { sec } from "../../timing";

export const durationInFrames = sec(24);
const S = { hook: [0, sec(3.5)], calc: [sec(3.5), sec(12.5)], fixes: [sec(12.5), sec(19.5)], end: [sec(19.5), sec(24)] } as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={[]}
    audio=""
    hits={[sec(10.6)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={[]}
    sounds={
      <>
        <Sfx name="boom" at={sec(0.3)} />
        <Sfx name="boom" at={sec(10.6)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={1} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="30% RTO 'normal' hai?" highlight="30% RTO" at={-10} size={120} /></div>
      <div style={box(SAFE.top + 560)}><HookLine text="Chalo profit calculate karte hain." at={sec(1.2)} size={72} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: 1,000 COD orders / month"
          at={S.calc[0]}
          rows={[
            { label: "RTO 30%", value: 300, unit: "", at: sec(4.2) },
            { label: "Forward shipping", value: 60, op: "", at: sec(5.4) },
            { label: "Return shipping", value: 60, op: "+", at: sec(6.4) },
            { label: "Packing, wasted", value: 20, op: "+", at: sec(7.4) },
            { label: "Har RTO ka loss", value: 140, op: "=", at: sec(8.6) },
            { label: "Har mahine", value: 42000, op: "", at: sec(10.6), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList at={S.fixes[0]} fixes={[
          { text: "COD order pe WhatsApp confirmation", at: sec(13.6) },
          { text: "Repeat-RTO pincodes pe sirf prepaid", at: sec(15.2) },
          { text: "Prepaid pe chhota discount", at: sec(16.8) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai?" highlight="kitna" at={S.end[0]} size={88} /></div>
      <div style={box(SAFE.top + 330)}><AskBanner at={S.end[0] + 12} next="Day 2 kal · Follow @scalexdeep" /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
