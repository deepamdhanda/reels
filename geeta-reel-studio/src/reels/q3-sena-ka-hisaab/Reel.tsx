// Gita Quiz #3: the armies' maths (answer held back for Quiz #4). Puzzle reel (Format B in STRATEGY.md), built like src/reels/q1-pehla-sawaal.
// Word indices come from projects/q3-sena-ka-hisaab/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  8 q1  13 q2  17 q3  20 hint  35 ask  37 held  42 e1  49 e2
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Battlefield, NameTag, Person } from "../../characters";
import { BigMark, Between, CommentBanner, Countdown, CountdownTicks, HeldBackCard, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q3-sena-ka-hisaab/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q3-sena-ka-hisaab/vo.wav";
const PAUSE_AFTER = 36;
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(57) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(8)],
  question: [at(8), at(35)],
  countdown: [at(35), at(37)],
  held: [at(37), at(49)],
  end: [at(49), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={at(0) + 6} volume={0.6} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(8) + 8} />
    <Sfx name="dhol" at={at(13) + 8} />
    <Sfx name="clang" at={at(17)} volume={0.4} />
    <Sfx name="tick" at={at(20)} />
    <Sfx name="clang" at={at(35)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(37)} volume={0.7} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(49)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(37)]}
    cuts={[S.question[0], S.held[0], S.end[0]]}
    keywords={["toppers", "saat", "gyaarah", "kitni?", "Hint:", "yudh", "adhyay", "kal", "number", "bhejo", "topper"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.held[0]}>
      <Battlefield at={-20} x={540} y={1000} r={280} />
      {/* Arjun for the Pandavas, Dhritarashtra (the Kauravas' father) for the Kauravas. */}
      <div style={{ position: "absolute", left: 10, top: 900 }}>
        <Person who="arjun" size={400} at={-30} raiseAt={at(8)} />
      </div>
      <div style={{ position: "absolute", left: 828, top: 900 }}>
        <Person who="dhritarashtra" size={400} at={-26} flip raiseAt={at(13)} />
      </div>
      <BigMark text="7" at={at(8) + 8} x={380} y={650} />
      <BigMark text="11" at={at(13) + 8} x={700} y={650} />
      <Between from={at(17)} to={S.held[0]}>
        <QMark x={540} y={640} size={130} />
      </Between>
    </Between>
    <Between from={S.end[0]} to={END}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={380} at={S.end[0] + 6} raiseAt={at(49)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Sirf toppers" highlight="toppers" at={-10} size={140} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 170)}>
        <Title text="5 second mein solve karte hain!" highlight="5 second" at={-4} size={76} showHandle={false} />
      </div>
    </SceneBlock>

    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="Gita Quiz #3" reference="Maths" question="Pandav 7 + Kaurav 11 akshauhini = ?" at={S.question[0]} size={62} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="hint" from={at(20)} to={S.held[0]}>
      <div style={{ position: "absolute", left: 60, top: 548 }}>
        <Sticker text="Hint: yudh ke din = Gita ke adhyay" at={at(20)} rotate={-2} />
      </div>
    </SceneBlock>

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 440, top: 900 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1228)}>
        <CommentBanner at={at(35)} text="Comment mein number likho" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 60)}>
        <HeldBackCard at={at(37)} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="NUMBER" lead="Apna jawab likho" sub="Us dost ko bhejo jo maths topper hai" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name="Maths topper dost" at={at(49)} tone="accent" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
