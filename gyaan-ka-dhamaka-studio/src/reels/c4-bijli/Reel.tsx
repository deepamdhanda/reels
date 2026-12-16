// 5-Second Challenge #4: "Lightning never strikes the same place twice." Sach ya jhooth? (Jhooth.)
// Timed from the voice (synced 2026-11-14; silence 10.7-16.3 s). Key words:
// 11 Paanch 15 Bijli 23 Sach 25 jhooth 26 Comment 33 shuru [5 s] 34 Jawab 36 jhooth 37 Bijli 42 baar 43 baar
// 47 Unchi 53 New-York 56 Empire 63 bees 65 pacchees 70 Isliye 73 unchi-jagah 76 akele-ped 80 mat 83 Sahi 93 bhejo 96 sach
import React from "react";
import { brand as myBrand } from "../../brand";
import { BigNumber, SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { Bolt, NameTag, Person, Skyscraper, StormSky, Tree } from "../../characters";
import { Between, CountdownStage, CountdownTicks, EndStage, HookStage, OptionCards, PuzzleReelShell, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c4-bijli/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c4-bijli/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 40);
const COUNT_AT = t.end(33);

const S = {
  hook: [0, at(15)],
  question: [at(15), at(26)],
  countdown: [at(26), at(34)],
  reveal: [at(34), at(40)],
  strike: [at(40), at(53)],
  empire: [at(53), at(70)],
  safety: [at(70), at(83)],
  end: [at(83), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "SACH", icon: <DrawMark kind="tick" at={at(23)} size={140} />, at: at(23) },
  { label: "JHOOTH", icon: <DrawMark kind="cross" at={at(25)} size={140} />, at: at(25) },
];

// Where the spire tip is, so every bolt lands on it.
const TOWER = { left: 410, top: 560, width: 260, height: 760 };
const SPIRE = { x: TOWER.left + 130, y: TOWER.top };
const STRIKES_STRIKE = [at(37), at(42), at(43), at(44), at(48), at(51)];
const STRIKES_EMPIRE = [at(56), at(60), at(63), at(65), at(67)];
const HOOK_FLASHES = [10, 55];

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={at(1)} />
    <Sfx name="clang" at={10} volume={0.25} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(23)} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="clang" at={at(26)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(36)} />
    {STRIKES_STRIKE.map((f, i) => (
      <Sfx key={`s${i}`} name="boom" at={f} volume={0.45} />
    ))}
    <Sfx name="whoosh" at={S.empire[0]} />
    {STRIKES_EMPIRE.map((f, i) => (
      <Sfx key={`e${i}`} name="boom" at={f} volume={0.4} />
    ))}
    <Sfx name="whoosh" at={S.safety[0]} />
    <Sfx name="clang" at={at(80)} volume={0.45} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(93)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(1), at(36), at(63)]}
    cuts={[S.question[0], S.strike[0], S.empire[0], S.safety[0], S.end[0]]}
    keywords={["percent", "Bijli", "Sach", "jhooth!", "baar", "imaratein", "Empire", "pacchees", "akele", "dhamaka.", "bhejo"]}
    sounds={<SoundEffects />}
  >
    {/* storm over everything until the end card */}
    <Between from={0} to={S.end[0]}>
      <StormSky at={-20} flashes={[...HOOK_FLASHES, at(36), ...STRIKES_STRIKE, ...STRIKES_EMPIRE]} />
      {HOOK_FLASHES.map((f, i) => (
        <Bolt key={i} at={f} x={i ? 860 : 220} top={200} bottom={760} seed={`h${i}`} />
      ))}
    </Between>

    <HookStage to={S.hook[1]} paanchAt={at(11)} />

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #4" question="Bijli ek jagah par do baar nahi girti. Sach ya jhooth?" at={S.question[0]} size={60} />
        </div>
        <OptionCards options={OPTIONS} top={620} correct={1} revealAt={name === "reveal" ? at(36) : undefined} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={970} bannerTop={1160} text="Comment: SACH ya JHOOTH" />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(990)}>
        <Title text="MYTH hai!" highlight="MYTH" at={at(36) + 4} size={130} showHandle={false} />
      </div>
    </SceneBlock>

    {/* the tower gets hit again and again */}
    <Between from={S.strike[0]} to={S.safety[0]}>
      <div style={{ position: "absolute", left: TOWER.left, top: TOWER.top }}>
        <Skyscraper width={TOWER.width} height={TOWER.height} />
      </div>
      {[...STRIKES_STRIKE, ...STRIKES_EMPIRE].map((f, i) => (
        <Bolt key={i} at={f} x={SPIRE.x} top={170} bottom={SPIRE.y} seed={`t${i}`} />
      ))}
    </Between>
    <SceneBlock name="strike" from={S.strike[0]} to={S.strike[1]}>
      <div style={box(SAFE.top + 20)}>
        <Title text="Baar baar gir sakti hai!" highlight="Baar baar" at={S.strike[0]} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 1150 }}>
        <Sticker text="Unchi imaratein = nishana" at={at(47)} rotate={-3} />
      </div>
    </SceneBlock>
    <SceneBlock name="empire" from={S.empire[0]} to={S.empire[1]}>
      <div style={box(SAFE.top + 10)}>
        <BigNumber from={20} to={25} prefix="20–" at={at(63)} label="baar har saal" size={150} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1150, transform: "translateX(-50%)" }}>
        <NameTag name="Empire State Building, New York" at={at(56)} tone="accent" />
      </div>
    </SceneBlock>

    {/* safety: not on high ground, not under a lone tree */}
    <Between from={S.safety[0]} to={S.safety[1]}>
      <div style={{ position: "absolute", left: 120, top: 700 }}>
        <Tree size={380} />
      </div>
      <div style={{ position: "absolute", left: 220, top: 820 }}>
        <DrawMark kind="cross" at={at(80)} size={200} />
      </div>
      <div style={{ position: "absolute", left: 620, top: 760 }}>
        <Person who="gyaanu" size={420} at={S.safety[0]} raiseAt={at(80)} />
      </div>
    </Between>
    <SceneBlock name="safety" from={S.safety[0]} to={S.safety[1]}>
      <div style={box(SAFE.top + 20)}>
        <Title text="Toofan mein: unchi jagah aur akela ped, NAHI!" highlight="NAHI!" at={S.safety[0] + 2} size={80} showHandle={false} />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(93)} wrong="Sach" />
  </PuzzleReelShell>
);
