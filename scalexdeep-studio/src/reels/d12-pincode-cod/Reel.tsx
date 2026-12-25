// Reel "d12-pincode-cod" for @scalexdeep: RTO Loss Diary Day 12. The numbers are a worked EXAMPLE (labelled on screen):
// 100 COD orders at 40% RTO: 60 × ₹250 − 40 × ₹140 = ₹9,400. At 70% RTO: 30 × ₹250 − 70 × ₹140 = −₹2,300.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine, Ledger } from "../../teardown";
import { useBrand } from "../../brand-context";
import { usePop } from "../../components/pop";
import { timing } from "../../timing";
import words from "../../../public/reels/d12-pincode-cod/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d12-pincode-cod/vo.wav";
const est = (n: number) => n * 0.46;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(57) + 1);

const S = {
  hook: [0, at(12)],
  calc: [at(12), at(30)],
  fix: [at(30), at(45)],
  end: [at(45), durationInFrames],
} as const;

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "28px 40px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.2 }}>
      {children}
    </div>
  );
};

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(29)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "40%", "RTO", "RTO,", "9,400", "9,400.", "100", "60", "250", "40", "140", "Fix:", "70", "2,300,", "prepaid.", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(29)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={12} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="40% RTO pincode pe COD band? ₹9,400 gaye" highlight="₹9,400 gaye" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 640)}><HookLine text="Example: Shopify brand, 25+ COD orders/day" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 820)}>
        <Card at={-10}>
          <div style={{ fontSize: 40, opacity: 0.7 }}>Example checkout:</div>
          <div style={{ fontSize: 48, marginTop: 8, color: brand.colors.accent }}>Is pincode pe COD: band ✗</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 100 COD orders, 40% RTO"
          at={S.calc[0]}
          rows={[
            { label: "60 delivered × ₹250", value: 15000, at: at(12) + 4 },
            { label: "40 RTO × ₹140", value: 5600, op: "−", at: at(21) },
            { label: "Net profit", value: 9400, op: "=", at: at(27), total: "saving" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 650)}>
        <Card at={at(17)}>
          <div style={{ fontSize: 38 }}>₹250 = profit per delivery, ads se pehle</div>
          <div style={{ fontSize: 38, marginTop: 8 }}>₹140 = shipping dono taraf + packing</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 900)}>
        <Card at={at(29)} bg={brand.colors.accent} color="#fff">
          <div style={{ fontSize: 46 }}>COD band kiya = ye ₹9,400 gaya</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: har pincode ka net nikalo" highlight="net nikalo" at={S.fix[0]} size={80} /></div>
      <div style={box(SAFE.top + 230)}>
        <Card at={S.fix[0] + 8}>
          <div style={{ fontSize: 38 }}>Last 90 din ke orders</div>
          <div style={{ fontSize: 38, marginTop: 8 }}>Sirf 20+ orders wale pincode judge karo</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 460)}>
        <Ledger
          title="Example: 100 orders, 70% RTO"
          at={at(37)}
          rows={[
            { label: "30 delivered × ₹250", value: 7500, at: at(37) },
            { label: "70 RTO × ₹140", value: 9800, op: "−", at: at(38) },
            { label: "Net", value: "−₹2,300", op: "=", at: at(40), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 1060)}>
        <Card at={at(42)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 50 }}>Net minus? Sirf prepaid</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 13 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
