// Day 9 · Verse 1: Gita 3.42 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env). Long silences shortened after sync (guess pause and shloka untouched).
// 0 hook  4 "Kal pucha tha!"  7 yesterday's question = the guess  20 reveal "A! Mann."  23 problem (raat do baje)
// 37 verse intro  46 shloka  56 meaning (the ladder)  84 reflection ("Meri samajh mein")  102 tomorrow's question (3.43)  119 end
// Library note: the verse says only "saḥ" (woh) beyond the intellect; "aatma" is the common reading and is marked so.
import React from "react";
import { EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person, SpeechBubble } from "../../characters";
import { ClockSpin, IntroScene, MeriSamajh, PowerLadder, RayBurst, SendPlane, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d9v1-seedhi-3-42/mouth.json";
import words from "../../../public/reels/d9v1-seedhi-3-42/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d9v1-seedhi-3-42/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(19, 0);

const S = {
  hook: [0, w(4)],
  question: [w(4), w(20)],
  reveal: [w(20), w(23)],
  problem: [w(23), w(37)],
  intro: [w(37), w(46)],
  shloka: [w(46), w(56)],
  meaning: [w(56), w(84)],
  samajh: [w(84), w(102)],
  kal: [w(102), w(119)],
  end: [w(119), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna: indriyon se upar kya hai?",
  options: ["Mann", "Paisa", "Shareer"],
  optionsAt: [w(12), w(14), w(16)],
  correct: 0,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 3.43",
  question: "Krishna: kaam (ichha) ko jeetna kaisa hai?",
  options: ["Aasaan", "Kathin", "Naamumkin"],
  optionsAt: [w(113), w(115), w(117)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(0) + 6} volume={0.3} />
    <Sfx name="whoosh" at={w(4)} />
    <Sfx name="dhol" at={w(12)} volume={0.6} />
    <Sfx name="dhol" at={w(14)} volume={0.6} />
    <Sfx name="dhol" at={w(16)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(20)} volume={0.6} />
    <Sfx name="whoosh" at={w(23)} />
    <Sfx name="dhol" at={w(26)} volume={0.5} />
    <Sfx name="clang" at={w(32)} volume={0.45} />
    <Sfx name="whoosh" at={w(37)} />
    <Sfx name="shankh" at={w(37)} volume={0.3} />
    <Sfx name="whoosh" at={w(56)} />
    <Sfx name="dhol" at={w(58)} volume={0.5} />
    <Sfx name="dhol" at={w(64)} volume={0.5} />
    <Sfx name="dhol" at={w(69)} volume={0.5} />
    <Sfx name="riser" at={w(72)} volume={0.25} />
    <Sfx name="dhol" at={w(77)} />
    <Sfx name="whoosh" at={w(84)} />
    <Sfx name="dhol" at={w(88)} volume={0.6} />
    <Sfx name="dhol" at={w(98)} volume={0.6} />
    <Sfx name="dhol" at={w(99)} />
    <Sfx name="whoosh" at={w(102)} />
    <Sfx name="dhol" at={w(113)} volume={0.6} />
    <Sfx name="dhol" at={w(115)} volume={0.6} />
    <Sfx name="dhol" at={w(117)} volume={0.6} />
    <Sfx name="whoosh" at={w(119)} />
    <Sfx name="clang" at={w(120)} volume={0.4} />
    <Sfx name="dhol" at={w(127)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(20), w(32)]}
    calm={[[w(46), w(56)]]}
    cuts={[w(4), w(20), w(23), w(37), w(102), w(119)]}
    soft={[w(46), w(56), w(84)]}
    diyaFrom={w(37)}
    keywords={["Mann", "sunte", "ho?", "Guess", "A!", "Mann.", "Shukriya!", "episode.", "Buddhi", "exam", "hai!", "Gita,", "indriyaan", "shreshth", "mann", "buddhi,", "woh.", "aatma", "boss", "seedhi", "chadho.", "poochho.", "kathin.", "kal!", "bhejo.", "Follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(4)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 9 · Verse 1" reference="Gita 3.42" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Mann ki sunte ho?" highlight="sunte ho?" at={-12} size={116} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(4)} to={w(19)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(4) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(20)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(19)} to={w(20)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(19)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(20)} to={w(23)}>
      <RayBurst at={w(20)} x={540} y={1130} />
    </SceneBlock>

    {/* Problem: 2 a.m., mann wants one more episode, buddhi says exam tomorrow (acted out, about us) */}
    <SceneBlock name="problem" from={S.problem[0]} to={S.problem[1]}>
      <div style={box(SAFE.top + 30)}><Title text="Raat 2 baje..." highlight="2 baje..." at={w(23)} size={96} showHandle={false} /></div>
      <ClockSpin at={w(23)} x={760} y={SAFE.top + 170} size={160} />
      <div style={{ position: "absolute", left: 70, top: 440, width: 440 }}>
        <SpeechBubble text="Mann: bas ek aur episode!" at={w(26)} tail="right" size={48} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 600, width: 400 }}>
        <SpeechBubble text="Buddhi: kal exam hai!" at={w(32)} tail="left" size={48} />
      </div>
      <div style={{ position: "absolute", left: 540 - (330 * 200) / 330 / 2, top: 860 }}>
        <Person who="arjun" size={330} at={w(23)} />
      </div>
      <QMark x={680} y={850} size={90} delay={w(33)} />
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 3.42" number="3.42" speakerAt={w(42)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="3.42" lineAt={w(50)} />

    {/* Meaning: the verse's ladder, each rung lit as it is spoken */}
    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 10)}><Title text="Gita 3.42: kaun kisse upar?" highlight="upar?" at={w(56)} size={70} showHandle={false} /></div>
      <PowerLadder at={w(56)} lightAt={[w(58), w(64), w(69), w(77)]} x={210} y={330} width={600} height={620} />
      <div style={{ position: "absolute", left: 540, top: 960, transform: "translateX(-50%)" }}>
        <NameTag name="Woh = aksar aatma samjha jaata hai" at={w(78)} tone="dark" />
      </div>
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(84)} />
      <Between from={w(84)} to={w(91)}>
        <div style={box(340)}><Title text="Mann boss nahi hai." highlight="boss nahi" at={w(87)} size={84} showHandle={false} /></div>
      </Between>
      <Between from={w(91)} to={w(99)}>
        <div style={box(340)}><Title text="Ek seedhi upar chadho." highlight="upar chadho." at={w(91)} size={80} showHandle={false} /></div>
      </Between>
      <Between from={w(99)} to={S.samajh[1]}>
        <div style={box(340)}><Title text="Buddhi se poochho." highlight="Buddhi" at={w(99)} size={84} showHandle={false} /></div>
      </Between>
      <PowerLadder at={w(86)} lightAt={[w(86), w(86), w(97), w(97)]} labels={["Indriyaan", "Mann", "Buddhi", "Woh"]} marker={[{ at: w(91), rung: 1 }, { at: w(96), rung: 2 }]} x={230} y={480} width={560} height={540} />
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
        <NameTag name="Raat 2 baje wala dost" at={w(121)} tone="accent" />
      </div>
      <SendPlane at={w(127)} />
    </SceneBlock>
  </VerseReelShell>
);
