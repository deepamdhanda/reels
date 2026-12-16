// 5-Second Challenge #26 (wording trick, A/B/C): Kisan ke paas 17 bakriyan, 9 ko chhodkar sab bhaag gayi. Kitni bachi?
// A) 8 B) 9 C) 0. (Answer HELD BACK for c27.) Gives c25's answer (B, 15 seconds) near the end.
// Timed from the voice (synced 2026-12-16; silence 17.2-22.7 s). Key words:
//  0 Kisan 6 Nau 12 Kitni 14 Sirf 24 hain! 25 A: 26 aath! 27 B: 28 nau! 29 C: 30 zero! 31 Comment 38 Time 39 shuru! [5 s]
// 40 Kal 43 B, 44 pandrah! 45 Aaj 47 jawab? 48 Kal 52 Sabse 56 bhejo! 57 Follow 61 karna!
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Goat, NameTag, Person, WallClock } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c26-bakri/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c26-bakri/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(39);

const S = {
  hook: [0, at(6)],
  question: [at(6), at(25)],
  options: [at(25), at(31)],
  countdown: [at(31), at(40)],
  kal: [at(40), at(45)],
  held: [at(45), at(57)],
  end: [at(57), durationInFrames],
} as const;

const GOATS = (size: number) => <Goat size={size} />;

const OPTIONS: Option[] = [
  { label: "8 bakri", icon: GOATS(150), at: at(25), labelSize: 52 },
  { label: "9 bakri", icon: GOATS(150), at: at(27), labelSize: 52 },
  { label: "0 bakri", icon: GOATS(150), at: at(29), labelSize: 52 },
];

const QUESTION = "17 bakriyan thi. 9 ko chhodkar sab bhaag gayi. Kitni bachi?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside a flock of goats (right), both standing on one floor line. */
const GyaanuWithGoats: React.FC<{ floor: number; size: number; goat: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, goat, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 270 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <div style={{ position: "absolute", left: 560, top: floor - goat * 0.86 }}>{GOATS(goat)}</div>
    <div style={{ position: "absolute", left: 760, top: floor - goat * 0.7 }}>{GOATS(goat * 0.8)}</div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(3)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(15)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="dhol" at={at(29)} />
    <Sfx name="clang" at={at(31)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(44)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(47)} />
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
    hits={[at(3), at(15), at(44)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["Kisan", "satrah", "Nau", "Kitni", "percent", "aath!", "nau!", "zero!", "shuru!", "Kal", "pandrah!", "smart"]}
    sounds={<SoundEffects />}
  >
    {/* hook: Gyaanu and the goats; "17 - 9" */}
    <Between from={0} to={S.hook[1]}>
      <GyaanuWithGoats floor={1180} size={420} goat={200} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={270} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="17 BAKRI, 9 RUKI" at={at(3)} x={540} y={600} size={84} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Dhyaan se suno!" at={at(2)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, dare, options and countdown share one layout: the card never jumps */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #26" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <>
            <div style={{ position: "absolute", left: 380, top: 1100 }}>
              <Sticker text="Sirf 2% log!" at={at(15)} rotate={-4} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
              <NameTag name="Jaldi mat karna!" at={at(20)} tone="accent" />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <GyaanuWithGoats floor={1060} size={360} goat={170} enterAt={S.question[0] - 10} />
      <QMark x={270} y={640} />
    </Between>
    <Between from={S.options[0]} to={S.options[1]}>
      <QMark x={300} y={1010} />
      <QMark x={540} y={1030} delay={5} />
      <QMark x={780} y={1010} delay={10} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: B, 15 seconds */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 300 - wOf(360) / 2, top: 1160 - 360 }}>
        <Person who="gyaanu" size={360} at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 960 }}>
        <WallClock size={260} hour={3} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 15 sec!" why="Gap gino, ghante nahi" at={S.kal[0] + 2} />
      </div>
    </SceneBlock>

    {/* held back: Gyaanu and the goats with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <GyaanuWithGoats floor={1080} size={380} goat={180} enterAt={S.held[0] + 2} />
      <QMark x={700} y={640} />
      <QMark x={270} y={620} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="8, 9 ya 0? Kal pata chalega!" at={at(48)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(52)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(340) / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={S.end[0] + 8} talk={[[S.end[0], S.end[1]]]} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 1060 }}>
        <PopIn at={S.end[0] + 8}>{GOATS(180)}</PopIn>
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
