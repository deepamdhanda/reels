// 5-Second Challenge #20 (sach ya jhooth, animal myth): Shutarmurg darr ke maare ret mein sir chhupa leta hai. Sach ya jhooth?
// A) Sach B) Jhooth. (Answer HELD BACK for c21.) Also gives c19's answer (B, doosre) right after the hook.
// Timed from the voice (synced 2026-12-11, 100% matched; silence 37.97-43.46 s; words 53-54, 87-92, 95-98, 101-102
// and 105 re-timed by hand from measured speech segments; sentence starts snapped). Key words:
//  0 Shutarmurg 4 ret 6 sir 10 Sach 12 jhooth? 13 Sirf 15 percent 24 Paanch 27 batao! 28 Pehle 31 jawab: 32 B,
// 33 doosre! 34 Jisko 35 paar 37 uski 40 Number 41 ek 44 aage 46 Sahi 49 shukriya! 50 Ab 53 sawaal. 54 Registan
// 57 shutarmurg 61 Achaanak, 62 khatra! 63 Log 64 kehte 66 darr 70 ret 72 sir 73 ghusa 76 taaki 79 dekh 82 Toh
// 85 sach 88 jhooth? 89 A: 90 sach! 91 B: 92 jhooth! 93 Comment 99 Time 100 shuru! [5 s] 101 Jawab? 102 Kal
// 106 Us 107 dost 109 bhejo 112 problem 114 sir 118 Aapka 120 Jawab 121 kal! 122 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { useBrand } from "../../brand-context";
import { Desert, NameTag, Ostrich, Person, Runner, RUNNER_SHIRTS, SandMound, Track } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c20-shutarmurg/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c20-shutarmurg/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 53);
const COUNT_AT = t.end(100);

const S = {
  hook: [0, at(13)],
  dare: [at(13), at(28)],
  kal: [at(28), at(34)],
  kalwhy: [at(34), at(50) - 10],
  story: [at(50) - 10, at(63)],
  saying: [at(63), at(82)],
  question: [at(82), t.end(88) + 6],
  options: [t.end(88) + 6, at(93)],
  countdown: [at(93), at(101)],
  held: [at(101), at(118)],
  end: [at(118), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "SACH", icon: <DrawMark kind="tick" at={at(89)} size={140} />, at: at(89) },
  { label: "JHOOTH", icon: <DrawMark kind="cross" at={at(91)} size={140} />, at: at(91) },
];

const QUESTION = "Shutarmurg darr ke ret mein sir chhupata hai?";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (from: number, to: number, a: number, z: number) => (f: number) => interpolate(f, [from, to], [a, z], clamp);

// One desert layout for every ostrich scene: dunes from y 640 to 1400, ground line about y 1170.
const DESERT_TOP = 640;
const DESERT_H = 760;
const BIRD = 420;
const BIRD_TOP = 1180 - BIRD;

/** The ostrich in the desert. `x` and `dip` are functions of the frame, so each scene stages its own move. */
const Scene: React.FC<{ from: number; x: (f: number) => number; dip?: (f: number) => number; walkUntil?: number; alarmAt?: number; mound?: boolean }> = ({ from, x, dip = () => 0, walkUntil, alarmAt, mound }) => {
  const frame = useCurrentFrame();
  const left = x(frame);
  return (
    <>
      <Desert top={DESERT_TOP} height={DESERT_H} at={from - 8} />
      <div style={{ position: "absolute", left, top: BIRD_TOP }}>
        <Ostrich size={BIRD} dip={dip(frame)} walk={walkUntil !== undefined && frame < walkUntil} alarm={alarmAt !== undefined && frame >= alarmAt} />
      </div>
      {mound ? (
        <div style={{ position: "absolute", left: left + 200, top: 1120 }}>
          <SandMound width={230} />
        </div>
      ) : null}
    </>
  );
};

// The c19 race, for yesterday's answer: order 1, TUM, 2 (TUM took runner 2's place).
const TRACK_TOP = 760;
const RUNNER = 290;
const FOOT = (RUNNER * 157) / 160;
const LANES = [TRACK_TOP + 180 - FOOT, TRACK_TOP + 300 - FOOT, TRACK_TOP + 420 - FOOT];

