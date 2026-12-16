// 5-Second Challenge #26 (logic riddle, A/B/C): Do baap aur do bete, kam se kam kitne log? A) 3 B) 4 C) 2.
// (Answer HELD BACK for c27.) Gives c25's answer (B, 15 seconds) near the end.
// Words: 0 Do 4 bete. 5 Kam 9 log? 10 Sirf 20 hain! 21 A: 22 teen! 23 B: 24 chaar! 25 C: 26 do! 27 Comment 34 Time
// 35 shuru! [5 s] 36 Kal 39 B, 40 pandrah! 41 Gap 44 nahi! 45 Aaj 47 jawab? 48 Kal 51 mein! 52 Sabse 56 bhejo! 57 Follow 61 karna!
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { NameTag, Person, WallClock } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c26-baap-bete/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c26-baap-bete/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(35);

const S = {
  hook: [0, at(5)],
  question: [at(5), at(21)],
  options: [at(21), at(27)],
  countdown: [at(27), at(36)],
  kal: [at(36), at(45)],
  held: [at(45), at(57)],
  end: [at(57), durationInFrames],
} as const;

const CLOCK = (size: number) => <WallClock size={size} hour={6} />;
/** n little Gyaanus side by side, as an option picture. */
const CROWD = (n: number) => (
  <div style={{ display: "flex", gap: 2 }}>
    {Array.from({ length: n }, (_, i) => (
      <Person key={i} who="gyaanu" size={n > 3 ? 100 : 120} at={-30} />
    ))}
  </div>
);

const OPTIONS: Option[] = [
  { label: "3 log", icon: CROWD(3), at: at(21), labelSize: 52 },
  { label: "4 log", icon: CROWD(4), at: at(23), labelSize: 52 },
  { label: "2 log", icon: CROWD(2), at: at(25), labelSize: 52 },
];

const QUESTION = "Do baap aur do bete. Kam se kam kitne log?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Three generations on one floor line: dada, papa, beta. */
const Family: React.FC<{ floor: number; size: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 200 - wOf(size) / 2, top: floor - size }}>
      <Person who="host" size={size} at={enterAt} old />
    </div>
    <div style={{ position: "absolute", left: 540 - wOf(size * 0.92) / 2, top: floor - size * 0.92 }}>
      <Person who="host" size={size * 0.92} at={enterAt + 4} talk={talk} />
    </div>
    <div style={{ position: "absolute", left: 850 - wOf(size * 0.7) / 2, top: floor - size * 0.7 }}>
      <Person who="gyaanu" size={size * 0.7} at={enterAt + 8} raiseAt={enterAt + 14} />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(3)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(11)} />
    <Sfx name="dhol" at={at(21)} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="clang" at={at(27)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(40)} volume={0.7} />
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
    hits={[at(3), at(11), at(40)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["baap", "bete", "kitne", "percent", "teen!", "chaar!", "do!", "shuru!", "Kal", "smart"]}
    sounds={<SoundEffects />}
  >
    {/* hook: Gyaanu and the clock; "6 SEC" */}
    <Between from={0} to={S.hook[1]}>
      <Family floor={1180} size={420} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={300} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="2 BAAP + 2 BETE" at={at(3)} x={540} y={600} size={84} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Dada, papa, beta?" at={at(1)} tone="accent" />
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
              <Sticker text="Sirf 2% log!" at={at(11)} rotate={-4} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
              <NameTag name="Ek insaan, do role?" at={at(15)} tone="accent" />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={0} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <Family floor={1060} size={360} enterAt={S.question[0] - 10} />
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
        {CLOCK(260)}
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 15 sec!" why="Gap gino: 5 gap x 3 second" at={S.kal[0] + 2} />
      </div>
    </SceneBlock>

    {/* held back: Gyaanu and the clock with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Family floor={1080} size={380} enterAt={S.held[0] + 2} />
      <QMark x={760} y={640} />
      <QMark x={300} y={620} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="3, 4 ya 2? Kal pata chalega!" at={at(47)} />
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
