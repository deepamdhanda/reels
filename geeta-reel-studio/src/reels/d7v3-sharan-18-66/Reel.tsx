// Day 7 · Verse 3: Gita 18.66. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, and words 18-24, 92 and 108-110 were placed by hand from the silences in vo.wav.
// 0 hook  8 yesterday's question card (5 is "Kal pucha tha")  18 options  22 guess  24 reveal (yesterday's answer)  31 verse intro  40 shloka  50 meaning  70 traditions note  79 reflection  93 tomorrow's question  109 end
import React from "react";
import { SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { Card, EndCard } from "../../components";
import { NameTag, Person } from "../../characters";
import { IntroScene, LoadDrop, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d7v3-sharan-18-66/mouth.json";
import words from "../../../public/reels/d7v3-sharan-18-66/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d7v3-sharan-18-66/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(23, 0);

const S = {
  hook: [0, w(8)],
  question: [w(8), w(18)],
  options: [w(18), w(24)],
  reveal: [w(24), w(31)],
  intro: [w(31), w(40)],
  shloka: [w(40), w(50)],
  meaning: [w(50), w(79)],
  reflect: [w(79), w(93)],
  kal: [w(93), w(109)],
  end: [w(109), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Aaj ke shlok ke aakhir mein Krishna kya kehte hain?",
  options: ["Shok mat karo", "Yuddh karo", "Ghar jao"],
  optionsAt: [w(18), w(19), w(21)],
  correct: 0,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 2.7",
  question: "Arjun Krishna se kehte hain: main aapka kya hoon?",
  options: ["Raja", "Shishya", "Sakha"],
  optionsAt: [w(103), w(105), w(107)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(1)} volume={0.3} />
    <Sfx name="whoosh" at={w(8)} />
    <Sfx name="dhol" at={w(18)} volume={0.6} />
    <Sfx name="dhol" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(21)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="boom" at={w(24)} volume={0.6} />
    <Sfx name="dhol" at={w(30)} volume={0.5} />
    <Sfx name="whoosh" at={w(31)} />
    <Sfx name="shankh" at={w(31)} volume={0.3} />
    <Sfx name="whoosh" at={w(93)} />
    <Sfx name="dhol" at={w(103)} volume={0.6} />
    <Sfx name="dhol" at={w(105)} volume={0.6} />
    <Sfx name="dhol" at={w(107)} volume={0.6} />
    <Sfx name="whoosh" at={w(109)} />
    <Sfx name="clang" at={w(112)} volume={0.4} />
    <Sfx name="dhol" at={w(119)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(24)]}
    calm={[[w(40), w(93)]]}
    cuts={[w(8), w(24), w(31), w(93), w(109)]}
    soft={[w(40), w(50), w(79)]}
    diyaFrom={w(31)}
    keywords={["akele", "Kal", "Guess", "A!", "Shok", "Gita,", "sharan", "mukt", "parampara", "bojh", "haar", "shishya.", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(8)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 7 · Verse 3" reference="Gita 18.66" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Sab akele sambhal rahe ho?" highlight="akele" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Kal ka sawaal. Guess karo!" highlight="Guess karo!" at={w(5)} size={62} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(8)} to={w(22)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(8) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "options", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(24)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(22)} to={w(24)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(22)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(24)} to={w(31)}>
      <RayBurst at={w(24)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(28)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 18.66" number="18.66" speakerAt={w(36)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="18.66" lineAt={w(44)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(50)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 18.66 ka arth</div>
          <Marked kind="dot" first at={w(50)} size={50}>Sab dharmon ko chhodkar, keval meri sharan mein aao</Marked>
          <Marked kind="tick" at={w(59)} size={50}>Main tumhe sab paapon se mukt kar doonga</Marked>
          <Marked kind="tick" at={w(67)} size={50}>Shok mat karo</Marked>
          <Marked kind="dot" at={w(70)} size={38}>Dhyan rahe: "sab dharm" ka arth har parampara alag samjhaati hai</Marked>
        </Card>
      </div>
    </SceneBlock>

    <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
      <MeriSamajh at={w(79)} />
      <Between from={w(79)} to={w(88)}>
        <div style={box(370)}><Title text="Har bojh akele uthana zaroori nahi." highlight="akele" at={w(82)} size={80} showHandle={false} /></div>
      </Between>
      <Between from={w(88)} to={S.reflect[1]}>
        <div style={box(370)}><Title text="Sharan lena haar nahi hai." highlight="haar nahi" at={w(88)} size={80} showHandle={false} /></div>
      </Between>
      <LoadDrop at={w(80)} liftAt={w(88)} x={130} y={575} width={820} height={440} />
    </SceneBlock>

    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <QuestionCard {...TOMORROW} at={S.kal[0]} size={60} />
      </div>
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 20)}>
        <EndCard keyword="A, B YA C?" lead="Jawab kal!" sub="Vasudev Ki Gita follow karo" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 890, transform: "translateX(-50%)" }}>
        <NameTag name="Akele bojh uthane wala dost" at={w(113)} tone="accent" />
      </div>
      <SendPlane at={w(119)} />
    </SceneBlock>
  </VerseReelShell>
);
