// Reel "c27-kilo-kapas" for @gyaankadhamaka. Claude fills this in (see .claude/skills/puzzle-reels/SKILL.md).
// Time scenes to SPOKEN WORDS: at(n) is the frame where word n starts, with an estimate until the voice exists.
// Examples: src/reels/preview/Reel.tsx (puzzle look), and the story version in the Gita studio:
// ../geeta-reel-studio/src/reels/q1-pehla-sawaal/Reel.tsx (characters, line-up, story scenes).
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c27-kilo-kapas/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c27-kilo-kapas/vo.wav";
const PAUSE_AFTER = 12; // last word before [[PAUSE 5]]
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(30) + 1.4);
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(4)],
  question: [at(4), at(10)],
  countdown: [at(10), at(PAUSE_AFTER + 1)],
  end: [at(PAUSE_AFTER + 1), durationInFrames],
} as const;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell brand={brand} debugSafeZones={debugSafeZones} probe={probe} words={words} audio={AUDIO} hits={[S.end[0]]} cuts={[S.question[0], S.end[0]]} keywords={[]} sounds={<CountdownTicks at={COUNT_AT} />}>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 120)}>
        <Title text="Your punchy hook" highlight="punchy" at={-10} size={120} showHandle={false} />
      </div>
    </SceneBlock>
    {(["question", "countdown"] as const).map((n) => (
      <SceneBlock key={n} name={n} from={S[n][0]} to={S[n][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #1" question="Your question?" options={["A", "B", "C"]} at={S.question[0]} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 380, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} size={260} />
      </div>
      <div style={box(1280)}>
        <CommentBanner at={S.countdown[0]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 20)}>
        <EndCard keyword="DHAMAKA" lead="Sahi tha?" sub="Us dost ko bhejo" at={S.end[0]} />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
