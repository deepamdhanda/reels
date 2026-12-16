// 5-Second Challenge #18 (this or that, hidden history): Cleopatra ka zamaana kiske zyaada paas tha?
// A) Great Pyramid banne ke B) Pehla iPhone aane ke. (Answer HELD BACK for c19.) No dates are shown on purpose.
// Also gives c17's answer (C, 47 din) right after the hook.
// Timed from the voice (synced 2026-12-09, 98% matched; silence 40.65-46.11 s; words 71-127 partly re-timed by hand
// from measured speech segments; sentence starts snapped). Key words:
//  0 Cleopatra 1 pyramid 7 iPhone 9 Sirf 11 percent 20 Paanch 24 Pehle 27 jawab: 28 C 29 saintaalees 31 Roz 39 aadha!
// 40 Sahi 43 shukriya! 44 Ab 47 sawaal 48 Misr 50 Giza 52 Great 53 Pyramid 54 Purani 57 saat 58 ajoobon 61 purana!
// 62 Phir 63 aayi 66 mashhoor 67 rani 68 Cleopatra 69 Aur 71 aaya 72 pehla 73 iPhone! 74 Toh 76 Cleopatra 78 zamaana
// 82 tha? 83 A: 84 Great 88 B: 90 iPhone 93 Comment 99 Time 100 shuru! [5 s] 101 Jawab? 102 Kal 106 Us 107 dost
// 109 bhejo 113 history 114 boring 116 Aapka 118 A 121 Jawab 122 kal! 123 Follow
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Desert, NameTag, Person, Pond, POND_FULL, Pyramid, Smartphone } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c18-cleopatra/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c18-cleopatra/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 57);
const COUNT_AT = t.end(100);

