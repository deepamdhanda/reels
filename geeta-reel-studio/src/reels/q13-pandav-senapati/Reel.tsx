// Gita Quiz #13: who commanded the Pandava army (Dhrishtadyumna), a Mahabharata fact. No Sanskrit shown.
// Puzzle reel (Format B), built like src/reels/q11-sabse-bade-pandav.
// Word indices come from public/reels/q13-pandav-senapati/captions.words.json.
// 6 q  10 oa  12 ob  14 oc  15 count end  16 rev  17 kal  21 cq  30 ca  32 cb  34 cc  36 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q13-pandav-senapati/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q13-pandav-senapati/vo.wav";
const PAUSE_AFTER = 14;
const est = (n: number) => n * 0.6 + (n > PAUSE_AFTER ? 3.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(42) + 1.4);
const END = durationInFrames;
const SECONDS = 3;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(6)],
  question: [at(6), COUNT_AT],
  countdown: [COUNT_AT, at(15)],
  reveal: [at(15), at(17)],
  recap: [at(17), at(21)],
  closing: [at(21), at(36)],
  end: [at(36), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(10)} />
    <Sfx name="dhol" at={at(12)} />
    <Sfx name="dhol" at={at(14)} />
    <Sfx name="clang" at={COUNT_AT} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(16)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(30)} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="dhol" at={at(34)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #13 · Mahabharat", question: "Pandavon ke senapati kaun?", options: ["Arjun", "Bhima", "Dhrishtadyumna"], optionsAt: [at(10), at(12), at(14)], correct: 2 };
const CLOSING = { label: "Kal ka sawaal", question: "Bhishma ke baad Kaurav senapati?", options: ["Drona", "Karna", "Shalya"], optionsAt: [at(30), at(32), at(34)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(16)]}
    cuts={[S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["सेनापति", "सेकंड", "धृष्टद्युम्न!", "भीष्म!", "कल!", "कमेंट"]}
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(36)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Senapati kaun?" highlight="kaun?" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.question[0]} revealAt={at(16)} size={58} />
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
      <div style={box(1250)}>
        <Title text="Dhrishtadyumna!" highlight="Dhrishta" at={at(16) + 6} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Bhishma" why="Kauravon ke pehle senapati" at={S.recap[0]} />
      </div>
    </SceneBlock>

    <SceneBlock name="closing" from={S.closing[0]} to={S.closing[1]}>
      <div style={box(SAFE.top + 10)}>
        <QuestionCard {...CLOSING} at={S.closing[0]} size={62} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="ABC" lead="Sirf ek akshar likho" sub="A, B ya C. Jawab kal!" at={S.end[0]} />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
