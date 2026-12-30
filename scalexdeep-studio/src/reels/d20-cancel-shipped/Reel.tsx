// Reel "d20-cancel-shipped" for @scalexdeep: RTO Loss Diary Day 20 (proof teardown, kraft-box look). The numbers are a worked EXAMPLE (marked on screen):
// 25 cancelled orders shipped anyway × ₹150 (₹70 forward + ₹65 return + ₹15 packing) = ₹3,750.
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
import words from "../../../public/reels/d20-cancel-shipped/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d20-cancel-shipped/vo.wav";
const at = (n: number) => t.at(n, n * 0.45);
export const durationInFrames = t.duration(0.7, 21);

const kraft: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#120D08", bg2: "#4A321A", accent: "#FF4D42" },
};

const S = {
  hook: [0, at(9)],
  calc: [at(9), at(19)],
  fix: [at(19), at(28)],
  act: [at(28), at(41)],
  end: [at(41), durationInFrames],
} as const;
const ASK_AT = at(28); // about second 13: the question shows and stays
const QUESTION = "Cancel request zyada kahan se aati hai: WhatsApp, call, ya website?";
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

/** One packed parcel in the pickup pile: order number and its Shopify status. */
const Parcel: React.FC<{ order: string; cancelled?: boolean }> = ({ order, cancelled }) => {
  const b = useBrand();
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 20, fontSize: 46, padding: "16px 0", borderTop: "2px dashed #0B122033", color: cancelled ? b.colors.accent : GREEN }}>
      <span>{order}</span>
      <span style={{ whiteSpace: "nowrap" }}>{cancelled ? "Cancelled ✗ alag" : "Open ✓ bhejo"}</span>
    </div>
  );
};

export const Reel: React.FC<ReelProps> = ({ brand = kraft, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(14)]}
    cuts={[S.calc[0], S.fix[0], S.act[0], S.end[0]]}
    keywords={["COD", "cancel,", "ship!", "₹3,750", "Fix:", "pickup", "cancelled", "cancel", "RTO", "size,", "shipping?"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(14)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={20} at={-10} /></div>
      <div style={box(SAFE.top + 140)}><HookLine text="Order cancel, phir bhi ship? ₹3,750 gaye" highlight="₹3,750" at={-10} size={92} /></div>
      <div style={box(SAFE.top + 510)}>
        <Card at={-10}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Shipping label · Example</div>
          <div style={{ fontSize: 56, marginTop: 6 }}>Order #1042 · COD</div>
          <div style={{ height: 90, marginTop: 14, background: "repeating-linear-gradient(90deg, #0B1220 0 6px, transparent 6px 12px, #0B1220 12px 24px, transparent 24px 30px)" }} />
          <div style={{ marginTop: 22, display: "inline-block", transform: "rotate(-4deg)", border: `8px solid ${brand.colors.accent}`, borderRadius: 14, padding: "4px 28px", fontSize: 72, color: brand.colors.accent }}>CANCELLED</div>
          <div style={{ fontSize: 40, marginTop: 18 }}>Pickup: phir bhi nikal gaya</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "Cancel, phir bhi ship", value: 25, unit: "", at: S.calc[0] + 4 },
            { label: "Har parcel ka kharcha", value: 150, op: "×", at: S.calc[0] + 24 },
            { label: "Itna gaya", value: 3750, at: at(14), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 660)}>
        <Card at={S.calc[0] + 30}>
          <div style={{ fontSize: 42 }}>₹150 = ₹70 jaana + ₹65 aana + ₹15 packing</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Pickup se pehle cancel check" highlight="cancel check" at={S.fix[0]} size={68} /></div>
      <div style={box(SAFE.top + 230)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7, paddingBottom: 10 }}>Label vs Shopify status · Example</div>
          <Parcel order="#1041" />
          <Parcel order="#1042" cancelled />
          <Parcel order="#1043" />
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="act" from={S.act[0]} to={S.act[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Cancel? Dono jagah karo" highlight="Dono jagah" at={S.act[0]} size={76} /></div>
      <div style={box(SAFE.top + 230)}>
        <Card at={S.act[0]}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Order #1042 · Example</div>
          <div style={{ fontSize: 52, marginTop: 10, color: GREEN }}>✓ Parcel alag rakho</div>
          <div style={{ fontSize: 52, marginTop: 10, color: GREEN }}>✓ Shopify: Cancelled</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 560)}>
        <Card at={at(32)}>
          <div style={{ fontSize: 46, color: GREEN }}>✓ Courier panel mein shipment bhi cancel</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={ASK_AT} bg={GREEN} color="#fff">
          <div style={{ fontSize: 44 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="Cancel request" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={GREEN} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: galat size, do baar shipping?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
