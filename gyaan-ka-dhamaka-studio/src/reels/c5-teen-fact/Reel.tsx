// 5-Second Challenge #5: teen fact, ek jhooth. (3, the 3-second goldfish memory, is the lie.)
// Timed from the voice (synced 2026-11-16; silence 23.3-28.7 s; words 68-88 were estimated by sync, sentence starts snapped).
//  0 Ruko 1 Teen-fact 5 Sirf-do-percent 14 Ek 15 octopus 21 Do 22 shahad 31 Teen 32 sunehri-machhli 37 teen-second
// 42 Kaunsa 45 Comment 52 Time 53 shuru [5 s] 54 Jawab 56 teen 57 Machhli 60 teen-second-nahi 63 mahinon
// 67 Scientists 71 lever 77 teen-mahine 84 Baaki 88 octopus 93 neela-khoon 95 Sahi 97 Comment 100 dhamaka 105 bhejo 112 goldfish
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { Calendar, Fishbowl, Goldfish, HoneyJar, Lever, NameTag, Octopus, Person } from "../../characters";
import { BigMark, Between, ChallengeStamp, CountdownStage, CountdownTicks, EndStage, OptionCards, PuzzleReelShell, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c5-teen-fact/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c5-teen-fact/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 53);
const COUNT_AT = t.end(53);
const BONK = 14;

const S = {
  hook: [0, at(14)],
  facts: [at(14), at(31)],
  fact3: [at(31), at(45)],
  countdown: [at(45), at(54)],
  reveal: [at(54), at(63)],
  proof: [at(63), at(84)],
  truths: [at(84), at(95)],
  end: [at(95), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "3 dil", icon: <Octopus size={164} />, at: at(14) },
  { label: "Saalon fresh", icon: <HoneyJar size={160} />, at: at(21) },
  { label: "3 sec yaad", icon: <Fishbowl size={164} />, at: at(31) },
];

