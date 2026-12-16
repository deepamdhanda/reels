// 5-Second Challenge #22 (riddle): Main jitna sukhaata hoon, utna hi geela hota jaata hoon. Main kaun?
// A) Chhata B) Tauliya C) Baadal. (Answer HELD BACK for c23.) Also gives c21's answer (C, Antarctica) right after the hook.
// Timed from the voice (synced 2026-12-14, 99% matched; silence 42.50-47.90 s; words 91-107 re-timed by hand from
// measured speech segments; sentence starts snapped). Key words:
//  0 Main 2 sukhaata 6 geela 10 Main 11 kaun 13 Sirf 15 percent 24 Paanch 27 batao! 28 Pehle, 29 kal 32 C,
// 33 Antarctica! 34 Registaan 36 kam 37 baarish, 39 Antarctica 41 baarish 43 barf 45 kam 48 Isliye 52 sabse
// 53 bada 54 registaan 56 Sahara? 59 garam 61 Sahi 64 shukriya! 65 Ab 68 paheli. 69 Baarish 75 teeno
// 76 cheezein 77 geeli 79 Ab 80 suno: 83 sukhaata 87 geela 91 Main 92 kaun? 93 A: 94 Chhata! 95 B: 96 Tauliya!
// 97 C: 98 Baadal! 99 Comment 106 Time 107 shuru! [5 s] 108 Jawab? 109 Kal 113 Us 114 dost 116 bhejo 120 paheli
// 126 dunga! 127 Aapka 129 Jawab 130 kal! 131 Follow
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Camel, Desert, IceLand, NameTag, Penguin, Person, Puddle, RainCloud, RainShower, Towel, Umbrella } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c22-paheli-geela/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c22-paheli-geela/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 57);
const COUNT_AT = t.end(107);

const S = {
  hook: [0, at(13)],
  dare: [at(13), at(28)],
  kal: [at(28), at(34)],
  kalwhy: [at(34), at(48)],
  kalsahara: [at(48), at(65)],
  story: [at(65), at(79)],
  riddle: [at(79), at(91)],
  question: [at(91), at(99)],
  countdown: [at(99), at(108)],
  held: [at(108), at(127)],
  end: [at(127), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "CHHATA", icon: <Umbrella size={150} drip={false} />, at: at(93) },
  { label: "TAULIYA", icon: <Towel size={170} />, at: at(95) },
  { label: "BAADAL", icon: <RainCloud size={170} drops={0} />, at: at(97) },
];

const QUESTION = "Jitna sukhaata hoon, utna geela hota hoon. Main kaun?";
const RIDDLE = "Main jitna sukhaata hoon, utna hi geela hota jaata hoon!";

// One scene band for the rain and ice scenes: from y 640 to 1400.
const BAND_TOP = 640;
const BAND_H = 760;
const GYAANU = 380;
const GYAANU_W = (GYAANU * 200) / 330;

/** Rain falling over a puddle (the riddle's backdrop). */
const RainyDay: React.FC<{ from: number }> = ({ from }) => (
  <>
    <RainShower top={BAND_TOP - 60} height={BAND_H} at={from - 8} />
    <div style={{ position: "absolute", left: 540 - 330, top: 1310 }}>
      <Puddle width={660} />
    </div>
  </>
);

