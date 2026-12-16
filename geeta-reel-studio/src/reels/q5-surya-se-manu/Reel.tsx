// Gita Quiz #5: who did the sun (Vivasvan) pass the yoga to? Gita 4.1, meaning only (no Sanskrit shown). Puzzle reel (Format B in STRATEGY.md), built like src/reels/q4-kaunsa-parv.
// Word indices come from projects/q5-surya-se-manu/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  5 ref  15 q  18 oa  20 ob  22 oc  24 rev  26 kal  30 cq  37 ca  39 cb  42 cc  44 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q5-surya-se-manu/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q5-surya-se-manu/vo.wav";
const PAUSE_AFTER = 23;
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(45) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(5)],
  ref: [at(5), at(15)],
  question: [at(15), at(23)],
  countdown: [at(23), at(24)],
  reveal: [at(24), at(26)],
  recap: [at(26), at(30)],
  closing: [at(30), at(44)],
  end: [at(44), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.ref[0]} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(18)} />
    <Sfx name="dhol" at={at(20)} />
    <Sfx name="dhol" at={at(22)} />
    <Sfx name="clang" at={at(23)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(24)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(37)} />
    <Sfx name="dhol" at={at(39)} />
    <Sfx name="dhol" at={at(42)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #5 · Gita 4.1", question: "Surya ne yog aage kise diya?", options: ["Manu", "Arjun", "Bhishma"], optionsAt: [at(18), at(20), at(22)], correct: 0 };
const CLOSING = { label: "Kal ka sawaal", question: "Yeh yog bahut samay baad kya hua?", options: ["Kho gaya", "Phail gaya", "Badal gaya"], optionsAt: [at(37), at(39), at(42)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(24)]}
    cuts={[S.ref[0], S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["Surya", "kisko", "Manu", "Arjun", "Bhishma", "Kal", "Kho", "phail", "badal", "kal!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="sanjay" size={460} at={-30} talk={[[at(5), at(18)]]} />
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(44)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Surya ne yog kisko diya?" highlight="kisko" at={-10} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    {(["ref", "question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.ref[0]} revealAt={at(24)} size={62} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 930 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1190)}>
        <CommentBanner at={at(23)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(24)} x={540} y={1050} />
      <div style={box(1040)}>
        <Title text="Manu!" highlight="Manu!" at={at(24) + 6} size={110} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Surya" why="Gita 4.1: Krishna ne yog Vivasvan (Surya) ko bataya" at={S.recap[0]} />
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
