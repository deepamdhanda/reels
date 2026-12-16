// 5-Second Challenge #19 (logic, A/B/C): Race mein tumne doosre number waale ko overtake kiya. Ab tum kaunse number pe ho?
// A) Pehle B) Doosre C) Teesre. (Answer HELD BACK for c20.) Also gives c18's answer (B, iPhone) right after the hook.
// Timed from the voice (synced 2026-12-09, 98% matched; silence 37.01-42.47 s; words 36-37, 84-89, 99-101 and
// 111-117 re-timed by hand from measured speech segments; sentence starts snapped). Key words:
//  0 Race 3 doosre 7 overtake 9 Ab 11 kaunse 14 ho? 15 Sirf 17 percent 26 Paanch 29 batao! 30 Pehle 33 jawab: 34 B,
// 35 iPhone! 36 Pyramid, 37 Cleopatra 39 pachchees 42 purana 44 Sahi 47 shukriya! 48 Ab 51 sawaal. 52 Ek 53 daud
// 57 Aage 59 ek, 60 phir 62 do, 63 aur 64 peeche 66 tum. 67 Tum 68 doosre 72 peeche 73 chhod 76 Toh 80 kaunse 83 ho?
// 84 A: 85 pehle! 86 B: 87 doosre! 88 C: 89 teesre! 90 Comment 97 Time 98 shuru! [5 s] 99 Jawab? 100 Kal 104 Us
// 105 dost 107 bhejo 112 hamesha 113 first 116 Aapka 118 Jawab 119 kal! 120 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Medal, NameTag, Person, Pyramid, Runner, RUNNER_SHIRTS, Smartphone, Track } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c19-daud-race/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c19-daud-race/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 53);
const COUNT_AT = t.end(98);

