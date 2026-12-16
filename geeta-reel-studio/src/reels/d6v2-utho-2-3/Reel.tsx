// Day 6 · Verse 2: Gita 2.3 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Sync: Whisper (lang auto) matched 94%; tools/snap-times.mjs moved 20 sentence starts; words 12 and 102-111 placed by hand
// from the silences in vo.wav.
// 0 hook  10 "Kal pucha tha"  18 guess  20 reveal (yesterday's answer)  23 verse intro  32 shloka  42 meaning
// 63 reflection ("Meri samajh mein")  76 "Utho matlab bas ek chhota kadam"  82 support line  94 tomorrow's question  112 end
// Gentle verse (library note): no hits on the shloka, meaning or reflection, only soft changes.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, SunRise, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d6v2-utho-2-3/mouth.json";
import words from "../../../public/reels/d6v2-utho-2-3/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d6v2-utho-2-3/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(19, 0);

const S = {
  hook: [0, w(10)],
  question: [w(10), w(20)],
  reveal: [w(20), w(23)],
  intro: [w(23), w(32)],
  shloka: [w(32), w(42)],
  meaning: [w(42), w(63)],
  yaad: [w(63), w(76)],
  kadam: [w(76), w(94)],
  kal: [w(94), w(112)],
  end: [w(112), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna Arjun se kya kehte hain?",
  options: ["Ruko", "Utho", "Bhaago"],
  optionsAt: [w(13), w(15), w(17)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 2.20",
  question: "Krishna ke anusaar, kya aatma marti hai?",
  options: ["Haan", "Kabhi nahi", "Kabhi kabhi"],
  optionsAt: [w(104), w(106), w(109)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(1)} volume={0.3} />
    <Sfx name="whoosh" at={w(10)} />
    <Sfx name="dhol" at={w(13)} volume={0.5} />
    <Sfx name="dhol" at={w(15)} volume={0.5} />
    <Sfx name="dhol" at={w(17)} volume={0.5} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="boom" at={w(21)} volume={0.6} />
    <Sfx name="dhol" at={w(22)} volume={0.5} />
    <Sfx name="whoosh" at={w(23)} />
    <Sfx name="shankh" at={w(23)} volume={0.3} />
    <Sfx name="whoosh" at={w(94)} />
    <Sfx name="dhol" at={w(104)} volume={0.6} />
    <Sfx name="dhol" at={w(106)} volume={0.6} />
    <Sfx name="dhol" at={w(109)} volume={0.6} />
    <Sfx name="whoosh" at={w(112)} />
    <Sfx name="clang" at={w(114)} volume={0.4} />
    <Sfx name="dhol" at={w(118)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(21)]}
    calm={[[w(32), w(94)]]}
    cuts={[w(10), w(20), w(23), w(94), w(112)]}
    soft={[w(32), w(42), w(63), w(76)]}
    diyaFrom={w(23)}
    keywords={["Himmat", "Arjun", "Kal", "Guess", "utho!", "Shukriya!", "Gita,", "kaayarta", "shobha", "durbalta", "utho,", "yaad", "kaun", "kadam.", "counsellor", "aatma", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(10)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 6 · Verse 2" reference="Gita 2.3" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Himmat jawab de gayi?" highlight="Himmat" at={-12} size={110} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Arjun ki bhi de gayi thi." highlight="Arjun" at={w(4)} size={66} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(10)} to={w(18)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(10) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(21)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(18)} to={w(20)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(18)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(21)} to={w(23)}>
      <RayBurst at={w(21)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(22)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 2.3" number="2.3" speakerAt={w(28)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="2.3" lineAt={w(38)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(42)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 2.3 ka arth</div>
          <Marked kind="dot" first at={w(42)} size={50}>Is kaayarta ko mat apnao, Arjun.</Marked>
          <Marked kind="dot" at={w(48)} size={50}>Yeh tumhe shobha nahi deti.</Marked>
          <Marked kind="tick" at={w(53)} size={50}>Hriday ki is chhoti durbalta ko chhodo aur utho, Parantap.</Marked>
        </Card>
      </div>
    </SceneBlock>

    <SceneBlock name="yaad" from={S.yaad[0]} to={S.yaad[1]}>
      <MeriSamajh at={w(63)} />
      <div style={box(370)}><Title text="Krishna ne Arjun ko yaad dilaya ki woh kaun hain." highlight="kaun" at={w(66)} size={78} showHandle={false} /></div>
      <div style={{ position: "absolute", left: 540 - (300 * 200) / 330 / 2, top: 720 }}>
        <Person who="arjun" size={300} at={w(63)} raiseAt={w(74)} />
      </div>
    </SceneBlock>

    <SceneBlock name="kadam" from={S.kadam[0]} to={S.kadam[1]}>
      <MeriSamajh at={w(76) - 4} />
      <Between from={w(76)} to={w(82)}>
        <div style={box(370)}><Title text="Utho = bas ek chhota kadam." highlight="ek chhota kadam." at={w(76)} size={82} showHandle={false} /></div>
      </Between>
      <Between from={w(82)} to={S.kadam[1]}>
        <div style={box(370)}><Title text="Bahut bhaari lage? Kisi apne ya counsellor se baat karo." highlight="baat karo." at={w(82)} size={68} showHandle={false} /></div>
      </Between>
      <SunRise at={w(76)} riseAt={w(79)} x={280} y={700} width={520} height={340} every={10} />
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
        <NameTag name="Thaka hua dost" at={w(114)} tone="accent" />
      </div>
      <SendPlane at={w(118)} />
    </SceneBlock>
  </VerseReelShell>
);
