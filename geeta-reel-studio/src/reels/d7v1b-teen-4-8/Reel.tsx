// Day 7 · Verse 1, part 2: Gita 4.8 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env), 57.3 s. Whisper (lang hi) crammed the shloka and meaning into 1.5 s, so every
// phrase was placed inside its measured speech span (silencedetect -30 dB, d=0.15 s in vo.wav).
// 0 hook  7 "Kal pucha tha" (yesterday's question = the guess)  19 reveal "B, teen!"  22 verse intro  31 shloka
// 40 meaning  61 reflection ("Meri samajh mein")  79 tomorrow's question (3.37)  101 end
// Library note: aim "dushkarm karne wale" at no real group or person. "Vinaash" is only a cloud icon, and gets no hit.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, StoryRings, SunRise, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d7v1b-teen-4-8/mouth.json";
import words from "../../../public/reels/d7v1b-teen-4-8/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d7v1b-teen-4-8/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(18, 0);

const S = {
  hook: [0, w(7)],
  question: [w(7), w(19)],
  reveal: [w(19), w(22)],
  intro: [w(22), w(31)],
  shloka: [w(31), w(40)],
  meaning: [w(40), w(61)],
  samajh: [w(61), w(79)],
  kal: [w(79), w(101)],
  end: [w(101), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna kitne kaaranon se prakat hote hain?",
  options: ["Ek", "Teen", "Saat"],
  optionsAt: [w(12), w(14), w(16)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 3.37",
  question: "Krishna ke anusaar is duniya mein hamara dushman kaun hai?",
  options: ["Doosre log", "Kaam, yaani ichha", "Kismat"],
  optionsAt: [w(92), w(95), w(99)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(3)} volume={0.3} />
    <Sfx name="whoosh" at={w(7)} />
    <Sfx name="dhol" at={w(12)} volume={0.6} />
    <Sfx name="dhol" at={w(14)} volume={0.6} />
    <Sfx name="dhol" at={w(16)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(20)} volume={0.5} />
    <Sfx name="whoosh" at={w(22)} />
    <Sfx name="shankh" at={w(22)} volume={0.3} />
    <Sfx name="whoosh" at={w(40)} />
    <Sfx name="whoosh" at={w(61)} />
    <Sfx name="riser" at={w(71)} volume={0.3} />
    <Sfx name="dhol" at={w(76)} />
    <Sfx name="whoosh" at={w(79)} />
    <Sfx name="dhol" at={w(92)} volume={0.6} />
    <Sfx name="dhol" at={w(95)} volume={0.6} />
    <Sfx name="dhol" at={w(99)} volume={0.6} />
    <Sfx name="whoosh" at={w(101)} />
    <Sfx name="clang" at={w(102)} volume={0.4} />
    <Sfx name="dhol" at={w(110)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(19)]}
    calm={[[w(31), w(40)]]}
    cuts={[w(7), w(19), w(22), w(79), w(101)]}
    soft={[w(31), w(40), w(61)]}
    diyaFrom={w(22)}
    keywords={["kyun", "kaaranon", "Guess", "B,", "teen!", "Shukriya!", "Gita,", "raksha,", "sthapna", "raksha.", "kamzori", "Achhe", "dushman", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(7)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 7 · Verse 1 · Part 2" reference="Gita 4.8" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Krishna kyun prakat hote hain?" highlight="kyun" at={-12} size={104} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(7)} to={w(18)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(7) - 6} />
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
    <SceneBlock name="countdown" from={w(18)} to={w(19)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(18)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(19)} to={w(22)}>
      <RayBurst at={w(19)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(21)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 4.8" number="4.8" speakerAt={w(27)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="4.8" lineAt={w(36)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={{ ...box(SAFE.top + 10), transform: "scale(0.8)", transformOrigin: "top center" }}>
        <StoryRings items={[{ icon: "shield", label: "Raksha", at: w(40) }, { icon: "cloud", label: "Vinaash", at: w(43) }, { icon: "flame", label: "Dharm", at: w(48) }]} />
      </div>
      <div style={box(500)}>
        {/* Rows shrink to their text so the pop overshoot stays inside the card */}
        <Card at={w(40)} style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Marked kind="dot" first at={w(40)} size={42}>Sajjanon ki raksha,</Marked>
          <Marked kind="dot" at={w(43)} size={42}>dushkarm karne walon ke vinaash,</Marked>
          <Marked kind="dot" at={w(48)} size={42}>aur dharm ki sthapna ke liye,</Marked>
          <Marked kind="tick" at={w(54)} size={42}>main har yug mein prakat hota hoon.</Marked>
        </Card>
      </div>
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(61)} />
      <Between from={w(61)} to={w(71)}>
        <div style={box(370)}><Title text="Pehla kaaran: achhe logon ki raksha." highlight="raksha" at={w(64)} size={76} showHandle={false} /></div>
        <div style={{ position: "absolute", left: 400, top: 700, width: 280 }}>
          <StoryRings items={[{ icon: "shield", label: "Pehla", at: w(64) }]} />
        </div>
      </Between>
      <Between from={w(71)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Achhai kamzori nahi hai. Achhe bane raho." highlight="kamzori nahi" at={w(71)} size={72} showHandle={false} /></div>
        <div style={{ position: "absolute", left: 150, top: 700 }}>
          <Person who="arjun" size={360} at={w(71)} raiseAt={w(76)} />
        </div>
        <SunRise at={w(71)} riseAt={w(74)} x={440} y={650} width={480} height={360} label="Achhai" />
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
        <NameTag name="Jo achha banke thak gaya" at={w(103)} tone="accent" />
      </div>
      <SendPlane at={w(110)} />
    </SceneBlock>
  </VerseReelShell>
);
