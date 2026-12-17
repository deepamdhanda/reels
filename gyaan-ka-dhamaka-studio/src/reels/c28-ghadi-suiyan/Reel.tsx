// 5-Second Challenge #28 (trick maths, A/B/C): clock hands overlap in 24h. A) 24 B) 22 C) 12. (Answer HELD BACK for c29.)
// Gives c27's answer (C, barabar) near the end. Key words: 0 Ghadi 15 Sirf 26 A: 28 B: 30 C: 32 Comment 40 shuru! 41 Kal 45 barabar! 49 Aaj 56 Sabse
import React from "react";
import { brand as myBrand } from "../../brand";
import { useCurrentFrame } from "remotion";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { NameTag, Person, SeeSaw } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c28-ghadi-suiyan/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c28-ghadi-suiyan/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(40);

const S = {
  hook: [0, at(15)],
  question: [at(15), at(26)],
  options: [at(26), at(32)],
  countdown: [at(32), at(41)],
  kal: [at(41), at(49)],
  held: [at(49), at(56)],
  end: [at(56), durationInFrames],
} as const;

const INK = "#121226";

/** A big cartoon clock whose two hands spin (minute hand 12x the hour hand). */
const Clock: React.FC<{ size: number; speed?: number }> = ({ size, speed = 0.9 }) => {
  const frame = useCurrentFrame();
  const hour = frame * speed;
  const minute = hour * 12;
  const c = 50;
  const hand = (deg: number, len: number, w: number, col: string) => (
    <line x1={c} y1={c} x2={c + Math.sin((deg * Math.PI) / 180) * len} y2={c - Math.cos((deg * Math.PI) / 180) * len} stroke={col} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx={c} cy={c} r={47} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={c + Math.sin((i * Math.PI) / 6) * 38} y1={c - Math.cos((i * Math.PI) / 6) * 38} x2={c + Math.sin((i * Math.PI) / 6) * 43} y2={c - Math.cos((i * Math.PI) / 6) * 43} stroke={INK} strokeWidth={i % 3 === 0 ? 3 : 1.5} />
      ))}
      {hand(minute, 36, 3, "#E8421E")}
      {hand(hour, 24, 5, INK)}
      <circle cx={c} cy={c} r={4} fill={INK} />
    </svg>
  );
};

const Num: React.FC<{ n: string }> = ({ n }) => <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1 }}>{n}</div>;

const OPTIONS: Option[] = [
  { label: "24 baar", icon: <Num n="24" />, at: at(26), labelSize: 44 },
  { label: "22 baar", icon: <Num n="22" />, at: at(28), labelSize: 44 },
  { label: "12 baar", icon: <Num n="12" />, at: at(30), labelSize: 44 },
];

const QUESTION = "Ghadi ki dono suiyan, 24 ghante mein kitni baar milti hain?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside a spinning clock. */
const Stage: React.FC<{ floor: number; size: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 230 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <div style={{ position: "absolute", left: 470, top: floor - 420 }}>
      <Clock size={430} />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(2)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(17)} />
    <Sfx name="dhol" at={at(26)} />
    <Sfx name="dhol" at={at(28)} />
    <Sfx name="dhol" at={at(30)} />
    <Sfx name="clang" at={at(32)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(45)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(51)} />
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
    hits={[at(2), at(17), at(45)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["ghadi", "suiyan", "chaubees", "percent", "chaubees!", "baaees!", "baarah!", "shuru!", "Kal", "barabar!", "smart"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.hook[1]}>
      <Stage floor={1260} size={420} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={230} y={760} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="24 ya 22?" at={at(2)} x={540} y={600} size={96} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1300, transform: "translateX(-50%)" }}>
        <NameTag name="Dhyaan se suno!" at={at(4)} tone="accent" />
      </div>
    </SceneBlock>

    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #28" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <>
            <div style={{ position: "absolute", left: 400, top: 700 }}>
              <Sticker text="Sirf 2% log!" at={at(17)} rotate={-4} />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <Stage floor={1360} size={340} enterAt={S.question[0] - 10} />
      <QMark x={230} y={1000} />
    </Between>
    <Between from={S.options[0]} to={S.options[1]}>
      <QMark x={300} y={1010} />
      <QMark x={540} y={1030} delay={5} />
      <QMark x={780} y={1010} delay={10} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: B, 9 */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(400) / 2, top: 1160 - 400 }}>
        <Person who="gyaanu" size={400} at={S.kal[0] + 2} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) Barabar!" why="Dono ek kilo" at={S.kal[0] + 2} />
      </div>
    </SceneBlock>

    {/* held back */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Stage floor={1260} size={380} enterAt={S.held[0] + 2} />
      <QMark x={230} y={760} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1240, transform: "translateX(-50%)" }}>
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(51)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1320, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(54)} tone="accent" />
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
