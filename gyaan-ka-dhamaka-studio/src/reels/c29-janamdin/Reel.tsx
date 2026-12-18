// 5-Second Challenge #29 (sach ya jhooth, probability): 23 log, do ka birthday same, 50%? A) Sach B) Jhooth. (Answer HELD BACK for c30.)
// Gives c28's answer (B, baaees) near the end. Key words: 0 Sirf 6 Do 14 pachaas 16 Sach 18 jhooth? 19 Sirf 30 A: 31 sach! 32 B: 33 jhooth! 34 Comment 41 shuru! 42 Kal 46 baaees! 47 Aaj 54 Sabse 59 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { useCurrentFrame } from "remotion";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { useBrand } from "../../brand-context";
import { NameTag, Person } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c29-janamdin/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c29-janamdin/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 59);
const COUNT_AT = t.end(41);

const S = {
  hook: [0, at(19)],
  question: [at(19), at(30)],
  options: [at(30), at(34)],
  countdown: [at(34), at(42)],
  kal: [at(42), at(47)],
  held: [at(47), at(54)],
  end: [at(54), durationInFrames],
} as const;

/** 23 cartoon heads in a room; they pop in one after another from `from`. */
const Crowd: React.FC<{ left: number; top: number; from: number; dot?: number; gap?: number }> = ({ left, top, from, dot = 84, gap = 110 }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const tones = [b.colors.gold, b.colors.accent, b.colors.accent2, b.colors.surface];
  return (
    <div aria-hidden style={{ position: "absolute", left, top, width: gap * 5, height: gap * 5 }}>
      {Array.from({ length: 23 }, (_, i) => {
        const s = Math.max(0, Math.min(1, (frame - from - i * 1.2) / 6));
        const x = (i % 5) * gap;
        const y = Math.floor(i / 5) * gap + Math.sin((frame + i * 5) / 8) * 4;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: dot, height: dot, borderRadius: dot, background: tones[i % 4], border: `4px solid ${b.colors.text}`, transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: b.colors.text }} />
            <div style={{ width: 10, height: 10, borderRadius: 10, background: b.colors.text }} />
          </div>
        );
      })}
    </div>
  );
};

const OPTIONS: Option[] = [
  { label: "SACH", icon: <DrawMark kind="tick" at={at(31)} size={140} />, at: at(31) },
  { label: "JHOOTH", icon: <DrawMark kind="cross" at={at(33)} size={140} />, at: at(33) },
];

const QUESTION = "23 log ek kamre mein: do ka birthday same hone ka chance 50%?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside the crowd of 23. */
const Stage: React.FC<{ floor: number; size: number; enterAt: number; from: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, from, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 200 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <Crowd left={420} top={floor - 500} from={from} />
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(1)} volume={0.5} />
    <Sfx name="boom" at={at(14)} />
    <Sfx name="dhol" at={at(16)} />
    <Sfx name="boom" at={at(20)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(31)} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="clang" at={at(34)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(46)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(49)} />
    <Sfx name="whoosh" at={S.end[0]} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(1), at(14), at(46)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["teis", "birthday", "pachaas", "Sach", "jhooth?", "percent", "sach!", "jhooth!", "shuru!", "Kal", "baaees!", "smart"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.hook[1]}>
      <Stage floor={1200} size={420} enterAt={-30} from={at(1)} talk={[[0, S.hook[1]]]} />
      <QMark x={200} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="23 log = 50%?" at={at(1)} x={540} y={595} size={90} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1240, transform: "translateX(-50%)" }}>
        <NameTag name="Sach ya jhooth?" at={at(16)} tone="accent" />
      </div>
    </SceneBlock>

    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #29" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <div style={{ position: "absolute", left: 400, top: 700 }}>
            <Sticker text="Sirf 2% log!" at={at(20)} rotate={-4} />
          </div>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={0} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <Stage floor={1400} size={340} enterAt={S.question[0] - 10} from={S.question[0] - 30} />
      <QMark x={200} y={1040} />
    </Between>
    <Between from={S.options[0]} to={S.options[1]}>
      <QMark x={300} y={1010} />
      <QMark x={780} y={1010} delay={8} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A ya B" />

    {/* yesterday's answer: B, 22 */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(400) / 2, top: 1160 - 400 }}>
        <Person who="gyaanu" size={400} at={S.kal[0] + 2} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 22 baar!" why="Dono suiyan din mein 22 baar milti hain" at={S.kal[0] + 2} />
      </div>
    </SceneBlock>

    {/* held back */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Stage floor={1160} size={380} enterAt={S.held[0] + 2} from={S.held[0]} />
      <QMark x={200} y={640} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Sach ya jhooth? Kal pata chalega!" at={at(49)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1290, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(54) - 20} tone="accent" />
      </div>
    </SceneBlock>

    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(340) / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={S.end[0] + 8} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={S.end[0]} text="A ya B?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
