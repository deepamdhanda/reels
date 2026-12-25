// Reel "d13-duplicate-order" for @scalexdeep: RTO Loss Diary Day 13. The numbers are a worked EXAMPLE (labelled on screen):
// 30 duplicate COD orders a month × ₹140 (₹70 forward + ₹70 return) = ₹4,200.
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
import words from "../../../public/reels/d13-duplicate-order/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d13-duplicate-order/vo.wav";
const est = (n: number) => n * 0.4;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(65) + 1);

const S = {
  hook: [0, at(13)],
  calc: [at(13), at(29)],
  fix: [at(29), at(53)],
  end: [at(53), durationInFrames],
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
    hits={[at(26)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["1,000", "COD", "2", "30", "RTO", "140", "4,200", "Fix:", "phone", "number", "roko", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(26)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={13} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="Ek customer, 2 COD order? ₹4,200 gaye" highlight="₹4,200 gaye" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 600)}><HookLine text="Example: 1,000 COD orders/month wale Shopify brands" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 780)}>
        <Card at={-10}>
          <div style={{ fontSize: 40, opacity: 0.7 }}>Example orders:</div>
          <div style={{ fontSize: 48, marginTop: 8 }}>Order 101: Kurti, COD</div>
          <div style={{ fontSize: 48, marginTop: 8, color: brand.colors.accent }}>Order 102: Kurti, COD</div>
          <div style={{ fontSize: 40, marginTop: 10, opacity: 0.7 }}>Same phone number</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1,000 COD orders/month"
          at={S.calc[0]}
          rows={[
            { label: "Double orders (wapas)", value: 30, unit: "", at: at(14) },
            { label: "Jaane ka shipping", value: 70, at: at(20) },
            { label: "Wapas aane ka", value: 70, op: "+", at: at(21) },
            { label: "Har parcel ka RTO", value: 140, op: "=", at: at(22) },
            { label: "Mahine ka loss (×30)", value: 4200, at: at(26), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: dispatch se pehle check" highlight="pehle check" at={S.fix[0]} size={84} /></div>
      <div style={box(SAFE.top + 280)}>
        <Card at={at(33)}>
          <div style={{ fontSize: 46 }}>COD orders ko phone number se sort karo</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 500)}>
        <Card at={at(39)}>
          <div style={{ fontSize: 46, color: brand.colors.accent }}>Same number + same product (24 ghante)?</div>
          <div style={{ fontSize: 46, marginTop: 8 }}>Parcel roko</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 780)}>
        <Card at={at(47)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 34 }}>WhatsApp message:</div>
          <div style={{ fontSize: 46, marginTop: 8 }}>"Hi, aapke naam se ye product ke 2 COD order aaye hain. 1 bhejein ya 2?"</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 14 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
