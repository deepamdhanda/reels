// 5-Second Challenge #10 (maths/logic, A/B/C): ghonga 10 m ke kuen se kitne din mein niklega? (Answer HELD BACK for c11.)
// Also gives c9's answer (B, France, 12 time zones) right after the hook.
// Timed from the voice (synced 2026-11-25; silence 38.2-43.6 s; sentence starts snapped). Key words:
//  0 Ek 1 ghonga 6 Kitne 7 din 11 Sirf 13 percent 22 Paanch 26 Kal 29 B 30 France! 31 Samundar 38 baarah 41 Sahi 44 shukriya!
// 46 aaj 49 Kuan 50 das 52 gehra 54 Ghonga 55 din 57 teen 59 upar 62 Raat 64 do 66 neeche 67 phisal 70 Toh 72 kitne
// 80 A 81 das 83 B 84 saat 86 C 87 aath 89 Comment 97 shuru [5 s] 98 Jawab? 99 Kal 103 Ek 104 hint 105 aakhri 106 din
// 108 dhyaan 110 Aapka 112 A 116 Jawab 117 kal! 118 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { DayTile, Flag, Island, NameTag, Person, SkyBadge, Well } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c10-ghonga/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c10-ghonga/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 54);
const COUNT_AT = t.end(97);

const S = {
  hook: [0, at(26)],
  kal: [at(26), at(46) - 12],
  setup: [at(46) - 12, at(54)],
  day: [at(54), at(62)],
  night: [at(62), at(70)],
  question: [at(70), at(89)],
  countdown: [at(89), at(98)],
  held: [at(98), at(103)],
  hint: [at(103), at(110)],
  end: [at(110), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "10 din", icon: <DayTile n={10} size={170} />, at: at(80) },
  { label: "7 din", icon: <DayTile n={7} size={170} />, at: at(83) },
  { label: "8 din", icon: <DayTile n={8} size={170} />, at: at(86) },
];

const QUESTION = "10 m kuan. Din mein 3 m upar, raat ko 2 m neeche. Ghonga kitne din mein bahar?";

// One day and one night, acted out: 0 m -> 3 m in the day, 3 m -> 1 m at night.
const DAY_UP: [number, number] = [at(57), at(61)];
const NIGHT_DOWN: [number, number] = [at(64), at(69)];
const WELL = { left: 330, top: 560, width: 480, height: 700 };

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(4)} volume={0.5} />
    <Sfx name="boom" at={at(13)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(30)} volume={0.8} />
    <Sfx name="dhol" at={at(38)} />
    <Sfx name="whoosh" at={S.setup[0]} />
    <Sfx name="clang" at={at(50)} volume={0.5} />
    <Sfx name="whoosh" at={S.day[0]} volume={0.5} />
    <Sfx name="dhol" at={at(57)} />
    <Sfx name="whoosh" at={S.night[0]} volume={0.5} />
    <Sfx name="dhol" at={at(66)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(80)} />
    <Sfx name="dhol" at={at(83)} />
    <Sfx name="dhol" at={at(86)} />
    <Sfx name="clang" at={at(89)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(99)} />
    <Sfx name="whoosh" at={S.hint[0]} />
    <Sfx name="dhol" at={at(105)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(117)} />
  </>
);

/** The well with the snail moving: up 3 m in the day, down 2 m at night. */
const ActedWell: React.FC = () => {
  const frame = useCurrentFrame();
  const up = interpolate(frame, DAY_UP, [0, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const down = interpolate(frame, NIGHT_DOWN, [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const night = frame >= S.night[0];
  return (
    <>
      <div style={{ position: "absolute", left: WELL.left, top: WELL.top }}>
        <Well width={WELL.width} height={WELL.height} level={up - down} night={night} marks={[0, 1, 3, 5, 10]} />
      </div>
      {frame >= S.day[0] ? (
        <div style={{ position: "absolute", left: 120, top: 600 }}>
          <SkyBadge night={night} size={160} />
        </div>
      ) : null}
    </>
  );
};

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(13), at(30), at(99)]}
    cuts={[S.kal[0], S.setup[0], S.day[0], S.night[0], S.question[0], S.held[0], S.hint[0], S.end[0]]}
    keywords={["kuen", "niklega?", "percent", "France!", "baarah", "shukriya!", "das", "teen", "upar", "do", "neeche", "shuru!", "Kal", "aakhri", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: the snail at the bottom of a well, "KITNE DIN?", the 2% stamp */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 470, top: 700 }}>
        <Well width={420} height={580} level={0} />
      </div>
      <div style={{ position: "absolute", left: 20, top: 960 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(22)} />
      </div>
      <QMark x={20 + 97} y={850} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="KITNE DIN?" at={-6} x={540} y={590} size={100} />
      </div>
    </Between>
    {/* the stamp stays put across both names (settled long before "dare"), so the hook reads as two short scenes */}
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(11)} to={name === "hook" ? at(11) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 120, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(22)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: France, 12 time zones, thanks to its lands across the sea */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 120, top: 760 }}>
        <PopIn at={at(30) - 4}>
          <Flag kind="france" size={330} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 560, top: 740 }}>
        <Island size={360} at={at(31) - 4} />
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) France!" why="12 time zone" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Samundar paar ke ilaake" at={at(31)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(41)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the story: a 10 m well, up 3 m by day, down 2 m by night */}
    <Between from={S.setup[0]} to={S.night[1]}>
      <ActedWell />
    </Between>
    <SceneBlock name="setup" from={S.setup[0]} to={S.setup[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Kuan: 10 meter gehra!" highlight="10 meter" at={S.setup[0] + 2} size={88} showHandle={false} />
      </div>
    </SceneBlock>
    <SceneBlock name="day" from={S.day[0]} to={S.day[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Din mein: 3 m upar!" highlight="3 m upar!" at={S.day[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 800 }}>
        <NameTag name="+3 m" at={at(57)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="night" from={S.night[0]} to={S.night[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Raat ko: 2 m neeche!" highlight="2 m neeche!" at={S.night[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 800 }}>
        <NameTag name="−2 m" at={at(66)} />
      </div>
    </SceneBlock>

    {/* question and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #10" question={QUESTION} at={S.question[0]} size={50} />
        </div>
        <OptionCards options={OPTIONS} top={680} height={320} correct={2} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1020} bannerTop={1195} />

    {/* held back: the snail still in the well, three "?" */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 540 - 210, top: 600 }}>
        <Well width={420} height={560} level={1} />
      </div>
      <QMark x={200} y={640} />
      <QMark x={880} y={640} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1190, transform: "translateX(-50%)" }}>
        <NameTag name="Kitne din? Kal pata chalega!" at={at(99) + 6} tone="accent" />
      </div>
    </SceneBlock>

    {/* hint: think about the last day (gives nothing away: it fits any count) */}
    <Between from={S.hint[0]} to={S.hint[1]}>
      <div style={{ position: "absolute", left: 540 - 90, top: 640 }}>
        <PopIn at={at(105) - 4}>
          <SkyBadge night={false} size={180} />
        </PopIn>
      </div>
      <QMark x={320} y={660} />
      <QMark x={780} y={660} delay={8} />
    </Between>
    <SceneBlock name="hint" from={S.hint[0]} to={S.hint[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ek hint: aakhri din!" highlight="aakhri din!" at={S.hint[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1000, transform: "translateX(-50%)" }}>
        <NameTag name="Aakhri din par dhyaan do!" at={at(108)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(118)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(112)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
