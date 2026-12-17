// 5-Second Challenge #27 (trick, A/B/C): Ek kilo lohe aur ek kilo kapas. Kaun zyaada bhaari?
// A) Lohe B) Kapas C) Barabar. (Answer HELD BACK for c28.) Gives c26's answer (B, 9) near the end.
// Timed from the voice. Key words:
//  0 Ek 7 Kaun 10 Sirf 21 A: 23 B: 25 C: 27 Comment 34 Time 35 shuru! [5 s]
// 36 Kal 39 B, 40 nau! 46 Aaj 49 Kal 53 Sabse 58 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { NameTag, Person, SeeSaw } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c27-kilo-kapas/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c27-kilo-kapas/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(35);

const S = {
  hook: [0, at(7)],
  question: [at(7), at(21)],
  options: [at(21), at(27)],
  countdown: [at(27), at(36)],
  kal: [at(36), at(46)],
  held: [at(46), at(56)],
  end: [at(56), durationInFrames],
} as const;

const INK = "#121226";

/** A grey iron block with "1 KG". */
const Iron: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62" aria-hidden>
    <rect x={6} y={6} width={88} height={52} rx={6} fill="#7C8794" stroke={INK} strokeWidth={4} />
    <rect x={6} y={6} width={88} height={14} rx={6} fill="#A9B3BF" stroke={INK} strokeWidth={4} />
    <text x={50} y={46} textAnchor="middle" fontSize={20} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={1}>1 KG</text>
  </svg>
);

/** A fluffy white cotton pile with "1 KG". */
const Cotton: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.9} viewBox="0 0 100 90" aria-hidden>
    {[[30, 55, 24], [58, 50, 28], [78, 62, 20], [44, 34, 24], [64, 30, 20], [20, 68, 16]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
    ))}
    <text x={50} y={72} textAnchor="middle" fontSize={17} fontWeight={900} fill={INK}>1 KG</text>
  </svg>
);

const OPTIONS: Option[] = [
  { label: "Lohe", icon: <Iron size={170} />, at: at(21), labelSize: 56 },
  { label: "Kapas", icon: <Cotton size={150} />, at: at(23), labelSize: 56 },
  { label: "Barabar", icon: <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>=</div>, at: at(25), labelSize: 42 },
];

const QUESTION = "1 kilo lohe ya 1 kilo kapas: kaun zyaada bhaari?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside a level balance holding iron and cotton. */
const Stage: React.FC<{ floor: number; size: number; enterAt: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, enterAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 230 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <div style={{ position: "absolute", left: 440, top: floor - 380 }}>
      <SeeSaw at={enterAt} width={560} tip={0} left={<Iron size={190} />} right={<Cotton size={170} />} />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(2)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(12)} />
    <Sfx name="dhol" at={at(21)} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="clang" at={at(27)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(40)} volume={0.7} />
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
    hits={[at(2), at(12), at(40)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["kilo", "lohe", "kapas", "bhaari", "percent", "lohe!", "kapas!", "barabar!", "shuru!", "Kal", "nau!", "smart"]}
    sounds={<SoundEffects />}
  >
    <Between from={0} to={S.hook[1]}>
      <Stage floor={1260} size={420} enterAt={-30} talk={[[0, S.hook[1]]]} />
      <QMark x={230} y={760} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="1 KG vs 1 KG" at={at(2)} x={540} y={600} size={96} />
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
          <QuestionCard label="5-Second Challenge #27" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        {name === "question" ? (
          <>
            <div style={{ position: "absolute", left: 380, top: 1100 }}>
              <Sticker text="Sirf 2% log!" at={at(12)} rotate={-4} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
              <NameTag name="Jaldi mat karna!" at={at(17)} tone="accent" />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={2} />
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
        <AnswerCard label="Kal ka jawab" answer="B) 9 bakri!" why="Jo nahi bhaage, wahi bache" at={S.kal[0] + 2} />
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
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(49)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1320, transform: "translateX(-50%)" }}>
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
