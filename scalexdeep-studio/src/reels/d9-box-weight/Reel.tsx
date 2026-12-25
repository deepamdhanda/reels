// Reel "d9-box-weight" for @scalexdeep: RTO Loss Diary Day 9. The numbers are a worked EXAMPLE (labelled on screen):
// 30×20×8 cm ÷ 5000 = 0.96 kg for a 400 g product; 1,000 orders × ₹40 extra 500 g slab = ₹40,000/month.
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
import words from "../../../public/reels/d9-box-weight/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d9-box-weight/vo.wav";
const est = (n: number) => n * 0.5;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(53) + 1);

const S = {
  hook: [0, at(12)],
  calc: [at(12), at(29) - 15],
  fix: [at(29) - 15, at(41)],
  end: [at(41), durationInFrames],
} as const;

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "32px 40px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.2 }}>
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
    hits={[at(24)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["1,000", "400", "1", "kilo", "960", "40", "loss", "40,000.", "Fix:", "450", "RTO", "15,", "25"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(24)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={9} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="400 g product, bill 1 kg ka?" highlight="bill 1 kg ka?" at={-10} size={108} /></div>
      <div style={box(SAFE.top + 480)}><HookLine text="1,000 orders/month wale brands" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 640)}>
        <Card at={-10}>
          <div style={{ fontSize: 46 }}>Example: mahine ka loss</div>
          <div style={{ fontSize: 130, color: brand.colors.accent }}>₹40,000</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 400 g product"
          at={S.calc[0]}
          rows={[
            { label: "Product ka asli weight", value: "400 g", at: S.calc[0] },
            { label: "Box 30×20×8 cm ÷ 5000", value: "0.96 kg", at: at(14) },
            { label: "Extra 500 g slab / order", value: 40, at: at(22) },
            { label: "Orders / mahina", value: 1000, unit: "", op: "×", at: at(23) },
            { label: "Mahine ka loss", value: 40000, op: "=", at: at(24), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 920)}>
        <Card at={at(18)} bg={brand.colors.accent} color="#fff">
          <div style={{ fontSize: 46 }}>Courier zyada wale weight ka bill karta hai</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: chhota box" highlight="chhota box" at={S.fix[0]} size={96} /></div>
      <div style={box(SAFE.top + 230)}>
        <Card at={S.fix[0] + 6}>
          <div style={{ fontSize: 42, opacity: 0.7 }}>Pehle: 30×20×8 cm</div>
          <div style={{ fontSize: 76, color: brand.colors.accent }}>0.96 kg = 2 slab</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 500)}>
        <Card at={at(31)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 42 }}>Ab: 25×18×5 cm</div>
          <div style={{ fontSize: 76 }}>0.45 kg = 1 slab</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 780)}>
        <Card at={at(36)}>
          <div style={{ fontSize: 42 }}>Product fit + packed weight 500 g se kam. Divisor/slab: apna rate card</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 10 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
