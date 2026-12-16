// 5-Second Challenge #17 (maths / logic, A/B/C): patton ka jhund roz double; 48 din mein poora taalaab.
// Aadha taalaab kitne din mein? A) 24 B) 12 C) 47. (Answer HELD BACK for c18.)
// Also gives c16's answer (B, the 10% brain myth) right after the hook.
// Timed from the voice (synced 2026-12-07; silence 39.10-44.58 s; words 79-131 re-timed by hand from measured
// speech segments, sentence starts snapped). Key words:
//  0 Patte 2 double! 3 Aadha 4 taalaab 6 dhaka? 7 Sirf 9 percent 18 Paanch 21 batao! 22 Pehle, 25 jawab: 26 B!
// 27 Dimaag 29 das 32 jhooth 34 Hum 36 poora 41 Sahi 44 shukriya! 45 Ab 48 paheli. 49 Gaon 51 taalaab 53 patton
// 58 jhund 60 Har 61 din, 64 double 68 Adtaalees 71 poora 73 dhak 76 Toh 77 aadha 79 kitne 84 A: 85 chaubees
// 87 B: 88 baarah 90 C: 91 saintaalees 93 Comment 96 A, 101 shuru! [5 s] 102 Jawab? 103 Kal 107 Us 108 dost
// 110 bhejo 114 maths 116 topper 119 Aapka 121 A, 125 Jawab 126 kal! 127 Follow
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Brain, DayTile, NameTag, Person, Pond, POND_FULL } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c17-taalaab-patte/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c17-taalaab-patte/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 56);
const COUNT_AT = t.end(101);

const S = {
  hook: [0, at(7)],
  dare: [at(7), at(22)],
  kal: [at(22), at(45) - 10],
  pond: [at(45) - 10, at(60)],
  double: [at(60), at(68)],
  full: [at(68), at(76)],
  question: [at(76), at(84)],
  options: [at(84), at(93)],
  countdown: [at(93), at(102)],
  held: [at(102), at(119)],
  end: [at(119), durationInFrames],
} as const;

/** The hook pond keeps doubling: 1, 2, 4, 8, 16 (never full or half, so it gives nothing away). */
const HOOK_STEPS = [1, 2, 4, 8, 16].map((count, i) => ({ at: -12 + i * 14, count }));

/** The story pond: one small patch, then days 1-4 (1, 2, 4, 8 pads), then day 48 (all). Half is never shown. */
const DAYS: { at: number; day: number; count: number }[] = [
  { at: at(60), day: 1, count: 1 },
  { at: at(62), day: 2, count: 2 },
  { at: at(64), day: 3, count: 4 },
  { at: at(66), day: 4, count: 8 },
  { at: at(68), day: 48, count: POND_FULL },
];
const STORY_STEPS = [{ at: at(53), count: 1 }, ...DAYS.slice(1).map(({ at: f, count }) => ({ at: f, count }))];

const OPTIONS: Option[] = [
  { label: "24 din", icon: <DayTile n={24} size={150} />, at: at(84) },
  { label: "12 din", icon: <DayTile n={12} size={150} />, at: at(87) },
  { label: "47 din", icon: <DayTile n={47} size={150} />, at: at(90) },
];

