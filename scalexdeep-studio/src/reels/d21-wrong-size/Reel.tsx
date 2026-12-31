// Reel "d21-wrong-size" for @scalexdeep: RTO Loss Diary Day 21 (myth vs data, deep-sea look). The rupee numbers are a worked EXAMPLE (marked on screen):
// 20 wrong-size orders × ₹125 (₹55 return + ₹60 second dispatch + ₹10 packing) = ₹2,500.
// Reverse logistics adds 5-7% to order value: Unicommerce, via Business Standard (see projects/d21-wrong-size/script.md).
import React from "react";
import { brand as myBrand, type Brand } from "../../brand";
import { useBrand } from "../../brand-context";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { usePop } from "../../components/pop";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d21-wrong-size/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d21-wrong-size/vo.wav";
const at = (n: number) => t.at(n, n * 0.5);
export const durationInFrames = t.duration(0.7, 21);

const sea: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#04182B", bg2: "#0E5170", accent: "#FF4D42" },
};

const S = {
  hook: [0, at(8)],
  calc: [at(8), at(12)],
  data: [at(12), at(20)],
  fix: [at(20), at(32)],
  end: [at(32), durationInFrames],
} as const;
const ASK_AT = at(21); // about second 12: the question shows and stays
const QUESTION = "Galat size kab pakadte ho: packing pe, ya customer ke message se?";
const GREEN = "#00875F";

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "26px 36px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};

/** A garment hang tag: punched hole, small heading, very big size letter. */
const Tag: React.FC<{ heading: string; size: string; color: string; tilt: number }> = ({ heading, size, color, tilt }) => (
  <div style={{ flex: 1, textAlign: "center", border: `8px solid ${color}`, borderRadius: 24, padding: "18px 0 8px", transform: `rotate(${tilt}deg)` }}>
    <div style={{ width: 36, height: 36, borderRadius: 18, border: `6px solid ${color}`, margin: "0 auto" }} />
    <div style={{ fontSize: 42, marginTop: 8 }}>{heading}</div>
    <div style={{ fontSize: 190, lineHeight: 1.1, color }}>{size}</div>
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = sea, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(10)]}
    cuts={[S.calc[0], S.data[0], S.fix[0], S.end[0]]}
    keywords={["size", "20", "₹2,500", "5", "7%.", "Fix:", "seal", "tag"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(10)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={21} at={-10} /></div>
      <div style={box(SAFE.top + 150)}>
        <Card at={-10}>
          <div style={{ fontSize: 34, opacity: 0.7, marginBottom: 14 }}>Order #2210 · Example</div>
          <div style={{ display: "flex", gap: 40, padding: "0 20px" }}>
            <Tag heading="Ordered" size="L" color={GREEN} tilt={-3} />
            <Tag heading="Packed" size="M" color={brand.colors.accent} tilt={4} />
          </div>
        </Card>
      </div>
      <div style={box(SAFE.top + 660)}><HookLine text="Galat size = shipping do baar. ₹2,500 gaye" highlight="₹2,500" at={-10} size={90} /></div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "Galat size order", value: 20, unit: "", at: S.calc[0] + 2 },
            { label: "Har order ka extra kharcha", value: 125, op: "×", at: S.calc[0] + 12 },
            { label: "Itna gaya", value: 2500, at: at(10), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 660)}>
        <Card at={S.calc[0] + 14}>
          <div style={{ fontSize: 40 }}>₹125 = ₹55 wapsi + ₹60 dobara bhejna + ₹10 packing</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="data" from={S.data[0]} to={S.data[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Sirf wapsi bhi sasti nahi" highlight="sasti nahi" at={S.data[0]} size={80} /></div>
      <div style={box(SAFE.top + 260)}>
        <Card at={S.data[0]}>
          <div style={{ fontSize: 44 }}>Reverse logistics jodta hai</div>
          <div style={{ fontSize: 170, lineHeight: 1.15, color: brand.colors.accent }}>5–7%</div>
          <div style={{ fontSize: 44 }}>order value ka</div>
          <div style={{ fontSize: 30, marginTop: 20, opacity: 0.7 }}>Unicommerce, Business Standard ke hawale se (Clickpost blog)</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 800)}>
        <Card at={at(15)}>
          <div style={{ fontSize: 42 }}>Example: ₹800 order pe ₹40–56</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Seal se pehle size milao" highlight="size milao" at={S.fix[0]} size={76} /></div>
      <div style={box(SAFE.top + 230)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Pehle: packing slip · Example</div>
          <div style={{ fontSize: 42, marginTop: 6 }}>Kurta × 1 <span style={{ fontSize: 28, opacity: 0.6 }}>(size: L)</span></div>
        </Card>
      </div>
      <div style={box(SAFE.top + 440)}>
        <Card at={at(23)}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Ab: slip aur tag saath</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6, color: GREEN }}>
            <span style={{ fontSize: 66 }}>Slip: L</span>
            <span style={{ fontSize: 66 }}>Tag: L</span>
            <span style={{ fontSize: 90 }}>✓</span>
          </div>
        </Card>
      </div>
      <div style={box(SAFE.top + 770)}>
        <Card at={ASK_AT} bg={GREEN} color="#fff">
          <div style={{ fontSize: 44 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="Galat size" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={GREEN} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: courier ka galat zone?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
