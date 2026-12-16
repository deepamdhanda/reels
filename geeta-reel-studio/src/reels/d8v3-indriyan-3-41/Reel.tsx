// Day 8 · Verse 3: Gita 3.41 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env). Long silences shortened after sync (guess pause and shloka untouched).
// 0 hook  6 "Kal pucha tha!"  9 yesterday's question = the guess  23 reveal "A! Indriyaan."  29 problem  37 verse intro
// 46 shloka  53 meaning  78 reflection ("Meri samajh mein")  99 tomorrow's question (3.42)  116 end
// Library note: "this sinful one" is kaam (selfish desire), never a person; self-control, not self-punishment.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { FlipWord, IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, SenseGates, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d8v3-indriyan-3-41/mouth.json";
import words from "../../../public/reels/d8v3-indriyan-3-41/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d8v3-indriyan-3-41/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(22, 0);

const S = {
  hook: [0, w(9)],
  question: [w(9), w(23)],
  reveal: [w(23), w(29)],
  problem: [w(29), w(37)],
  intro: [w(37), w(46)],
  shloka: [w(46), w(53)],
  meaning: [w(53), w(78)],
  samajh: [w(78), w(99)],
  kal: [w(99), w(116)],
  end: [w(116), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna: sabse pehle kise vash mein karo?",
  options: ["Indriyaan (senses)", "Dost", "Paisa"],
  optionsAt: [w(15), w(17), w(19)],
  correct: 0,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 3.42",
  question: "Krishna: indriyon se upar kya hai?",
  options: ["Mann", "Paisa", "Shareer"],
  optionsAt: [w(110), w(112), w(114)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(3)} volume={0.3} />
    <Sfx name="whoosh" at={w(9)} />
    <Sfx name="dhol" at={w(15)} volume={0.6} />
    <Sfx name="dhol" at={w(17)} volume={0.6} />
    <Sfx name="dhol" at={w(19)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(23)} volume={0.6} />
    <Sfx name="dhol" at={w(25)} volume={0.5} />
    <Sfx name="dhol" at={w(26)} volume={0.5} />
    <Sfx name="dhol" at={w(27)} volume={0.5} />
    <Sfx name="whoosh" at={w(29)} />
    <Sfx name="clang" at={w(33)} volume={0.45} />
    <Sfx name="whoosh" at={w(37)} />
    <Sfx name="shankh" at={w(37)} volume={0.3} />
    <Sfx name="whoosh" at={w(53)} />
    <Sfx name="dhol" at={w(56)} volume={0.5} />
    <Sfx name="dhol" at={w(64)} volume={0.5} />
    <Sfx name="dhol" at={w(72)} />
    <Sfx name="whoosh" at={w(78)} />
    <Sfx name="dhol" at={w(90)} volume={0.6} />
    <Sfx name="dhol" at={w(92)} volume={0.6} />
    <Sfx name="riser" at={w(93)} volume={0.3} />
    <Sfx name="dhol" at={w(97)} />
    <Sfx name="whoosh" at={w(99)} />
    <Sfx name="dhol" at={w(110)} volume={0.6} />
    <Sfx name="dhol" at={w(112)} volume={0.6} />
    <Sfx name="dhol" at={w(114)} volume={0.6} />
    <Sfx name="whoosh" at={w(116)} />
    <Sfx name="clang" at={w(117)} volume={0.4} />
    <Sfx name="dhol" at={w(122)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(23), w(33)]}
    calm={[[w(46), w(53)]]}
    cuts={[w(9), w(23), w(29), w(37), w(99), w(116)]}
    soft={[w(46), w(53), w(78)]}
    diyaFrom={w(37)}
    keywords={["chhootta", "nahi?", "Guess", "A!", "Indriyaan.", "Shukriya!", "notification.", "reel.", "gayab!", "Gita,", "pehle", "indriyon", "vash", "paapi,", "kaam,", "nasht", "mushkil", "darwaze", "aankh", "kaan.", "saza", "lagaam.", "upar", "kal!", "bhejo.", "Follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(9)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 8 · Verse 3" reference="Gita 3.41" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Phone chhootta nahi?" highlight="chhootta nahi?" at={-12} size={116} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(9)} to={w(22)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(9) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(23)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(22)} to={w(23)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(22)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(23)} to={w(29)}>
      <RayBurst at={w(23)} x={540} y={1130} />
      <SenseGates at={w(25)} closeAt={[END, END, END]} x={130} y={930} width={820} />
    </SceneBlock>

    {/* Problem: one notification, one reel, three hours gone (acted out, about us) */}
    <SceneBlock name="problem" from={S.problem[0]} to={S.problem[1]}>
      <div style={box(SAFE.top + 40)}><Title text="Ek notification. Ek reel." highlight="Ek reel." at={w(29)} size={92} showHandle={false} /></div>
      <div style={{ ...box(560), display: "flex", justifyContent: "center" }}>
        <FlipWord first="1 REEL" second="3 GHANTE!" at={w(29)} flipAt={w(33)} size={140} />
      </div>
      <div style={{ position: "absolute", left: 540 - (360 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={360} at={w(29)} />
      </div>
      <QMark x={690} y={810} size={100} delay={w(34)} />
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 3.41" number="3.41" speakerAt={w(42)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="3.41" lineAt={w(49)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(53)} style={{ padding: "24px 26px", maxWidth: 840, margin: "0 auto", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Marked kind="dot" first at={w(53)} size={48}>Isliye, he Bharatshreshth,</Marked>
          <Marked kind="tick" at={w(56)} size={46}><span style={{ display: "inline-block", maxWidth: 640 }}>sabse pehle indriyon ko vash mein karo,</span></Marked>
          <Marked kind="dot" at={w(64)} size={46}><span style={{ display: "inline-block", maxWidth: 640 }}>aur gyaan-vigyaan ka naash karne wale</span></Marked>
          <Marked kind="dot" at={w(72)} size={48}>is paapi (kaam) ko nasht karo.</Marked>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 540, top: 900, transform: "translateX(-50%)" }}>
        <NameTag name="kaam = swaarthi ichha, koi insaan nahi" at={w(72)} tone="dark" />
      </div>
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(78)} />
      <Between from={w(78)} to={w(87)}>
        <div style={box(370)}><Title text="Ichha se seedha ladna? Mushkil." highlight="Mushkil." at={w(81)} size={80} showHandle={false} /></div>
      </Between>
      <Between from={w(87)} to={w(93)}>
        <div style={box(370)}><Title text="Pehle darwaze sambhalo." highlight="darwaze" at={w(87)} size={76} showHandle={false} /></div>
      </Between>
      <Between from={w(93)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Saza nahi. Bas lagaam." highlight="lagaam." at={w(93)} size={84} showHandle={false} /></div>
      </Between>
      <SenseGates at={w(86)} closeAt={[w(90), w(92), w(97)]} x={130} y={640} width={820} />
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
        <NameTag name="Phone wala dost" at={w(118)} tone="accent" />
      </div>
      <SendPlane at={w(122)} />
    </SceneBlock>
  </VerseReelShell>
);
