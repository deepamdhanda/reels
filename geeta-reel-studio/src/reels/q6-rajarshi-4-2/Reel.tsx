// Gita Quiz #6: "Rajarshi" in Gita 4.2 (saintly kings who knew the yoga). Meaning only, no Sanskrit shown. Puzzle reel (Format B), built like src/reels/q5-surya-se-manu.
// Word indices come from projects/q6-rajarshi-4-2/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  4 ref  7 oa  9 ob  11 oc  13 rev  15 kal  20 cq  27 ca  31 cb  33 cc  36 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q6-rajarshi-4-2/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q6-rajarshi-4-2/vo.wav";
const PAUSE_AFTER = 12;
const est = (n: number) => n * 0.85 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(37) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(4)],
  ref: [at(4), at(7)],
  question: [at(7), at(12)],
  countdown: [at(12), at(13)],
  reveal: [at(13), at(15)],
  recap: [at(15), at(20)],
  closing: [at(20), at(36)],
  end: [at(36), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.ref[0]} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(7)} />
    <Sfx name="dhol" at={at(9)} />
    <Sfx name="dhol" at={at(11)} />
    <Sfx name="clang" at={at(12)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(13)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="dhol" at={at(31)} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #6 · Gita 4.2", question: "Rajarshi kaun?", options: ["Raja", "Rishi", "Dono"], optionsAt: [at(7), at(9), at(11)], correct: 2 };
const CLOSING = { label: "Kal ka sawaal", question: "Krishna Arjun ko yog kyun dete hain?", options: ["Bhakt aur sakha", "Raja", "Yodha"], optionsAt: [at(27), at(31), at(33)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(13)]}
    cuts={[S.ref[0], S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["Rajarshi:", "rishi?", "Dono!", "Kho", "gaya!", "kyun", "Bhakt", "sakha,", "kal!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="sanjay" size={460} at={-30} talk={[[at(0), at(12)]]} />
      </div>
      <Between from={0} to={S.question[0]}>
        <QMark x={540} y={640} />
      </Between>
    </Between>
    <Between from={S.reveal[0]} to={S.recap[0]}>
      <div style={{ position: "absolute", left: 540 - (440 * 200) / 330 / 2, top: 800 }}>
        <Person who="sanjay" size={440} at={S.reveal[0] + 4} glowAt={S.reveal[0] + 10} talk={[[S.reveal[0], S.recap[0]]]} />
      </div>
    </Between>
    <Between from={S.closing[0]} to={END}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 1000 }}>
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(36)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Rajarshi: raja ya rishi?" highlight="rishi?" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["ref", "question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.ref[0]} revealAt={at(13)} size={62} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 930 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1190)}>
        <CommentBanner at={at(12)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(13)} x={540} y={1050} />
      <div style={box(1040)}>
        <Title text="Dono!" highlight="Dono!" at={at(13) + 6} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Kho gaya" why="Gita 4.2: bahut samay mein yeh yog kho gaya" at={S.recap[0]} />
      </div>
    </SceneBlock>

    <SceneBlock name="closing" from={S.closing[0]} to={S.closing[1]}>
      <div style={box(SAFE.top + 10)}>
        <QuestionCard {...CLOSING} at={S.closing[0]} size={62} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="KAL" lead="Apna guess likho" sub="Jawab kal ki reel mein. Follow karo!" at={S.end[0]} />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
