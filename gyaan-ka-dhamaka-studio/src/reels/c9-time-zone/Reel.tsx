// 5-Second Challenge #9 (guess A/B/C, GK): sabse zyaada time zone kis desh mein? (Answer HELD BACK for c10.)
// Also gives c8's answer (darwaza badlo, 2/3) right after the hook.
// Timed from the voice (synced 2026-11-24; silence 37.6-43.2 s; sentence starts snapped). Key words:
//  0 Kis 5 time 8 Sirf 10 percent 19 Paanch 23 Kal 26 A 27 badlo! 28 Jeet 31 do 32 tihaai 33 Sahi 36 shukriya!
// 37 Ab 41 Jab 42 Bharat 44 dopahar 46 baarah 51 subah 56 raat 57 Isiliye 62 time 65 Bharat 71 sirf 72 ek 75 Toh
// 84 A 85 Russia 86 B 87 France 88 C 89 America 90 Comment 98 shuru [5 s] 99 Jawab 100 Kal 104 Ek 105 hint
// 108 zameen 111 samundar 112 paar 116 Aapka 118 A 122 Jawab 123 kal 124 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { DoorRow, Flag, Globe, Island, NameTag, Person, WallClock, type ClockBadge } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c9-time-zone/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c9-time-zone/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 56);
const COUNT_AT = t.end(98);

