// Gita Quiz #8: Arjun's question in Gita 4.4 (Vivasvan was born earlier than Krishna, so how did Krishna teach him?). Meaning only, no Sanskrit shown.
// Puzzle reel (Format B), built like src/reels/q7-uttam-rahasya-4-3.
// Word indices come from public/reels/q8-arjun-ka-sawaal-4-4/captions.words.json.
// 0 h1  7 ref  10 oa  12 ob  14 oc  16 rev  18 kal  24 cq  29 ca  31 cb  33 cc  35 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q8-arjun-ka-sawaal-4-4/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q8-arjun-ka-sawaal-4-4/vo.wav";
const PAUSE_AFTER = 15;
const est = (n: number) => n * 0.8 + (n > PAUSE_AFTER ? 3.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(37) + 1.4);
const END = durationInFrames;
const SECONDS = 3;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(7)],
  ref: [at(7), at(10)],
  question: [at(10), COUNT_AT],
  countdown: [COUNT_AT, at(16)],
  reveal: [at(16), at(18)],
  recap: [at(18), at(24)],
  closing: [at(24), at(35)],
  end: [at(35), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.ref[0]} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(10)} />
    <Sfx name="dhol" at={at(12)} />
    <Sfx name="dhol" at={at(14)} />
    <Sfx name="clang" at={COUNT_AT} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(16)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(29)} />
    <Sfx name="dhol" at={at(31)} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #8 · Gita 4.4", question: "Arjun ke anusaar, pehle kiska janm hua?", options: ["Krishna", "Vivasvan (Surya)", "Manu"], optionsAt: [at(10), at(12), at(14)], correct: 1 };
const CLOSING = { label: "Kal ka sawaal", question: "Kiske bahut janm beet chuke?", options: ["Sirf Krishna", "Krishna aur Arjun", "Sirf Surya"], optionsAt: [at(29), at(31), at(33)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(16)]}
    cuts={[S.ref[0], S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["जन्म", "हुआ?", "विवस्वान!", "कृष्ण", "बहुत", "कल!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="arjun" size={460} at={-30} talk={[[at(0), at(15) + 12]]} />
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(35)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Pehle kiska janm?" highlight="janm?" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["ref", "question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.ref[0]} revealAt={at(16)} size={58} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 930 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1190)}>
        <CommentBanner at={COUNT_AT} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(16)} x={540} y={1050} />
      <div style={box(1040)}>
        <Title text="Vivasvan!" highlight="Vivasvan!" at={at(16) + 6} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Krishna ka janm" why="Gita 4.4: Arjun ka sawaal" at={S.recap[0]} />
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
