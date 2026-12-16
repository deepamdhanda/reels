// 5-Second Challenge #2: 5 machines, 5 minutes, 5 toys. 100 machines, 100 toys? (5 minutes)
// Timed from the voice (synced 2026-11-14; silence 18.9-24.5 s). Key words:
// 11 Paanch-second 15 Paanch-machine 24 Toh 33 A 35 B 37 C 39 Comment 43 shuru [5 s] 44 Jawab 46 B 49 Sau-nahi
// 51 Dekho 52 ek 61 Sau-machine 66 sau-khilone 68 wahi 72 Dimaag 80 zyaadatar 85 Sahi 95 bhejo 98 sau
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { ClockRing, Machine, NameTag, Person, Toy } from "../../characters";
import { Between, CountdownStage, CountdownTicks, EndStage, HookStage, OptionCards, PuzzleReelShell, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c2-machines/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c2-machines/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 47);
const COUNT_AT = t.end(43);

const S = {
  hook: [0, at(15)],
  setup: [at(15), at(24)],
  question: [at(24), at(39)],
  countdown: [at(39), at(44)],
  reveal: [at(44), at(51)],
  one: [at(51), at(61)],
  hundred: [at(61), at(72)],
  brain: [at(72), at(85)],
  end: [at(85), durationInFrames],
} as const;

const Big: React.FC<{ n: string }> = ({ n }) => <div style={{ fontSize: 110, fontWeight: 800, lineHeight: 1 }}>{n}</div>;
const OPTIONS: Option[] = [
  { label: "minute", icon: <Big n="100" />, at: at(33) },
  { label: "minute", icon: <Big n="5" />, at: at(35) },
  { label: "minute", icon: <Big n="20" />, at: at(37) },
];

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={at(1)} />
    <Sfx name="whoosh" at={S.setup[0]} />
    <Sfx name="dhol" at={at(17)} />
    <Sfx name="dhol" at={at(20)} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="dhol" at={at(35)} />
    <Sfx name="dhol" at={at(37)} />
    <Sfx name="clang" at={at(39)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(46)} />
    <Sfx name="clang" at={at(49)} volume={0.45} />
    <Sfx name="whoosh" at={S.one[0]} />
    <Sfx name="dhol" at={at(57)} />
    <Sfx name="whoosh" at={S.hundred[0]} />
    <Sfx name="riser" at={at(63)} volume={0.3} />
    <Sfx name="boom" at={at(66)} volume={0.7} />
    <Sfx name="whoosh" at={S.brain[0]} />
    <Sfx name="clang" at={at(82)} volume={0.4} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(95)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(1), at(46), at(66)]}
    cuts={[S.setup[0], S.question[0], S.one[0], S.hundred[0], S.brain[0], S.end[0]]}
    keywords={["percent", "machine,", "sau", "minute!", "nahi!", "ek", "wahi", "fail", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    <HookStage to={S.hook[1]} paanchAt={at(11)} />

    {/* setup: five machines, five toys */}
    <Between from={S.setup[0]} to={S.setup[1]}>
      <div style={{ position: "absolute", left: 60, top: 760, display: "flex", gap: 14 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Machine key={i} size={168} at={S.setup[0] + i * 3} pops={[at(21) + i * 3]} colour={i} />
        ))}
      </div>
    </Between>
    <SceneBlock name="setup" from={S.setup[0]} to={S.setup[1]}>
      <div style={box(SAFE.top + 30)}>
        <Title text="5 machine · 5 minute · 5 khilone" highlight="5 minute" at={S.setup[0]} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1040, transform: "translateX(-50%)" }}>
        <NameTag name="5 minute" at={at(18)} tone="accent" />
      </div>
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #2" question="100 machine, 100 khilone: kitne minute?" at={S.question[0]} size={64} />
        </div>
        <OptionCards options={OPTIONS} top={560} correct={1} revealAt={name === "reveal" ? at(46) : undefined} crossAt={name === "reveal" ? at(49) : undefined} crossIndex={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={915} bannerTop={1110} />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(930)}>
        <Title text="Sau nahi!" highlight="nahi!" at={at(49)} size={120} showHandle={false} />
      </div>
    </SceneBlock>

    {/* one machine: one toy in five minutes */}
    <Between from={S.one[0]} to={S.one[1]}>
      <div style={{ position: "absolute", left: 200, top: 620 }}>
        <Machine size={300} at={S.one[0]} pops={[at(57)]} colour={2} />
      </div>
      <div style={{ position: "absolute", left: 640, top: 640 }}>
        <ClockRing from={at(54)} to={at(57)} size={230} />
      </div>
    </Between>
    <SceneBlock name="one" from={S.one[0]} to={S.one[1]}>
      <div style={box(SAFE.top + 30)}>
        <Title text="1 machine = 1 khilona" highlight="1 khilona" at={S.one[0] + 2} size={100} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1080, transform: "translateX(-50%)" }}>
        <NameTag name="5 minute mein" at={at(54)} tone="accent" />
      </div>
    </SceneBlock>

    {/* a hundred machines, all at once */}
    <Between from={S.hundred[0]} to={S.hundred[1]}>
      <div style={{ position: "absolute", left: 70, top: 470, width: 900, display: "flex", flexWrap: "wrap", gap: 6 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <Machine key={i} size={58} at={S.hundred[0] + Math.floor(i / 14) * 2} pops={[at(66)]} colour={i} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 440, top: 1140 }}>
        <ClockRing from={at(63)} to={at(69)} size={200} />
      </div>
    </Between>
    <SceneBlock name="hundred" from={S.hundred[0]} to={S.hundred[1]}>
      <div style={box(SAFE.top + 30)}>
        <Title text="100 saath mein = 100 khilone" highlight="saath mein" at={S.hundred[0] + 2} size={84} showHandle={false} />
      </div>
    </SceneBlock>

    {/* the brain's shortcut */}
    <Between from={S.brain[0]} to={S.brain[1]}>
      <div style={{ position: "absolute", left: 80, top: 780 }}>
        <Person who="gyaanu" size={450} at={S.brain[0]} talk={[[S.brain[0], S.brain[1]]]} raiseAt={at(76)} />
      </div>
      <div style={{ position: "absolute", left: 620, top: 860, display: "flex", gap: 10, flexWrap: "wrap", width: 260 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Toy key={i} size={70} colour={i} />
        ))}
      </div>
    </Between>
    <SceneBlock name="brain" from={S.brain[0]} to={S.brain[1]}>
      <div style={box(SAFE.top + 30)}>
        <Title text="Dimaag jaldi mein 100 bol deta hai!" highlight="100" at={S.brain[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 640 }}>
        <Sticker text="Zyaadatar log fail" at={at(80)} rotate={4} />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(95)} wrong="100" />
  </PuzzleReelShell>
);
