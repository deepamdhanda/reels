// 5-Second Challenge #16 (spot the false fact, science): "Teen science fact, ek jhooth. Jhooth kaunsa?"
// A) Kela berry hai B) Dimaag ka sirf 10% use C) Shukra ka ek chakkar > uska saal. (Answer HELD BACK for c17.)
// Also gives c15's answer (B, Vatican City) right after the hook.
// Timed from the voice (synced 2026-12-04; silence 31.52-36.99 s; words 81-112 re-timed by hand from measured
// speech segments, sentence starts snapped). Key words:
//  0 Ruko! 1 Teen 2 science 5 jhooth! 6 Sirf 8 percent 15 Paanch 18 batao! 19 Pehle, 22 jawab: 23 B, 24 Vatican
// 26 Sirf 27 aadha 31 nahi! 32 Sahi 35 shukriya! 36 Ab 39 teen 40 fact. 41 A: 42 kela, 46 berry 48 B: 51 dimaag
// 54 das 55 percent 59 C: 60 Shukra 66 ghoomne 68 suraj 71 chakkar 74 zyaada 78 Inmein 79 jhooth 80 kaunsa?
// 81 Comment 84 A, 89 shuru! [5 s] 90 Jawab? 91 Kal 95 Us 96 dost 98 bhejo 102 science 104 gyaani 107 Aapka
// 109 A, 113 Jawab 114 kal! 115 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Banana, Brain, Flag, NameTag, Person, Venus } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c16-ek-jhooth/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c16-ek-jhooth/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 48);
const COUNT_AT = t.end(89);

const S = {
  hook: [0, at(6)],
  dare: [at(6), at(19)],
  kal: [at(19), at(36) - 10],
  question: [at(36) - 10, at(41)],
  optA: [at(41), at(48)],
  optB: [at(48), at(59)],
  optC: [at(59), at(78)],
  countdown: [at(78), at(90)],
  held: [at(90), at(107)],
  end: [at(107), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Kela", icon: <Banana size={170} />, at: at(41) },
  { label: "Dimaag", icon: <Brain size={170} />, at: at(48) },
  { label: "Shukra", icon: <Venus size={170} />, at: at(59) },
];

/** The full claim for each option, shown under the cards while it is spoken. */
const CLAIMS: { scene: "optA" | "optB" | "optC"; letter: string; text: string }[] = [
  { scene: "optA", letter: "A", text: "Kela, botany mein ek berry hai" },
  { scene: "optB", letter: "B", text: "Hum dimaag ka sirf 10% use karte hain" },
  { scene: "optC", letter: "C", text: "Shukra: 1 baar ghoomna > suraj ka 1 chakkar" },
];

const QUESTION = "Teen science fact, ek jhooth. Jhooth kaunsa?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(0)} volume={0.55} />
    <Sfx name="dhol" at={at(5)} />
    <Sfx name="boom" at={at(8)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(23)} volume={0.8} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(41)} />
    <Sfx name="dhol" at={at(48)} />
    <Sfx name="dhol" at={at(59)} />
    <Sfx name="clang" at={at(79)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(91)} />
    <Sfx name="dhol" at={at(104)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(114)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(0), at(8), at(23), at(91)]}
    cuts={[S.kal[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Ruko!", "science", "jhooth!", "percent", "B,", "Vatican", "City!", "aadha", "shukriya!", "kela,", "berry", "dimaag", "das", "Shukra", "suraj", "chakkar", "jhooth", "shuru!", "Kal", "gyaani", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: banana, brain and planet in a row, "1 JHOOTH!", the 2% stamp, Gyaanu with "?" */}
    <Between from={0} to={S.dare[1]}>
      <div style={{ position: "absolute", left: 90, top: 860 }}>
        <PopIn at={-12}>
          <Banana size={260} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 410, top: 830 }}>
        <PopIn at={-6}>
          <Brain size={260} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 730, top: 860 }}>
        <PopIn at={0}>
          <Venus size={260} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 130, top: 1080 }}>
        <Person who="gyaanu" size={300} at={-30} talk={[[0, S.dare[1]]]} raiseAt={at(15)} />
      </div>
      <QMark x={330} y={1100} />
      <QMark x={860} y={1120} delay={6} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="3 FACT," at={-6} x={540} y={625} size={96} />
        <BigMark text="1 JHOOTH!" at={at(4)} x={540} y={740} size={96} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 1230 }}>
            <Sticker text="5 second mein batao!" at={at(15)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, Vatican City */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 90, top: 760 }}>
        <Person who="gyaanu" size={300} at={S.kal[0] + 2} raiseAt={at(32)} />
      </div>
      <div style={{ position: "absolute", left: 520, top: 800 }}>
        <PopIn at={at(24)}>
          <Flag kind="vatican" size={300} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) Vatican City!" why="Sirf 0.44 km²: aadha km² bhi nahi" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(32)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, the three claims, the ask and the countdown share one layout */}
    {(["question", "optA", "optB", "optC", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #16" question={QUESTION} at={S.question[0]} size={60} />
        </div>
        <OptionCards options={OPTIONS} top={680} height={340} correct={1} />
        {CLAIMS.filter((c) => c.scene === name).map((c) => (
          <div key={c.letter} style={{ position: "absolute", left: 540, top: 1060, transform: "translateX(-50%)" }}>
            <NameTag name={c.text} letter={c.letter} at={S[name][0] + 2} />
          </div>
        ))}
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: Gyaanu with the three props and "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 120, top: 740 }}>
        <Person who="gyaanu" size={320} at={-30} raiseAt={at(95)} />
      </div>
      <div style={{ position: "absolute", left: 500, top: 640 }}>
        <Banana size={170} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 760 }}>
        <Brain size={170} />
      </div>
      <div style={{ position: "absolute", left: 520, top: 860 }}>
        <Venus size={170} />
      </div>
      <QMark x={230} y={640} />
      <QMark x={880} y={660} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(91) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Science-gyaani dost ko bhejo!" at={at(95)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(115)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(107)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
