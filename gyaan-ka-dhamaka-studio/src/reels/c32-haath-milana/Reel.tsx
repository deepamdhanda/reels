// 5-Second Challenge #32 (A/B/C trap, counting): 5 friends shake hands pairwise; how many handshakes? A) 10 B) 20 C) 25. (Answer HELD BACK for c33.)
// Gives c31's answer (C, dono barabar) near the end. Key words: 0 Paanch 12 Sirf 23 A: 25 B: 27 C: 29 Comment 36 Time 38 Kal 41 C, 44 Aaj 51 Sabse 56 Follow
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
import words from "../../../public/reels/c32-haath-milana/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c32-haath-milana/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 61);
const COUNT_AT = t.end(37);

const S = {
  hook: [0, at(12)],
  question: [at(12), at(23)],
  options: [at(23), at(29)],
  countdown: [at(29), at(38)],
  kal: [at(38), at(44)],
  held: [at(44), at(51)],
  end: [at(51), durationInFrames],
} as const;

const Badge: React.FC<{ text: string; size?: number }> = ({ text, size = 130 }) => {
  const b = useBrand();
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: b.colors.gold, border: `6px solid ${b.colors.text}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.42, fontWeight: 900, color: b.colors.text, boxSizing: "border-box" }}>{text}</div>
  );
};

const PAIRS: [number, number][] = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) PAIRS.push([i, j]);

/** Five friends as dots in a ring; a line for every handshake draws in one after another from `from`. */
const Friends: React.FC<{ cx: number; cy: number; r?: number; from: number }> = ({ cx, cy, r = 190, from }) => {
  const frame = useCurrentFrame();
  const b = useBrand();
  const pts = [0, 1, 2, 3, 4].map((i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  });
  const size = 2 * r + 120;
  return (
    <svg aria-hidden width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2 }}>
      {PAIRS.map(([i, j], k) => {
        const p = Math.max(0, Math.min(1, (frame - from - 20 - k * 6) / 6));
        return <line key={k} x1={pts[i][0]} y1={pts[i][1]} x2={pts[i][0] + (pts[j][0] - pts[i][0]) * p} y2={pts[i][1] + (pts[j][1] - pts[i][1]) * p} stroke={b.colors.gold} strokeWidth={6} strokeLinecap="round" />;
      })}
      {pts.map(([x, y], i) => {
        const s = Math.max(0, Math.min(1, (frame - from - i * 4) / 6));
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <circle r={40} fill={b.colors.surface} stroke={b.colors.accent} strokeWidth={6} />
            <text textAnchor="middle" dy={14} fontSize={40} fontWeight={900} fill={b.colors.text}>{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
};

const OPTIONS: Option[] = [
  { label: "10", icon: <Badge text="10" />, at: at(23), labelSize: 56 },
  { label: "20", icon: <Badge text="20" />, at: at(25), labelSize: 56 },
  { label: "25", icon: <Badge text="25" />, at: at(27), labelSize: 56 },
];

const QUESTION = "5 dost, sab ek doosre se haath milayein. Kul handshake?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside the five friends. */
const Stage: React.FC<{ floor: number; size: number; enterAt: number; from: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, from, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 200 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <Friends cx={720} cy={floor - 230} r={150} from={from} />
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(1)} volume={0.5} />
    <Sfx name="boom" at={at(12)} />
    <Sfx name="dhol" at={at(14)} />
    <Sfx name="boom" at={at(13)} volume={0.7} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="clang" at={at(29)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(41)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(46)} />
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
    hits={[at(1), at(12), at(41)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["dost,", "handshake?", "percent", "das!", "bees!", "pachchis!", "shuru!", "Kal", "barabar!", "smart"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.hook[1]}>
      <Stage floor={1200} size={420} enterAt={-30} from={0} talk={[[0, S.hook[1]]]} />
      <QMark x={200} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="Kitne handshake?" at={at(1)} x={540} y={595} size={90} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1240, transform: "translateX(-50%)" }}>
        <NameTag name="10? 20? 25?" at={at(10)} tone="accent" />
      </div>
    </SceneBlock>

    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #32" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <div style={{ position: "absolute", left: 400, top: 700 }}>
            <Sticker text="Sirf 2% log!" at={at(13)} rotate={-4} />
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
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: C, dono barabar */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(400) / 2, top: 1160 - 400 }}>
        <Person who="gyaanu" size={400} at={S.kal[0] + 2} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) Dono barabar" why="Sikke ko yaad nahi rehta" at={S.kal[0] + 2} />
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
        <NameTag name="Kitne handshake? Kal pata chalega!" at={at(46)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1290, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(51) - 20} tone="accent" />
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
