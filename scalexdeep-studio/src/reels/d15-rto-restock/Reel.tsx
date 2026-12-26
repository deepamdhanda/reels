// Reel "d15-rto-restock" for @scalexdeep: RTO Loss Diary Day 15 (myth vs data). The numbers are a worked EXAMPLE (labelled on screen):
// 40 RTO parcels received, 15 restocked, ₹800 each: ₹32,000 − ₹12,000 = ₹20,000 of stock not on sale.
// Restock being optional when processing a return: Shopify Help Center (see projects/d15-rto-restock/script.md).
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
import words from "../../../public/reels/d15-rto-restock/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d15-rto-restock/vo.wav";
const at = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(0.7, 19);

const S = {
  hook: [0, at(10)],
  calc: [at(10), at(23)],
  fix: [at(23), at(41)],
  end: [at(41), durationInFrames],
} as const;
const ASK_AT = at(28); // about second 12: the question shows and stays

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
    hits={[at(18)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "RTO", "Sold", "out.", "20,000", "40", "15", "restock", "optional", "Fix:"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(18)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={15} at={-10} /></div>
      <div style={box(SAFE.top + 170)}><HookLine text="RTO wapas aaya. Phir bhi Sold out? ₹20,000" highlight="₹20,000" at={-10} size={100} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={-10}>
          <div style={{ fontSize: 38, opacity: 0.7 }}>Example: COD brand</div>
          <Line left="RTO parcel" right="Received ✓" color={brand.colors.accent2} />
          <Line left="Website" right="Sold out ✗" color={brand.colors.accent} />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: RTO stock (₹800/pc)"
          at={S.calc[0]}
          rows={[
            { label: "40 parcel aaye", value: 32000, at: at(11) },
            { label: "15 restock hue", value: 12000, op: "−", at: at(16) },
            { label: "Atka hua maal", value: 20000, at: at(18), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Parcel aaya ≠ stock aaya" highlight="≠" at={S.fix[0]} size={76} /></div>
      <div style={box(SAFE.top + 160)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 40 }}>Shopify return: “Restock” optional step hai</div>
          <div style={{ fontSize: 30, opacity: 0.7, marginTop: 10 }}>Source: Shopify Help Center</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 420)}>
        <Card at={at(29)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 50 }}>FIX: usi din</div>
          <div style={{ fontSize: 46, marginTop: 10 }}>Scan → Check → Restock</div>
          <div style={{ fontSize: 38, marginTop: 10 }}>Damaged? Alag gino</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 760)}>
        <Card at={ASK_AT}>
          <div style={{ fontSize: 46 }}>Tumhara RTO kitna hai: 15%, 25% ya 35%+?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 440)}>
        <Card at={S.end[0] + 6} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: RTO pe bhi COD charge kata?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
