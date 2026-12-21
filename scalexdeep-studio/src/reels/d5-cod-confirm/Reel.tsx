// Reel "d5-cod-confirm" for @scalexdeep: RTO Loss Diary Day 5. The numbers are a worked EXAMPLE (labelled on screen):
// 1,000 COD orders, RTO 30% = 300 -> 22% = 220 after WhatsApp confirmation; 80 fewer x ₹120 = ₹9,600 / month.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, FixList, HookLine, Ledger } from "../../teardown";
import { useBrand } from "../../brand-context";
import { timing } from "../../timing";
import words from "../../../public/reels/d5-cod-confirm/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d5-cod-confirm/vo.wav";
const est = (n: number) => n * 0.5;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(62) + 1);

const S = {
  hook: [0, at(13)],
  calc: [at(13), at(31)],
  fixes: [at(31), at(50)],
  end: [at(50), durationInFrames],
} as const;

const Bubble: React.FC = () => {
  const b = useBrand();
  return (
  <div style={{ background: "#DCF8C6", color: "#111", borderRadius: 28, padding: "28px 34px", fontSize: 44, fontWeight: 600, lineHeight: 1.25, fontFamily: b.fontFamily }}>
    Hi Riya, aapka COD order ₹799 ka hai.<br />
    Confirm karne ke liye <b>1</b> reply karo.<br />
    Cancel ke liye <b>2</b>.
  </div>
  );
};

const Next: React.FC = () => {
  const b = useBrand();
  return <div style={{ background: b.colors.accent2, color: "#fff", borderRadius: b.radius, padding: "34px 40px", fontFamily: b.fontFamily, fontSize: 52, fontWeight: 800 }}>Day 6 kal · Follow @scalexdeep</div>;
};

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(30)]}
    cuts={[S.calc[0], S.fixes[0], S.end[0]]}
    keywords={["1,000", "9,600", "30", "300", "22", "80", "120", "COD", "RTO", "RTO,", "WhatsApp", "12", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(30)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={5} at={-10} /></div>
      <div style={box(SAFE.top + 200)}><HookLine text="1 WhatsApp message = ₹9,600" highlight="₹9,600" at={-10} size={96} /></div>
      <div style={box(SAFE.top + 520)}><HookLine text="1,000 COD orders / mahina (Example)" at={at(5)} size={50} /></div>
      <div style={box(SAFE.top + 680)}><Bubble /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: 1,000 COD orders"
          at={S.calc[0]}
          rows={[
            { label: "RTO 30% = returns", value: 300, unit: "", at: at(17) },
            { label: "Confirm ke baad 22%", value: 220, unit: "", at: at(22) },
            { label: "RTO kam", value: 80, op: "=", at: at(24) },
            { label: "Har RTO ka loss", value: 120, op: "x", at: at(29) },
            { label: "Bachat / mahina", value: 9600, op: "=", at: at(30), total: "saving" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fixes" from={S.fixes[0]} to={S.fixes[1]}>
      <div style={box(SAFE.top + 20)}>
        <FixList title="FIX: COD confirm" at={S.fixes[0]} fixes={[
          { text: "Order aate hi WhatsApp bhejo", at: at(32) },
          { text: "Reply 1 = confirm, tab ship", at: at(37) },
          { text: "12 ghante chup? Ship mat karo", at: at(41) },
        ]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 400)}><Next /></div>
    </SceneBlock>
  </PuzzleReelShell>
);
