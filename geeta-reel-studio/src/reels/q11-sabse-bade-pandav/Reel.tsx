// Gita Quiz #11: eldest Pandava (Yudhishthir), a Mahabharata fact. No Sanskrit shown.
// Puzzle reel (Format B), built like src/reels/q9-bahut-janm-4-5.
// Word indices come from public/reels/q11-sabse-bade-pandav/captions.words.json.
// 7 q  13 oa  15 ob  17 oc  19 rev  21 kal  25 cq  32 ca  34 cb  36 cc  40 end
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, RayBurst } from "../../motion";
import { Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q11-sabse-bade-pandav/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q11-sabse-bade-pandav/vo.wav";
const PAUSE_AFTER = 18;
const est = (n: number) => n * 0.8 + (n > PAUSE_AFTER ? 3.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(46) + 1.4);
const END = durationInFrames;
const SECONDS = 3;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(7)],
  question: [at(7), COUNT_AT],
  countdown: [COUNT_AT, at(19)],
  reveal: [at(19), at(21)],
  recap: [at(21), at(25)],
  closing: [at(25), at(40)],
  end: [at(40), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(0) + 6} volume={0.45} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(13)} />
    <Sfx name="dhol" at={at(15)} />
    <Sfx name="dhol" at={at(17)} />
    <Sfx name="clang" at={COUNT_AT} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(19)} />
    <Sfx name="whoosh" at={S.recap[0]} />
    <Sfx name="whoosh" at={S.closing[0]} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="dhol" at={at(34)} />
    <Sfx name="dhol" at={at(36)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="shankh" at={S.end[0]} volume={0.25} />
  </>
);

const QUESTION = { label: "Gita Quiz #11 · Mahabharat", question: "Paanch Pandavon mein sabse bade?", options: ["Arjun", "Yudhishthir", "Bhim"], optionsAt: [at(13), at(15), at(17)], correct: 1 };
const CLOSING = { label: "Kal ka sawaal", question: "Kauravon mein sabse bade kaun?", options: ["Duryodhan", "Dushasan", "Vikarn"], optionsAt: [at(32), at(34), at(36)] };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(19)]}
    cuts={[S.question[0], S.reveal[0], S.recap[0], S.closing[0], S.end[0]]}
    keywords={["महाभारत", "सेकंड", "बड़े", "युधिष्ठिर!", "दिव्य!", "कल!", "भेजो!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.reveal[0]}>
      <div style={{ position: "absolute", left: 540 - (460 * 200) / 330 / 2, top: 800 }}>
        <Person who="arjun" size={460} at={-30} talk={[[at(0), at(18) + 12]]} />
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
        <Person who="arjun" size={380} at={S.closing[0] + 6} raiseAt={at(40)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Sabse bade Pandav?" highlight="bade" at={-10} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...QUESTION} at={S.question[0]} revealAt={at(19)} size={58} />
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
      <RayBurst at={at(19)} x={540} y={1050} />
      <div style={box(1250)}>
        <Title text="Yudhishthir!" highlight="Yudhishthir!" at={at(19) + 6} size={100} showHandle={false} />
      </div>
    </SceneBlock>

    <SceneBlock name="recap" from={S.recap[0]} to={S.recap[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="Divya" why="Gita 4.9: Krishna ke janm-karm" at={S.recap[0]} />
      </div>
    </SceneBlock>

    <SceneBlock name="closing" from={S.closing[0]} to={S.closing[1]}>
      <div style={box(SAFE.top + 10)}>
        <QuestionCard {...CLOSING} at={S.closing[0]} size={62} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="BHAIYA" lead="Apna guess likho" sub="Bade bhai-behen ko bhejo. Jawab kal!" at={S.end[0]} />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
