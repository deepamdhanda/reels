// 5-Second Challenge #15 (guess A/B/C, GK): "Duniya ka sabse chhota desh kaunsa hai?"
// A) Monaco B) Vatican City C) Nauru. (Answer HELD BACK for c16.) Also gives c14's answer (C, kadam) right after the hook.
// Timed from the voice (synced 2026-12-03; silence 31.12-36.50 s; words 26-30, 66, 82-84 re-timed by hand from
// measured speech segments). Key words:
//  0 Duniya 2 sabse 3 chhota 4 desh 5 kaunsa 7 Sirf 9 percent 18 Paanch 21 batao! 22 Pehle, 25 jawab: 26 C, 27 kadam!
// 28 Jitne 32 peeche 36 Sahi 39 shukriya! 40 Ab 43 sawaal. 44 Gyaanu 45 globe 46 ghuma 51 teen 53 desh 55 jo 56 globe
// 58 dikhte 60 nahi! 61 Par 64 sabse 65 chhota 66 kaunsa? 67 A: 68 Monaco. 69 B: 70 Vatican 72 C: 73 Nauru.
// 74 Comment 77 A, 82 shuru! [5 s] 83 Jawab? 84 Kal 88 Us 89 dost 91 bhejo 95 GK 97 topper 100 Aapka 102 A,
// 106 Jawab 107 kal! 108 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Flag, Footprints, Globe, Magnifier, NameTag, Person } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c15-chhota-desh/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c15-chhota-desh/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 47);
const COUNT_AT = t.end(82);

const S = {
  hook: [0, at(22)],
  kal: [at(22), at(40) - 12],
  globe: [at(40) - 12, at(61)],
  question: [at(61), at(67)],
  options: [at(67), at(74)],
  countdown: [at(74), at(83)],
  held: [at(83), at(100)],
  end: [at(100), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Monaco", icon: <Flag kind="monaco" size={170} />, at: at(67) },
  { label: "Vatican City", icon: <Flag kind="vatican" size={170} />, at: at(69) },
  { label: "Nauru", icon: <Flag kind="nauru" size={170} />, at: at(72) },
];

const QUESTION = "Duniya ka sabse chhota desh kaunsa hai?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(4)} volume={0.5} />
    <Sfx name="boom" at={at(9)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(26)} volume={0.8} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="whoosh" at={S.globe[0]} />
    <Sfx name="dhol" at={at(43)} />
    <Sfx name="whoosh" at={at(46)} volume={0.5} />
    <Sfx name="clang" at={at(51)} volume={0.5} />
    <Sfx name="dhol" at={at(58)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(67)} />
    <Sfx name="dhol" at={at(69)} />
    <Sfx name="dhol" at={at(72)} />
    <Sfx name="clang" at={at(74)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(84)} />
    <Sfx name="dhol" at={at(97)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(107)} />
  </>
);

/** Three tiny dots that blink on the globe from `from`: "itne chhote ki dikhte bhi nahi". */
const TinyDots: React.FC<{ from: number; left: number; top: number }> = ({ from, left, top }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const spots = [
    [60, 120],
    [190, 60],
    [300, 210],
  ];
  return (
    <>
      {spots.map(([x, y], i) => {
        const pulse = 0.5 + 0.5 * Math.sin((frame - from) / 4 + i * 2);
        return (
          <div
            key={i}
            aria-hidden
            style={{ position: "absolute", left: left + x - 9, top: top + y - 9, width: 18, height: 18, borderRadius: 9, background: "#FFE14D", border: "3px solid #121226", opacity: 0.4 + 0.6 * pulse, transform: `scale(${0.8 + 0.4 * pulse})` }}
          />
        );
      })}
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
    hits={[at(9), at(26), at(84)]}
    cuts={[S.kal[0], S.globe[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["sabse", "chhota", "desh", "percent", "C,", "kadam!", "peeche", "shukriya!", "sawaal.", "Gyaanu", "globe", "dikhte", "nahi!", "Monaco.", "Vatican", "City.", "Nauru.", "shuru!", "Kal", "topper", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: a spinning globe, "SABSE CHHOTA DESH?", the 2% stamp, Gyaanu with "?" */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 560, top: 930 }}>
        <Globe size={400} speed={1.6} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(18)} />
      </div>
      <QMark x={220} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="SABSE CHHOTA" at={-6} x={540} y={590} size={92} />
        <BigMark text="DESH?" at={at(4)} x={540} y={700} size={92} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(7)} to={name === "hook" ? at(7) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 380, top: 1270 }}>
            <Sticker text="5 second mein batao!" at={at(18)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: C, kadam (footsteps) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 90, top: 760 }}>
        <Person who="gyaanu" size={300} at={S.kal[0] + 2} raiseAt={at(39)} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 360 + i * 175, top: 900 - i * 60 }}>
          <PopIn at={at(27) + i * 8}>
            <Footprints size={220} />
          </PopIn>
        </div>
      ))}
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="C) Kadam!" why="Jitne kadam, utne peeche chhoote" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Saans aur photo peeche nahi chhoot-te!" at={at(31)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(36)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the globe: Gyaanu spins it, a magnifier hunts, three tiny dots blink */}
    <Between from={S.globe[0]} to={S.globe[1]}>
      <div style={{ position: "absolute", left: 440, top: 760 }}>
        <PopIn at={S.globe[0] + 4}>
          <Globe size={500} speed={2.2} />
        </PopIn>
      </div>
      <TinyDots from={at(51)} left={440 + 60} top={760 + 60} />
      <Sweep from={at(55)} to={at(60)} startX={360} endX={640} top={820}>
        <Magnifier size={240} />
      </Sweep>
      <div style={{ position: "absolute", left: 90, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[]} raiseAt={at(46)} />
      </div>
    </Between>
    <SceneBlock name="globe" from={S.globe[0]} to={S.globe[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aaj ka sawaal!" highlight="sawaal" at={S.globe[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 470, transform: "translateX(-50%)" }}>
        <NameTag name="Teen bahut chhote desh..." at={at(51)} tone="accent" />
      </div>
      <div style={{ position: "absolute", left: 540, top: 580, transform: "translateX(-50%)" }}>
        <NameTag name="Globe pe dikhte bhi nahi!" at={at(56)} />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #15" question={QUESTION} at={S.question[0]} size={60} />
        </div>
        <OptionCards options={OPTIONS} top={680} height={340} correct={1} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: Gyaanu and the globe with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 560, top: 700 }}>
        <Globe size={340} />
      </div>
      <div style={{ position: "absolute", left: 160, top: 720 }}>
        <Person who="gyaanu" size={320} at={-30} raiseAt={at(88)} />
      </div>
      <QMark x={260} y={620} />
      <QMark x={700} y={600} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(84) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="GK topper dost ko bhejo!" at={at(88)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(108)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(100)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};

/** Slides a prop from `startX` to `endX` between two frames (hidden before `from`). */
const Sweep: React.FC<{ from: number; to: number; startX: number; endX: number; top: number; children: React.ReactNode }> = ({ from, to, startX, endX, top, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 2) return null;
  const x = interpolate(frame, [from, to], [startX, endX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = top + Math.sin(frame / 6) * 18;
  return <div style={{ position: "absolute", left: x, top: y }}>{children}</div>;
};
