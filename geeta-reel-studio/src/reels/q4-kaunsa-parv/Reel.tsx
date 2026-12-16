// Gita Quiz #4: which parva holds the Gita? Opens with the answer to Quiz #3. Puzzle reel (Format B in STRATEGY.md), built like src/reels/q1-pehla-sawaal.
// Word indices come from projects/q4-kaunsa-parv/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  7 k1  12 k2  17 q0  20 q1  27 oa  30 ob  33 oc  36 ask  40 rev  45 why  60 e1  66 e2
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { NameTag, Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q4-kaunsa-parv/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q4-kaunsa-parv/vo.wav";
const PAUSE_AFTER = 39;
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(73) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(7)],
  recap: [at(7), at(17)],
  question: [at(17), at(36)],
  countdown: [at(36), at(40)],
  reveal: [at(40), at(45)],
  why: [at(45), at(60)],
  end: [at(60), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="boom" at={at(7) + 10} volume={0.6} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="dhol" at={at(30)} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="clang" at={at(36)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(40)} />
    <Sfx name="whoosh" at={S.why[0]} />
    <Sfx name="shankh" at={S.why[0]} volume={0.25} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(66)} />
  </>
);

const QUESTION = { label: "Gita Quiz #4", question: "Gita, Mahabharata ke kis parv mein hai?", options: ["Adi Parv", "Bhishma Parv", "Shanti Parv"], optionsAt: [at(27), at(30), at(33)], correct: 1 };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(7) + 10, at(40)]}
    cuts={[S.recap[0], S.question[0], S.why[0], S.end[0]]}
    keywords={["Asli", "atharah!", "sawaal.", "parv", "Bhishma", "chhatha", "adhyay", "bhejo", "Shanti"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.question[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 770 }}>
        <Person who="sanjay" size={460} at={-30} talk={[[S.recap[0], S.question[0]]]} />
      </div>
      <Between from={0} to={S.recap[0]}>
        <QMark x={540} y={640} />
      </Between>
    </Between>
    <Between from={S.why[0]} to={S.end[0]}>
      <div style={{ position: "absolute", left: 540 - (440 * 200) / 330 / 2, top: 800 }}>
        <Person who="sanjay" size={440} at={S.why[0] + 4} glowAt={S.why[0] + 10} talk={[[S.why[0], S.end[0]]]} />
      </div>
    </Between>
    <Between from={S.end[0]} to={END}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={380} at={S.end[0] + 6} raiseAt={at(66)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Asli Gita fan hi yeh jaanta hai!" highlight="Asli Gita fan" at={-10} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab · Gita Quiz #3" answer="18" why="7 + 11 = 18 akshauhini" at={S.recap[0]} />
      </div>
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.question[0]} revealAt={at(40)} size={62} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 930 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1190)}>
        <CommentBanner at={at(36)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(40)} x={540} y={1050} />
      <div style={box(980)}>
        <Title text="Bhishma Parv!" highlight="Bhishma Parv!" at={at(40) + 6} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="why" from={S.why[0]} to={S.why[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard answer="Bhishma Parv" why="Mahabharata ka chhatha parv. Gita ke 18 adhyay isi ke andar." source="Mahabharata, Bhishma Parv" at={S.why[0]} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="BHISHMA" lead="Sahi tha?" sub="Us dost ko bhejo jo bolega Shanti Parv" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name="Shanti Parv bolne wala dost" at={at(66)} tone="accent" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
