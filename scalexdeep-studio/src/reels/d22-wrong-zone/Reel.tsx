// Reel "d22-wrong-zone" for @scalexdeep: RTO Loss Diary Day 22 (proof teardown, olive courier-bill look). The numbers are a worked EXAMPLE (marked on screen):
// Billed Zone D ₹64, due Zone B ₹42 = ₹22 extra × 200 parcels = ₹4,400.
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
import words from "../../../public/reels/d22-wrong-zone/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d22-wrong-zone/vo.wav";
const at = (n: number) => t.at(n, n * 0.4);
export const durationInFrames = t.duration(0.6, 21);

const olive: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#12140A", bg2: "#4D5320", accent: "#FF4D42" },
};

const S = {
  hook: [0, at(11)],
  calc: [at(11), at(24)],
  fix: [at(24), at(44)],
  end: [at(44), durationInFrames],
} as const;
const ASK_AT = at(32); // about second 13.6: the question shows and stays
const QUESTION = "Courier bill kab check karte ho: har hafte, har mahine, ya kabhi nahi?";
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

/** One line on the courier bill: label on the left, value on the right. */
const Line: React.FC<{ label: string; value: string; color?: string; big?: boolean }> = ({ label, value, color, big }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, padding: "12px 0", borderTop: "2px dashed #0B122033" }}>
    <span style={{ fontSize: 40 }}>{label}</span>
    <span style={{ fontSize: big ? 68 : 44, whiteSpace: "nowrap", color }}>{value}</span>
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = olive, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(22)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["bill", "4,400", "Zone", "B", "D", "22", "200", "Fix:", "pincode", "zone", "dispute"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(22)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={22} at={-10} /></div>
      <div style={box(SAFE.top + 140)}><HookLine text="Parcel paas ka, bill door ka. ₹4,400 gaye" highlight="₹4,400" at={-10} size={92} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={-10}>
          <div style={{ fontSize: 34, opacity: 0.7, paddingBottom: 10 }}>Courier bill · Example</div>
          <Line label="AWB ••• 5821" value="500 g" />
          <Line label="Bill mein" value="Zone D ₹64" color={brand.colors.accent} big />
          <Line label="Hona tha" value="Zone B ₹42" color={GREEN} big />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 60)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "Zone D rate / parcel", value: 64, at: S.calc[0] + 4 },
            { label: "Zone B rate", value: 42, op: "−", at: at(15) },
            { label: "Extra / parcel", value: 22, op: "=", at: at(19) },
            { label: "Galat zone parcel", value: 200, unit: "", op: "×", at: at(22) - 8 },
            { label: "Itna gaya", value: 4400, at: at(22), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Har bill line ka zone milao" highlight="zone milao" at={S.fix[0]} size={68} /></div>
      <div style={box(SAFE.top + 220)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7, paddingBottom: 10 }}>Bill vs rate card · Example</div>
          <Line label="Pickup → delivery pincode" value="Zone B" color={GREEN} />
          <Line label="Courier bill" value="Zone D ✗" color={brand.colors.accent} />
        </Card>
      </div>
      <div style={box(SAFE.top + 630)}>
        <Card at={at(36)}>
          <div style={{ fontSize: 44, color: GREEN }}>✓ Courier panel mein dispute, window ke andar</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 850)}>
        <Card at={ASK_AT} bg={GREEN} color="#fff">
          <div style={{ fontSize: 44 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="Courier bill" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={GREEN} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: prepaid refund ki fee?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