const S = {
  hook: [0, at(15)],
  dare: [at(15), at(30)],
  kal: [at(30), at(36)],
  kalwhy: [at(36), at(48) - 10],
  race: [at(48) - 10, at(67)],
  overtake: [at(67), at(76)],
  question: [at(76), at(86)],
  options: [at(86), at(90)],
  countdown: [at(90), at(99)],
  held: [at(99), at(116)],
  end: [at(116), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Pehle", icon: <Medal kind="gold" label="1" size={200} />, at: at(84) },
  { label: "Doosre", icon: <Medal kind="silver" label="2" size={200} />, at: at(86) },
  { label: "Teesre", icon: <Medal kind="bronze" label="3" size={200} />, at: at(88) },
];

const QUESTION = "Doosre ko overtake kiya. Ab tum kaunse number pe?";

// One track layout for every race scene: top 640, 420 tall, three lanes whose bottoms are at 820, 940 and 1060.
const TRACK_TOP = 640;
const RUNNER = 290;
const FOOT = (RUNNER * 157) / 160;
const laneTops = (top: number) => [top + 180 - FOOT, top + 300 - FOOT, top + 420 - FOOT];

/** Three runners on the track. x positions are functions of the frame, so each scene can stage its own overtake. */
const Race: React.FC<{ x1: (f: number) => number; x2: (f: number) => number; xYou: (f: number) => number; glowYou?: boolean; top?: number }> = ({ x1, x2, xYou, glowYou, top = TRACK_TOP }) => {
  const frame = useCurrentFrame();
  const LANE_TOP = laneTops(top);
  return (
    <>
      <Track top={top} height={420} />
      <div style={{ position: "absolute", left: x1(frame), top: LANE_TOP[0] }}>
        <Runner size={RUNNER} bib="1" shirt={RUNNER_SHIRTS.one} phase={0} />
      </div>
      <div style={{ position: "absolute", left: x2(frame), top: LANE_TOP[1] }}>
        <Runner size={RUNNER} bib="2" shirt={RUNNER_SHIRTS.two} phase={1.3} />
      </div>
      <div style={{ position: "absolute", left: xYou(frame), top: LANE_TOP[2] }}>
        <Runner size={RUNNER} bib="TUM" phase={2.4} speed={1.25} glow={glowYou} />
      </div>
    </>
  );
};

const ramp = (from: number, to: number, a: number, z: number) => (f: number) => interpolate(f, [from, to], [a, z], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(7)} volume={0.5} />
    <Sfx name="boom" at={at(17)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(34)} volume={0.8} />
    <Sfx name="dhol" at={at(42)} />
    <Sfx name="whoosh" at={S.race[0]} />
    <Sfx name="dhol" at={at(59)} />
    <Sfx name="dhol" at={at(62)} />
    <Sfx name="clang" at={at(66)} volume={0.5} />
    <Sfx name="whoosh" at={at(72)} />
    <Sfx name="boom" at={at(73)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(84)} />
    <Sfx name="dhol" at={at(86)} />
    <Sfx name="dhol" at={at(88)} />
    <Sfx name="clang" at={at(90)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(100)} />
    <Sfx name="dhol" at={at(113)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(119)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(17), at(34), at(73), at(100)]}
    cuts={[S.kal[0], S.race[0], S.overtake[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Race", "doosre", "overtake", "kaunse", "percent", "B,", "iPhone!", "pachchees", "purana", "shukriya!", "daud", "ek,", "do,", "tum.", "chhod", "pehle!", "doosre!", "teesre!", "shuru!", "Kal", "first", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: three runners; TUM catches and passes runner 2 on "overtake"; "2 KO PAAR! AB?" */}
    <Between from={0} to={S.dare[1]}>
      <Race x1={() => 660} x2={() => 360} xYou={ramp(at(2), at(8), 60, 500)} top={760} />
      <QMark x={600} y={760} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="2 KO PAAR KIYA! AB?" at={-6} x={540} y={1205} size={74} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 1300 }}>
            <Sticker text="5 second mein batao!" at={at(26)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, iPhone. The pyramid far left, Cleopatra close to the phone on the right */}
    <Between from={S.kal[0]} to={S.kalwhy[1]}>
      <div style={{ position: "absolute", left: 40, top: 900 }}>
        <PopIn at={S.kal[0] + 4}>
          <Pyramid kind="egypt" width={250} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 470, top: 760 }}>
        <Queen size={360} at={S.kal[0] + 8} turnAt={at(35)} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 820 }}>
        <PopIn at={at(35)}>
          <Smartphone size={280} />
        </PopIn>
      </div>
    </Between>
    {(["kal", "kalwhy"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <AnswerCard label="Kal ka jawab" answer="B) iPhone!" why="Pyramid, Cleopatra se ~2,500 saal purana" at={S.kal[0] + 2} />
        </div>
        {name === "kalwhy" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <NameTag name="Sahi bataane waalon, shukriya!" at={at(44)} tone="accent" />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* story 1: the race. 1 ahead, then 2, and TUM at the back */}
    <Between from={S.race[0]} to={S.race[1]}>
      <Race x1={() => 660} x2={() => 380} xYou={() => 70} />
    </Between>
    <SceneBlock name="race" from={S.race[0]} to={S.race[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ek daud chal rahi hai!" highlight="daud" at={S.race[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Aage 1, phir 2..." at={at(57)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="...aur peeche TUM!" at={at(63)} tone="accent" />
      </div>
    </SceneBlock>

    {/* story 2: the overtake, acted out. TUM sprints past runner 2 */}
    <Between from={S.overtake[0]} to={S.overtake[1]}>
      <Race x1={ramp(S.overtake[0], S.overtake[1], 660, 720)} x2={() => 400} xYou={ramp(at(68), at(74), 70, 520)} glowYou />
    </Between>
    <SceneBlock name="overtake" from={S.overtake[0]} to={S.overtake[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="TUM ne 2 ko overtake kiya!" highlight="overtake" at={S.overtake[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1150, transform: "translateX(-50%)" }}>
        <NameTag name="Doosre number waale ko peeche chhoda!" at={at(73)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #19" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={400} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={at(84)}>
      <div style={{ position: "absolute", left: 540 - (300 * 0.75) / 2, top: 700 }}>
        <Runner size={300} bib="TUM" speed={1.25} glow />
      </div>
      <QMark x={330} y={760} />
      <QMark x={760} y={760} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: the race goes on, with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Race x1={() => 660} x2={() => 280} xYou={() => 480} />
      <QMark x={590} y={640} />
      <QMark x={880} y={520} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="1, 2 ya 3? Kal pata chalega!" at={at(100) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'Main hamesha first' wale dost ko bhejo!" at={at(104)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(120)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(116)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Cleopatra looks left (towards the pyramid), then turns right (towards the phone) from `turnAt`. */
const Queen: React.FC<{ size: number; at: number; turnAt: number }> = ({ size, at: from, turnAt }) => {
  const frame = useCurrentFrame();
  return <Person who="cleopatra" size={size} at={from} flip={frame >= turnAt} />;
};

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