const QUESTION = "Patte roz double. 48 din mein poora taalaab. Aadha kitne din mein?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(2)} volume={0.55} />
    <Sfx name="dhol" at={at(6)} />
    <Sfx name="boom" at={at(9)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(26)} volume={0.8} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="whoosh" at={S.pond[0]} />
    <Sfx name="dhol" at={at(53)} />
    {DAYS.slice(0, 4).map((d) => (
      <Sfx key={d.day} name="dhol" at={d.at} volume={0.7} />
    ))}
    <Sfx name="riser" at={at(66)} volume={0.4} />
    <Sfx name="boom" at={at(71)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="clang" at={at(77)} volume={0.4} />
    <Sfx name="dhol" at={at(84)} />
    <Sfx name="dhol" at={at(87)} />
    <Sfx name="dhol" at={at(90)} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(103)} />
    <Sfx name="dhol" at={at(116)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(126)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(2), at(9), at(26), at(71), at(103)]}
    cuts={[S.kal[0], S.pond[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["double!", "Aadha", "taalaab", "dhaka?", "percent", "B!", "das", "jhooth", "poora", "shukriya!", "paheli.", "patton", "double", "Adtaalees", "aadha", "chaubees", "baarah", "saintaalees", "shuru!", "Kal", "topper", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: a pond whose leaves keep doubling, "ROZ ×2!", the 2% stamp, Gyaanu with "?" */}
    <Between from={0} to={S.dare[1]}>
      <div style={{ position: "absolute", left: 250, top: 830 }}>
        <Pond size={740} steps={HOOK_STEPS} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1070 }}>
        <Person who="gyaanu" size={300} at={-30} talk={[[0, S.dare[1]]]} raiseAt={at(18)} />
      </div>
      <QMark x={250} y={1060} />
      <QMark x={900} y={800} delay={6} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="ROZ ×2!" at={-6} x={540} y={640} size={110} />
      </div>
    </Between>
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 440, top: 1260 }}>
            <Sticker text="5 second mein batao!" at={at(18)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, the 10% brain myth */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 90, top: 800 }}>
        <Person who="gyaanu" size={300} at={S.kal[0] + 2} raiseAt={at(41)} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 800 }}>
        <PopIn at={at(27)}>
          <Brain size={300} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) 10% wala jhooth!" why="Hum lagbhag poora dimaag use karte hain" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(41)} tone="accent" />
      </div>
    </SceneBlock>

    {/* story: the village pond, days 1-4 doubling, then day 48 fully covered */}
    <Between from={S.pond[0]} to={S.full[1]}>
      <div style={{ position: "absolute", left: 160, top: 700 }}>
        <Pond size={800} steps={STORY_STEPS} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1080 }}>
        <Person who="gyaanu" size={280} at={S.pond[0] + 2} talk={[[S.pond[0], S.full[1]]]} raiseAt={at(71)} />
      </div>
      <DayBadge />
    </Between>
    <SceneBlock name="pond" from={S.pond[0]} to={S.pond[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aaj ki paheli: gaon ka taalaab" highlight="taalaab" at={S.pond[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Patton ka chhota sa jhund" at={at(53)} />
      </div>
    </SceneBlock>
    <SceneBlock name="double" from={S.double[0]} to={S.double[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Har din: jhund ×2!" highlight="×2!" at={S.double[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="1 → 2 → 4 → 8 → ..." at={at(62)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="full" from={S.full[0]} to={S.full[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Din 48: poora taalaab dhak gaya!" highlight="48" at={S.full[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Aadha kab dhaka tha?" at={at(77)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #17" question={QUESTION} at={S.question[0]} size={58} />
        </div>
        <OptionCards options={OPTIONS} top={700} height={330} correct={2} />
      </SceneBlock>
    ))}
    <Between from={S.question[0]} to={S.options[0]}>
      <div style={{ position: "absolute", left: 240, top: 760 }}>
        <Pond size={600} steps={[{ at: -100, count: POND_FULL }]} />
      </div>
      <QMark x={540} y={1100} />
    </Between>
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: Gyaanu beside the pond with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 80, top: 760 }}>
        <Person who="gyaanu" size={320} at={-30} raiseAt={at(107)} />
      </div>
      <div style={{ position: "absolute", left: 420, top: 760 }}>
        <Pond size={560} steps={HOOK_STEPS.map((s) => ({ ...s, at: S.held[0] + s.at + 12 }))} />
      </div>
      <QMark x={240} y={660} />
      <QMark x={880} y={680} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(103) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Maths topper dost ko bhejo!" at={at(107)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(127)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(119)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** The day tile over the story pond: Din 1, 2, 3, 4, then 48, springing in on each change. */
const DayBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const current = DAYS.filter((d) => frame >= d.at).pop();
  if (!current) return null;
  return (
    <div style={{ position: "absolute", left: 800, top: 560 }}>
      <PopIn key={current.day} at={current.at}>
        <DayTile n={current.day} size={170} />
      </PopIn>
    </div>
  );
};

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
