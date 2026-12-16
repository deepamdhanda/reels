// 5-Second Challenge #6: fold a 0.1 mm sheet 42 times. How thick? (C, past the Moon.)
// Timed from the voice (synced 2026-11-18; silence 19.2-24.8 s; sentence starts snapped). Key words:
//  0 Ek-kagaz 2 Bayalis 4 Dimaag 7 Sirf 8 do-percent 18 Paanch 22 Ek-patle 34 A 38 B 41 C 44 Comment 51 Time 52 shuru [5 s]
// 53 Jawab 55 C 56 chaand 58 Har 62 double 65 Bees 70 Sattaais 72 Everest 75 Tees 77 space 79 bayalis 81 chaar-lakh 86 chaand
// 90 Par 93 Ek-kagaz 96 baarah 98 Sahi 100 Comment 103 dhamaka 104 Aur 108 bhejo 111 building
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { EarthCurve, Everest, FoldingPaper, Moon, NameTag, PaperTower, Person, Skyscraper, Stars } from "../../characters";
import { BigMark, Between, ChallengeStamp, CountdownStage, CountdownTicks, EndStage, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c6-kagaz-chaand/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c6-kagaz-chaand/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 50);
const COUNT_AT = t.end(52);

const S = {
  hook: [0, at(22)],
  question: [at(22), at(44)],
  countdown: [at(44), at(53)],
  reveal: [at(53), at(58)],
  climb0: [at(58), at(65)],
  climb1: [at(65), at(70)],
  climb2: [at(70), at(75)],
  climb3: [at(75), at(78)],
  climb4: [at(78), at(90)],
  record: [at(90), at(98)],
  end: [at(98), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Building", icon: <Skyscraper width={90} height={200} />, at: at(34) },
  { label: "Everest", icon: <Everest size={240} />, at: at(38) },
  { label: "Chaand tak", icon: <Moon size={190} />, at: at(41) },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const TOWER_X = 400;
const TIP = 640;
const STEP = 1400;

/** The climb: the paper stack grows past a building, Everest, into space and past the Moon while the camera rises. */
const Climb: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = interpolate(frame, [at(70) - 18, at(70), at(75) - 18, at(75), at(79) - 18, at(79)], [0, 1, 1, 2, 2, 3], ease);
  const ground = 1480 + cam * STEP;
  const grow = interpolate(frame, [at(58), at(65)], [1440, TIP], ease);
  const tip = frame < at(81) ? grow : interpolate(frame, [at(81), at(81) + 40], [TIP, 380], ease);
  return (
    <>
      <Stars opacity={interpolate(cam, [1.2, 2], [0, 1], clamp)} />
      {/* the Earth's curve rises from below as the stack reaches space, then falls away again */}
      <EarthCurve top={1350 + Math.abs(cam - 2) * STEP} />
      {/* stage 0: ground, building */}
      <div style={{ position: "absolute", left: 600, top: TIP + cam * STEP }}>
        <Skyscraper width={300} height={ground - TIP - cam * STEP} />
      </div>
      <div style={{ position: "absolute", left: 0, top: ground, width: 1080, height: 600, background: "#2B3358" }} />
      {/* stage 1: Everest, its peak below the stack's tip */}
      <div style={{ position: "absolute", left: 470, top: 720 + (cam - 1) * STEP }}>
        <Everest size={560} />
      </div>
      {/* stage 3: the Moon */}
      <div style={{ position: "absolute", left: 640, top: 520 + (cam - 3) * STEP }}>
        <Moon size={300} />
      </div>
      <PaperTower x={TOWER_X} top={tip} bottom={Math.min(2000, ground)} />
      <div style={{ position: "absolute", left: 60, top: ground - 300 }}>
        <Person who="gyaanu" size={300} at={S.climb0[0] + 4} raiseAt={at(62)} />
      </div>
    </>
  );
};

/** Fold counter that races 1 -> 20 -> 27 -> 30 -> 42 on the spoken numbers. */
const FoldCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [at(58), at(65), at(70), at(75), at(79)], [1, 20, 27, 30, 42], clamp));
  return <NameTag name={`Fold: ${n}`} at={S.climb0[0] + 4} tone={n >= 42 ? "accent" : "dark"} />;
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(2)} volume={0.5} />
    <Sfx name="boom" at={at(8)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(34)} />
    <Sfx name="dhol" at={at(38)} />
    <Sfx name="dhol" at={at(41)} />
    <Sfx name="clang" at={at(44)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(55)} />
    <Sfx name="clang" at={at(56)} volume={0.45} />
    <Sfx name="whoosh" at={S.climb0[0]} />
    <Sfx name="dhol" at={at(65)} />
    <Sfx name="whoosh" at={at(70) - 18} volume={0.5} />
    <Sfx name="dhol" at={at(70)} />
    <Sfx name="whoosh" at={at(75) - 18} volume={0.5} />
    <Sfx name="dhol" at={at(75)} />
    <Sfx name="riser" at={at(78)} volume={0.35} />
    <Sfx name="boom" at={at(81)} volume={0.8} />
    <Sfx name="whoosh" at={S.record[0]} />
    <Sfx name="clang" at={at(96)} volume={0.45} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(108)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(8), at(55), at(81)]}
    cuts={[S.question[0], S.climb0[0], S.record[0], S.end[0]]}
    keywords={["Bayalis", "percent", "chaand", "double", "building", "Everest", "space!", "lakh", "aage!", "record?", "baarah", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    {/* hook: Gyaanu folds a sheet, "42 FOLD?" */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 60, top: 820 }}>
        <Person who="gyaanu" size={440} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(18)} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 800 }}>
        <FoldingPaper size={320} every={14} from={-20} />
      </div>
      <BigMark text="42 FOLD?" at={-10} x={540} y={620} size={130} />
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 1150 }}>
        <Sticker text="5 second mein batao!" at={at(18)} rotate={-4} />
      </div>
    </SceneBlock>

    {/* Gyaanu keeps folding until the options arrive */}
    <Between from={S.question[0]} to={at(34)}>
      <div style={{ position: "absolute", left: 160, top: 640 }}>
        <Person who="gyaanu" size={380} at={S.question[0] + 2} talk={[[S.question[0], at(34)]]} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 640 }}>
        <FoldingPaper size={260} every={12} from={S.question[0]} />
      </div>
      <QMark x={160 + 115} y={540} />
    </Between>

    {/* question, countdown and reveal share one layout */}
    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #6" question="0.1 mm kagaz, 42 baar aadha fold. Kitna mota?" at={S.question[0]} size={60} />
        </div>
        <OptionCards options={OPTIONS} top={600} height={360} correct={2} revealAt={name === "reveal" ? at(55) : undefined} crossAt={name === "reveal" ? at(56) : undefined} crossIndex={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={985} bannerTop={1170} />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(990)}>
        <Title text="C = CHAAND TAK!" highlight="CHAAND" at={at(55)} size={110} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1180, transform: "translateX(-50%)" }}>
        <Sticker text="4.4 lakh km!" at={at(56)} rotate={-3} />
      </div>
    </SceneBlock>

    {/* the climb */}
    <Between from={S.climb0[0]} to={S.climb4[1]}>
      <Climb />
    </Between>
    <SceneBlock name="climb-double" from={S.climb0[0]} to={S.climb0[1]}>
      <div style={{ position: "absolute", left: 80, top: 470 }}>
        <FoldCounter />
      </div>
      <div style={box(SAFE.top + 10)}>
        <Title text="Har fold = DOUBLE!" highlight="DOUBLE!" at={S.climb0[0] + 2} size={96} showHandle={false} />
      </div>
    </SceneBlock>
    <SceneBlock name="climb-building" from={S.climb1[0]} to={S.climb1[1]}>
      <div style={{ position: "absolute", left: 80, top: 470 }}>
        <FoldCounter />
      </div>
      <div style={box(SAFE.top + 10)}>
        <Title text="20 fold = building!" highlight="building!" at={S.climb1[0]} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1180 }}>
        <NameTag name="~105 metre" at={at(67)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="climb-everest" from={S.climb2[0]} to={S.climb2[1]}>
      <div style={{ position: "absolute", left: 80, top: 470 }}>
        <FoldCounter />
      </div>
      <div style={box(SAFE.top + 10)}>
        <Title text="27 fold: Everest se upar!" highlight="Everest" at={S.climb2[0]} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1180 }}>
        <NameTag name="13 km > 8.8 km" at={at(72)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="climb-space" from={S.climb3[0]} to={S.climb3[1]}>
      <div style={{ position: "absolute", left: 80, top: 470 }}>
        <FoldCounter />
      </div>
      <div style={box(SAFE.top + 10)}>
        <Title text="30 fold: SPACE!" highlight="SPACE!" at={S.climb3[0]} size={110} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1180 }}>
        <NameTag name="107 km" at={at(76)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="climb-moon" from={S.climb4[0]} to={S.climb4[1]}>
      <div style={{ position: "absolute", left: 80, top: 470 }}>
        <FoldCounter />
      </div>
      <div style={box(SAFE.top + 10)}>
        <Title text="42 fold: chaand se aage!" highlight="chaand" at={S.climb4[0]} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1180 }}>
        <NameTag name="4.4 lakh km!" at={at(81)} tone="accent" />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1260 }}>
        <NameTag name="Chaand: 3.84 lakh km" at={at(86)} />
      </div>
    </SceneBlock>

    {/* twist: the real record */}
    <Between from={S.record[0]} to={S.record[1]}>
      <div style={{ position: "absolute", left: 70, top: 860 }}>
        <Person who="gyaanu" size={400} at={S.record[0] + 4} raiseAt={at(96)} />
      </div>
      <div style={{ position: "absolute", left: 410, top: 900 }}>
        <FoldingPaper size={190} every={16} from={S.record[0]} />
      </div>
      <BigMark text="12" at={at(96)} x={790} y={760} size={280} />
    </Between>
    <SceneBlock name="record" from={S.record[0]} to={S.record[1]}>
      <div style={box(SAFE.top + 20)}>
        <Title text="Asli record? Sirf 12 fold!" highlight="12" at={S.record[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 560, top: 1120 }}>
        <NameTag name="Ek kagaz · 2002" at={at(93)} tone="accent" />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(108)} wrong="Building" sub="Us dost ko bhejo jo bolega: building jitna!" tag="Building bolne wala dost" />
  </PuzzleReelShell>
);
