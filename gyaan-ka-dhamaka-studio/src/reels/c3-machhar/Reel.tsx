// 5-Second Challenge #3: which animal kills the most humans? (Mosquito.)
// Timed from the voice (synced 2026-11-14; silence 14.5-20.1 s). Key words:
// 11 Paanch 15 Duniya 25 A 27 B 29 C 31 Comment 35 shuru [5 s] 36 Jawab 38 C 39 machhar 40 Shark-nahi
// 42 Shark-se 47 gine-chune 51 Saanp 55 lakh 57 Aur-machhar 59 Saat-lakh 63 Malaria 65 dengue 69 Ye 76 khatarnak 79 Sahi 89 bhejo 92 shark
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Bar, Mosquito, NameTag, Shark, Snake } from "../../characters";
import { Between, CountdownStage, CountdownTicks, EndStage, HookStage, OptionCards, PuzzleReelShell, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c3-machhar/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c3-machhar/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 44);
const COUNT_AT = t.end(35);

const S = {
  hook: [0, at(15)],
  question: [at(15), at(31)],
  countdown: [at(31), at(36)],
  reveal: [at(36), at(42)],
  race: [at(42), at(63)],
  disease: [at(63), at(79)],
  end: [at(79), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Shark", icon: <Shark size={230} />, at: at(25) },
  { label: "Saanp", icon: <Snake size={230} />, at: at(27) },
  { label: "Machhar", icon: <Mosquito size={150} />, at: at(29) },
];

/** One row of the race: animal, growing bar, and the number tag. */
const Row: React.FC<{ top: number; icon: React.ReactNode; at: number; fraction: number; tag: string; colour: "accent" | "gold" | "muted"; hot?: boolean }> = ({ top, icon, at: start, fraction, tag, colour, hot }) => (
  <>
    <div style={{ position: "absolute", left: 60, top: top - 30, width: 190, display: "flex", justifyContent: "center" }}>{icon}</div>
    <div style={{ position: "absolute", left: 270, top }}>
      <Bar at={start} fraction={fraction} width={660} height={64} colour={colour} />
    </div>
    <div style={{ position: "absolute", left: 270, top: top + 80 }}>
      <NameTag name={tag} at={start + 8} tone={hot ? "accent" : "dark"} />
    </div>
  </>
);

/** A giant mosquito that flies across the screen. */
const Flyover: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (frame - from) / (to - from)));
  const x = -300 + p * 1500;
  const y = 700 + Math.sin(p * Math.PI * 3) * 120;
  return (
    <div aria-hidden style={{ position: "absolute", left: x, top: y, transform: "rotate(-10deg)" }}>
      <Mosquito size={420} />
    </div>
  );
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={at(1)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="dhol" at={at(29)} />
    <Sfx name="clang" at={at(31)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(39)} />
    <Sfx name="clang" at={at(40)} volume={0.45} />
    <Sfx name="whoosh" at={S.race[0]} />
    <Sfx name="dhol" at={at(42)} />
    <Sfx name="dhol" at={at(51)} />
    <Sfx name="riser" at={at(57)} volume={0.35} />
    <Sfx name="boom" at={at(59)} volume={0.8} />
    <Sfx name="whoosh" at={S.disease[0]} />
    <Sfx name="whoosh" at={at(69)} volume={0.5} />
    <Sfx name="clang" at={at(76)} volume={0.45} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(89)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(1), at(39), at(59)]}
    cuts={[S.question[0], S.race[0], S.disease[0], S.end[0]]}
    keywords={["percent", "jaan", "machhar!", "nahi!", "gine-chune", "lakh", "zyaada!", "Malaria", "dengue", "khatarnak", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    <HookStage to={S.hook[1]} paanchAt={at(11)} />

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #3" question="Sabse zyaada insaanon ki jaan kaun leta hai?" at={S.question[0]} size={62} />
        </div>
        <OptionCards options={OPTIONS} top={600} correct={2} revealAt={name === "reveal" ? at(38) : undefined} crossAt={name === "reveal" ? at(40) : undefined} crossIndex={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={950} bannerTop={1140} />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(960)}>
        <Title text="Shark nahi!" highlight="nahi!" at={at(40)} size={120} showHandle={false} />
      </div>
    </SceneBlock>

    {/* the race: deaths per year */}
    <Between from={S.race[0]} to={S.race[1]}>
      <Row top={470} icon={<Shark size={170} />} at={at(42)} fraction={0.01} tag="Shark: gine-chune" colour="muted" />
      <Row top={720} icon={<Snake size={170} />} at={at(51)} fraction={0.14} tag="Saanp: ~1 lakh tak" colour="gold" />
      <Row top={970} icon={<Mosquito size={130} />} at={at(57)} fraction={1} tag="Machhar: 7 lakh+" colour="accent" hot />
    </Between>
    <SceneBlock name="race" from={S.race[0]} to={S.race[1]}>
      <div style={box(SAFE.top + 30)}>
        <Title text="Har saal kitni jaanein?" highlight="jaanein?" at={S.race[0] + 2} size={96} showHandle={false} />
      </div>
    </SceneBlock>

    {/* the diseases */}
    <Between from={S.disease[0]} to={S.disease[1]}>
      <Flyover from={at(63)} to={S.disease[1]} />
    </Between>
    <SceneBlock name="disease" from={S.disease[0]} to={S.disease[1]}>
      <div style={{ position: "absolute", left: 90, top: 300 }}>
        <Sticker text="Malaria" at={at(63)} rotate={-5} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 330 }}>
        <Sticker text="Dengue" at={at(65)} rotate={4} />
      </div>
      <div style={box(1080)}>
        <Title text="Duniya ka sabse khatarnak jaanwar!" highlight="khatarnak" at={at(73)} size={84} showHandle={false} />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(89)} wrong="Shark" />
  </PuzzleReelShell>
);
