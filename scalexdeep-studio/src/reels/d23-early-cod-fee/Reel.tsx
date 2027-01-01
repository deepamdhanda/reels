// Reel "d23-early-cod-fee" for @scalexdeep: RTO Loss Diary Day 23 (myth vs data, cream receipt look). The rupee numbers are a worked EXAMPLE (marked on screen):
// ₹5 lakh COD a month: 0.99% = ₹4,950 (₹59,400 a year), 0.49% = ₹2,450 (₹29,400 a year), gap ₹30,000 a year.
// Rates: Shiprocket "Introducing Early COD" blog (see projects/d23-early-cod-fee/script.md).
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
import words from "../../../public/reels/d23-early-cod-fee/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d23-early-cod-fee/vo.wav";
const at = (n: number) => t.at(n, n * 0.5);
export const durationInFrames = t.duration(0.7, 22);

const cream: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#FFF3D1", bg2: "#FFD681", onBg: "#231505", text: "#231505", accent: "#D7261E" },
};

const S = {
  hook: [0, at(9)],
  calc: [at(9), at(18)],
  fix: [at(18), at(35)],
  end: [at(35), durationInFrames],
} as const;
const ASK_AT = at(20); // about second 12: the question shows and stays
const QUESTION = "Early COD lete ho? Kaunsa plan: 2, 3 ya 4 din?";
const GREEN = "#00724F";

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "26px 36px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};

/** One option on the plan picker: a radio dot, the payout day and the fee. */
const Plan: React.FC<{ days: string; fee: string; on?: boolean }> = ({ days, fee, on }) => {
  const b = useBrand();
  const color = on ? b.colors.accent : `${b.colors.text}55`;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, border: `6px solid ${color}`, borderRadius: 20, padding: "14px 26px", marginTop: 18 }}>
      <div style={{ width: 44, height: 44, borderRadius: 22, border: `6px solid ${color}`, background: on ? b.colors.accent : "transparent" }} />
      <div style={{ flex: 1, fontSize: 48 }}>{days}</div>
      <div style={{ fontSize: 60, color: on ? b.colors.accent : b.colors.text }}>{fee}</div>
    </div>
  );
};

/** One year of fees as a bar, so the gap is visible at a glance. */
const Bar: React.FC<{ label: string; value: string; width: number; color: string }> = ({ label, value, width, color }) => (
  <div style={{ marginTop: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 44 }}>
      <span>{label}</span>
      <span style={{ color }}>{value}</span>
    </div>
    <div style={{ width: `${width}%`, height: 40, borderRadius: 12, background: color, marginTop: 6 }} />
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = cream, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(17)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "0.99%", "₹59,400.", "₹4,950.", "₹2,450.", "Fix:", "₹30,000"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(17)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={23} at={-10} /></div>
      <div style={box(SAFE.top + 140)}>
        <Card at={-10}>
          <div style={{ fontSize: 38 }}>Early COD plan chuno</div>
          <Plan days="Delivery + 2 din" fee="0.99%" on />
          <Plan days="Delivery + 3 din" fee="0.69%" />
          <Plan days="Delivery + 4 din" fee="0.49%" />
          <div style={{ fontSize: 30, opacity: 0.65, marginTop: 14 }}>Shiprocket blog ke rates, GST incl.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 735)}><HookLine text="0.99% chhoti fee? Saal ke ₹59,400" highlight="₹59,400" at={-10} size={86} /></div>
      <div style={box(SAFE.top + 975)}>
        <Card at={-10}>
          <div style={{ fontSize: 40 }}>Example: ₹5 lakh COD har mahine</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 2 din wala plan"
          at={S.calc[0]}
          rows={[
            { label: "Mahine ka COD", value: 500000, at: S.calc[0] + 2 },
            { label: "Fee", value: "0.99%", op: "×", at: at(13) },
            { label: "Har mahine fee", value: 4950, at: at(17), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 680)}>
        <Card at={at(17) + 18}>
          <div style={{ fontSize: 50, textAlign: "center" }}>× 12 mahine = ₹59,400</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={S.fix[0]}>
          <div style={{ fontSize: 40 }}>Saal ki fee · Example</div>
          <Bar label="2 din wala" value="₹59,400" width={100} color={brand.colors.accent} />
          <Bar label="4 din wala" value="₹29,400" width={49.5} color={GREEN} />
          <div style={{ fontSize: 32, opacity: 0.65, marginTop: 14 }}>4 din: ₹2,450 har mahine</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 520)}>
        <Card at={at(22)}>
          <div style={{ fontSize: 46, color: GREEN }}>✓ Jaldi zaroori nahi? 4 din wala lo</div>
          <div style={{ fontSize: 44, marginTop: 10 }}>₹30,000 saal ke bache</div>
          <div style={{ fontSize: 32, opacity: 0.65, marginTop: 10 }}>Rate badal sakte hain. Apna rate card dekho.</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 850)}>
        <Card at={ASK_AT} bg={GREEN} color="#fff">
          <div style={{ fontSize: 44 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="Kaunsa plan" at={S.end[0]} size={80} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={GREEN} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: prepaid refund pe gateway fee?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
