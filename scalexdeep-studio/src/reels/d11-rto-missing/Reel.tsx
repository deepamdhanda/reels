// Reel "d11-rto-missing" for @scalexdeep: RTO Loss Diary Day 11. The numbers are a worked EXAMPLE (labelled on screen):
// 300 RTO parcels, 12 never reach the warehouse × ₹400 product cost = ₹4,800/month.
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
import words from "../../../public/reels/d11-rto-missing/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d11-rto-missing/vo.wav";
const est = (n: number) => n * 0.4;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(68) + 1);

const S = {
  hook: [0, at(14)],
  calc: [at(14), at(31)],
  fix: [at(31), at(56)],
  end: [at(56), durationInFrames],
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
    keywords={["1,000", "COD", "RTO", "4,800", "gayab!", "300", "RTO,", "12", "400.", "Fix:", "AWB", "match", "claim", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(26)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={11} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="RTO parcel wapas aaya hi nahi? ₹4,800 gayab" highlight="₹4,800 gayab" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 600)}><HookLine text="Example: 1,000 COD orders/month wale Shopify brands" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 780)}>
        <Card at={-10}>
          <div style={{ fontSize: 40, opacity: 0.7 }}>Example parcel:</div>
          <div style={{ fontSize: 50, marginTop: 8 }}>Courier: RTO delivered ✓</div>
          <div style={{ fontSize: 50, marginTop: 8, color: brand.colors.accent }}>Godown scan: nahi ✗</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1,000 COD orders/month"
          at={S.calc[0]}
          rows={[
            { label: "RTO parcels", value: 300, unit: "", at: at(15) },
            { label: "Godown nahi pahunche", value: 12, unit: "", at: at(17) },
            { label: "Har product ki cost", value: 400, op: "×", at: at(22) },
            { label: "Mahine ka loss", value: 4800, op: "=", at: at(25), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 800)}>
        <Card at={at(28)} bg={brand.colors.accent} color="#fff">
          <div style={{ fontSize: 46 }}>Check nahi kiya = maal gaya, pata bhi nahi</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="FIX: har Monday AWB match" highlight="AWB match" at={S.fix[0]} size={84} /></div>
      <div style={box(SAFE.top + 260)}>
        <Card at={at(34)}>
          <div style={{ fontSize: 40, opacity: 0.7 }}>1. Courier ki "RTO delivered" list</div>
          <div style={{ fontSize: 40, opacity: 0.7, marginTop: 10 }}>2. Godown ka inward scan</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 510)}>
        <Card at={at(43)}>
          <div style={{ fontSize: 34, opacity: 0.6 }}>Example sheet</div>
          <div style={{ fontSize: 48, marginTop: 8 }}>AWB 1001 → scan ✓</div>
          <div style={{ fontSize: 48, marginTop: 8 }}>AWB 1002 → scan ✓</div>
          <div style={{ fontSize: 48, marginTop: 8, color: brand.colors.accent }}>AWB 1003 → scan ✗</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 900)}>
        <Card at={at(50)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 54 }}>Scan nahi? Usi din claim</div>
          <div style={{ fontSize: 36, marginTop: 8 }}>Claim window courier se check karo</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 12 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