const RaceOrder: React.FC = () => (
  <>
    <Track top={TRACK_TOP} height={420} />
    <div style={{ position: "absolute", left: 700, top: LANES[0] }}>
      <Runner size={RUNNER} bib="1" shirt={RUNNER_SHIRTS.one} phase={0} />
    </div>
    <div style={{ position: "absolute", left: 120, top: LANES[1] }}>
      <Runner size={RUNNER} bib="2" shirt={RUNNER_SHIRTS.two} phase={1.3} />
    </div>
    <div style={{ position: "absolute", left: 420, top: LANES[2] }}>
      <Runner size={RUNNER} bib="TUM" phase={2.4} speed={1.25} glow />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(6)} volume={0.5} />
    <Sfx name="boom" at={at(15)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(32)} volume={0.8} />
    <Sfx name="dhol" at={at(41)} />
    <Sfx name="whoosh" at={S.story[0]} />
    <Sfx name="dhol" at={at(57)} />
    <Sfx name="boom" at={at(62)} volume={0.8} />
    <Sfx name="whoosh" at={at(72)} volume={0.5} />
    <Sfx name="clang" at={at(73)} volume={0.4} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(89)} />
    <Sfx name="dhol" at={at(91)} />
    <Sfx name="clang" at={at(93)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(102)} />
    <Sfx name="dhol" at={at(112)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(121)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(15), at(32), at(62), at(102)]}
    cuts={[S.kal[0], S.story[0], S.saying[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Shutarmurg", "ret", "sir", "Sach", "jhooth?", "percent", "B,", "doosre!", "paar", "aage", "shukriya!", "Registan", "shutarmurg", "khatra!", "ghusa", "sach!", "jhooth!", "shuru!", "Kal", "problem", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: desert, the ostrich's head dips towards the sand; "RET MEIN SIR?" */}
    <Between from={0} to={S.dare[1]}>
      <Scene from={0} x={() => 300} dip={ramp(at(3), at(7), 0, 0.85)} mound />
      <QMark x={640} y={820} />
      <DarkPill at={-6} y={1236} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="RET MEIN SIR? SACH?" at={-6} x={540} y={1250} size={78} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(24)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, doosre. The runners in their new order: 1, TUM, 2 */}
    <Between from={S.kal[0]} to={S.kalwhy[1]}>
      <PopIn at={S.kal[0] + 4}>
        <RaceOrder />
      </PopIn>
    </Between>
    {(["kal", "kalwhy"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <AnswerCard label="Kal ka jawab" answer="B) Doosre!" why="Jisko paar kiya, uski jagah mili" at={S.kal[0] + 2} />
        </div>
        {name === "kalwhy" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <NameTag name={"No. 1 abhi bhi aage! Shukriya!"} at={at(40)} tone="accent" />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* story: the ostrich walks across the desert; then "KHATRA!" and it freezes */}
    <Between from={S.story[0]} to={S.story[1]}>
      <Scene from={S.story[0]} x={ramp(S.story[0], at(61), 40, 380)} walkUntil={at(61)} alarmAt={at(61)} />
    </Between>
    <SceneBlock name="story" from={S.story[0]} to={S.story[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Registan mein ek shutarmurg!" highlight="shutarmurg!" at={S.story[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Achaanak... KHATRA!" at={at(61)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the saying: "log kehte hain" the head goes into the sand. Shown as a question, never confirmed */}
    <Between from={S.saying[0]} to={S.saying[1]}>
      <Scene from={S.saying[0] - 8} x={() => 300} dip={ramp(at(70), at(73), 0, 0.85)} alarmAt={S.saying[0]} mound />
      <QMark x={330} y={780} />
      <QMark x={780} y={860} delay={6} />
    </Between>
    <SceneBlock name="saying" from={S.saying[0]} to={S.saying[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Log kehte hain: darr ke ret mein sir!" highlight="ret" at={S.saying[0] + 2} size={78} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Taaki koi dekh na paaye?" at={at(76)} />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #20" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={380} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={at(89)}>
      <div style={{ position: "absolute", left: 540 - (380 * 0.8) / 2, top: 660 }}>
        <Ostrich size={380} alarm />
      </div>
      <QMark x={300} y={740} />
      <QMark x={800} y={740} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A ya B" />

    {/* held back: the ostrich stands in the desert with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Scene from={S.held[0]} x={() => 330} dip={(f) => 0.35 + 0.35 * Math.sin(f / 9)} mound />
      <QMark x={330} y={760} />
      <QMark x={820} y={700} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Problem se sir chhupaane wale dost ko bhejo!" at={at(106)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(122)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(118)} text="A ya B?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** A dark brand-coloured band behind the gold hook text, so it reads on the sand. */
const DarkPill: React.FC<{ at: number; y: number }> = ({ at: from, y }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  return <div aria-hidden style={{ position: "absolute", left: 110, width: 850, top: y, height: 106, borderRadius: 53, background: b.colors.bg, opacity: interpolate(frame - from, [0, 6], [0, 0.82], clamp) }} />;
};

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ position: "absolute", inset: 0, transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 60%" }}>{children}</div>;
};
