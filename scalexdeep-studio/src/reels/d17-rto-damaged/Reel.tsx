// Reel "d17-rto-damaged" for @scalexdeep: RTO Loss Diary Day 17 (myth vs data). The numbers are a worked EXAMPLE (labelled on screen):
// 10 damaged RTO parcels × ₹450 product cost = ₹4,500 of stock.
// Dispute proof (images/videos): Shiprocket support article (see projects/d17-rto-damaged/script.md).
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
import words from "../../../public/reels/d17-rto-damaged/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d17-rto-damaged/vo.wav";
const at = (n: number) => t.at(n, n * 0.39);
export const durationInFrames = t.duration(0.7, 22);

const S = {
  hook: [0, at(13)],
  calc: [at(13), at(18)],
  myth: [at(18), at(33)],
  fix: [at(33), at(43)],
  end: [at(43), durationInFrames],
} as const;
const ASK_AT = at(28); // about second 11.5: the question shows and stays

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
    hits={[at(14)]}
    cuts={[S.calc[0], S.myth[0], S.fix[0], S.end[0]]}
    keywords={["COD", "RTO", "4,500", "Example:", "Myth:", "Fact:", "photo", "video", "dispute", "Fix:", "ticket", "RTO?"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(14)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={17} at={-10} /></div>
      <div style={box(SAFE.top + 170)}><HookLine text="RTO parcel toota aaya? ₹4,500 ka maal gaya" highlight="₹4,500" at={-10} size={92} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={-10}>
          <div style={{ fontSize: 38, opacity: 0.7 }}>Example: RTO parcel received</div>
          <Line left="Box" right="Crushed ✗" color={brand.colors.accent} />
          <Line left="Product" right="Toota ✗" color={brand.colors.accent} />
          <Line left="Dispute ticket" right="Nahi dala" />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "Toote RTO parcel", value: 10, unit: "", at: S.calc[0] + 4 },
            { label: "Product cost", value: 450, op: "×", at: S.calc[0] + 12 },
            { label: "Maal gaya", value: 4500, at: at(14), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="myth" from={S.myth[0]} to={S.myth[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={S.myth[0]}>
          <div style={{ fontSize: 40, color: brand.colors.accent }}>MYTH ✗</div>
          <div style={{ fontSize: 56, marginTop: 8 }}>“Ab kuch nahi ho sakta”</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 300)}>
        <Card at={at(24)}>
          <div style={{ fontSize: 40, color: brand.colors.accent2 }}>FACT ✓</div>
          <div style={{ fontSize: 48, marginTop: 8 }}>Photo / video ke saath dispute raise hota hai</div>
          <div style={{ fontSize: 30, marginTop: 14, opacity: 0.7 }}>Source: Shiprocket support. Refund guarantee nahi.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={ASK_AT} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 44 }}>Tumhara RTO kitna hai: 15%, 25% ya 35%+?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Kholne se pehle video ON" highlight="video ON" at={S.fix[0]} size={72} /></div>
      <div style={box(SAFE.top + 220)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Ek hi take mein</div>
          <Line left="Shipping label" right="✓" color={brand.colors.accent2} />
          <Line left="Sealed box, har side" right="✓" color={brand.colors.accent2} />
          <Line left="Andar ka product" right="✓" color={brand.colors.accent2} />
          <div style={{ fontSize: 46, marginTop: 22 }}>Usi din ticket. Time window check karo.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={S.fix[0]} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 44 }}>Tumhara RTO kitna hai: 15%, 25% ya 35%+?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 440)}>
        <Card at={S.end[0] + 6} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: customer ghar pe tha, phir bhi RTO?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
