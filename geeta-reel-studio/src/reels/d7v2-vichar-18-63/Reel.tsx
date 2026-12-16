// Day 7 · Verse 2: Gita 18.63. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, and a few words were placed by hand from the silences in vo.wav.
// 0 hook  5 last reel's question  21 options  27 reveal (last reel's answer)  36 verse intro  45 shloka  54 meaning  79 reflection  95 tomorrow's question  115 end
import React from "react";
import { SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { Card, EndCard } from "../../components";
import { NameTag, Person } from "../../characters";
import { ForkRoad, IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d7v2-vichar-18-63/mouth.json";
import words from "../../../public/reels/d7v2-vichar-18-63/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d7v2-vichar-18-63/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(26, 0);

const S = {
  hook: [0, w(10)],
  question: [w(10), w(21)],
  options: [w(21), w(27)],
  reveal: [w(27), w(36)],
  intro: [w(36), w(45)],
  shloka: [w(45), w(54)],
  meaning: [w(54), w(79)],
  reflect: [w(79), w(95)],
  kal: [w(95), w(115)],
  end: [w(115), END],
} as const;

const YESTERDAY = {
  label: "Pichhli reel ka sawaal",
  question: "Poora gyaan dene ke baad Krishna ne Arjun se kya kaha?",
  options: ["Jo maine kaha, wahi karo", "Vichar karo, phir jaisi ichha ho", "Yuddh chhod do"],
  optionsAt: [w(21), w(22), w(24)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 18.66",
  question: "Kal ke shlok ke aakhir mein Krishna kya kehte hain?",
  options: ["Shok mat karo", "Yuddh karo", "Ghar jao"],
  optionsAt: [w(105), w(109), w(112)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(3)} volume={0.3} />
    <Sfx name="whoosh" at={w(10)} />
    <Sfx name="dhol" at={w(21)} volume={0.6} />
    <Sfx name="dhol" at={w(22)} volume={0.6} />
    <Sfx name="dhol" at={w(24)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="boom" at={w(27)} volume={0.6} />
    <Sfx name="dhol" at={w(35)} volume={0.5} />
    <Sfx name="whoosh" at={w(36)} />
    <Sfx name="shankh" at={w(36)} volume={0.3} />
    <Sfx name="whoosh" at={w(54)} />
    <Sfx name="whoosh" at={w(79)} />
    <Sfx name="dhol" at={w(87)} />
    <Sfx name="whoosh" at={w(95)} />
    <Sfx name="dhol" at={w(105)} volume={0.6} />
    <Sfx name="dhol" at={w(109)} volume={0.6} />
    <Sfx name="dhol" at={w(112)} volume={0.6} />
    <Sfx name="whoosh" at={w(115)} />
    <Sfx name="clang" at={w(119)} volume={0.4} />
    <Sfx name="dhol" at={w(128)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(27)]}
    calm={[[w(45), w(79)]]}
    cuts={[w(10), w(27), w(36), w(95), w(115)]}
    soft={[w(45), w(54), w(79)]}
    diyaFrom={w(36)}
    keywords={["maano?", "Pichhli", "Guess", "B!", "Vichar", "Gita,", "vichar", "order", "faisla", "Kal", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(10)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 7 · Verse 2" reference="Gita 18.63" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Sab bolte hain: mera maano?" highlight="maano?" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Pichhli reel ka sawaal. Guess karo!" highlight="Guess karo!" at={w(5)} size={62} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(10)} to={w(25)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(10) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "options", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(27)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(25)} to={w(27)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(25)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(27)} to={w(36)}>
      <RayBurst at={w(27)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(33)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 18.63" number="18.63" speakerAt={w(41)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="18.63" lineAt={w(50)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(54)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 18.63 ka arth</div>
          <Marked kind="dot" first at={w(54)} size={50}>Gupt se bhi gupt gyan bata diya</Marked>
          <Marked kind="tick" at={w(66)} size={50}>Is par poori tarah vichar karo</Marked>
          <Marked kind="tick" at={w(72)} size={50}>Phir jaisi ichha ho, waisa karo</Marked>
        </Card>
      </div>
    </SceneBlock>

    <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
      <MeriSamajh at={w(79)} />
      <div style={box(340)}><Title text="Sahi guide order nahi deta." highlight="order" at={w(82)} size={84} showHandle={false} /></div>
      <div style={box(560)}><Title text="Samjhaata hai. Faisla tum par." highlight="Faisla" at={w(87)} size={84} showHandle={false} /></div>
      <ForkRoad at={w(82)} chooseAt={w(90)} x={110} y={790} width={820} height={280} />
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
        <NameTag name="Bina soche faisla lene wala dost" at={w(121)} tone="accent" />
      </div>
      <SendPlane at={w(128)} />
    </SceneBlock>
  </VerseReelShell>
);