/** The hook: a goldfish swims at the viewer and bonks the screen, with cracks and "3 SEC?". */
const BonkFish: React.FC = () => {
  const frame = useCurrentFrame();
  const grow = interpolate(frame, [-10, BONK], [0.55, 1.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const squash = frame >= BONK ? Math.max(0, 1 - (frame - BONK) / 8) : 0;
  const after = frame >= BONK ? Math.sin((frame - BONK) / 5) * 12 : 0;
  return (
    <>
      <div aria-hidden style={{ position: "absolute", left: 540 - 260, top: 800 + after, transform: `scale(${grow})`, transformOrigin: "50% 50%" }}>
        <Goldfish size={520} squash={squash} />
      </div>
      {frame >= BONK ? (
        <svg width={1080} height={1920} aria-hidden style={{ position: "absolute", left: 0, top: 0, opacity: interpolate(frame - BONK, [0, 2, 60], [0, 0.9, 0.5], { extrapolateRight: "clamp" }) }}>
          {[0, 50, 110, 170, 230, 300].map((a, i) => (
            <path key={i} d={`M540 960 L${540 + Math.cos((a * Math.PI) / 180) * 160} ${960 + Math.sin((a * Math.PI) / 180) * 160} L${540 + Math.cos(((a + 12) * Math.PI) / 180) * 300} ${960 + Math.sin(((a + 12) * Math.PI) / 180) * 300}`} fill="none" stroke="#FFFFFF" strokeWidth={5} />
          ))}
        </svg>
      ) : null}
      <BigMark text="3 SEC?" at={-10} x={540} y={1170} size={130} />
    </>
  );
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={BONK} volume={0.6} />
    <Sfx name="boom" at={at(6)} />
    <Sfx name="whoosh" at={S.facts[0]} />
    <Sfx name="dhol" at={at(15)} />
    <Sfx name="dhol" at={at(22)} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="clang" at={at(45)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(56)} />
    <Sfx name="clang" at={at(60)} volume={0.45} />
    <Sfx name="whoosh" at={S.proof[0]} />
    <Sfx name="dhol" at={at(71)} />
    <Sfx name="dhol" at={at(77)} />
    <Sfx name="whoosh" at={S.truths[0]} />
    <Sfx name="dhol" at={at(93)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(105)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[BONK, at(6), at(56)]}
    cuts={[S.facts[0], S.proof[0], S.truths[0], S.end[0]]}
    keywords={["Ruko!", "jhooth!", "percent", "octopus", "shahad,", "machhli", "teen!", "mahinon", "lever", "neela", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    {/* hook */}
    <Between from={0} to={S.hook[1]}>
      <BonkFish />
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={box(600)}>
        <Title text="RUKO! Ek jhooth hai" highlight="RUKO!" at={-10} size={96} showHandle={false} />
      </div>
    </SceneBlock>

    {/* the three facts, countdown and reveal share one layout */}
    {(["facts", "fact3", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #5" question="Teen fact, ek jhooth. Kaunsa?" at={S.facts[0]} size={66} />
        </div>
        <OptionCards options={OPTIONS} marks={["1", "2", "3"]} top={590} correct={2} height={360} revealAt={name === "reveal" ? at(56) : undefined} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={965} bannerTop={1150} text="Comment mein 1, 2 ya 3" />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(975)}>
        <Title text="3 = JHOOTH!" highlight="JHOOTH!" at={at(56)} size={120} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1170, transform: "translateX(-50%)" }}>
        <Sticker text="3 sec nahi, 3 MAHINE!" at={at(60)} rotate={-3} />
      </div>
    </SceneBlock>

    {/* proof: the lever experiment */}
    <Between from={S.proof[0]} to={S.proof[1]}>
      <div style={{ position: "absolute", left: 90, top: 640 }}>
        <Fishbowl size={360} />
      </div>
      <div style={{ position: "absolute", left: 420, top: 600 }}>
        <Lever size={300} presses={[at(71), at(71) + 24, at(76), at(79), at(81)]} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 900 }}>
        <Calendar from={at(76)} to={at(80)} months={3} size={220} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 980 }}>
        <Person who="gyaanu" size={300} at={S.proof[0] + 4} raiseAt={at(71)} />
      </div>
    </Between>
    <SceneBlock name="proof" from={S.proof[0]} to={S.proof[1]}>
      <div style={box(SAFE.top + 20)}>
        <Title text="Goldfish ko 3 mahine yaad!" highlight="3 mahine" at={S.proof[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 1050 }}>
        <NameTag name="Lever = khana" at={at(71)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the other two are true */}
    <Between from={S.truths[0]} to={S.truths[1]}>
      <div style={{ position: "absolute", left: 70, top: 620 }}>
        <Octopus size={420} blue={useCurrentFrame() >= at(93)} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 680 }}>
        <HoneyJar size={300} />
      </div>
      <div style={{ position: "absolute", left: 800, top: 600 }}>
        <DrawMark kind="tick" at={S.truths[0] + 8} size={130} />
      </div>
      <div style={{ position: "absolute", left: 330, top: 560 }}>
        <DrawMark kind="tick" at={at(88)} size={130} />
      </div>
    </Between>
    <SceneBlock name="truths" from={S.truths[0]} to={S.truths[1]}>
      <div style={box(SAFE.top + 20)}>
        <Title text="Baaki do: bilkul SACH" highlight="SACH" at={S.truths[0] + 2} size={100} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 1090 }}>
        <NameTag name="3 dil + neela khoon" at={at(90)} tone="accent" />
      </div>
      <div style={{ position: "absolute", left: 610, top: 1090 }}>
        <NameTag name="Saalon fresh" at={S.truths[0] + 8} />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(105)} wrong="Goldfish" sub="Us dost ko bhejo jo kehta hai: meri yaaddasht goldfish jaisi hai!" tag="Goldfish yaaddasht wala dost" />
  </PuzzleReelShell>
);
