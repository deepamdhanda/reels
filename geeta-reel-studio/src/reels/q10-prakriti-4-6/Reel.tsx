// Gita Quiz #10: Gita 4.6 (Krishna: though unborn, he manifests by resorting to his own prakriti). Meaning only, no Sanskrit shown.
// Puzzle reel (Format B), built like src/reels/q9-bahut-janm-4-5.
// Word indices come from public/reels/q10-prakriti-4-6/captions.words.json.
// 10 ref  13 oa  16 ob  18 oc  19 last-q  20 rev  23 kal  27 cq  36 ca  38 cb  40 cc  43 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q10-prakriti-4-6/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q10-prakriti-4-6/vo.wav";
const PAUSE_AFTER = 19;
const est = (n: number) => n * 0.8 + (n > PAUSE_AFTER ? 3.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(44) + 1.4);
const END = durationInFrames;
const SECONDS = 3;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(10)],
  ref: [at(10), at(13)],
  question: [at(13), COUNT_AT],
  countdown: [COUNT_AT, at(20)],
  reveal: [at(20), at(23)],
  recap: [at(23), at(27)],
  closing: [at(27), at(42)],
  end: [at(42), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.ref[0]} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(13)} />
    <Sfx name="dhol" at={at(16)} />
    <Sfx name="dhol" at={at(18)} />
    <Sfx name="clang" at={COUNT_AT} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(20)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(36)} />
    <Sfx name="dhol" at={at(38)} />
    <Sfx name="dhol" at={at(40)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #10 · Gita 4.6", question: "Ajanma hain, phir prakat. Kiska sahara?", options: ["Apni prakriti", "Kismat", "Devta"], optionsAt: [at(13), at(16), at(18)], correct: 0 };
const CLOSING = { label: "Kal ka sawaal", question: "Krishna ke janm aur karm kaise hain?", options: ["Divya", "Saadharan", "Gupt"], optionsAt: [at(36), at(38), at(40)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(20)]}
    cuts={[S.ref[0], S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["अजन्मा", "प्रकट", "प्रकृति!", "अजन्मा!", "कैसे", "कल!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="arjun" size={460} at={-30} talk={[[at(0), at(19) + 12]]} />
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(42)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ajanma, phir prakat?" highlight="prakat?" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["ref", "question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.ref[0]} revealAt={at(20)} size={58} />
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
      <RayBurst at={at(20)} x={540} y={1050} />
      <div style={box(1040)}>
        <Title text="Apni prakriti!" highlight="prakriti!" at={at(20) + 6} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Ajanma" why="Gita 4.6: Krishna" at={S.recap[0]} />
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
