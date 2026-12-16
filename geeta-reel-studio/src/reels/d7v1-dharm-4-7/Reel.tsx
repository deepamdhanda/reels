// Day 7 · Verse 1: Gita 4.7 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env), 56.8 s. Sync: Whisper (lang hi) matched 68% and filled the ending, so every
// phrase was then placed inside its measured speech span (silences at -40 dB and -32 dB in vo.wav).
// 0 hook  13 "Kal pucha tha"  21 guess  23 reveal (yesterday's answer)  30 verse intro  39 shloka  48 meaning
// 69 reflection ("Meri samajh mein")  80 "Isliye umeed"  91 tomorrow's question (4.8)  107 end
// Library note: aim 4.7 at no political side, group or person. Only light is drawn for "prakat", never a figure.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { CloudsPart, IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, SunRise, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d7v1-dharm-4-7/mouth.json";
import words from "../../../public/reels/d7v1-dharm-4-7/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d7v1-dharm-4-7/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(22, 0);

const S = {
  hook: [0, w(13)],
  question: [w(13), w(23)],
  reveal: [w(23), w(30)],
  intro: [w(30), w(39)],
  shloka: [w(39), w(48)],
  meaning: [w(48), w(69)],
  samajh: [w(69), w(91)],
  kal: [w(91), w(107)],
  end: [w(107), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna kab prakat hote hain?",
  options: ["Har subah", "Jab dharm ki haani ho", "Sirf ek baar"],
  optionsAt: [w(17), w(19), w(21)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 4.8",
  question: "Krishna kitne kaaranon se prakat hote hain?",
  options: ["Ek", "Teen", "Saat"],
  optionsAt: [w(101), w(103), w(105)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(1)} volume={0.3} />
    <Sfx name="whoosh" at={w(13)} />
    <Sfx name="dhol" at={w(17)} volume={0.6} />
    <Sfx name="dhol" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(21)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(23)} volume={0.6} />
    <Sfx name="dhol" at={w(29)} volume={0.5} />
    <Sfx name="whoosh" at={w(30)} />
    <Sfx name="shankh" at={w(30)} volume={0.3} />
    <Sfx name="whoosh" at={w(48)} />
    <Sfx name="whoosh" at={w(69)} />
    <Sfx name="riser" at={w(72)} volume={0.3} />
    <Sfx name="dhol" at={w(77)} />
    <Sfx name="dhol" at={w(88)} />
    <Sfx name="whoosh" at={w(91)} />
    <Sfx name="dhol" at={w(101)} volume={0.6} />
    <Sfx name="dhol" at={w(103)} volume={0.6} />
    <Sfx name="dhol" at={w(105)} volume={0.6} />
    <Sfx name="whoosh" at={w(107)} />
    <Sfx name="clang" at={w(108)} volume={0.4} />
    <Sfx name="dhol" at={w(114)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(23)]}
    calm={[[w(39), w(48)]]}
    cuts={[w(13), w(23), w(30), w(91), w(107)]}
    soft={[w(39), w(48), w(69)]}
    diyaFrom={w(30)}
    keywords={["galat", "Arjun", "prakat", "Guess", "B,", "haani", "Shukriya!", "Gita,", "adharm", "andhera", "hamesha", "umeed", "sahi", "kaaranon", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(13)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 7 · Verse 1" reference="Gita 4.7" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Sab galat lag raha hai?" highlight="galat" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Krishna ne Arjun se ek baat kahi thi." highlight="ek baat" at={w(5)} size={62} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(13)} to={w(21)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(13) - 6} />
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
    <SceneBlock name="countdown" from={w(21)} to={w(23)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(21)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(23)} to={w(30)}>
      <RayBurst at={w(23)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(29)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 4.7" number="4.7" speakerAt={w(35)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="4.7" lineAt={w(45)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(48)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 4.7 ka arth</div>
          <Marked kind="dot" first at={w(48)} size={50}>Jab jab dharm ki haani hoti hai</Marked>
          <Marked kind="dot" at={w(55)} size={50}>aur adharm badhta hai, Arjun,</Marked>
          <Marked kind="tick" at={w(60)} size={50}>tab tab main apne aap ko prakat karta hoon.</Marked>
        </Card>
      </div>
      {/* Clouds gather on "adharm badhta hai", and part on "prakat" */}
      <CloudsPart at={w(55)} partAt={w(66)} x={180} y={790} width={720} height={250} />
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(69)} />
      <Between from={w(69)} to={w(80)}>
        <div style={box(370)}><Title text="Andhera kitna bhi gehra ho, hamesha nahi rehta." highlight="hamesha nahi" at={w(72)} size={72} showHandle={false} /></div>
        <CloudsPart at={w(69)} partAt={w(77)} x={160} y={680} width={760} height={340} />
      </Between>
      <Between from={w(80)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Umeed mat chhodo. Apni taraf se sahi karte raho." highlight="sahi" at={w(80)} size={70} showHandle={false} /></div>
        <div style={{ position: "absolute", left: 150, top: 700 }}>
          <Person who="arjun" size={360} at={w(80)} raiseAt={w(88)} />
        </div>
        <SunRise at={w(80)} riseAt={w(84)} x={440} y={650} width={480} height={360} label="Sahi kadam" />
      </Between>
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
        <NameTag name="Jise aaj umeed chahiye" at={w(109)} tone="accent" />
      </div>
      <SendPlane at={w(114)} />
    </SceneBlock>
  </VerseReelShell>
);
