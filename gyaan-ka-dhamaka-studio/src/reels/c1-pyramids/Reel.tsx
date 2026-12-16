// 5-Second Challenge #1: which country has the most pyramids? (Sudan.) Cartoon story version.
// Word indices from projects/c1-pyramids/captions.txt, timed from the voice (synced 2026-11-13; silence 13.44-19.00 s).
//  0 Pyramids  5 Egypt  7 Ruko  8 Paanch  12 Duniya  21 A  23 B  25 C  27 Comment  30 Time shuru  [5 s]
// 32 Jawab  34 B  35 Sudan  36 Egypt nahi  38 Sudan mein  40 do sau  46 Egypt  48 lagbhag dugne  50 Zyaadatar  51 Meroe
// 56 Patle  57 nukile  62 chhote  63 Ye  64 Kush  68 kabrein  70 Aur twist  72 Kush  79 pharaoh  82 Sahi  84 Comment  87 dhamaka  92 bhejo  95 Egypt
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { useBrand } from "../../brand-context";
import { BigNumber, EndCard, SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark, RayBurst } from "../../motion";
import { Desert, DoubleCrown, NameTag, Person, Pyramid, PyramidField, ThoughtCloud, type PyramidKind } from "../../characters";
import { CommentBanner, Countdown, CountdownTicks, LETTERS, PuzzleReelShell, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c1-pyramids/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c1-pyramids/vo.wav";
const PAUSE_AFTER = 31;
const est = (n: number) => n * 0.43 + (n > PAUSE_AFTER ? 5.5 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.9, est(95) + 1.4);
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.3);

const S = {
  hook: [0, at(12)],
  question: [at(12), at(27)],
  countdown: [at(27), at(32)],
  reveal: [at(32), at(38)],
  desert: [at(38), at(50)],
  meroe: [at(50), at(63)],
  tombs: [at(63), at(70)],
  twist: [at(70), at(82)],
  end: [at(82), durationInFrames],
} as const;

const HITS = [at(7), at(35), at(49), at(79)];

const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

// ---------- the three country cards (A, B, C) ----------
const COUNTRIES: { name: string; kind: PyramidKind; word: number; cx: number }[] = [
  { name: "Egypt", kind: "egypt", word: 21, cx: 205 },
  { name: "Sudan", kind: "meroe", word: 23, cx: 510 },
  { name: "Mexico", kind: "mexico", word: 25, cx: 815 },
];
const CARD = { top: 720, width: 270 };

const CountryCard: React.FC<{ i: number; reveal: boolean }> = ({ i, reveal }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const c = COUNTRIES[i];
  const pop = usePop(at(c.word));
  const lit = reveal && frame >= at(34);
  const right = c.name === "Sudan";
  return (
    <div
      data-el="card"
      data-kind="content"
      style={{
        ...pop.style,
        position: "absolute",
        left: c.cx - CARD.width / 2,
        top: CARD.top,
        width: CARD.width,
        padding: "22px 18px 24px",
        borderRadius: b.radius,
        background: lit && right ? b.colors.accent : b.colors.surface,
        color: lit && right ? b.colors.surface : b.colors.text,
        boxShadow: lit && right ? `0 0 50px ${b.colors.gold}` : b.boxShadow,
        opacity: Number(pop.style.opacity ?? 1) * (lit && !right ? 0.4 : 1),
        fontFamily: b.fontFamily,
        textAlign: "center",
      }}
    >
      <div style={{ width: 64, height: 64, margin: "0 auto", borderRadius: 99, background: lit && right ? b.colors.surface : b.colors.accent, color: lit && right ? b.colors.accent : b.colors.surface, fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{LETTERS[i]}</div>
      <div style={{ height: 170, display: "flex", alignItems: "flex-end", justifyContent: "center", marginTop: 10 }}>
        <Pyramid kind={c.kind} width={c.kind === "meroe" ? 110 : 190} at={at(c.word) + 4} />
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, marginTop: 12 }}>{c.name}</div>
    </div>
  );
};

