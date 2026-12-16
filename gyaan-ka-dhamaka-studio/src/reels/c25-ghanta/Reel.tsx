// 5-Second Challenge #25 (logic trick, A/B/C): Ghanta 3 baar mein 6 second; 6 baar mein kitne second? A) 12 B) 15 C) 18.
// (Answer HELD BACK for c26.) Gives c24's answer (C, 12 months) near the end.
// Timed from the voice (synced 2026-12-16; silence 21.08-26.64 s; option words re-timed by hand from measured speech
// segments). Key words:
//  0 Ghanta 6 teen 10 second. 11 Toh 12 chhe 16 second? 17 Sirf 27 hain! 28 A: 29 baarah! 30 B: 31 pandrah! 32 C:
// 33 atthaarah! 34 Comment 41 Time 42 shuru! [5 s] 43 Kal 46 C, 47 baarah! 48 Har 56 Aaj 58 jawab? 59 Kal 63 Sabse
// 67 bhejo! 68 Follow 72 karna!
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { NameTag, PageStack, Person, WallClock } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c25-ghanta/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c25-ghanta/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(42);

const S = {
  hook: [0, at(11)],
  question: [at(11), at(28)],
  options: [at(28), at(34)],
  countdown: [at(34), at(43)],
  kal: [at(43), at(56)],
  held: [at(56), at(68)],
  end: [at(68), durationInFrames],
} as const;

const CLOCK = (size: number) => <WallClock size={size} hour={6} />;

const OPTIONS: Option[] = [
  { label: "12 sec", icon: CLOCK(130), at: at(28), labelSize: 52 },
  { label: "15 sec", icon: CLOCK(130), at: at(30), labelSize: 52 },
  { label: "18 sec", icon: CLOCK(130), at: at(32), labelSize: 52 },
];

const QUESTION = "Ghanta 3 baar mein 6 second. 6 baar mein kitne second?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside a wall clock (right), both standing on one floor line. */
const GyaanuWithClock: React.FC<{ floor: number; size: number; clock: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, clock, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 300 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <div style={{ position: "absolute", left: 760 - clock / 2, top: floor - clock * 1.05 }}>{CLOCK(clock)}</div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(10)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(18)} />
    <Sfx name="dhol" at={at(28)} />
    <Sfx name="dhol" at={at(30)} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="clang" at={at(34)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(47)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(59)} />
    <Sfx name="whoosh" at={S.end[0]} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(10), at(18), at(47)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["Ghanta", "teen", "chhe", "kitne", "percent", "baarah!", "pandrah!", "atthaarah!", "shuru!", "Kal", "smart"]}
    sounds={<SoundEffects />}
  >
    {/* hook: Gyaanu and the clock; "6 SEC" */}
    <Between from={0} to={S.hook[1]}>
      <GyaanuWithClock floor={1180} size={420} clock={330} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={300} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="3 BAAR = 6 SEC" at={at(9)} x={540} y={600} size={84} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Barabar gap se!" at={at(2)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, dare, options and countdown share one layout: the card never jumps */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #25" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <>
            <div style={{ position: "absolute", left: 380, top: 1100 }}>
              <Sticker text="Sirf 2% log!" at={at(18)} rotate={-4} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
              <NameTag name="Jaldi mat karna!" at={at(23)} tone="accent" />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <GyaanuWithClock floor={1060} size={360} clock={270} enterAt={S.question[0] - 10} />
      <QMark x={300} y={640} />
    </Between>
    <Between from={S.options[0]} to={S.options[1]}>
      <QMark x={300} y={1010} />
      <QMark x={540} y={1030} delay={5} />
      <QMark x={780} y={1010} delay={10} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: C, 12 (every month has at least 28 days) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 300 - wOf(360) / 2, top: 1160 - 360 }}>
        <Person who="gyaanu" size={360} at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 960 }}>
        <PageStack count={12} front={0} size={220} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) 12!" why="Har mahine mein kam se kam 28 din" at={S.kal[0] + 2} />
      </div>
    </SceneBlock>

    {/* held back: Gyaanu and the clock with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <GyaanuWithClock floor={1080} size={380} clock={290} enterAt={S.held[0] + 2} />
      <QMark x={760} y={640} />
      <QMark x={300} y={620} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="12, 15 ya 18? Kal pata chalega!" at={at(59)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(63)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(340) / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={S.end[0] + 8} talk={[[S.end[0], S.end[1]]]} />
      </div>
      <div style={{ position: "absolute", left: 690, top: 1030 }}>
        <PopIn at={S.end[0] + 8}>{CLOCK(160)}</PopIn>
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={S.end[0]} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
