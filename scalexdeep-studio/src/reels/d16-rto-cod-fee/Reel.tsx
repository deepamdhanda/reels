// Reel "d16-rto-cod-fee" for @scalexdeep: RTO Loss Diary Day 16 (proof teardown). The numbers are a worked EXAMPLE (labelled on screen):
// 200 RTO orders × ₹40 COD charge = ₹8,000 cut; 125 reversals × ₹40 = ₹5,000 back; 75 × ₹40 = ₹3,000 missing.
// COD charge being reversed on RTO: Shiprocket support passbook article (see projects/d16-rto-cod-fee/script.md).
import React from "react";
import { brand as myBrand } from "../../brand";
import { useBrand } from "../../brand-context";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { usePop } from "../../components/pop";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d16-rto-cod-fee/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d16-rto-cod-fee/vo.wav";
const at = (n: number) => t.at(n, n * 0.44);
export const durationInFrames = t.duration(0.7, 19);

const S = {
  hook: [0, at(15)],
  calc: [at(15), at(24)],
  fix: [at(24), at(36)],
  end: [at(36), durationInFrames],
} as const;
const ASK_AT = at(25); // about second 12: the question shows and stays

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "28px 40px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};

const Line: React.FC<{ left: string; right: string; color?: string }> = ({ left, right, color }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 20, fontSize: 44, marginTop: 14, color }}>
    <span>{left}</span>
    <span style={{ whiteSpace: "nowrap" }}>{right}</span>
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(20)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "RTO", "3,000", "200", "8,000", "5,000.", "Fix:", "passbook", "AWB", "reversal", "Ticket"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(20)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={16} at={-10} /></div>
      <div style={box(SAFE.top + 170)}><HookLine text="RTO pe bhi COD charge kata? ₹3,000 gayab" highlight="₹3,000" at={-10} size={96} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={-10}>
          <div style={{ fontSize: 38, opacity: 0.7 }}>Example: passbook, 1 RTO order</div>
          <Line left="COD collected" right="₹0" />
          <Line left="COD charge" right="− ₹40" />
          <Line left="Reversal" right="Not found ✗" color={brand.colors.accent} />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: ₹40 COD charge"
          at={S.calc[0]}
          rows={[
            { label: "200 RTO pe kata", value: 8000, at: at(15) },
            { label: "Wapas aaya", value: 5000, op: "−", at: at(18) },
            { label: "Gayab", value: 3000, at: at(20), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Har RTO AWB ka reversal milao" highlight="reversal" at={S.fix[0]} size={72} /></div>
      <div style={box(SAFE.top + 220)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Example: passbook check</div>
          <Line left="AWB 101" right="−₹40  +₹40 ✓" color={brand.colors.accent2} />
          <Line left="AWB 102" right="−₹40  ___ ✗" color={brand.colors.accent} />
          <div style={{ fontSize: 46, marginTop: 22 }}>Reversal nahi? Ticket + AWB list</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 600)}>
        <Card at={S.fix[0] + 8}>
          <div style={{ fontSize: 34 }}>Shiprocket support: RTO pe COD amount reverse hota hai. Apne partner ka rate card check karo.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={ASK_AT} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 44 }}>Tumhara RTO kitna hai: 15%, 25% ya 35%+?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 440)}>
        <Card at={S.end[0] + 6} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: RTO parcel toota aaya?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