const S = {
  hook: [0, at(23)],
  kal: [at(23), at(37)],
  clocks: [at(37), at(57)],
  zones: [at(57), at(65)],
  india: [at(65), at(75)],
  question: [at(75), at(90)],
  countdown: [at(90), at(99)],
  held: [at(99), at(104)],
  hint: [at(104), at(116)],
  end: [at(116), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Russia", icon: <Flag kind="russia" size={230} />, at: at(84) },
  { label: "France", icon: <Flag kind="france" size={230} />, at: at(86) },
  { label: "America", icon: <Flag kind="usa" size={230} />, at: at(88) },
];

const QUESTION = "Duniya mein sabse zyaada time zone kis desh mein hain?";

// The three clocks (one moment, three places): India at noon, somewhere morning, somewhere night.
const CLOCKS: { hour: number; minute: number; badge: ClockBadge; tag: string; at: number }[] = [
  { hour: 12, minute: 0, badge: "sun", tag: "Bharat: dopahar 12 baje", at: at(44) },
  { hour: 6, minute: 30, badge: "dawn", tag: "Kahin subah", at: at(51) },
  { hour: 8, minute: 30, badge: "moon", tag: "Kahin raat", at: at(56) },
];
const CLOCK_TOP = 580;
const CLOCK_ROW = 265;
const CLOCK_SIZE = 235;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(5)} volume={0.5} />
    <Sfx name="boom" at={at(10)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(27)} volume={0.8} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="whoosh" at={S.clocks[0]} />
    {CLOCKS.map((c) => (
      <Sfx key={c.tag} name="dhol" at={c.at} />
    ))}
    <Sfx name="whoosh" at={S.zones[0]} volume={0.5} />
    <Sfx name="whoosh" at={S.india[0]} />
    <Sfx name="clang" at={at(72)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(84)} />
    <Sfx name="dhol" at={at(86)} />
    <Sfx name="dhol" at={at(88)} />
    <Sfx name="clang" at={at(90)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(100)} />
    <Sfx name="whoosh" at={S.hint[0]} />
    <Sfx name="dhol" at={at(111)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(123)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(10), at(27), at(100)]}
    cuts={[S.kal[0], S.clocks[0], S.india[0], S.question[0], S.held[0], S.hint[0], S.end[0]]}
    keywords={["zone", "hain?", "percent", "badlo!", "tihaai.", "shukriya!", "baarah", "subah", "raat.", "ek", "zone!", "shuru!", "Kal", "samundar", "paar", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: a spinning globe, racing clocks, "KITNE TIME ZONE?", the 2% stamp */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 400, top: 720 }}>
        <Globe size={400} speed={2} />
      </div>
      <div style={{ position: "absolute", left: 190, top: 720 }}>
        <WallClock size={170} hour={3} spinFrom={0} badge="sun" />
      </div>
      <div style={{ position: "absolute", left: 790, top: 1000 }}>
        <WallClock size={150} hour={9} spinFrom={0} badge="moon" />
      </div>
      <div style={{ position: "absolute", left: 10, top: 1000 }}>
        <Person who="gyaanu" size={300} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(19)} />
      </div>
      <QMark x={10 + 91} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="KITNE TIME ZONE?" at={-6} x={540} y={620} size={92} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 1265 }}>
        <Sticker text="5 second mein batao!" at={at(19)} rotate={-4} />
      </div>
    </SceneBlock>

    {/* yesterday's answer: door 2 opens on the car */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <DoorRow top={880} width={190} gap={30} doors={[{ num: 1 }, { num: 2, openAt: at(27), behind: "car", glowAt: at(27) }, { num: 3, openAt: S.kal[0] - 40, behind: "goat" }]} />
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="A) Badlo!" why="Jeet ka chance 2/3" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(33)} tone="accent" />
      </div>
    </SceneBlock>

    {/* one moment, three clocks */}
    <Between from={S.clocks[0]} to={S.zones[1]}>
      {CLOCKS.map((c, i) => (
        <div key={c.tag} style={{ position: "absolute", left: 100, top: CLOCK_TOP + i * CLOCK_ROW }}>
          <PopIn at={i === 0 ? S.clocks[0] + 4 : c.at - 4}>
            <WallClock size={CLOCK_SIZE} hour={c.hour} minute={c.minute} badge={c.badge} />
          </PopIn>
        </div>
      ))}
      <div style={{ position: "absolute", left: 770, top: 1030 }}>
        <Person who="gyaanu" size={300} at={S.clocks[0] + 2} talk={[[S.clocks[0], S.zones[1]]]} raiseAt={at(57)} flip />
      </div>
    </Between>
    {(["clocks", "zones"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          {name === "clocks" ? (
            <Title text="Ek hi pal, alag alag time!" highlight="alag alag" at={S.clocks[0] + 2} size={84} showHandle={false} />
          ) : (
            <Title text="Isiliye: TIME ZONE!" highlight="TIME ZONE!" at={S.zones[0] + 2} size={92} showHandle={false} />
          )}
        </div>
        {CLOCKS.map((c, i) => (
          <div key={c.tag} style={{ position: "absolute", left: 370, top: CLOCK_TOP + i * CLOCK_ROW + CLOCK_SIZE / 2 - 34 }}>
            <NameTag name={c.tag} at={c.at} tone={i === 0 ? "accent" : "dark"} />
          </div>
        ))}
      </SceneBlock>
    ))}

    {/* India: one big clock, one time zone */}
    <Between from={S.india[0]} to={S.india[1]}>
      <div style={{ position: "absolute", left: 300, top: 600 }}>
        <PopIn at={S.india[0] + 2}>
          <WallClock size={400} hour={12} badge="sun" label="IST" />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 770, top: 760 }}>
        <Person who="gyaanu" size={290} at={S.india[0] + 4} talk={[[S.india[0], S.india[1]]]} raiseAt={at(71)} flip />
      </div>
    </Between>
    <SceneBlock name="india" from={S.india[0]} to={S.india[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Bharat: sirf 1 time zone!" highlight="1 time zone!" at={S.india[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1080, transform: "translateX(-50%)" }}>
        <NameTag name="Itna bada desh, ek hi ghadi!" at={at(69)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the globe spins under the question until the options arrive */}
    <Between from={S.question[0]} to={at(84)}>
      <div style={{ position: "absolute", left: 540 - 180, top: 650 }}>
        <PopIn at={S.question[0] + 4}>
          <Globe size={360} speed={2} />
        </PopIn>
      </div>
      <QMark x={250} y={700} />
      <QMark x={830} y={700} delay={8} />
    </Between>

    {/* question and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #9" question={QUESTION} at={S.question[0]} size={52} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1000} bannerTop={1185} />

    {/* held back: the globe keeps spinning, three "?" */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 540 - 200, top: 620 }}>
        <Globe size={400} speed={1.5} />
      </div>
      <QMark x={250} y={640} />
      <QMark x={830} y={640} delay={6} />
      <QMark x={540} y={560} delay={12} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1080, transform: "translateX(-50%)" }}>
        <NameTag name="Kaunsa desh? Kal pata chalega!" at={at(100) + 6} tone="accent" />
      </div>
    </SceneBlock>

    {/* hint: not only on land, across the sea too */}
    <Between from={S.hint[0]} to={S.hint[1]}>
      <div style={{ position: "absolute", left: 540 - 190, top: 620 }}>
        <Island size={380} at={at(111) - 4} />
      </div>
    </Between>
    <SceneBlock name="hint" from={S.hint[0]} to={S.hint[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ek hint: samundar paar!" highlight="samundar paar!" at={S.hint[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1000, transform: "translateX(-50%)" }}>
        <NameTag name="Sirf zameen par nahi!" at={at(108)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1100, transform: "translateX(-50%)" }}>
        <NameTag name="Samundar paar bhi chhupa hai!" at={at(111)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(124)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(118)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
