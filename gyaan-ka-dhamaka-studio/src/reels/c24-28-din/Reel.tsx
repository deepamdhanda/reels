// 5-Second Challenge #24 (trick question, A/B/C): Saal ke kitne mahinon mein 28 din hote hain? A) 1 B) 7 C) 12.
// (Answer HELD BACK for c25.) Gives c23's answer (B, 67) near the end.
// Timed from the voice (synced 2026-12-16, 100% matched; silence 15.66-21.21 s; words 22-37 re-timed by hand from
// measured speech segments; sentence starts snapped). Key words:
//  0 Saal 2 kitne 3 mahinon 5 atthaais 6 din 8 hain? 9 Sirf 10 do 11 percent 19 hain! 20 Jaldi 22 karna! 23 A: 24 ek!
// 25 B: 26 saat! 27 C: 28 baarah! 29 Comment 36 Time 37 shuru! [5 s] 38 Kal 41 B, 42 sadsath! 43 Umar 48 badalta!
// 49 Aaj 51 jawab? 52 Kal 56 Sabse 60 bhejo! 61 Follow 65 karna!
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { FlipCalendar, MonthPage, NameTag, PageStack, Person } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c24-28-din/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c24-28-din/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.2, 33);
const COUNT_AT = t.end(37);

const S = {
  hook: [0, at(9)],
  question: [at(9), at(23)],
  options: [at(23), at(29)],
  countdown: [at(29), at(38)],
  kal: [at(38), at(49)],
  held: [at(49), at(61)],
  end: [at(61), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "1", icon: <PageStack count={1} front={1} size={130} />, at: at(23), labelSize: 64 },
  { label: "7", icon: <PageStack count={7} front={0} size={130} />, at: at(25), labelSize: 64 },
  { label: "12", icon: <PageStack count={12} front={0} size={130} />, at: at(27), labelSize: 64 },
];

const QUESTION = "Saal ke kitne mahinon mein 28 din hote hain?";

// Person width is 200/330 of its height.
const wOf = (size: number) => (size * 200) / 330;

/** Gyaanu (left) beside a wall calendar (right), both standing on one floor line. */
const GyaanuWithCalendar: React.FC<{ floor: number; size: number; cal: number; enterAt: number; flipFrom: number; flipTo: number; months: number[]; ringAt?: number; talk?: readonly (readonly [number, number])[] }> = ({ floor, size, cal, enterAt, flipFrom, flipTo, months, ringAt, talk = [] }) => (
  <>
    <div style={{ position: "absolute", left: 300 - wOf(size) / 2, top: floor - size }}>
      <Person who="gyaanu" size={size} at={enterAt} talk={talk} raiseAt={enterAt + 10} />
    </div>
    <div style={{ position: "absolute", left: 760 - cal / 2, top: floor - cal * 1.1 }}>
      <FlipCalendar months={months} from={flipFrom} to={flipTo} size={cal} ringAt={ringAt} />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(5)} volume={0.5} />
    <Sfx name="dhol" at={at(6)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="boom" at={at(10)} />
    <Sfx name="clang" at={at(20)} volume={0.4} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="clang" at={at(29)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(42)} volume={0.7} />
    <Sfx name="whoosh" at={S.held[0]} volume={0.5} />
    <Sfx name="dhol" at={at(56)} />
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
    hits={[at(5), at(10), at(42)]}
    cuts={[S.question[0], S.kal[0], S.held[0], S.end[0]]}
    keywords={["mahinon", "atthaais", "din", "percent", "Jaldi", "ek!", "saat!", "baarah!", "shuru!", "sadsath!", "farak", "Kal", "smart"]}
    sounds={<SoundEffects />}
  >
    {/* hook: Gyaanu and a calendar that flips JAN -> FEB and rings the 28th; "28 DIN?" */}
    <Between from={0} to={S.hook[1]}>
      <GyaanuWithCalendar floor={1180} size={420} cal={330} enterAt={-30} flipFrom={-4} flipTo={at(4)} months={[0, 1]} ringAt={at(5)} talk={[[0, S.hook[1]]]} />
      <QMark x={300} y={700} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="28 DIN?" at={at(5)} x={540} y={600} size={110} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="Kitne mahine?" at={at(2)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, dare, options and countdown share one layout: the card never jumps */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #24" question={QUESTION} at={S.question[0]} size={62} />
        </div>
        {name === "question" ? (
          <>
            <div style={{ position: "absolute", left: 380, top: 1100 }}>
              <Sticker text="Sirf 2% log!" at={at(10)} rotate={-4} />
            </div>
            <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
              <NameTag name="Jaldi mat karna!" at={at(20)} tone="accent" />
            </div>
          </>
        ) : null}
        <OptionCards options={OPTIONS} top={640} height={340} correct={2} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <GyaanuWithCalendar floor={1060} size={360} cal={270} enterAt={S.question[0] - 10} flipFrom={S.question[0] - 10} flipTo={S.question[0] - 9} months={[1]} ringAt={S.question[0] - 10} />
      <QMark x={300} y={640} />
    </Between>
    <Between from={S.options[0]} to={S.options[1]}>
      <QMark x={300} y={1010} />
      <QMark x={540} y={1030} delay={5} />
      <QMark x={780} y={1010} delay={10} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={990} bannerTop={1166} text="Comment mein A, B ya C" />

    {/* yesterday's answer: B, 67 (the gap of 3 years never changes) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 300 - wOf(360) / 2, top: 1160 - 360 }}>
        <Person who="gyaanu" old size={360} at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 760 - wOf(340) / 2, top: 1160 - 340 }}>
        <Person who="behen" old size={340} at={S.kal[0] + 6} flip />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 67!" why="Umar ka farak kabhi nahi badalta!" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 1190, transform: "translateX(-50%)" }}>
        <NameTag name="Main: 70" at={at(42)} />
      </div>
      <div style={{ position: "absolute", left: 760, top: 1190, transform: "translateX(-50%)" }}>
        <NameTag name="Behen: 67" at={at(42) + 6} tone="accent" />
      </div>
    </SceneBlock>

    {/* held back: Gyaanu and the February page with "?" marks; then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <GyaanuWithCalendar floor={1080} size={380} cal={290} enterAt={S.held[0] + 2} flipFrom={S.held[0]} flipTo={S.held[0] + 1} months={[1]} />
      <QMark x={760} y={640} />
      <QMark x={300} y={620} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="1, 7 ya 12? Kal pata chalega!" at={at(51)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sabse smart dost ko bhejo!" at={at(56)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - wOf(340) / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={S.end[0] + 8} talk={[[S.end[0], S.end[1]]]} />
      </div>
      <div style={{ position: "absolute", left: 690, top: 1030 }}>
        <PopIn at={S.end[0] + 8}>
          <MonthPage month={1} size={160} />
        </PopIn>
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

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
