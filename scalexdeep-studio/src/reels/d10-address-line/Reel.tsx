// Reel "d10-address-line" for @scalexdeep: RTO Loss Diary Day 10. The numbers are a worked EXAMPLE (labelled on screen):
// 100 incomplete-address COD orders, 50 RTO × (₹140 shipping + ₹150 ads) = ₹14,500/month.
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
import words from "../../../public/reels/d10-address-line/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d10-address-line/vo.wav";
const est = (n: number) => n * 0.45;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(60) + 1);

const S = {
  hook: [0, at(12)],
  calc: [at(12), at(31)],
  fix: [at(31), at(48)],
  end: [at(48), durationInFrames],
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
    hits={[at(28)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["1,000", "COD", "14,500", "loss?", "50", "RTO.", "RTO", "140,", "150.", "Fix:", "Required", "flat", "landmark.", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(28)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={10} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="Adhoora address = ₹14,500 ka loss?" highlight="₹14,500 ka loss?" at={-10} size={104} /></div>
      <div style={box(SAFE.top + 580)}><HookLine text="1,000 COD orders/month wale Shopify brands" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 760)}>
        <Card at={-10}>
          <div style={{ fontSize: 42, opacity: 0.7 }}>Example order ka address:</div>
          <div style={{ fontSize: 66, color: brand.colors.accent }}>"Near market, Jaipur"</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1,000 COD orders/month"
          at={S.calc[0]}
          rows={[
            { label: "Adhoore address wale orders", value: 100, unit: "", at: S.calc[0] + 6 },
            { label: "Unme se RTO", value: 50, unit: "", at: at(18) },
            { label: "Har RTO: shipping (aana + jaana)", value: 140, at: at(23) },
            { label: "Har RTO: ads ka kharcha", value: 150, op: "+", at: at(25) },
            { label: "50 × ₹290 = mahine ka loss", value: 14500, op: "=", at: at(27), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 960)}>
        <Card at={at(20)} bg={brand.colors.accent} color="#fff">
          <div style={{ fontSize: 46 }}>Parcel wapas = shipping aur ads dono gaye</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: poora address" highlight="poora address" at={S.fix[0]} size={88} /></div>
      <div style={box(SAFE.top + 200)}>
        <Card at={at(32)}>
          <div style={{ fontSize: 42, opacity: 0.7 }}>Shopify: Settings → Checkout</div>
          <div style={{ fontSize: 60 }}>Address line 2</div>
          <div style={{ fontSize: 76, color: brand.colors.accent2 }}>→ Required</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 560)}>
        <Card at={at(42)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 40 }}>Label likho:</div>
          <div style={{ fontSize: 56 }}>Flat / house no. + landmark</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={at(44)}>
          <div style={{ fontSize: 40, color: brand.colors.accent }}>Pehle: Near market, Jaipur</div>
          <div style={{ fontSize: 40, marginTop: 10 }}>Ab: Flat 12, Shiv Mandir ke paas, Jaipur</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 11 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
