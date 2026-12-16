// Day 6 · Verse 3: Gita 2.20 (speaker: Shri Krishna). Every cut and sound uses a word index from captions.txt.
// Voice: ElevenLabs take 1 (59.9 s), Hinglish sped to 1.1x, pause and Sanskrit at original speed (55.5 s).
// Sync: Whisper (lang hi) matched 88%; Hinglish words then placed inside each phrase's measured span (silences at -40 dB),
// Sanskrit keeps Whisper's times with its edges pinned to the silences.
// 0 hook  9 "Kal pucha tha"  16 guess  18 reveal (yesterday's answer)  22 verse intro  31 shloka  49 meaning
// 73 reflection ("Meri samajh mein")  80 "Par jo apna tha"  89 support line  98 tomorrow's question  119 end
// Grief verse (library note): calm throughout. No hits, no shakes, no flashes, soft changes only.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { InfinityPath, IntroScene, Marked, MeriSamajh, PulseRings, SendPlane, VerseReelShell, box } from "../../motion";
import { ShlokaCard } from "../../components/ShlokaCard";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d6v3-aatma-2-20/mouth.json";
import words from "../../../public/reels/d6v3-aatma-2-20/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d6v3-aatma-2-20/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(17, 0);

const S = {
  hook: [0, w(9)],
  question: [w(9), w(18)],
  reveal: [w(18), w(22)],
  intro: [w(22), w(31)],
  shloka: [w(31), w(49)],
  meaning: [w(49), w(73)],
  samajh: [w(73), w(98)],
  kal: [w(98), w(119)],
  end: [w(119), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna ke anusaar, kya aatma marti hai?",
  options: ["Haan", "Kabhi nahi", "Kabhi kabhi"],
  optionsAt: [w(12), w(14), w(16)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 4.7",
  question: "Krishna kab prakat hote hain?",
  options: ["Har subah", "Jab dharm ki haani ho", "Sirf ek baar"],
  optionsAt: [w(106), w(109), w(115)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(9)} volume={0.3} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="whoosh" at={w(22)} volume={0.3} />
    <Sfx name="shankh" at={w(22)} volume={0.25} />
    <Sfx name="whoosh" at={w(98)} volume={0.3} />
    <Sfx name="dhol" at={w(106)} volume={0.4} />
    <Sfx name="dhol" at={w(109)} volume={0.4} />
    <Sfx name="dhol" at={w(115)} volume={0.4} />
    <Sfx name="whoosh" at={w(119)} volume={0.3} />
    <Sfx name="dhol" at={w(124)} volume={0.4} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[]}
    calm={[[0, END]]}
    cuts={[]}
    soft={[w(9), w(18), w(22), w(31), w(49), w(73), w(98), w(119)]}
    diyaFrom={w(22)}
    keywords={["yaad", "Arjun", "dukhi", "aatma", "Guess", "kabhi", "nahi.", "Shukriya!", "Gita,", "janmati", "marti", "ajanma,", "nitya", "shashwat", "dard", "insaani", "khatam", "baat", "prakat", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name). Calm: no ray burst. */}
    <GuessStage show={[[0, w(9)]]} revealAt={END} calm />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 6 · Verse 3" reference="Gita 2.20" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Koi apna yaad aata hai?" highlight="yaad" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Arjun bhi dukhi the." highlight="dukhi" at={w(5)} size={66} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(9)} to={w(16)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(9) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(19)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(16)} to={w(18)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(16)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(19)} to={w(22)}>
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(21)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 2.20" number="2.20" speakerAt={w(27)} />
    <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
      <div style={box(SAFE.top + 20)}>
        <ShlokaCard id="2.20" at={S.shloka[0]} lineAt={[w(35), w(41), w(45)]} />
      </div>
    </SceneBlock>

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(49)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 2.20 ka arth</div>
          <Marked kind="dot" first at={w(49)} size={48}>Aatma na kabhi janmati hai, na marti hai.</Marked>
          <Marked kind="dot" at={w(57)} size={48}>Yeh ajanma, nitya aur shashwat hai.</Marked>
          <Marked kind="tick" at={w(63)} size={48}>Shareer ke maare jaane par bhi yeh nahi maari jaati.</Marked>
        </Card>
      </div>
      {/* Between the card and the diya: never born, never dies, no start and no end. */}
      <InfinityPath at={w(52)} x={340} y={885} width={400} />
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(73)} />
      <Between from={w(73)} to={w(80)}>
        <div style={box(370)}><Title text="Dard hona insaani hai." highlight="insaani" at={w(76)} size={84} showHandle={false} /></div>
        <div style={{ position: "absolute", left: 540 - (300 * 200) / 330 / 2, top: 640 }}>
          <Person who="arjun" size={300} at={w(73)} />
        </div>
      </Between>
      <Between from={w(80)} to={w(89)}>
        <div style={box(370)}><Title text="Jo apna tha, uski aatma khatam nahi hui." highlight="khatam nahi hui." at={w(80)} size={70} showHandle={false} /></div>
        <InfinityPath at={w(80)} x={240} y={680} width={600} labels={["Ajanma", "Nitya", "Shashwat"]} labelAt={[w(84), w(85), w(86)]} />
      </Between>
      <Between from={w(89)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Bahut bhaari lage? Kisi apne se baat karo." highlight="baat karo." at={w(89)} size={70} showHandle={false} /></div>
        <PulseRings at={w(89)} x={540} y={800} radius={190} />
        <div style={{ position: "absolute", left: 540, top: 770, transform: "translateX(-50%)" }}>
          <NameTag name="Kisi apne se" at={w(93)} tone="accent" />
        </div>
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
        <NameTag name="Kisi apne ko bhejo" at={w(121)} tone="accent" />
      </div>
      <SendPlane at={w(124)} />
    </SceneBlock>
  </VerseReelShell>
);
