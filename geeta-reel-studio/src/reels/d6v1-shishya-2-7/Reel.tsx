// Day 6 · Verse 1: Gita 2.7 (speaker: Arjun). Every cut, hit and sound uses a word index from captions.txt.
// The voice was tightened (Hinglish at 1.1x, the countdown pause and the Sanskrit untouched); word times were mapped from the
// first sync (97% matched), sentence starts fixed by tools/snap-times.mjs, and words 76-78 and 104-116 placed by hand from the silences in vo.wav.
// 0 hook  5 "Kal pucha tha"  8 yesterday's question card  13 options  17 guess  19 reveal (yesterday's answer)  22 verse intro  30 shloka
// 43 meaning  68 "Main aapka shishya hoon"  79 reflection  93 tomorrow's question  106 end
import React from "react";
import { Card, EndCard, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NameTag, Person } from "../../characters";
import { CompassSettle, IntroScene, Marked, MeriSamajh, RayBurst, SendPlane, ShlokaScene, VerseReelShell, box } from "../../motion";
import { Between, CommentBanner, Countdown, CountdownTicks, GuessStage, QMark, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d6v1-shishya-2-7/mouth.json";
import words from "../../../public/reels/d6v1-shishya-2-7/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d6v1-shishya-2-7/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when "Guess karo!" ends. */
const COUNT_AT = t.end(18, 0);

const S = {
  hook: [0, w(8)],
  question: [w(8), w(13)],
  options: [w(13), w(19)],
  reveal: [w(19), w(22)],
  intro: [w(22), w(30)],
  shloka: [w(30), w(43)],
  meaning: [w(43), w(68)],
  shishya: [w(68), w(79)],
  reflect: [w(79), w(93)],
  kal: [w(93), w(106)],
  end: [w(106), END],
} as const;

const YESTERDAY = {
  label: "Kal ka sawaal",
  question: "Arjun Krishna se kehte hain: main aapka kya hoon?",
  options: ["Raja", "Shishya", "Sakha"],
  optionsAt: [w(13), w(14), w(16)],
  correct: 1,
};

const TOMORROW = {
  label: "Kal ka sawaal",
  reference: "Gita 2.3",
  question: "Krishna Arjun se kya kehte hain?",
  options: ["Ruko", "Utho", "Bhaago"],
  optionsAt: [w(100), w(102), w(104)],
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(2)} volume={0.3} />
    <Sfx name="whoosh" at={w(8)} />
    <Sfx name="dhol" at={w(13)} volume={0.5} />
    <Sfx name="dhol" at={w(14)} volume={0.5} />
    <Sfx name="dhol" at={w(16)} volume={0.5} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="boom" at={w(19)} volume={0.6} />
    <Sfx name="dhol" at={w(21)} volume={0.5} />
    <Sfx name="whoosh" at={w(22)} />
    <Sfx name="shankh" at={w(22)} volume={0.3} />
    <Sfx name="whoosh" at={w(93)} />
    <Sfx name="dhol" at={w(100)} volume={0.6} />
    <Sfx name="dhol" at={w(102)} volume={0.6} />
    <Sfx name="dhol" at={w(104)} volume={0.6} />
    <Sfx name="whoosh" at={w(106)} />
    <Sfx name="clang" at={w(108)} volume={0.4} />
    <Sfx name="dhol" at={w(111)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(19)]}
    calm={[[w(30), w(93)]]}
    cuts={[w(8), w(19), w(22), w(93), w(106)]}
    soft={[w(30), w(43), w(68), w(79)]}
    diyaFrom={w(22)}
    keywords={["samajh", "Kal", "Guess", "shishya!", "Shukriya!", "Gita,", "Kamzori", "uljha", "shishya", "sharan", "raah", "haar", "utho.", "kal!", "bhejo.", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0 (no scene name) */}
    <GuessStage show={[[0, w(8)]]} revealAt={END} />
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 6 · Verse 1" reference="Gita 2.7" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Kya karun, samajh nahi aata?" highlight="samajh nahi" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Kal ka sawaal. Guess karo!" highlight="Guess karo!" at={w(5)} size={62} showHandle={false} /></div>
    </SceneBlock>

    {/* Arjun stays under the question card until the countdown takes his place */}
    <Between from={w(8)} to={w(17)}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 990 }}>
        <Person who="arjun" size={380} at={w(8) - 6} />
      </div>
      <QMark x={680} y={970} size={100} />
    </Between>
    {(["question", "options", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...YESTERDAY} at={S.question[0]} revealAt={w(19)} size={60} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown" from={w(17)} to={w(19)}>
      <div style={{ position: "absolute", left: 140, top: 1000 }}>
        <Countdown at={COUNT_AT - 6} seconds={3} size={190} />
      </div>
      <div style={{ position: "absolute", left: 360, top: 1010, width: 560 }}>
        <CommentBanner at={w(17)} text="Comment: A, B ya C?" sub="3 second!" />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal-extras" from={w(19)} to={w(22)}>
      <RayBurst at={w(19)} x={540} y={1080} />
      <div style={box(1000)}><Title text="Sahi bataya? Shukriya!" highlight="Shukriya!" at={w(21)} size={84} showHandle={false} /></div>
    </SceneBlock>

    <IntroScene from={S.intro[0]} to={S.intro[1]} reference="Gita 2.7" number="2.7" speakerAt={w(27)} speaker="Arjun kehte hain" speakerHighlight="Arjun" />
    <ShlokaScene from={S.shloka[0]} to={S.shloka[1]} id="2.7" lineAt={w(34)} />

    <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(43)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 2.7 ka arth (Arjun ke shabd)</div>
          <Marked kind="dot" first at={w(43)} size={50}>Kamzori ne mera swabhav dhak liya hai</Marked>
          <Marked kind="dot" at={w(50)} size={50}>Dharm ko lekar mera mann uljha hai</Marked>
          <Marked kind="tick" at={w(58)} size={50}>Jo nishchit roop se mere liye shreshth ho, woh bataiye</Marked>
        </Card>
      </div>
    </SceneBlock>

    <SceneBlock name="shishya" from={S.shishya[0]} to={S.shishya[1]}>
      <div style={box(SAFE.top + 40)}><Title text="Main aapka shishya hoon, aapki sharan mein hoon." highlight="shishya" at={w(68)} size={86} showHandle={false} /></div>
      <Between from={w(76)} to={S.shishya[1]}>
        <div style={box(SAFE.top + 400)}><Title text="Mujhe raah dikhaiye." highlight="raah" at={w(76)} size={80} showHandle={false} /></div>
      </Between>
      <div style={{ position: "absolute", left: 540 - (290 * 200) / 330 / 2, top: 735 }}>
        <Person who="arjun" size={290} at={w(68)} raiseAt={w(76)} />
      </div>
    </SceneBlock>

    <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
      <MeriSamajh at={w(79)} />
      <Between from={w(79)} to={w(87)}>
        <div style={box(370)}><Title text={"\"Nahi pata\" kehna haar nahi."} highlight="haar nahi" at={w(82)} size={80} showHandle={false} /></div>
      </Between>
      <Between from={w(87)} to={S.reflect[1]}>
        <div style={box(370)}><Title text="Yahin se raah shuru hoti hai." highlight="raah" at={w(87)} size={80} showHandle={false} /></div>
      </Between>
      <CompassSettle at={w(80)} settleAt={w(89)} x={340} y={590} size={330} />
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
        <NameTag name="Confused dost" at={w(108)} tone="accent" />
      </div>
      <SendPlane at={w(111)} />
    </SceneBlock>
  </VerseReelShell>
);
