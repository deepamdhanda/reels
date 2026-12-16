// 5-Second Challenge #11 (this or that, hidden history): Oxford University ya Aztec samrajya, kaun zyaada purana?
// (Answer HELD BACK for c12.) Also gives c10's answer (C, 8 din) right after the hook.
// Timed from the voice (synced 2026-11-27; silence 39.6-45.1 s; sentence starts snapped). Key words:
//  0 Oxford 3 Aztec 5 kaun 7 purana? 8 Sirf 10 percent 19 Paanch 23 Kal 26 C 27 aath 29 Aathwe 35 phisla 38 Sahi 41 shukriya!
// 42 Ab 46 Ek 48 England 50 Oxford 52 English 57 sabse 58 puraani 60 Doosri 62 Mexico 64 Aztec 66 Jheel 70 rajdhani 72 pyramid
// 74 mandir! 75 Toh 80 kaun 84 A 85 Oxford 86 B 87 Aztec 88 Comment 95 shuru [5 s] 96 Jawab? 97 Kal 101 Us 102 dost 106 history
// 108 topper 110 Aapka 112 A 115 Jawab 116 kal! 117 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { LakeCity, NameTag, Person, University, Well } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c11-oxford-aztec/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c11-oxford-aztec/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 54);
const COUNT_AT = t.end(95);

const S = {
  hook: [0, at(23)],
  kal: [at(23), at(42) - 12],
  oxford: [at(42) - 12, at(60)],
  aztec: [at(60), at(75)],
  question: [at(75), at(88)],
  countdown: [at(88), at(96)],
  held: [at(96), at(110)],
  end: [at(110), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Oxford", icon: <University size={230} />, at: at(77) },
  { label: "Aztec", icon: <LakeCity size={290} />, at: at(77) + 8 },
];

const QUESTION = "Oxford University ya Aztec samrajya: kaun zyaada purana?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(5)} volume={0.5} />
    <Sfx name="boom" at={at(10)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(26)} volume={0.8} />
    <Sfx name="dhol" at={at(35)} />
    <Sfx name="whoosh" at={S.oxford[0]} />
    <Sfx name="clang" at={at(50)} volume={0.5} />
    <Sfx name="dhol" at={at(58)} />
    <Sfx name="whoosh" at={S.aztec[0]} />
    <Sfx name="clang" at={at(64)} volume={0.5} />
    <Sfx name="dhol" at={at(72)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(84)} />
    <Sfx name="dhol" at={at(86)} />
    <Sfx name="clang" at={at(88)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(97)} />
    <Sfx name="dhol" at={at(108)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(116)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(10), at(26), at(97)]}
    cuts={[S.kal[0], S.oxford[0], S.aztec[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Oxford", "Aztec", "purana?", "percent", "C,", "aath", "phisla", "shukriya!", "England", "puraani", "Mexico", "Jheel", "pyramid", "shuru!", "Kal", "history", "topper", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: the university on one side, the lake city on the other, "KAUN PURANA?", the 2% stamp */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 40, top: 730 }}>
        <PopIn at={-20}>
          <University size={370} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 560, top: 830 }}>
        <PopIn at={-16}>
          <LakeCity size={410} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 540 - 97, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(19)} />
      </div>
      <QMark x={540 - 97 + 97} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="KAUN PURANA?" at={-6} x={540} y={600} size={96} />
      </div>
    </Between>
    {/* the stamp stays put across both names, so the hook reads as two short scenes */}
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(8)} to={name === "hook" ? at(8) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 120, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(19)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: C, 8 din; on day 8 the snail reached the top and never slid back */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - 190, top: 700 }}>
        <PopIn at={S.kal[0] + 4}>
          <Well width={380} height={390} level={10} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) 8 din!" why="Aathwe din: phisla hi nahi" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Aathwe din upar!" at={at(29)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(38)} tone="accent" />
      </div>
    </SceneBlock>

    {/* side A: Oxford University, England */}
    <Between from={S.oxford[0]} to={S.oxford[1]}>
      <div style={{ position: "absolute", left: 540 - 190, top: 640 }}>
        <PopIn at={S.oxford[0] + 4}>
          <University size={380} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="oxford" from={S.oxford[0]} to={S.oxford[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ek taraf: Oxford University" highlight="Oxford" at={S.oxford[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1090, transform: "translateX(-50%)" }}>
        <NameTag name="England" at={at(48)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1195, transform: "translateX(-50%)" }}>
        <NameTag name="English duniya ki sabse puraani!" at={at(57)} tone="accent" />
      </div>
    </SceneBlock>

    {/* side B: the Aztec empire, Mexico: a capital on a lake and a stepped temple */}
    <Between from={S.aztec[0]} to={S.aztec[1]}>
      <div style={{ position: "absolute", left: 540 - 280, top: 570 }}>
        <PopIn at={S.aztec[0] + 4}>
          <LakeCity size={560} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="aztec" from={S.aztec[0]} to={S.aztec[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Doosri taraf: Aztec samrajya" highlight="Aztec" at={S.aztec[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1090, transform: "translateX(-50%)" }}>
        <NameTag name="Mexico: jheel ke beech rajdhani" at={at(66)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1195, transform: "translateX(-50%)" }}>
        <NameTag name="Pyramid jaise mandir!" at={at(72)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #11" question={QUESTION} at={S.question[0]} size={54} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={400} correct={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A ya B" />

    {/* held back: both sides with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 70, top: 680 }}>
        <University size={300} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 740 }}>
        <LakeCity size={360} />
      </div>
      <QMark x={220} y={600} />
      <QMark x={780} y={640} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Kaun purana? Kal pata chalega!" at={at(97) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="History topper dost ko bhejo!" at={at(104)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(117)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(110)} text="A ya B?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
