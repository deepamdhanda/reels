// Gita Quiz #2: the riddle of Arjun's conch (Gita 1.15). Puzzle reel (Format B in STRATEGY.md), built like src/reels/q1-pehla-sawaal.
// Word indices come from projects/q2-shankh-ka-naam/captions.txt. Sentence starts are fixed by tools/snap-times.mjs.
// 0 h1  7 h2  8 r1  12 r2  21 r3  27 r4  32 ask  37 rev  40 rev2  43 w1  49 w2  54 w3  58 w4  62 w5  63 e1  70 e2
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, ConchShell, Feather, RayBurst } from "../../motion";
import { NameTag, Person } from "../../characters";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q2-shankh-ka-naam/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q2-shankh-ka-naam/vo.wav";
const PAUSE_AFTER = 36;
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(76) + 1.4);
const END = durationInFrames;
const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(8)],
  riddle: [at(8), at(32)],
  countdown: [at(32), at(37)],
  reveal: [at(37), at(43)],
  why: [at(43), at(63)],
  end: [at(63), END],
} as const;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={at(0) + 4} volume={0.6} />
    <Sfx name="clang" at={at(7)} volume={0.45} />
    <Sfx name="whoosh" at={S.riddle[0]} />
    <Sfx name="dhol" at={at(12)} />
    <Sfx name="dhol" at={at(21)} />
    <Sfx name="clang" at={at(32)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(37)} />
    <Sfx name="shankh" at={at(37) + 6} volume={0.4} />
    <Sfx name="whoosh" at={S.why[0]} />
    <Sfx name="dhol" at={at(49)} />
    <Sfx name="dhol" at={at(54)} />
    <Sfx name="dhol" at={at(62)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(70)} />
  </>
);

const CONCHES = [
  { name: "Panchajanya", who: "Shri Krishna", cx: 210, word: at(49) },
  { name: "Devadatta", who: "Arjun", cx: 510, word: at(54) },
  { name: "Paundra", who: "Bheem", cx: 810, word: at(62) },
];

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(37)]}
    cuts={[S.riddle[0], S.reveal[0], S.why[0], S.end[0]]}
    keywords={["galat", "Tum?", "hathiyaar", "goonj", "Arjun", "naam", "Devadatta!", "Panchajanya", "Paundra!", "shankh.", "bhejo", "Gandiv!"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.why[0]}>
      <div style={{ position: "absolute", left: 80, top: 760 }}>
        <Person who="arjun" size={440} at={-30} raiseAt={at(37)} />
      </div>
      <ConchShell at={-20} x={430} y={860} size={260} glowAt={at(37)} soundAt={at(37)} />
      {/* The "?" goes once the answer is out. */}
      <Between from={0} to={at(37)}>
        <QMark x={560} y={740} />
      </Between>
    </Between>
    <Between from={S.why[0]} to={S.end[0]}>
      {CONCHES.map((c, i) => (
        <ConchShell key={c.name} at={S.why[0] + i * 5} x={c.cx - 115} y={720} size={230} glowAt={c.name === "Devadatta" ? c.word : undefined} soundAt={c.word + 4 + i} />
      ))}
      <Feather at={at(49)} x={150} y={545} size={105} rotate={-10} />
    </Between>
    <Between from={S.end[0]} to={END}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={380} at={S.end[0] + 6} raiseAt={at(70)} />
      </div>
    </Between>

    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Zyaadatar log iska jawab galat dete hain!" highlight="galat" at={-10} size={92} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 330)}>
        <Title text="Tum?" highlight="Tum?" at={at(7)} size={130} showHandle={false} />
      </div>
    </SceneBlock>

    {(["riddle", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="Gita Quiz #2" reference="Riddle" question="Hathiyaar nahi. Yudh se pehle meri goonj uthi. Arjun ke haath mein tha. Mera naam?" at={S.riddle[0]} size={52} />
        </div>
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 750, top: 760 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={200} />
      </div>
      <div style={box(1228)}>
        <CommentBanner at={at(32)} text="Comment mein naam likho" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="reveal" from={S.reveal[0]} to={S.reveal[1]}>
      <RayBurst at={at(37)} x={560} y={990} />
      <div style={box(SAFE.top + 10)}>
        <AnswerCard answer="Devadatta" why="Arjun ka shankh" source="Gita 1.15" at={at(37)} />
      </div>
    </SceneBlock>

    <SceneBlock name="why" from={S.why[0]} to={S.why[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Shri Krishna: Panchajanya" highlight="Panchajanya" at={at(49)} size={64} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 90)}>
        <Title text="Arjun: Devadatta" highlight="Devadatta" at={at(54)} size={64} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 170)}>
        <Title text="Bheem: Paundra" highlight="Paundra" at={at(62)} size={64} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 560 }}>
        <Sticker text="Gita 1.15" at={S.why[0] + 4} rotate={3} />
      </div>
      {CONCHES.map((c) => (
        <div key={c.name} style={{ position: "absolute", top: 965, left: c.cx, transform: "translateX(-50%)" }}>
          <NameTag name={c.name} at={c.word} tone={c.name === "Devadatta" ? "accent" : "dark"} />
        </div>
      ))}
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="SHANKH" lead="Sahi tha?" sub="Us dost ko bhejo jo bolega Gandiv" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name="Gandiv bolne wala dost" at={at(70)} tone="accent" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
