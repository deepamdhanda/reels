// 5-Second Challenge #31 (coin trap): fair coin, 5 heads in a row; 6th toss? A) Heads B) Tails C) Dono barabar. (Answer HELD BACK for c32.)
// Gives c30's answer (B, 60 min) near the end. Key words: 0 Ek 13 Sirf 24 A: 26 B: 28 C: 31 Comment 39 Time 40 Kal 43 B, 46 Aaj 53 Sabse 58 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { useCurrentFrame } from "remotion";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { useBrand } from "../../brand-context";
import { NameTag, Person } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c31-sikka/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c31-sikka/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 63);
const COUNT_AT = t.end(39);

const S = {
  hook: [0, at(13)],
  question: [at(13), at(24)],
  options: [at(24), at(31)],
  countdown: [at(31), at(40)],
  kal: [at(40), at(46)],
  held: [at(46), at(53)],
  end: [at(53), durationInFrames],
} as const;

const CoinFace: React.FC<{ face: string; size?: number }> = ({ face, size = 130 }) => {
  const b = useBrand();
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: b.colors.gold, border: `6px solid ${b.colors.text}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.5, fontWeight: 900, color: b.colors.text, boxSizing: "border-box" }}>{face}</div>
  );
};

/** Five coins that pop in one after another from `from`, all heads. */
const Coins: React.FC<{ left: number; top: number; from: number; dot?: number; gap?: number }> = ({ left, top, from, dot = 100, gap = 120 }) => {
  const frame = useCurrentFrame();
  return (
    <div aria-hidden style={{ position: "absolute", left, top, width: gap * 5, height: dot }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const s = Math.max(0, Math.min(1, (frame - from - i * 8) / 6));
        const y = Math.sin((frame + i * 9) / 8) * 6;
        return (
          <div key={i} style={{ position: "absolute", left: i * gap, top: y, transform: `scale(${s})` }}>
            <CoinFace face="H" size={dot} />
          </div>
        );
      })}
    </div>
  );
};

const OPTIONS: Option[] = [
  { label: "Heads", icon: <CoinFace face="H" />, at: at(24), labelSize: 52 },
  { label: "Tails", icon: <CoinFace face="T" />, at: at(26), labelSize: 52 },
  { label: "Barabar", icon: <CoinFace face="=" />, at: at(28), labelSize: 52 },
];

const QUESTION = "Sahi sikka, 5 baar lagataar heads. 6th toss mein kya?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside the crowd of 23. */
const Stage: React.FC<{ floor: number; size: number; enterAt: number; from: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, from, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 200 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <Coins left={400} top={floor - 330} from={from} />
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(1)} volume={0.5} />
    <Sfx name="boom" at={at(13)} />
    <Sfx name="dhol" at={at(15)} />
    <Sfx name="boom" at={at(14)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(24)} />
    <Sfx name="dhol" at={at(26)} />
    <Sfx name="dhol" at={at(28)} />
    <Sfx name="clang" at={at(31)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(43)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(48)} />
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
    hits={[at(1), at(13), at(43)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["sikka,", "heads", "Chhathe", "percent", "tails!", "barabar!", "shuru!", "Kal", "minute!", "smart"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.hook[1]}>
      <Stage floor={1200} size={420} enterAt={-30} from={at(1)} talk={[[0, S.hook[1]]]} />
      <QMark x={200} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="6th toss?" at={at(1)} x={540} y={595} size={90} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1240, transform: "translateX(-50%)" }}>
        <NameTag name="Heads? Tails? Barabar?" at={at(10)} tone="accent" />
      </div>
    </SceneBlock>

    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #31" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <div style={{ position: "absolute", left: 400, top: 700 }}>
            <Sticker text="Sirf 2% log!" at={at(14)} rotate={-4} />
          </div>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={2} />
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
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: B, 60 minute */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(400) / 2, top: 1160 - 400 }}>
        <Person who="gyaanu" size={400} at={S.kal[0] + 2} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 60 min" why="Minute 0, 30, 60" at={S.kal[0] + 2} />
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
        <NameTag name="6th toss? Kal pata chalega!" at={at(48)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1290, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(53) - 20} tone="accent" />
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
        <CommentBanner at={S.end[0]} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
