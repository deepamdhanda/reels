// Day 8 · Verse 2: Gita 3.38 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env). Long silences shortened after sync (guess pause and shloka untouched).
// 0 hook  8 "Kal pucha tha!" (yesterday's question = the guess)  24 reveal "B! Dhuaan."  27 problem  35 verse intro
// 44 shloka  51 meaning  84 reflection ("Meri samajh mein")  107 tomorrow's question (3.41)  125 end
// Library note: "yeh" = gyaan is one reading (others: the living being), so it is tagged "ek vyakhya" on screen.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { FlipWord, IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, SmokeFlame, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d8v2-dhuaan-3-38/mouth.json";
import words from "../../../public/reels/d8v2-dhuaan-3-38/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d8v2-dhuaan-3-38/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(23, 0);

const S = {
  hook: [0, w(8)],
  question: [w(8), w(24)],
  reveal: [w(24), w(27)],
  problem: [w(27), w(35)],
  intro: [w(35), w(44)],
  shloka: [w(44), w(51)],
  meaning: [w(51), w(84)],
  samajh: [w(84), w(107)],
  kal: [w(107), w(125)],
  end: [w(125), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Kal ke shlok mein, aag ko kaun dhakta hai?",
  options: ["Paani", "Dhuaan", "Hawa"],
  optionsAt: [w(16), w(18), w(20)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 3.41",
  question: "Krishna: sabse pehle kise vash mein karo?",
  options: ["Indriyaan (senses)", "Dost", "Paisa"],
  optionsAt: [w(119), w(121), w(123)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(4)} volume={0.3} />
    <Sfx name="whoosh" at={w(8)} />
    <Sfx name="dhol" at={w(16)} volume={0.6} />
    <Sfx name="dhol" at={w(18)} volume={0.6} />
    <Sfx name="dhol" at={w(20)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(24)} volume={0.6} />
    <Sfx name="dhol" at={w(26)} volume={0.5} />
    <Sfx name="whoosh" at={w(27)} />
    <Sfx name="clang" at={w(32)} volume={0.45} />
    <Sfx name="whoosh" at={w(35)} />
    <Sfx name="shankh" at={w(35)} volume={0.3} />
    <Sfx name="whoosh" at={w(51)} />
    <Sfx name="dhol" at={w(58)} volume={0.5} />
    <Sfx name="dhol" at={w(65)} volume={0.5} />
    <Sfx name="dhol" at={w(76)} />
    <Sfx name="whoosh" at={w(84)} />
    <Sfx name="dhol" at={w(93)} />
    <Sfx name="riser" at={w(101)} volume={0.3} />
    <Sfx name="whoosh" at={w(107)} />
    <Sfx name="dhol" at={w(119)} volume={0.6} />
    <Sfx name="dhol" at={w(121)} volume={0.6} />
    <Sfx name="dhol" at={w(123)} volume={0.6} />
    <Sfx name="whoosh" at={w(125)} />
    <Sfx name="clang" at={w(126)} volume={0.4} />
    <Sfx name="dhol" at={w(131)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(24), w(32)]}
    calm={[[w(44), w(51)]]}
    cuts={[w(8), w(24), w(27), w(35), w(107), w(125)]}
    soft={[w(44), w(51), w(84)]}
    diyaFrom={w(35)}
    keywords={["galat", "phir", "Guess", "B!", "Dhuaan.", "Shukriya!", "Pizza", "slice!", "Gita,", "dhuaan", "dhool", "garbh", "gyaan,", "kaam,", "bujhi", "dhuaan", "tez", "ruko,", "chhatne", "vash", "kal!", "bhejo.", "Follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(8)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 8 · Verse 2" reference="Gita 3.38" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Pata hai, phir bhi?" highlight="phir bhi?" at={-12} size={116} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(8)} to={w(23)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(8) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(24)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(23)} to={w(24)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(23)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(24)} to={w(27)}>
      <RayBurst at={w(24)} x={540} y={1130} />
      <SmokeFlame at={w(24)} coverAt={w(25)} x={410} y={940} size={260} />
    </SceneBlock>

    {/* Problem: you know the plan, the craving still wins (acted out, about us) */}
    <SceneBlock name="problem" from={S.problem[0]} to={S.problem[1]}>
      <div style={box(SAFE.top + 40)}><Title text="Diet pe ho. Pizza dikha." highlight="Pizza" at={w(27)} size={92} showHandle={false} /></div>
      <div style={{ ...box(560), display: "flex", justifyContent: "center" }}>
        <FlipWord first="DIET" second="EK SLICE!" at={w(27)} flipAt={w(32)} size={140} />
      </div>
      <div style={{ position: "absolute", left: 540 - (360 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={360} at={w(27)} />
      </div>
      <QMark x={690} y={810} size={100} delay={w(30)} />
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 3.38" number="3.38" speakerAt={w(40)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="3.38" lineAt={w(48)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <Between from={w(51)} to={w(65)}>
        <SmokeFlame at={w(51)} coverAt={w(55)} x={390} y={SAFE.top + 10} size={300} />
        <div style={box(600)}>
          <Card at={w(51)} style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <Marked kind="dot" first at={w(51)} size={48}>Jaise dhuaan aag ko dhak leta hai,</Marked>
            <Marked kind="dot" at={w(58)} size={48}>jaise dhool darpan ko dhak leti hai,</Marked>
          </Card>
        </div>
      </Between>
      <Between from={w(65)} to={S.meaning[1]}>
        <div style={box(SAFE.top + 60)}>
          <Card at={w(65)} style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <Marked kind="dot" first at={w(65)} size={48}>aur jaise garbh jhilli se dhaka rehta hai,</Marked>
            <Marked kind="dot" at={w(73)} size={48}>waise hi yeh (gyaan)</Marked>
            <Marked kind="tick" at={w(77)} size={48}>us kaam (ichha) se dhaka rehta hai.</Marked>
          </Card>
        </div>
        <div style={{ position: "absolute", left: 540, top: 760, transform: "translateX(-50%)" }}>
          <NameTag name="'yeh' = gyaan: ek vyakhya" at={w(76)} tone="dark" />
        </div>
      </Between>
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(84)} />
      <SmokeFlame at={w(84)} coverAt={w(84) - 30} clearAt={w(103)} x={350} y={560} size={380} />
      <Between from={w(84)} to={w(93)}>
        <div style={box(370)}><Title text="Aag bujhi nahi, bas dhuaan hai." highlight="bujhi nahi" at={w(87)} size={80} showHandle={false} /></div>
      </Between>
      <Between from={w(93)} to={w(101)}>
        <div style={box(370)}><Title text="Ichha tez, toh sahi-galat gayab." highlight="sahi-galat" at={w(93)} size={78} showHandle={false} /></div>
        <QMark x={760} y={600} size={110} delay={w(97)} />
      </Between>
      <Between from={w(101)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Do pal ruko. Dhuaan chhatne do." highlight="ruko" at={w(101)} size={80} showHandle={false} /></div>
      </Between>
    </SceneBlock>

    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <QuestionCard {...TOMORROW} at={S.kal[0]} size={58} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 20)}>
        <EndCard keyword="A, B YA C?" lead="Jawab kal!" sub="Vasudev Ki Gita follow karo" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 890, transform: "translateX(-50%)" }}>
        <NameTag name="Pizza wala dost" at={w(127)} tone="accent" />
      </div>
      <SendPlane at={w(131)} />
    </SceneBlock>
  </VerseReelShell>
);
