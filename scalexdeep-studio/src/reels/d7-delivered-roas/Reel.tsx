// Reel "d7-delivered-roas" for @scalexdeep: RTO Loss Diary Day 7. The numbers are a worked EXAMPLE (labelled on screen):
// all orders COD; ₹1,00,000 ads, ₹3,00,000 order value (3x), 30% RTO -> ₹2,10,000 delivered (2.1x), ₹30,000 of ads on RTO orders.
// Campaign A: 3.5x with 45% RTO = 1.9x. Campaign B: 3x with 20% RTO = 2.4x.
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine, Ledger } from "../../teardown";
import { useBrand } from "../../brand-context";
import { usePop } from "../../components/pop";
import { timing } from "../../timing";
import words from "../../../public/reels/d7-delivered-roas/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d7-delivered-roas/vo.wav";
const est = (n: number) => n * 0.41;
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.5, est(66) + 1);

const S = {
  hook: [0, at(11)],
  calc: [at(11), at(31)],
  fix: [at(31), at(38)],
  compare: [at(38), at(54)],
  end: [at(54), durationInFrames],
} as const;

const Card: React.FC<{ at: number; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div data-el="card" data-kind="content" style={{ ...style, background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "32px 40px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.2 }}>
      {children}
    </div>
  );
};

const Campaign: React.FC<{ name: string; shown: string; rto: string; real: string; at: number; realAt: number; good?: boolean }> = ({ name, shown, rto, real, at: from, realAt, good }) => {
  const b = useBrand();
  const reveal = usePop(realAt);
  return (
    <Card at={from}>
      <div style={{ fontSize: 48 }}>Campaign {name}</div>
      <div style={{ fontSize: 42, fontWeight: 600, marginTop: 6 }}>Ads Manager {shown} · RTO {rto}</div>
      <div style={{ ...reveal.style, transformOrigin: "left center", width: "fit-content", fontSize: 72,marginTop: 8, color: good ? b.colors.accent2 : b.colors.accent }}>Asli {real}</div>
    </Card>
  );
};

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(27)]}
    cuts={[S.calc[0], S.fix[0], S.compare[0], S.end[0]]}
    keywords={["COD", "ROAS", "3", "2.1", "30%", "RTO", "RTO,", "30,000", "3.5", "1.9.", "2.4.", "B", "15,", "25", "35"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(27)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 40)}><DiaryTag day={7} at={-10} /></div>
      <div style={box(SAFE.top + 180)}><HookLine text="ROAS 3x? Asli 2.1x" highlight="2.1x" at={-10} size={120} /></div>
      <div style={box(SAFE.top + 480)}><HookLine text="Shopify COD brands (Example)" at={-10} size={50} /></div>
      <div style={box(SAFE.top + 620)}>
        <Card at={-10}>
          <div style={{ fontSize: 46 }}>RTO orders par gaye ads</div>
          <div style={{ fontSize: 110, color: brand.colors.accent }}>₹30,000</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 20)}>
        <Ledger
          title="Example: sab orders COD"
          at={S.calc[0]}
          rows={[
            { label: "Ads kharch", value: 100000, at: at(12) },
            { label: "Order value (3x)", value: 300000, at: at(16) },
            { label: "RTO 30% wapas", value: 90000, op: "−", at: at(20) },
            { label: "Delivered value", value: 210000, op: "=", at: at(23) },
            { label: "Asli ROAS", value: 2.1, unit: "x", at: at(25) },
            { label: "RTO par ads (30%)", value: 30000, at: at(27), total: "loss" },
          ]}
        />
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 60)}><HookLine text="FIX: Delivered ROAS" highlight="Delivered ROAS" at={S.fix[0]} size={88} /></div>
      <div style={box(SAFE.top + 340)}>
        <Card at={at(33)}>
          <div style={{ fontSize: 62 }}>Delivered order value<br />÷ Ads kharch</div>
        </Card>
      </div>
      <div style={box(SAFE.top + 650)}><HookLine text="Har campaign ka alag. 2–3 hafte purane orders lo." at={at(35)} size={52} /></div>
    </SceneBlock>
    <SceneBlock name="compare" from={S.compare[0]} to={S.compare[1]}>
      <div style={box(SAFE.top + 10)}><HookLine text="Example: kaunsa campaign accha?" at={S.compare[0]} size={50} /></div>
      <div style={box(SAFE.top + 110)}><Campaign name="A" shown="3.5x" rto="45%" real="1.9x" at={S.compare[0]} realAt={at(43)} /></div>
      <div style={box(SAFE.top + 430)}><Campaign name="B" shown="3x" rto="20%" real="2.4x" at={at(44)} realAt={at(49)} good /></div>
      <div style={box(SAFE.top + 760)}>
        <Card at={at(50)} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 56, textAlign: "center" }}>Budget → Campaign B</div>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text="Tumhara RTO kitna hai: 15%, 25% ya 35%+?" highlight="RTO" at={S.end[0]} size={76} /></div>
      <div style={box(SAFE.top + 420)}>
        <Card at={S.end[0] + 10} bg={brand.colors.accent2} color="#fff">
          <div style={{ fontSize: 52 }}>Day 8 kal · Follow @scalexdeep</div>
        </Card>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
