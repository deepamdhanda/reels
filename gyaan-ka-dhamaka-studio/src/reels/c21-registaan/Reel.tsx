// 5-Second Challenge #21 (A/B/C, geography GK): Duniya ka sabse bada registaan kaunsa hai?
// A) Sahara B) Gobi C) Antarctica. (Answer HELD BACK for c22.) Also gives c20's answer (B, jhooth) right after the hook.
// Timed from the voice (synced 2026-12-11, 99% matched; silence 42.27-47.74 s; words 93-99 and 128-130 re-timed by
// hand from measured speech segments; sentence starts snapped). Key words:
//  0 Duniya 2 sabse 4 registaan 5 kaunsa 7 Sirf 9 percent 18 Paanch 21 batao! 22 Pehle, 23 kal 25 jawab: 26 B,
// 27 jhooth! 28 Shutarmurg 31 sir 32 nahi 34 Khatra 37 zameen 39 lait 42 gardan 45 seedhi. 46 Door 51 ret
// 54 Sahi 57 shukriya! 58 Ab 61 sawaal. 62 Registaan 69 ret, 70 garmi 72 oont! 73 Par 74 hint 76 registaan
// 79 garmi 80 nahi. 81 Registaan 84 baarish 86 kam 88 Toh 90 sabse 93 kaunsa? 94 A: 95 Sahara! 96 B: 97 Gobi!
// 98 C: 99 Antarctica! 100 Comment 107 Time 108 shuru! [5 s] 109 Jawab? 110 Kal 114 Us 115 dost 117 bhejo
// 121 registaan 123 sirf 124 ret! 125 Aapka 127 Jawab 128 kal! 129 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { useBrand } from "../../brand-context";
import { Camel, Desert, IceLand, NameTag, Ostrich, Penguin, Person, RainCloud, SunDunes, Thermometer } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c21-registaan/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c21-registaan/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 57);
const COUNT_AT = t.end(108);

const S = {
  hook: [0, at(7)],
  dare: [at(7), at(22)],
  kal: [at(22), at(28)],
  kalwhy: [at(28), at(46)],
  kaldoor: [at(46), at(58)],
  story: [at(58), at(73)],
  hint: [at(73), t.end(87) + 6],
  question: [t.end(87) + 6, t.end(93) + 6],
  options: [t.end(93) + 6, at(100)],
  countdown: [at(100), at(109)],
  held: [at(109), at(125)],
  end: [at(125), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "SAHARA", icon: <SunDunes size={170} />, at: at(94) },
  { label: "GOBI", icon: <Camel size={130} humps={2} />, at: at(96) },
  { label: "ANTARCTICA", icon: <Penguin size={160} />, at: at(98), labelSize: 38 },
];

const QUESTION = "Duniya ka sabse bada registaan kaunsa?";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (from: number, to: number, a: number, z: number) => (f: number) => interpolate(f, [from, to], [a, z], clamp);

// One desert layout for the desert scenes: dunes from y 640 to 1400, ground line about y 1170.
const DESERT_TOP = 640;
const DESERT_H = 760;
const BIRD = 420;
const BIRD_TOP = 1180 - BIRD;
const CAMEL = 300;
const CAMEL_TOP = 1185 - CAMEL;

/** A camel walking across the desert; `x` is a function of the frame. */
const CamelWalk: React.FC<{ from: number; x: (f: number) => number; walkUntil?: number }> = ({ from, x, walkUntil }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Desert top={DESERT_TOP} height={DESERT_H} at={from - 8} />
      <div style={{ position: "absolute", left: x(frame), top: CAMEL_TOP }}>
        <Camel size={CAMEL} walk={walkUntil === undefined || frame < walkUntil} />
      </div>
    </>
  );
};

