// Day 9 · Verse 2: Gita 3.43 (speaker: Shri Krishna). Every cut, hit and sound uses a word index from captions.txt.
// Voice: ElevenLabs (the voice in .env). Long silences shortened and Hinglish sped to 1.12x after voicing
// (guess pause kept at 3 s, shloka untouched at original speed), then synced again on the trimmed audio.
// 0 hook "Krishna ne Arjun ko kya bulaya?"  6 "Gita, adhyay teen, aakhri shlok!" + A/B/C  19 reveal "B! Mahabaho"
// 25 verse intro  31 shloka (line 2 only)  36 meaning (BossBar)  47 yesterday's answer  53 tomorrow's question (4.1)  72 end
// Library note: "the enemy" is kaam (ichha), never a person or group; line 1 ("ātmānam ātmanā") is not recited or explained.
import React from "react";
import { EndCard, SceneBlock, SeriesTag, ShlokaCard, Sfx, Title, type ReelProps } from "../../components";
import { SAFE, SAFE_BOX } from "../../layout";
import { NameTag, Person } from "../../characters";
import { BossBar, IntroScene, RayBurst, VerseReelShell, box } from "../../motion";
import { AnswerCard, Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d9v2-mahabaho-3-43/mouth.json";
import words from "../../../public/reels/d9v2-mahabaho-3-43/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d9v2-mahabaho-3-43/vo.wav";
export const durationInFrames = t.duration(0.8, 34);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(18, 0);

const S = {
  hook: [0, w(6)],
  question: [w(6), w(19)],
  reveal: [w(19), w(25)],
  intro: [w(25), w(31)],
  shloka: [w(31), w(36)],
  meaning: [w(36), w(47)],
  yesterday: [w(47), w(53)],
  kal: [w(53), w(72)],
  end: [w(72), END],
} as const;

const TODAY = {
  label: "Aaj ka sawaal",
  reference: "Gita 3.43",
  question: "Krishna ne Arjun ko kya bulaya?",
  options: ["Partha", "Mahabaho", "Kaunteya"],
  optionsAt: [w(11), w(13), w(15)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 4.1",
  question: "Arjun se pehle, Krishna ne yeh yog kise sikhaya?",
  options: ["Surya", "Bhishma", "Vidur"],
  optionsAt: [w(66), w(68), w(70)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(0) + 6} volume={0.3} />
    <Sfx name="whoosh" at={w(6)} />
    <Sfx name="dhol" at={w(11)} volume={0.6} />
    <Sfx name="dhol" at={w(13)} volume={0.6} />
    <Sfx name="dhol" at={w(15)} volume={0.6} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(22)} volume={0.5} />
    <Sfx name="whoosh" at={w(25)} />
    <Sfx name="shankh" at={w(25)} volume={0.3} />
    <Sfx name="whoosh" at={w(36)} />
    <Sfx name="clang" at={w(42)} volume={0.45} />
    <Sfx name="dhol" at={w(45)} />
    <Sfx name="whoosh" at={w(47)} />
    <Sfx name="dhol" at={w(51)} volume={0.6} />
    <Sfx name="whoosh" at={w(53)} />
    <Sfx name="dhol" at={w(66)} volume={0.6} />
    <Sfx name="dhol" at={w(68)} volume={0.6} />
    <Sfx name="dhol" at={w(70)} volume={0.6} />
    <Sfx name="whoosh" at={w(72)} />
    <Sfx name="clang" at={w(74)} volume={0.4} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(19), w(42)]}
    calm={[[w(31), w(36)]]}
    cuts={[w(6), w(19), w(25), w(47), w(53), w(72)]}
    soft={[w(31), w(36)]}
    diyaFrom={w(25)}
    keywords={["Arjun", "bulaya?", "aakhri", "Guess", "B!", "Mahabaho,", "taqatvar", "tentalees", "Krishna", "shatru", "maaro,", "kathin", "kathin!", "Shukriya!", "pehle,", "yog", "Comment", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(6)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 95)}><Title text="Arjun ko kya bulaya?" highlight="kya bulaya?" at={-12} size={116} showHandle={false} /></div>
    </SceneBlock>
    {/* Series tag from 2 s, after the hook, over the question */}
    <Between from={60} to={w(19)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 9 · Verse 2" reference="Gita 3.43" at={60} /></div>
    </Between>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(6)} to={w(18)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(6) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 90)}>
          <QuestionCard {...TODAY} at={S.question[0]} revealAt={w(19)} size={60} />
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
    <SceneBlock name="reveal-extras" from={w(19)} to={w(25)}>
      <RayBurst at={w(19)} x={540} y={1130} />
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(19) - 4} raiseAt={w(20)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1310, transform: "translateX(-50%)" }}>
        <NameTag name="Mahabaho = taqatvar baahon wala" at={w(21)} tone="accent" />
      </div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 3.43" number="3.43" speakerAt={w(28)} speaker="Krishna kehte hain" speakerHighlight="Krishna" />

    {/* One recited line: line 2 of 3.43, straight from the library */}
    <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
      <div style={box(SAFE_BOX.y + 20)}>
        <ShlokaCard id="3.43" at={S.shloka[0]} only={[1]} />
      </div>
    </SceneBlock>

    {/* Meaning: kaam as a "boss" whose health barely drops: jise jeetna kathin hai */}
    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 10)}><Title text="Ichha roopi shatru" highlight="shatru" at={w(36)} size={92} showHandle={false} /></div>
      <BossBar at={w(37)} hitAt={[w(42), w(42) + 5, w(42) + 10]} stampAt={w(45)} x={SAFE_BOX.x + 20} y={560} width={SAFE_BOX.width - 40} />
    </SceneBlock>

    {/* Yesterday's answer, about 2 s */}
    <SceneBlock name="yesterday" from={S.yesterday[0]} to={S.yesterday[1]}>
      <div style={box(SAFE.top + 40)}>
        <AnswerCard label="Kal ka jawab" answer="B, Kathin!" why="Sahi bataya? Shukriya!" source="Gita 3.43: durāsadam" at={S.yesterday[0]} />
      </div>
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
    </SceneBlock>
  </VerseReelShell>
);
