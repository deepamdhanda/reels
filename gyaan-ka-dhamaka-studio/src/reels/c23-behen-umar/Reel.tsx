// 5-Second Challenge #23 (maths trick, A/B/C): Jab main 6 saal ka tha, behen meri aadhi umar ki thi. Aaj main 70 ka hoon.
// Behen kitne saal ki? A) 35 B) 67 C) 64. (Answer HELD BACK for c24.) Gives c22's answer (B, Tauliya) near the end.
// Timed from the voice (synced 2026-12-16, 88% matched; silence 17.99-23.43 s; words 35-49, 55-58 and 63-71 re-timed
// by hand from measured speech segments; sentence starts snapped). Key words:
//  0 Jab 2 chhe 6 meri 7 behen 9 aadhi 12 thi. 13 Aaj 15 sattar 17 hoon. 18 Toh 19 behen 20 kitne 23 hai? 24 Sirf
// 25 do 26 percent 34 hain! 35 A: 36 paintees! 37 B: 38 sadsath! 39 C: 40 chausath! 41 Comment 48 Time 49 shuru! [5 s]
// 50 Kal 53 B, 54 tauliya! 55 Shukriya! 56 Aaj 58 jawab? 59 Kal 63 Topper 66 bhejo! 67 Follow 71 karna!
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { NameTag, Person, Towel } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c23-behen-umar/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c23-behen-umar/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 32);
const COUNT_AT = t.end(49);

const S = {
  hook: [0, at(13)],
  jump: [at(13), at(18)],
  question: [at(18), at(35)],
  options: [at(35), at(41)],
  countdown: [at(41), at(50)],
  kal: [at(50), at(56)],
  held: [at(56), at(67)],
  end: [at(67), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "35", icon: <Person who="behen" old size={160} />, at: at(35), labelSize: 64 },
  { label: "67", icon: <Person who="behen" old size={160} />, at: at(37), labelSize: 64 },
  { label: "64", icon: <Person who="behen" old size={160} />, at: at(39), labelSize: 64 },
];

const QUESTION = "6 saal pe behen aadhi umar ki. Ab main 70. Behen kitne ki?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu and his sister side by side, standing on one floor line (`floor` = y of their feet). */
const Pair: React.FC<{ old?: boolean; floor: number; big: number; small: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ old, floor, big, small, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 300 - wOf(big) / 2, top: floor - big }}>
      <Person who="gyaanu" old={old} size={big} at={enterAt} talk={talk} />
    </div>
    <div style={{ position: "absolute", left: 760 - wOf(small) / 2, top: floor - small }}>
      <Person who="behen" old={old} size={small} at={enterAt + 6} flip />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="dhol" at={at(2)} />
    <Sfx name="clang" at={at(9)} volume={0.5} />
    <Sfx name="whoosh" at={S.jump[0]} />
    <Sfx name="boom" at={at(15)} volume={0.8} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(25)} />
    <Sfx name="dhol" at={at(35)} />
    <Sfx name="dhol" at={at(37)} />
    <Sfx name="dhol" at={at(39)} />
    <Sfx name="clang" at={at(41)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(54)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(63)} />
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
    hits={[at(15), at(25), at(54)]}
    cuts={[S.jump[0], S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["chhe", "behen", "aadhi", "sattar", "kitne", "percent", "paintees!", "sadsath!", "chausath!", "shuru!", "tauliya!", "Kal", "Topper"]}
    sounds={<SoundEffects />}
  >
    {/* hook: little Gyaanu (6) and his sister (3, half his height), "AADHI UMAR!" */}
    <Between from={0} to={S.hook[1]}>
      <Pair floor={1180} big={420} small={260} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={760} y={820} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="AADHI UMAR!" at={at(9)} x={540} y={600} size={96} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Main: 6 saal" at={at(2)} />
      </div>
      <div style={{ position: "absolute", left: 760, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Behen: 3 saal" at={at(9)} tone="accent" />
      </div>
    </SceneBlock>

    {/* time jump: both are old now. Gyaanu 70, the sister "?" */}
    <Between from={S.jump[0]} to={S.jump[1]}>
      <Pair old floor={1180} big={420} small={400} enterAt={S.jump[0] + 2} talk={[[S.jump[0], S.jump[1]]]} />
      <QMark x={760} y={700} />
    </Between>
    <SceneBlock name="jump" from={S.jump[0]} to={S.jump[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aaj: main 70 saal ka!" highlight="70" at={S.jump[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Main: 70" at={at(15)} />
      </div>
      <div style={{ position: "absolute", left: 760, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Behen: ?" at={at(15) + 6} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, dare, options and countdown share one layout: the card never jumps */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #23" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <div style={{ position: "absolute", left: 380, top: 1100 }}>
            <Sticker text="Sirf 2% log!" at={at(25)} rotate={-4} />
          </div>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={at(35)}>
      <Pair old floor={1060} big={360} small={340} enterAt={S.question[0] - 10} />
      <QMark x={760} y={640} />
      <QMark x={300} y={660} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: B, Tauliya (2 s) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - 150, top: 820 }}>
        <PopIn at={S.kal[0] + 4}>
          <Towel size={300} drip />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) Tauliya!" why="Jitna sukhaata, utna geela!" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(55)} tone="accent" />
      </div>
    </SceneBlock>

    {/* held back: the old pair with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Pair old floor={1080} big={380} small={360} enterAt={S.held[0] + 2} />
      <QMark x={760} y={640} />
      <QMark x={540} y={560} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="35, 67 ya 64? Kal pata chalega!" at={at(58)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Topper dost ko bhejo!" at={at(63)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(340) / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={S.end[0] + 8} talk={[[S.end[0], S.end[1]]]} />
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
