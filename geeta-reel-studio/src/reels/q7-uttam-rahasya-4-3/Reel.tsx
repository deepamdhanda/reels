// Gita Quiz #7: "Uttam rahasya" in Gita 4.3 (the yoga is the supreme secret). Meaning only, no Sanskrit shown. Puzzle reel (Format B), built like src/reels/q6-rajarshi-4-2.
// Word indices come from projects/q7-uttam-rahasya-4-3/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  7 ref  10 oa  13 ob  16 oc  18 rev  21 kal  27 cq  33 ca  35 cb  37 cc  39 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q7-uttam-rahasya-4-3/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q7-uttam-rahasya-4-3/vo.wav";
const PAUSE_AFTER = 17;
const est = (n: number) => n * 0.8 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(41) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(7)],
  ref: [at(7), at(10)],
  question: [at(10), at(17)],
  countdown: [at(17), at(18)],
  reveal: [at(18), at(21)],
  recap: [at(21), at(27)],
  closing: [at(27), at(39)],
  end: [at(39), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.ref[0]} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(10)} />
    <Sfx name="dhol" at={at(13)} />
    <Sfx name="dhol" at={at(16)} />
    <Sfx name="clang" at={at(17)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(18)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="dhol" at={at(35)} />
    <Sfx name="dhol" at={at(37)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #7 · Gita 4.3", question: "Yog ko Krishna ne kya kaha?", options: ["Aam baat", "Uttam rahasya", "Kahani"], optionsAt: [at(10), at(13), at(16)], correct: 1 };
const CLOSING = { label: "Kal ka sawaal", question: "Arjun kal kis par sawaal uthayenge?", options: ["Krishna ka janm", "Rath ka rang", "Yuddh ki tithi"], optionsAt: [at(33), at(35), at(37)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(18)]}
    cuts={[S.ref[0], S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["kaha?", "Uttam", "rahasya!", "Bhakt", "sakha!", "sawaal", "kal!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="sanjay" size={460} at={-30} talk={[[at(0), at(17)]]} />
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(39)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Yog ko kya kaha?" highlight="kaha?" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["ref", "question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.ref[0]} revealAt={at(18)} size={62} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 930 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1190)}>
        <CommentBanner at={at(17)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(18)} x={540} y={1050} />
      <div style={box(1040)}>
        <Title text="Uttam rahasya!" highlight="rahasya!" at={at(18) + 6} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Bhakt aur sakha" why="Gita 4.3: tu mera bhakt aur sakha hai" at={S.recap[0]} />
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