const Cards: React.FC<{ reveal?: boolean }> = ({ reveal = false }) => (
  <>
    {COUNTRIES.map((_, i) => (
      <CountryCard key={i} i={i} reveal={reveal} />
    ))}
  </>
);

// ---------- the Kushite king, and where the crown lands ----------
const KING = { size: 500, left: 540 - (500 * 200) / 330 / 2, top: 760 };
const ks = KING.size / 330;
const CROWN = { size: 170, left: KING.left + 100 * ks - 85, top: KING.top + 76 * ks - 212 };

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={at(2)} volume={0.3} />
    <Sfx name="boom" at={at(7)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(21)} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="clang" at={at(27)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(35)} />
    <Sfx name="clang" at={at(36)} volume={0.45} />
    <Sfx name="whoosh" at={S.desert[0]} />
    <Sfx name="dhol" at={at(40)} />
    <Sfx name="riser" at={at(46)} volume={0.3} />
    <Sfx name="boom" at={at(49)} volume={0.7} />
    <Sfx name="whoosh" at={S.meroe[0]} />
    <Sfx name="dhol" at={at(56)} />
    <Sfx name="dhol" at={at(57)} />
    <Sfx name="dhol" at={at(62)} />
    <Sfx name="whoosh" at={S.tombs[0]} />
    <Sfx name="whoosh" at={S.twist[0]} />
    <Sfx name="riser" at={at(75)} volume={0.35} />
    <Sfx name="boom" at={at(79)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(92)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={HITS}
    cuts={[S.question[0], S.desert[0], S.meroe[0], S.twist[0], S.end[0]]}
    keywords={["Egypt", "Ruko!", "pyramids", "Sudan!", "nahi!", "sau", "dugne!", "Meroe", "Kush", "twist?", "pharaoh", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    {/* ---------- characters and backdrops (no scene names) ---------- */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 300, top: 360 }}>
        <ThoughtCloud at={-20} width={600} height={400} popAt={at(7)}>
          <Pyramid kind="egypt" width={170} at={-20} />
          <Pyramid kind="egypt" width={230} at={-16} />
          <Pyramid kind="egypt" width={140} at={-12} />
        </ThoughtCloud>
      </div>
      <div style={{ position: "absolute", left: 60, top: 770 }}>
        <Person who="gyaanu" size={460} at={-30} talk={[[0, at(12)]]} raiseAt={at(7)} />
      </div>
      {useCurrentFrame() >= at(7) ? <RayBurst at={at(7)} x={560} y={560} /> : null}
    </Between>

    <Between from={S.reveal[0]} to={S.reveal[1]}>
      {useCurrentFrame() >= at(34) ? <RayBurst at={at(34)} x={510} y={CARD.top + 170} /> : null}
      {useCurrentFrame() >= at(36) ? (
        <div aria-hidden style={{ position: "absolute", left: 205 - 90, top: CARD.top + 80, zIndex: 5 }}>
          <DrawMark kind="cross" at={at(36)} size={180} />
        </div>
      ) : null}
    </Between>

    <Between from={S.desert[0]} to={S.end[0]}>
      <Desert top={640} height={860} at={S.desert[0]} />
    </Between>
    <Between from={S.desert[0]} to={S.desert[1]}>
      <PyramidField from={at(38)} to={at(46)} baseY={1240} count={18} />
    </Between>
    <Between from={S.meroe[0]} to={S.tombs[1]}>
      <div style={{ position: "absolute", left: 90, top: 1250 - 285 }}>
        <Pyramid kind="egypt" width={460} at={S.meroe[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 1250 - 162 }}>
        <Pyramid kind="meroe" width={120} at={at(51)} />
      </div>
    </Between>
    <Between from={S.tombs[0]} to={S.tombs[1]}>
      <div style={{ position: "absolute", left: 600, top: 760 }}>
        <Person who="kushking" size={420} at={at(64)} />
      </div>
    </Between>
    <Between from={S.twist[0]} to={S.twist[1]}>
      <div style={{ position: "absolute", left: KING.left, top: KING.top }}>
        <Person who="kushking" size={KING.size} at={S.twist[0] - 30} />
      </div>
      <div style={{ position: "absolute", left: CROWN.left, top: CROWN.top }}>
        <DoubleCrown at={at(76)} size={CROWN.size} drop={420} />
      </div>
      {useCurrentFrame() >= at(79) ? <RayBurst at={at(79)} x={540} y={KING.top + 120} /> : null}
    </Between>
    <Between from={S.end[0]} to={durationInFrames}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="gyaanu" size={380} at={S.end[0] + 6} raiseAt={at(92)} talk={[[S.end[0], durationInFrames]]} />
      </div>
    </Between>

    {/* ---------- scenes with text ---------- */}
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Pyramids = Egypt?" highlight="Egypt?" at={-10} size={110} showHandle={false} />
      </div>
      {useCurrentFrame() >= at(7) ? (
        <>
          <div style={box(420)}>
            <Title text="RUKO!" highlight="RUKO!" at={at(7)} size={200} showHandle={false} />
          </div>
          <div style={{ position: "absolute", left: 420, top: 700 }}>
            <Sticker text="5 second mein batao!" at={at(8)} rotate={-4} />
          </div>
        </>
      ) : null}
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #1" question="Duniya mein sabse zyaada pyramids kis desh mein hain?" at={S.question[0]} size={60} />
        </div>
        <Cards reveal={name === "reveal"} />
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 540 - 85, top: 548 }}>
        <Countdown at={COUNT_AT - 6} size={170} />
      </div>
      <div style={box(CARD.top + 400)}>
        <CommentBanner at={at(27)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(CARD.top + 410)}>
        <Title text="Egypt nahi!" highlight="nahi!" at={at(36)} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="desert" from={S.desert[0]} to={S.desert[1]}>
      <div style={box(SAFE.top + 10)}>
        <BigNumber to={200} suffix="+" at={at(40)} label="pyramids, Sudan mein" size={190} />
      </div>
      <div style={{ position: "absolute", left: 70, top: 560 }}>
        <Sticker text="Egypt mein sirf 100–140" at={at(46)} rotate={-3} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 640 }}>
        <Sticker text="Lagbhag DUGNE!" at={at(48)} rotate={4} />
      </div>
    </SceneBlock>

    <SceneBlock name="meroe" from={S.meroe[0]} to={S.meroe[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Meroë, Sudan" highlight="Meroë," at={S.meroe[0] + 2} size={110} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 440 }}>
        <Sticker text="Patle" at={at(56)} rotate={-4} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 540 }}>
        <Sticker text="Nukile" at={at(57)} rotate={3} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 640 }}>
        <Sticker text="Chhote" at={at(62)} rotate={-2} />
      </div>
      <div style={{ position: "absolute", left: 210, top: 1248 }}>
        <NameTag name="Egypt" at={S.meroe[0] + 6} />
      </div>
      <div style={{ position: "absolute", left: 690, top: 1248 }}>
        <NameTag name="Meroë" at={at(51)} tone="accent" />
      </div>
    </SceneBlock>

    <SceneBlock name="tombs" from={S.tombs[0]} to={S.tombs[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Kush ke rajaon ki kabrein" highlight="Kush" at={S.tombs[0] + 2} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 210, top: 1248 }}>
        <NameTag name="Egypt" at={S.tombs[0] - 30} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 1248 }}>
        <NameTag name="Kush ka raja" at={at(64)} tone="accent" />
      </div>
    </SceneBlock>

    <SceneBlock name="twist" from={S.twist[0]} to={S.twist[1]}>
      <div style={box(SAFE.top + 10)}>
        <Sticker text="TWIST!" at={at(71)} rotate={-4} style={{ width: "fit-content" }} />
      </div>
      <div style={box(SAFE.top + 100)}>
        <Title text="Kush ke raja = Egypt ke pharaoh!" highlight="pharaoh!" at={at(72)} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1248, transform: "translateX(-50%)" }}>
        <NameTag name="25th dynasty · ~744–656 BCE" at={at(79)} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="DHAMAKA" lead="Sahi tha?" sub="Us dost ko bhejo jo bolega Egypt" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name="Egypt bolne wala dost" at={at(92)} tone="accent" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
