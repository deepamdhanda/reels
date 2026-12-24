// Reel "d8-repeat-rto" for @scalexdeep: RTO Loss Diary Day 8. The numbers are a worked EXAMPLE (labelled on screen):
// 1,000 COD orders/month; 50 from numbers with 2+ past RTOs; 35 return again x ₹140 = ₹4,900.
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
import words from "../../../public/reels/d8-repeat-rto/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d8-repeat-rto/vo.wav";
const est = (n: number) => n * 0.52;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(48) + 1);

const S = {
  hook: [0, at(9)],
  calc: [at(9), at(21)],
  fix: [at(21), at(36)],
  end: [at(36), durationInFrames],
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
    hits={[at(19)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["1,000", "COD", "RTO?", "RTO", "50", "35", "140", "loss", "4,900.", "Fix:", "prepaid.", "15,", "25"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(19)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={8} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="Wahi number, phir RTO?" highlight="phir RTO?" at={-10} size={112} /></div>
      <div style={box(SAFE.top + 480)}><HookLine text="1,000 COD orders/month wale brands" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 640)}>
        <Card at={-10}>
          <div style={{ fontSize: 46 }}>Example: mahine ka loss</div>
          <div style={{ fontSize: 130, color: brand.colors.accent }}>₹4,900</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1,000 COD orders"
          at={S.calc[0]}
          rows={[
            { label: "Orders 2+ RTO wale numbers se", value: 50, unit: "", at: at(10) },
            { label: "Unme se phir wapas", value: 35, unit: "", at: at(13) },
            { label: "Har RTO (aana + jaana + packing)", value: 140, op: "×", at: at(16) },
            { label: "Mahine ka loss", value: 4900, op: "=", at: at(19), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: RTO number sheet" highlight="number sheet" at={S.fix[0]} size={84} /></div>
      <div style={box(SAFE.top + 260)}>
        <Card at={at(22)}>
          <div style={{ fontSize: 40, opacity: 0.7 }}>Example sheet</div>
          <div style={{ fontSize: 60, marginTop: 8 }}>98XXXXXX10</div>
          <div style={{ fontSize: 48, color: brand.colors.accent }}>2 baar RTO</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 560)}>
        <Card at={at(27)}>
          <div style={{ fontSize: 50 }}>Naya COD order? Pehle sheet check</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 740)}>
        <Card at={at(31)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 56 }}>2+ RTO: sirf prepaid link</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 9 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
