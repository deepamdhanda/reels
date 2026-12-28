// Reel "d18-fake-attempt" for @scalexdeep: RTO Loss Diary Day 18 (proof teardown, Ledger Day look). The numbers are a worked EXAMPLE (marked on screen):
// 50 "Customer unavailable" RTO orders × ₹140 (₹65 + ₹65 + ₹10) = ₹7,000.
// Fake delivery attempt: Shiprocket blog (see projects/d18-fake-attempt/script.md).
import React from "react";
import { useBrand } from "../../brand-context";
import { SceneBlock, Sfx, type ReelProps } from "../../components";
import { usePop } from "../../components/pop";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { ledgerDay } from "../../presets";
import { PuzzleReelShell } from "../../puzzle";
import { DiaryTag, HookLine, Ledger } from "../../teardown";
import { timing } from "../../timing";
import words from "../../../public/reels/d18-fake-attempt/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d18-fake-attempt/vo.wav";
const at = (n: number) => t.at(n, n * 0.36);
export const durationInFrames = t.duration(0.7, 21);

const S = {
  hook: [0, at(10)],
  calc: [at(10), at(23)],
  fix: [at(23), at(45)],
  end: [at(45), durationInFrames],
} as const;
const ASK_AT = at(35); // about second 12.5: the question shows and stays
const QUESTION = "Delivery miss pe customer se poochte ho: har baar, kabhi kabhi, ya kabhi nahi?";

/** One block on screen: a status card or a chat bubble (side "right" = the seller's message). */
const Bubble: React.FC<{ at: number; side?: "left" | "right" | "full"; bg?: string; color?: string; children: React.ReactNode }> = ({ at: from, side = "full", bg, color, children }) => {
  const b = useBrand();
  const { style } = usePop(from);
  return (
    <div style={{ display: "flex", justifyContent: side === "right" ? "flex-end" : "flex-start" }}>
      <div data-el="card" data-kind="content" style={{ ...style, width: side === "full" ? "100%" : "84%", boxSizing: "border-box", background: bg ?? b.colors.surface, color: color ?? b.colors.text, borderRadius: b.radius, boxShadow: b.boxShadow, padding: "24px 36px", fontFamily: b.fontFamily, fontWeight: 800, lineHeight: 1.25 }}>
        {children}
      </div>
    </div>
  );
};

const small: React.CSSProperties = { fontSize: 34, opacity: 0.7 };
const CHAT_GREEN = "#D9FDD3";

export const Reel: React.FC<ReelProps> = ({ brand = ledgerDay, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(15)]}
    cuts={[S.calc[0], S.fix[0], S.end[0]]}
    keywords={["COD", "RTO?", "50", "₹7,000", "Fix:", "WhatsApp", "Screenshot", "re-attempt", "fake", "attempt"]}
    sounds={
      <>
        <Sfx name="boom" at={5} />
        <Sfx name="boom" at={at(15)} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 30)}><DiaryTag day={18} at={-10} /></div>
      <div style={box(SAFE.top + 140)}><HookLine text="Ghar pe tha, phir bhi RTO? ₹7,000 gaye" highlight="₹7,000" at={-10} size={92} /></div>
      <div style={box(SAFE.top + 500)}>
        <Bubble at={-10}>
          <div style={small}>Tracking · Example</div>
          <div style={{ fontSize: 46, color: ledgerDay.colors.accent }}>Attempted: Customer unavailable ✗</div>
        </Bubble>
      </div>
      <div style={box(SAFE.top + 710)}>
        <Bubble at={-10} side="left" bg={CHAT_GREEN}>
          <div style={small}>Customer · WhatsApp</div>
          <div style={{ fontSize: 46 }}>“Main ghar pe hi tha. Koi call nahi aaya.”</div>
        </Bubble>
      </div>
    </SceneBlock>
    <SceneBlock name="calc" from={S.calc[0]} to={S.calc[1]}>
      <div style={box(SAFE.top + 40)}>
        <Ledger
          title="Example: 1 mahina"
          at={S.calc[0]}
          rows={[
            { label: "“Unavailable” RTO", value: 50, unit: "", at: S.calc[0] + 4 },
            { label: "Har RTO ka kharcha", value: 140, op: "×", at: at(13) },
            { label: "Itna gaya", value: 7000, at: at(15), total: "loss" },
          ]}
        />
      </div>
      <div style={box(SAFE.top + 640)}>
        <Bubble at={at(17)}>
          <div style={{ fontSize: 40 }}>₹140 = ₹65 aana + ₹65 jaana + ₹10 packing</div>
          <div style={{ ...small, marginTop: 10 }}>Har “unavailable” fake nahi hota. Poochna padta hai.</div>
        </Bubble>
      </div>
    </SceneBlock>
    <SceneBlock name="fix" from={S.fix[0]} to={S.fix[1]}>
      <div style={box(SAFE.top + 20)}><HookLine text="Usi din customer se poochho" highlight="Usi din" at={S.fix[0]} size={60} /></div>
      <div style={box(SAFE.top + 140)}>
        <Bubble at={S.fix[0] + 8} side="right" bg={CHAT_GREEN}>
          <div style={{ fontSize: 46 }}>“Kya aap ghar pe the?”</div>
        </Bubble>
      </div>
      <div style={box(SAFE.top + 285)}>
        <Bubble at={at(33)} side="left">
          <div style={{ fontSize: 46 }}>“Haan”</div>
        </Bubble>
      </div>
      <div style={box(SAFE.top + 440)}>
        <Bubble at={at(35)}>
          <div style={{ fontSize: 44, color: ledgerDay.colors.accent2 }}>✓ Screenshot + re-attempt request</div>
          <div style={{ fontSize: 44, color: ledgerDay.colors.accent2, marginTop: 8 }}>✓ Fake attempt report</div>
          <div style={{ ...small, fontSize: 30, marginTop: 10 }}>Shiprocket blog: buyer se feedback lo. Process partner wise alag.</div>
        </Bubble>
      </div>
      <div style={box(SAFE.top + 760)}>
        <Bubble at={ASK_AT} bg={ledgerDay.colors.accent2} color="#fff">
          <div style={{ fontSize: 42 }}>{QUESTION}</div>
        </Bubble>
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 40)}><HookLine text={QUESTION} highlight="customer se poochte ho" at={S.end[0]} size={72} /></div>
      <div style={box(SAFE.top + 560)}>
        <Bubble at={S.end[0] + 6} bg={ledgerDay.colors.accent2} color="#fff">
          <div style={{ fontSize: 48 }}>Kal: mehenge COD order pe advance lein?</div>
          <div style={{ fontSize: 40, marginTop: 14 }}>Roz ek D2C leak · Follow @scalexdeep</div>
        </Bubble>
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
