// Reel "d19-cod-advance" for @scalexdeep: RTO Loss Diary Day 19 (myth vs data, plum look).
// COD RTO by order value: Shipway analysis quoted by Amazon Shipping India blog (see projects/d19-cod-advance/script.md).
// The checkout rule is a made-up EXAMPLE, marked on screen.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand, type Brand } from "../../brand";
import { useBrand } from "../../brand-context";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { usePop } from "../../components/pop";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d19-cod-advance/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d19-cod-advance/vo.wav";
const at = (n: number) => t.at(n, n * 0.39);
export const durationInFrames = t.duration(0.7, 21);

const plum: Brand = {
  ...myBrand,
  colors: { ...myBrand.colors, bg: "#24103A", bg2: "#5A2A6E", accent: "#FF4D4D" },
};

const S = {
  hook: [0, at(7)],
  data: [at(7), at(20)],
  fix: [at(20), at(41)],
  end: [at(41), durationInFrames],
} as const;
const ASK_AT = at(32); // about second 12: the question shows and stays
const QUESTION = "COD advance lete ho: har order pe, sirf mehenge pe, ya kabhi nahi?";

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "26px 36px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};

/** One price band as a bar; the length is the RTO percent and grows from `at`. */
const Bar: React.FC<{ label: string; pct: number; color: string; at: number }> = ({ label, pct, color, at: from }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - from, [0, 14], [0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ marginTop: 26 }}>
      <div style={{ fontSize: 44 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 8 }}>
        <div style={{ width: pct * 20 * p, height: 66, borderRadius: 14, background: color }} />
        <div style={{ fontSize: 80, color }}>{pct}%</div>
      </div>
    </div>
  );
};

const Band: React.FC<{ price: string }> = ({ price }) => (
  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 48, padding: "18px 0", borderTop: "2px dashed #0B122033" }}>
    <span>{price}</span>
    <span style={{ whiteSpace: "nowrap" }}>RTO ___%</span>
  </div>
);

export const Reel: React.FC<ReelProps> = ({ brand = plum, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(16)]}
    cuts={[S.data[0], S.fix[0], S.end[0]]}
    keywords={["COD", "500", "1,000", "RTO", "28%,", "24%.", "Fix:", "band", "Advance", "cancel,", "ship?"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(16)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={19} at={-10} /></div>
      <div style={box(SAFE.top + 140)}><HookLine text="COD advance sirf mehenge order pe?" highlight="sirf mehenge" at={-10} size={96} /></div>
      <div style={box(SAFE.top + 450)}>
        <Card at={-10}>
          <div style={{ fontSize: 34, opacity: 0.7 }}>Checkout rule · Example</div>
          <div style={{ fontSize: 50, marginTop: 8 }}>₹1,000 se upar: advance ON</div>
          <div style={{ fontSize: 50, marginTop: 6, color: brand.colors.accent }}>₹500–1,000: advance OFF</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 780)}>
        <Card at={-10} bg={brand.colors.accent} color="#fff">
          <div style={{ fontSize: 52 }}>COD RTO: 28% vs 24%. Kaunsa kiska?</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="data" from={S.data[0]} to={S.data[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Data: beech wale order zyada wapas" highlight="zyada wapas" at={S.data[0]} size={76} /></div>
      <div style={box(SAFE.top + 260)}>
        <Card at={S.data[0]}>
          <div style={{ fontSize: 38, opacity: 0.7 }}>COD RTO by order value</div>
          <Bar label="₹500–1,000" pct={28} color={brand.colors.accent} at={at(9)} />
          <Bar label="₹1,000 se upar" pct={24} color="#5A2A6E" at={at(17)} />
          <div style={{ fontSize: 30, marginTop: 24, opacity: 0.7 }}>Source: Shipway analysis, Amazon Shipping blog. Tumhara data alag ho sakta hai.</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 30)}><HookLine text="Rule andaaze se nahi, band ke RTO se" highlight="band ke RTO" at={S.fix[0]} size={72} /></div>
      <div style={box(SAFE.top + 240)}>
        <Card at={S.fix[0]}>
          <Band price="₹500 se kam" />
          <Band price="₹500–1,000" />
          <Band price="₹1,000 se upar" />
          <div style={{ fontSize: 34, marginTop: 14, opacity: 0.7 }}>RTO % = RTO orders ÷ shipped orders</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 710)}>
        <Card at={at(34)}>
          <div style={{ fontSize: 44, color: "#00875F" }}>✓ Advance test: sabse zyada RTO wale band pe</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 900)}>
        <Card at={ASK_AT} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 42 }}>{QUESTION}</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="COD advance" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 540)}>
        <Card at={S.end[0] + 6} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: order cancel, phir bhi ship?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
