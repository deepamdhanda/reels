// Day 8 · Verse 1: Gita 3.37 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env). The first take ran 60.3 s, so long silences were shortened (the 3 s guess
// pause and the shloka untouched) and every phrase was placed inside its measured speech span (silencedetect -30 dB).
// 0 hook  5 "Kal pucha tha!" (yesterday's question = the guess)  19 reveal "B! Kaam."  22 problem  27 verse intro
// 36 shloka  45 meaning  76 reflection ("Meri samajh mein")  95 tomorrow's question (3.38)  113 end
// Library note: "kaam" = selfish craving, not work. It is always said with "ichha", and ordinary wants are not shamed.
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { FlipWord, IntroScene, Marked, MeriSamajh, PulseRings, RayBurst, SendPlane, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d8v1-dushman-3-37/mouth.json";
import words from "../../../public/reels/d8v1-dushman-3-37/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d8v1-dushman-3-37/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(18, 0);

const S = {
  hook: [0, w(5)],
  question: [w(5), w(19)],
  reveal: [w(19), w(22)],
  problem: [w(22), w(27)],
  intro: [w(27), w(36)],
  shloka: [w(36), w(45)],
  meaning: [w(45), w(76)],
  samajh: [w(76), w(95)],
  kal: [w(95), w(113)],
  end: [w(113), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Krishna ke anusaar hamara dushman kaun hai?",
  options: ["Doosre log", "Kaam, yaani ichha", "Kismat"],
  optionsAt: [w(8), w(11), w(15)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 3.38",
  question: "Kal ke shlok mein, aag ko kaun dhakta hai?",
  options: ["Paani", "Dhuaan", "Hawa"],
  optionsAt: [w(107), w(109), w(111)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(3)} volume={0.3} />
    <Sfx name="whoosh" at={w(5)} />
    <Sfx name="dhol" at={w(8)} volume={0.6} />
    <Sfx name="dhol" at={w(11)} volume={0.6} />
    <Sfx name="dhol" at={w(15)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(21)} volume={0.5} />
    <Sfx name="whoosh" at={w(22)} />
    <Sfx name="clang" at={w(26)} volume={0.45} />
    <Sfx name="whoosh" at={w(27)} />
    <Sfx name="shankh" at={w(27)} volume={0.3} />
    <Sfx name="whoosh" at={w(45)} />
    <Sfx name="dhol" at={w(50)} volume={0.5} />
    <Sfx name="dhol" at={w(74)} />
    <Sfx name="whoosh" at={w(76)} />
    <Sfx name="riser" at={w(83)} volume={0.3} />
    <Sfx name="dhol" at={w(87)} />
    <Sfx name="whoosh" at={w(95)} />
    <Sfx name="dhol" at={w(107)} volume={0.6} />
    <Sfx name="dhol" at={w(109)} volume={0.6} />
    <Sfx name="dhol" at={w(111)} volume={0.6} />
    <Sfx name="whoosh" at={w(113)} />
    <Sfx name="clang" at={w(114)} volume={0.4} />
    <Sfx name="dhol" at={w(119)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(19), w(26)]}
    calm={[[w(36), w(45)]]}
    cuts={[w(5), w(19), w(22), w(27), w(95), w(113)]}
    soft={[w(36), w(45), w(76)]}
    diyaFrom={w(27)}
    keywords={["dushman", "Guess", "B!", "Kaam.", "Shukriya!", "Gussa!", "Gita,", "krodh", "tript", "shatru", "galat", "zid", "gussa.", "chahiye", "aag", "kal!", "bhejo.", "Follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(5)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 8 · Verse 1" reference="Gita 3.37" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Sabse bada dushman kaun?" highlight="dushman" at={-12} size={110} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(5)} to={w(18)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(5) - 6} />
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

    {/* Problem: a want that is blocked turns into anger (acted out, about us) */}
    <SceneBlock name="problem" from={S.problem[0]} to={S.problem[1]}>
      <div style={box(SAFE.top + 40)}><Title text="Chahiye tha, nahi mila?" highlight="nahi mila" at={w(22)} size={92} showHandle={false} /></div>
      <div style={{ ...box(560), display: "flex", justifyContent: "center" }}>
        <FlipWord first="CHAHIYE" second="GUSSA!" at={w(22)} flipAt={w(26)} size={150} />
      </div>
      <div style={{ position: "absolute", left: 540 - (360 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={360} at={w(22)} />
      </div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 3.37" number="3.37" speakerAt={w(32)} />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="3.37" lineAt={w(41)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={{ ...box(SAFE.top + 10), display: "flex", justifyContent: "center" }}>
        <FlipWord first="ICHHA" second="KRODH" at={w(45)} flipAt={w(50)} size={120} />
      </div>
      {/* Two cards of three lines, so the text stays big and clear of the diya. Rows shrink to their text. */}
      <Between from={w(45)} to={w(59)}>
        <div style={box(450)}>
          <Card at={w(45)} style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <Marked kind="dot" first at={w(45)} size={48}>Yeh kaam (ichha) hai,</Marked>
            <Marked kind="dot" at={w(49)} size={48}>yahi krodh banta hai,</Marked>
            <Marked kind="dot" at={w(53)} size={48}>jo rajogun se paida hota hai.</Marked>
          </Card>
        </div>
      </Between>
      <Between from={w(59)} to={S.meaning[1]}>
        <div style={box(450)}>
          <Card at={w(59)} style={{ padding: "24px 30px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <Marked kind="dot" first at={w(59)} size={48}>Yeh kabhi tript nahi hota</Marked>
            <Marked kind="dot" at={w(64)} size={48}>aur bahut paap karvata hai.</Marked>
            <Marked kind="tick" at={w(69)} size={48}>Ise is sansaar mein apna shatru jaano.</Marked>
          </Card>
        </div>
      </Between>
    </SceneBlock>

    <SceneBlock name="samajh" from={S.samajh[0]} to={S.samajh[1]}>
      <MeriSamajh at={w(76)} />
      <Between from={w(76)} to={w(83)}>
        <div style={box(370)}><Title text="Ichha rakhna galat nahi." highlight="galat nahi" at={w(79)} size={84} showHandle={false} /></div>
        <PulseRings at={w(79)} x={540} y={820} radius={260} />
        <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 680 }}>
          <Person who="arjun" size={340} at={w(76)} />
        </div>
      </Between>
      <Between from={w(83)} to={w(88)}>
        <div style={box(370)}><Title text="Par zid bani, toh gussa." highlight="gussa" at={w(83)} size={84} showHandle={false} /></div>
        <div style={{ ...box(640), display: "flex", justifyContent: "center" }}>
          <FlipWord first="ZID" second="GUSSA" at={w(83)} flipAt={w(87)} size={170} />
        </div>
      </Between>
      <Between from={w(88)} to={S.samajh[1]}>
        <div style={box(370)}><Title text="Poocho: mujhe chahiye kya tha?" highlight="chahiye kya" at={w(88)} size={80} showHandle={false} /></div>
        <div style={{ position: "absolute", left: 540 - (360 * 200) / 330 / 2, top: 700 }}>
          <Person who="arjun" size={360} at={w(88)} />
        </div>
        <QMark x={690} y={680} size={100} />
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
        <NameTag name="Gusse wala dost" at={w(115)} tone="accent" />
      </div>
      <SendPlane at={w(119)} />
    </SceneBlock>
  </VerseReelShell>
);
