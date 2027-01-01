// Reel "d22-wrong-zone" for @scalexdeep: RTO Loss Diary Day 22 (proof teardown, plum look). The numbers are a worked EXAMPLE (marked on screen):
// 150 same-state parcels billed Zone D (₹72) instead of Zone B (₹48): 150 × ₹24 = ₹3,600.
// Zone definitions: Shiprocket support article (see projects/d22-wrong-zone/script.md).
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
const at = (n: number) => t.at(n, n * 0.5);
export const durationInFrames = t.duration(0.7, 21);

const plum: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#1A0B24", bg2: "#54205F", accent: "#FF4D42" },
};

const S = {
  hook: [0, at(7)],
  calc: [at(7), at(14)],
  fix: [at(14), at(31)],
  end: [at(31), durationInFrames],
} as const;
const ASK_AT = at(23); // about second 12: the question shows and stays
const QUESTION = "Courier bill ka zone aakhri baar kab check kiya?";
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

/** One end of the route: a map dot with the city and what it is. */
const Stop: React.FC<{ city: string; role: string }> = ({ city, role }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ width: 44, height: 44, borderRadius: 22, background: GREEN, margin: "0 auto" }} />
    <div style={{ fontSize: 60, marginTop: 8 }}>{city}</div>
    <div style={{ fontSize: 32, opacity: 0.65 }}>{role}</div>
  </div>
);

/** One line of the courier bill with the zone check result. */
const Row: React.FC<{ awb: string; zone: string; price: string; color?: string }> = ({ awb, zone, price, color }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 20, fontSize: 46, padding: "16px 0", borderTop: "2px dashed #0B122033", color }}>
    <span>{awb}</span>
    <span style={{ whiteSpace: "nowrap" }}>{zone}</span>
    <span style={{ whiteSpace: "nowrap" }}>{price}</span>
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = plum, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(12)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["India", "₹3,600", "Fix:", "pincode", "zone", "AWB", "dispute", "COD"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(12)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={22} at={-10} /></div>
      <div style={box(SAFE.top + 140)}><HookLine text="Same state, bill poore India ka? ₹3,600 zyada" highlight="₹3,600" at={-10} size={84} /></div>
      <div style={box(SAFE.top + 520)}>
        <Card at={-10}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Courier bill, 1 parcel · Example</div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginTop: 20 }}>
            <Stop city="Jaipur" role="pickup" />
            <div style={{ flex: 1, borderTop: `8px dashed ${GREEN}`, marginTop: 18, textAlign: "center", fontSize: 36, paddingTop: 8 }}>Rajasthan hi</div>
            <Stop city="Kota" role="delivery" />
          </div>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <div style={{ display: "inline-block", transform: "rotate(-4deg)", border: `8px solid ${brand.colors.accent}`, borderRadius: 14, padding: "2px 26px", fontSize: 60, color: brand.colors.accent }}>Billed: Zone D</div>
          </div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "Zone D wale parcel", value: 150, unit: "", at: S.calc[0] + 2 },
            { label: "Har parcel pe extra", value: 24, op: "×", at: S.calc[0] + 14 },
            { label: "Zyada diya", value: 3600, at: at(12), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 660)}>
        <Card at={S.calc[0] + 18}>
          <div style={{ fontSize: 44 }}>₹24 = Zone D ₹72 − Zone B ₹48</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Bill ka har zone milao" highlight="zone milao" at={S.fix[0]} size={80} /></div>
      <div style={box(SAFE.top + 180)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 34, opacity: 0.7, paddingBottom: 10 }}>Courier bill vs pincode · Example</div>
          <Row awb="AWB 301" zone="Zone B ✓" price="₹48" color={GREEN} />
          <Row awb="AWB 302" zone="Zone D ✗" price="₹72" color={brand.colors.accent} />
        </Card>
      </div>
      <div style={box(SAFE.top + 510)}>
        <Card at={at(18)}>
          <div style={{ fontSize: 44, color: GREEN }}>✓ AWB + dono pincode ke saath dispute</div>
          <div style={{ fontSize: 34, opacity: 0.7, marginTop: 10 }}>Shiprocket support: same state = Zone B. Apne courier ka rate card check karo.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 830)}>
        <Card at={ASK_AT} bg={GREEN} color="#fff">
          <div style={{ fontSize: 44 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="zone" at={S.end[0]} size={80} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={GREEN} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: early COD ki fee kitni?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