/** Yesterday's answer: ice and a penguin; from `splitAt` the right half turns to hot sand with a camel. */
const IceAndSand: React.FC<{ from: number; splitAt?: number }> = ({ from, splitAt }) => {
  const frame = useCurrentFrame();
  const split = splitAt !== undefined && frame >= splitAt;
  return (
    <>
      <IceLand top={BAND_TOP} height={BAND_H} at={from - 8} />
      <div style={{ position: "absolute", left: split ? 150 : 400, top: 1185 - 260 }}>
        <Penguin size={260} />
      </div>
      {split ? (
        <PopIn at={splitAt!}>
          <div style={{ position: "absolute", left: 540, top: BAND_TOP, width: 540, height: BAND_H, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -540, top: -BAND_TOP }}>
              <Desert top={BAND_TOP} height={BAND_H} at={splitAt! - 8} />
              <div style={{ position: "absolute", left: 540 + 150, top: 1185 - 240 }}>
                <Camel size={240} />
              </div>
            </div>
          </div>
        </PopIn>
      ) : null}
    </>
  );
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(6)} volume={0.5} />
    <Sfx name="boom" at={at(15)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(33)} volume={0.8} />
    <Sfx name="dhol" at={at(36)} />
    <Sfx name="dhol" at={at(45)} />
    <Sfx name="dhol" at={at(53)} />
    <Sfx name="whoosh" at={at(56)} volume={0.5} />
    <Sfx name="dhol" at={at(64)} />
    <Sfx name="whoosh" at={S.story[0]} />
    <Sfx name="dhol" at={at(77)} />
    <Sfx name="whoosh" at={S.riddle[0]} volume={0.5} />
    <Sfx name="clang" at={at(87)} volume={0.5} />
    <Sfx name="dhol" at={at(94)} />
    <Sfx name="dhol" at={at(96)} />
    <Sfx name="dhol" at={at(98)} />
    <Sfx name="clang" at={at(99)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(109)} />
    <Sfx name="dhol" at={at(126)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(130)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(15), at(33), at(87), at(109)]}
    cuts={[S.kal[0], S.story[0], S.riddle[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["sukhaata", "geela", "kaun", "percent", "C,", "Antarctica!", "kam", "baarish,", "barf", "sabse", "bada", "Sahara?", "garam", "shukriya!", "paheli.", "teeno", "geeli", "Chhata!", "Tauliya!", "Baadal!", "shuru!", "Kal", "second", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: rain pouring, Gyaanu puzzled, "MAIN KAUN HOON?" */}
    <Between from={0} to={S.dare[1]}>
      <RainyDay from={0} />
      <div style={{ position: "absolute", left: 540 - GYAANU_W / 2, top: 820 }}>
        <Person who="gyaanu" size={GYAANU} at={-30} />
      </div>
      <QMark x={300} y={800} />
      <QMark x={790} y={800} delay={6} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="MAIN KAUN HOON?" at={-6} x={540} y={680} size={84} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "hook" ? (
          <div style={{ position: "absolute", left: 540, top: 1230, transform: "translateX(-50%)" }}>
            <NameTag name="Jitna sukhaaun, utna geela!" at={at(2)} tone="accent" />
          </div>
        ) : (
          <div style={{ position: "absolute", left: 440, top: 1230 }}>
            <Sticker text="5 second mein batao!" at={at(24)} rotate={-4} />
          </div>
        )}
      </SceneBlock>
    ))}

    {/* yesterday's answer: C, Antarctica. Ice and a penguin; then the Sahara as the largest HOT desert */}
    <Between from={S.kal[0]} to={S.kalsahara[1]}>
      <PopIn at={S.kal[0] + 4}>
        <IceAndSand from={S.kal[0]} splitAt={at(56)} />
      </PopIn>
    </Between>
    {(["kal", "kalwhy", "kalsahara"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <AnswerCard label="Kal ka jawab" answer="C) Antarctica!" why="Duniya ka sabse bada registaan" at={S.kal[0] + 2} />
        </div>
        {name === "kalwhy" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <SwapTag from={at(39)} before={<NameTag name="Registaan = kam baarish" at={at(34)} />} after={<NameTag name="Baarish aur barf bahut kam!" at={at(39)} tone="accent" />} />
          </div>
        ) : null}
        {name === "kalsahara" ? (
          <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
            <SwapTag from={at(61)} before={<NameTag name="Sahara: sabse bada GARAM registaan" at={at(56)} />} after={<NameTag name="Sahi bataane waalon, shukriya!" at={at(61)} tone="accent" />} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* story: a rainy day, three wet things: umbrella, towel on a line, a rain cloud */}
    <Between from={S.story[0]} to={S.story[1]}>
      <RainyDay from={S.story[0]} />
      <PopIn at={at(69)}>
        <div style={{ position: "absolute", left: 330, top: 640 }}>
          <RainCloud size={420} drops={4} />
        </div>
      </PopIn>
      <PopIn at={at(75)}>
        <div style={{ position: "absolute", left: 110, top: 1000 }}>
          <Umbrella size={280} />
        </div>
      </PopIn>
      <PopIn at={at(76)}>
        <div style={{ position: "absolute", left: 700, top: 990 }}>
          <Towel size={300} drip />
        </div>
      </PopIn>
    </Between>
    <SceneBlock name="story" from={S.story[0]} to={S.story[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aaj ki paheli: baarish ka din!" highlight="paheli:" at={S.story[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Teeno cheezein geeli!" at={at(75)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the riddle: Gyaanu thinks it over in the rain */}
    <Between from={S.riddle[0]} to={S.riddle[1]}>
      <RainyDay from={S.riddle[0]} />
      <div style={{ position: "absolute", left: 540 - GYAANU_W / 2, top: 880 }}>
        <Person who="gyaanu" size={GYAANU} at={S.riddle[0] - 4} />
      </div>
      <QMark x={300} y={880} />
      <QMark x={790} y={880} delay={6} />
    </Between>
    <SceneBlock name="riddle" from={S.riddle[0]} to={S.riddle[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text={RIDDLE} highlight="geela" at={S.riddle[0] + 2} size={76} showHandle={false} />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #22" question={QUESTION} at={S.question[0]} size={54} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={380} correct={1} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.question[1]}>
      <div style={{ position: "absolute", left: 540 - (300 * 200) / 330 / 2, top: 1060 }}>
        <Person who="gyaanu" size={300} at={S.question[0] - 4} talk={[[S.question[0], S.question[1]]]} />
      </div>
      <QMark x={360} y={1080} />
      <QMark x={720} y={1080} delay={6} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: the three wet things in the rain, "?" over each */}
    <Between from={S.held[0]} to={S.held[1]}>
      <RainyDay from={S.held[0]} />
      <div style={{ position: "absolute", left: 70, top: 900 }}>
        <Umbrella size={260} />
      </div>
      <div style={{ position: "absolute", left: 400, top: 880 }}>
        <Towel size={300} drip />
      </div>
      <div style={{ position: "absolute", left: 730, top: 930 }}>
        <RainCloud size={260} drops={3} />
      </div>
      <QMark x={200} y={740} />
      <QMark x={512} y={740} delay={4} />
      <QMark x={860} y={740} delay={8} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'Paheli toh second mein!' wale dost ko bhejo!" at={at(113)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(131)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(127)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Shows `before` until frame `from`, then `after` (one tag replacing the next in the same spot). */
const SwapTag: React.FC<{ from: number; before: React.ReactNode; after: React.ReactNode }> = ({ from, before, after }) => (useCurrentFrame() >= from ? <>{after}</> : <>{before}</>);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ position: "absolute", inset: 0, transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 60%" }}>{children}</div>;
};