const S = {
  hook: [0, at(9)],
  dare: [at(9), at(24)],
  kal: [at(24), at(44) - 10],
  pyramid: [at(44) - 10, at(62)],
  queen: [at(62), at(69)],
  phone: [at(69), at(74)],
  question: [at(74), at(83)],
  options: [at(83), at(93)],
  countdown: [at(93), at(101)],
  held: [at(101), at(116)],
  end: [at(116), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Great Pyramid", icon: <Pyramid kind="egypt" width={250} at={at(84)} />, at: at(83) },
  { label: "Pehla iPhone", icon: <Smartphone size={230} />, at: at(88) },
];

const QUESTION = "Cleopatra ka zamaana kiske zyaada paas tha?";

/** Cleopatra looks towards the pyramid (left), then turns towards the phone (right) from frame `turnAt`. */
const Queen: React.FC<{ size: number; at: number; turnAt?: number }> = ({ size, at: from, turnAt }) => {
  const frame = useCurrentFrame();
  return <Person who="cleopatra" size={size} at={from} flip={turnAt !== undefined && frame >= turnAt} />;
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(1)} volume={0.5} />
    <Sfx name="clang" at={at(7)} volume={0.5} />
    <Sfx name="boom" at={at(11)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(28)} volume={0.8} />
    <Sfx name="dhol" at={at(39)} />
    <Sfx name="whoosh" at={S.pyramid[0]} />
    <Sfx name="dhol" at={at(52)} />
    <Sfx name="dhol" at={at(61)} />
    <Sfx name="whoosh" at={S.queen[0]} />
    <Sfx name="clang" at={at(68)} volume={0.5} />
    <Sfx name="whoosh" at={S.phone[0]} />
    <Sfx name="boom" at={at(73)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(83)} />
    <Sfx name="dhol" at={at(88)} />
    <Sfx name="clang" at={at(93)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(102)} />
    <Sfx name="dhol" at={at(114)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(122)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(11), at(28), at(73), at(102)]}
    cuts={[S.kal[0], S.pyramid[0], S.queen[0], S.phone[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Cleopatra,", "pyramid", "iPhone", "percent", "C,", "saintaalees", "aadha!", "shukriya!", "Misr", "Giza", "Pyramid.", "ajoobon", "purana!", "rani,", "Cleopatra.", "iPhone!", "zamaana", "Pyramid", "shuru!", "Kal", "boring", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: pyramid on the left, the queen in the middle turning to the phone on the right, "PYRAMID YA iPHONE?" */}
    <Between from={0} to={S.dare[1]}>
      <div style={{ position: "absolute", left: 40, top: 860 }}>
        <PopIn at={-18}>
          <Pyramid kind="egypt" width={330} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 540 - 127, top: 740 }}>
        <Queen size={420} at={-30} turnAt={at(6)} />
      </div>
      <div style={{ position: "absolute", left: 770, top: 800 }}>
        <PopIn at={-14}>
          <Smartphone size={300} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 60, top: 1110 }}>
        <Person who="gyaanu" size={250} at={-30} talk={[[0, S.dare[1]]]} raiseAt={at(20)} />
      </div>
      <QMark x={540} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="PYRAMID YA iPHONE?" at={-6} x={540} y={620} size={80} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 1260 }}>
            <Sticker text="5 second mein batao!" at={at(20)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: C, 47 din (the pond full, Gyaanu) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 60, top: 820 }}>
        <Person who="gyaanu" size={300} at={S.kal[0] + 2} raiseAt={at(40)} />
      </div>
      <div style={{ position: "absolute", left: 330, top: 840 }}>
        <PopIn at={at(29)}>
          <Pond size={680} steps={[{ at: -100, count: POND_FULL }]} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) 47 din!" why="Roz double: poore se ek din pehle aadha" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(40)} tone="accent" />
      </div>
    </SceneBlock>

    {/* story 1: the Great Pyramid of Giza in the desert */}
    <Between from={S.pyramid[0]} to={S.pyramid[1]}>
      <Desert top={560} height={700} at={S.pyramid[0]} />
      <div style={{ position: "absolute", left: 540 - 280, top: 1085 - 347 }}>
        <Pyramid kind="egypt" width={560} at={S.pyramid[0] + 6} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 1085 - 112 }}>
        <Pyramid kind="egypt" width={180} at={S.pyramid[0] + 12} />
      </div>
    </Between>
    <SceneBlock name="pyramid" from={S.pyramid[0]} to={S.pyramid[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Misr: Giza ka Great Pyramid" highlight="Giza" at={S.pyramid[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Saat ajoobon mein sabse purana!" at={at(54)} tone="accent" />
      </div>
    </SceneBlock>

    {/* story 2: the queen, Cleopatra */}
    <Between from={S.queen[0]} to={S.queen[1]}>
      <div style={{ position: "absolute", left: 60, top: 900 }}>
        <Pyramid kind="egypt" width={240} at={S.queen[0]} style={{ opacity: 0.6 }} />
      </div>
      <div style={{ position: "absolute", left: 540 - 140, top: 700 }}>
        <Queen size={460} at={S.queen[0] + 4} />
      </div>
    </Between>
    <SceneBlock name="queen" from={S.queen[0]} to={S.queen[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Phir aayi rani Cleopatra" highlight="Cleopatra" at={S.queen[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Misr ki mashhoor rani" at={at(66)} />
      </div>
    </SceneBlock>

    {/* story 3: the first iPhone (a generic phone, no logo); the queen looks at it */}
    <Between from={S.phone[0]} to={S.phone[1]}>
      <div style={{ position: "absolute", left: 80, top: 820 }}>
        <Queen size={340} at={-30} turnAt={-30} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 700 }}>
        <PopIn at={at(71)}>
          <Smartphone size={440} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="phone" from={S.phone[0]} to={S.phone[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aur phir: pehla iPhone!" highlight="iPhone!" at={S.phone[0] + 2} size={80} showHandle={false} />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #18" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={400} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <div style={{ position: "absolute", left: 540 - 121, top: 680 }}>
        <Queen size={400} at={S.question[0]} />
      </div>
      <QMark x={300} y={760} />
      <QMark x={790} y={760} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A ya B" />

    {/* held back: pyramid, queen, phone with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 50, top: 820 }}>
        <Pyramid kind="egypt" width={300} at={S.held[0]} />
      </div>
      <div style={{ position: "absolute", left: 540 - 109, top: 700 }}>
        <Queen size={360} at={S.held[0]} turnAt={S.held[0] + 30} />
      </div>
      <div style={{ position: "absolute", left: 790, top: 760 }}>
        <Smartphone size={260} />
      </div>
      <QMark x={200} y={700} />
      <QMark x={858} y={660} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Pyramid ya iPhone? Kal pata chalega!" at={at(102) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'History boring' wale dost ko bhejo!" at={at(106)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(123)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(116)} text="A ya B?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
