// Reel "d14-remittance-gap" for @scalexdeep: RTO Loss Diary Day 14. The numbers are a worked EXAMPLE (labelled on screen):
// 600 delivered COD orders × ₹800 = ₹4,80,000 expected; 12 missing from the remittance file × ₹800 = ₹9,600.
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
import words from "../../../public/reels/d14-remittance-gap/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d14-remittance-gap/vo.wav";
const at = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(0.7, 19);

const S = {
  hook: [0, at(7)],
  calc: [at(7), at(19)],
  fix: [at(19), at(40)],
  end: [at(40), durationInFrames],
} as const;
const ASK_AT = at(31); // about second 12: the question shows and stays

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
    hits={[at(12)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "9,600", "600", "12", "Fix:", "AWB", "number", "match", "proof", "ticket", "RTO"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(12)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={14} at={-10} /></div>
      <div style={box(SAFE.top + 170)}><HookLine text="Order delivered. Paisa gayab? ₹9,600" highlight="₹9,600" at={-10} size={104} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={-10}>
          <div style={{ fontSize: 38, opacity: 0.7 }}>Example: COD order #1042</div>
          <Line left="Status" right="Delivered ✓" color={brand.colors.accent2} />
          <Line left="COD amount" right="₹800" />
          <Line left="Remittance file" right="Not found" color={brand.colors.accent} />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahine ka COD"
          at={S.calc[0]}
          rows={[
            { label: "Delivered orders", value: 600, unit: "", at: S.calc[0] },
            { label: "Aana tha (×₹800)", value: 480000, at: at(8) },
            { label: "File mein aaya", value: 470400, op: "−", at: at(10) },
            { label: "Gap: 12 orders", value: 9600, at: at(12), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="FIX: har hafte AWB match" highlight="AWB match" at={S.fix[0]} size={76} /></div>
      <div style={box(SAFE.top + 160)}>
        <Card at={at(21)}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Delivered list vs remittance file (Example)</div>
          <Line left="AWB 7001" right="₹800 ✓" color={brand.colors.accent2} />
          <Line left="AWB 7002" right="₹800 ✓" color={brand.colors.accent2} />
          <Line left="AWB 7003" right="Missing ✗" color={brand.colors.accent} />
        </Card>
      </div>
      <div style={box(SAFE.top + 550)}>
        <Card at={at(34)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 46 }}>Missing AWB? Delivery proof ke saath ticket</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 790)}>
        <Card at={ASK_AT}>
          <div style={{ fontSize: 46 }}>Tumhara RTO kitna hai: 15%, 25% ya 35%+?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 440)}>
        <Card at={at(44)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: RTO ka saamaan kahan atakta hai?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
