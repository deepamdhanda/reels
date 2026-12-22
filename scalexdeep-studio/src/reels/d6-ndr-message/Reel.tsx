// Reel "d6-ndr-message" for @scalexdeep: RTO Loss Diary Day 6. The numbers are a worked EXAMPLE (labelled on screen):
// 1,000 COD orders, 200 fail the first attempt; 120 RTO without follow-up vs 80 with it; 40 x ₹140 = ₹5,600 / month.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { useBrand } from "../../brand-context";
import { timing } from "../../timing";
import words from "../../../public/reels/d6-ndr-message/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d6-ndr-message/vo.wav";
const est = (n: number) => n * 0.5;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(48) + 1);

const S = {
  hook: [0, at(7)],
  calc: [at(7), at(20)],
  result: [at(20), at(23)],
  fixes: [at(23), at(36)],
  end: [at(36), durationInFrames],
} as const;

const Bubble: React.FC = () => {
  const b = useBrand();
  return (
    <div data-el="card" data-kind="content" style={{ background: "#DCF8C6", color: "#111", borderRadius: 28, padding: "28px 34px", fontSize: 46, fontWeight: 600, lineHeight: 1.3, fontFamily: b.fontFamily }}>
      Hi Riya, aaj delivery miss ho gayi.<br />
      Kab milenge?<br />
      <b>1</b> = aaj shaam, <b>2</b> = kal
    </div>
  );
};

const Next: React.FC = () => {
  const b = useBrand();
  return <div data-el="card" data-kind="content" style={{ background: b.colors.accent2, color: "#fff", borderRadius: b.radius, padding: "34px 40px", fontFamily: b.fontFamily, fontSize: 52, fontWeight: 800 }}>Day 7 kal · Follow @scalexdeep</div>;
};

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(16)]}
    cuts={[S.calc[0], S.result[0], S.fixes[0], S.end[0]]}
    keywords={["1,000", "200", "120", "80.", "40", "5,600", "COD", "RTO", "RTO.", "WhatsApp", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(16)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={6} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="Delivery fail? 1 message = ₹5,600" highlight="₹5,600" at={-10} size={92} /></div>
      <div style={box(SAFE.top + 510)}><HookLine text="1,000 COD orders / mahina (Example)" at={-10} size={46} /></div>
      <div style={box(SAFE.top + 640)}><Bubble /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: 1,000 COD orders"
          at={S.calc[0]}
          rows={[
            { label: "Delivery fail", value: 200, unit: "", at: at(8) },
            { label: "Bina follow-up RTO", value: 120, unit: "", at: at(10) },
            { label: "Message ke baad RTO", value: 80, unit: "", op: "−", at: at(12) },
            { label: "RTO kam", value: 40, unit: "", op: "=", at: at(16) },
            { label: "Har RTO ka kharcha", value: 140, op: "×", at: at(16) + 8 },
            { label: "Bachat / mahina", value: 5600, op: "=", at: at(16) + 16, total: "saving" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="result" from={S.result[0]} to={S.result[1]}>
      <div style={box(SAFE.top + 200)}><HookLine text="₹5,600 / mahina bachat" highlight="₹5,600" at={S.result[0]} size={120} /></div>
      <div style={box(SAFE.top + 620)}><HookLine text="40 parcel kam wapas, sirf follow-up se (Example)" at={S.result[0] + 8} size={60} /></div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList title="FIX: usi din follow-up" at={S.fixes[0]} fixes={[
          { text: "Fail hote hi WhatsApp bhejo", at: at(24) },
          { text: "Poochho: aaj shaam ya kal?", at: at(28) },
          { text: "Jawab aaya? Re-attempt daalo", at: at(31) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}><Next /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