/** Yesterday's answer: the ostrich stands, gets alarmed, then lies flat with its neck on the ground. */
const OstrichFlat: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Desert top={DESERT_TOP} height={DESERT_H} at={from - 8} />
      <div style={{ position: "absolute", left: 250, top: BIRD_TOP }}>
        <Ostrich size={BIRD} alarm={frame >= at(34)} lie={ramp(at(37), at(40), 0, 1)(frame)} />
      </div>
    </>
  );
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(4)} volume={0.5} />
    <Sfx name="boom" at={at(9)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(27)} volume={0.8} />
    <Sfx name="dhol" at={at(34)} />
    <Sfx name="whoosh" at={at(39)} volume={0.5} />
    <Sfx name="dhol" at={at(51)} />
    <Sfx name="whoosh" at={S.story[0]} />
    <Sfx name="dhol" at={at(69)} />
    <Sfx name="dhol" at={at(72)} />
    <Sfx name="whoosh" at={S.hint[0]} volume={0.5} />
    <Sfx name="clang" at={at(79)} volume={0.5} />
    <Sfx name="boom" at={at(86)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(94)} />
    <Sfx name="dhol" at={at(96)} />
    <Sfx name="dhol" at={at(98)} />
    <Sfx name="clang" at={at(100)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(110)} />
    <Sfx name="dhol" at={at(124)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(128)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(9), at(27), at(86), at(110)]}
    cuts={[S.kal[0], S.story[0], S.hint[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["sabse", "bada", "registaan", "percent", "B,", "jhooth!", "nahi", "lait", "seedhi.", "shukriya!", "ret,", "garmi", "oont!", "hint", "baarish", "kam", "Sahara!", "Gobi!", "Antarctica!", "shuru!", "Kal", "ret!", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: a camel crossing the dunes; "SABSE BADA REGISTAAN?" */}
    <Between from={0} to={S.dare[1]}>
      <CamelWalk from={0} x={ramp(0, S.dare[1], 120, 560)} />
      <QMark x={440} y={790} />
      <DarkPill at={-6} y={1236} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="SABSE BADA REGISTAAN?" at={-6} x={540} y={1250} size={70} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 640 }}>
            <Sticker text="5 second mein batao!" at={at(18)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, jhooth. The ostrich drops flat, neck on the ground */}
    <Between from={S.kal[0]} to={S.kaldoor[1]}>
      <PopIn at={S.kal[0] + 4}>
        <OstrichFlat from={S.kal[0]} />
      </PopIn>
    </Between>
    {(["kal", "kalwhy", "kaldoor"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <AnswerCard label="Kal ka jawab" answer="B) Jhooth!" why="Shutarmurg ret mein sir nahi chhupata" at={S.kal[0] + 2} />
        </div>
        {name === "kalwhy" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <NameTag name="Khatra? Zameen pe lait jaata hai!" at={at(37)} tone="accent" />
          </div>
        ) : null}
        {name === "kaldoor" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <SwapTag from={at(54)} before={<NameTag name="Door se lagta hai: sir ret mein!" at={at(46)} />} after={<NameTag name="Sahi bataane waalon, shukriya!" at={at(54)} tone="accent" />} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* story: what "registaan" brings to mind: sand, heat, camel */}
    <Between from={S.story[0]} to={S.story[1]}>
      <CamelWalk from={S.story[0]} x={ramp(S.story[0], S.story[1], 60, 480)} />
      <PopIn at={at(70)}>
        <div style={{ position: "absolute", left: 640, top: 700 }}>
          <Thermometer size={220} level={0.9} />
        </div>
      </PopIn>
    </Between>
    <SceneBlock name="story" from={S.story[0]} to={S.story[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Registaan sunte hi dimaag mein..." highlight="Registaan" at={S.story[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Ret! Garmi! Oont!" at={at(69)} tone="accent" />
      </div>
    </SceneBlock>

    {/* hint: a desert is about little rain, not heat. Thermometer crossed out, a nearly dry cloud */}
    <Between from={S.hint[0]} to={S.hint[1]}>
      <PopIn at={S.hint[0] + 4}>
        <div style={{ position: "absolute", left: 170, top: 700 }}>
          <Thermometer size={360} level={0.9} />
        </div>
      </PopIn>
      <Between from={at(79)} to={S.hint[1]}>
        <div style={{ position: "absolute", left: 130, top: 780 }}>
          <DrawMark kind="cross" at={at(79)} size={220} />
        </div>
      </Between>
      <PopIn at={at(81)}>
        <div style={{ position: "absolute", left: 540, top: 760 }}>
          <RainCloud size={360} drops={1} />
        </div>
      </PopIn>
    </Between>
    <SceneBlock name="hint" from={S.hint[0]} to={S.hint[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Hint: registaan matlab kam baarish!" highlight="kam baarish!" at={S.hint[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Garmi nahi, baarish bahut kam!" at={at(84)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #21" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={380} correct={2} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={at(94)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 680 }}>
        <Person who="gyaanu" size={380} at={S.question[0] - 4} talk={[[S.question[0], at(94)]]} />
      </div>
      <QMark x={300} y={740} />
      <QMark x={800} y={740} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: hot sand on one side, ice on the other, "?" over both */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 0, top: DESERT_TOP, width: 540, height: DESERT_H, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -DESERT_TOP }}>
          <Desert top={DESERT_TOP} height={DESERT_H} at={S.held[0] - 8} />
          <div style={{ position: "absolute", left: 90, top: CAMEL_TOP + 60 }}>
            <Camel size={240} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: DESERT_TOP, width: 540, height: DESERT_H, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -540, top: -DESERT_TOP }}>
          <IceLand top={DESERT_TOP} height={DESERT_H} at={S.held[0] - 8} />
          <div style={{ position: "absolute", left: 540 + 170, top: 1185 - 220 }}>
            <Penguin size={220} />
          </div>
        </div>
      </div>
      <QMark x={270} y={720} />
      <QMark x={810} y={720} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'Registaan = sirf ret' wale dost ko bhejo!" at={at(114)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(129)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(125)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Shows `before` until frame `from`, then `after` (one tag replacing the next in the same spot). */
const SwapTag: React.FC<{ from: number; before: React.ReactNode; after: React.ReactNode }> = ({ from, before, after }) => (useCurrentFrame() >= from ? <>{after}</> : <>{before}</>);

/** A dark brand-coloured band behind the gold hook text, so it reads on the sand. */
const DarkPill: React.FC<{ at: number; y: number }> = ({ at: from, y }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  return <div aria-hidden style={{ position: "absolute", left: 70, width: 940, top: y, height: 100, borderRadius: 50, background: b.colors.bg, opacity: interpolate(frame - from, [0, 6], [0, 0.82], clamp) }} />;
};

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ position: "absolute", inset: 0, transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 60%" }}>{children}</div>;
};
