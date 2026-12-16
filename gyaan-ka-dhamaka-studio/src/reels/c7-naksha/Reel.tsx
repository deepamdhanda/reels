// 5-Second Challenge #7 (riddle): shahar hain par ghar nahi, jungle hain par ped nahi, samundar hain par paani nahi. (B, naksha.)
// Timed from the voice (synced 2026-11-18; silence 22.7-28.2 s; sentence starts snapped). Key words:
//  0 Shahar 3 ghar 5 Kaise 6 Sirf 8 percent 17 Paanch 21 Mere 26 ghar 27 nahi 28 Jungle 31 ped 32 nahi 33 Samundar 36 paani 37 nahi
// 38 Main 41 A 43 B 45 C 47 Comment 55 shuru [5 s] 56 Jawab 58 B 59 naksha 60 Nakshe 65 bindu 66 Jungle 68 hara 70 Aur 72 Bas 73 neela
// 75 Sapne 80 ghar 84 Ab 85 twist 86 Bharat 91 Survey 94 satrah 96 sadsath 99 Aur 100 Mount 101 Everest 104 Isi 109 George 112 Sahi 117 dhamaka 118 Aur 119 sapna 124 bhejo
import React from "react";
import { brand as myBrand } from "../../brand";
import { useBrand } from "../../brand-context";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { DreamCloud, Everest, House, MapSheet, NameTag, Painting, Person, Tree, Wave } from "../../characters";
import { BigMark, Between, ChallengeStamp, CountdownStage, CountdownTicks, EndStage, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c7-naksha/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c7-naksha/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(0.9, 54);
const COUNT_AT = t.end(55);

const S = {
  hook: [0, at(21)],
  riddle: [at(21), at(38)],
  question: [at(38), at(47)],
  countdown: [at(47), at(56)],
  reveal: [at(56), at(60)],
  city: [at(60), at(66)],
  forest: [at(66), at(70)],
  sea: [at(70), at(75)],
  why: [at(75), at(84)],
  survey: [at(84), at(99)],
  everest: [at(99), at(112)],
  end: [at(112), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Sapna", icon: <DreamCloud size={200} />, at: at(41) },
  { label: "Naksha", icon: <MapSheet width={220} />, at: at(43) },
  { label: "Tasveer", icon: <Painting size={200} />, at: at(45) },
];

const QUESTION = "Shahar hain, ghar nahi. Jungle hain, ped nahi. Samundar hain, paani nahi. Main kya hoon?";

/** One line of the riddle: an icon that gets crossed out on "nahi", and the words. Measured by the self-check. */
const RiddleRow: React.FC<{ icon: React.ReactNode; text: string; at: number; crossAt: number }> = ({ icon, text, at: from, crossAt }) => {
  const b = useBrand();
  const pop = usePop(from);
  return (
    <div data-el="tag" data-kind="content" style={{ ...pop.style, display: "flex", alignItems: "center", gap: 28, padding: "16px 34px 16px 16px", borderRadius: b.radius, background: b.colors.surface, color: b.colors.text, fontFamily: b.fontFamily, fontWeight: 800, fontSize: 58, boxShadow: b.boxShadow, whiteSpace: "nowrap", width: "fit-content" }}>
      <div style={{ position: "relative", width: 120, height: 120, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {icon}
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          <DrawMark kind="cross" at={crossAt} size={120} />
        </div>
      </div>
      {text}
    </div>
  );
};

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(3)} volume={0.5} />
    <Sfx name="boom" at={at(8)} />
    <Sfx name="whoosh" at={S.riddle[0]} />
    <Sfx name="dhol" at={at(27)} />
    <Sfx name="dhol" at={at(32)} />
    <Sfx name="dhol" at={at(37)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(41)} />
    <Sfx name="dhol" at={at(43)} />
    <Sfx name="dhol" at={at(45)} />
    <Sfx name="clang" at={at(47)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(58)} />
    <Sfx name="clang" at={at(59)} volume={0.45} />
    <Sfx name="whoosh" at={S.city[0]} />
    <Sfx name="dhol" at={at(65)} />
    <Sfx name="dhol" at={at(68)} />
    <Sfx name="dhol" at={at(73)} />
    <Sfx name="whoosh" at={S.why[0]} />
    <Sfx name="whoosh" at={S.survey[0]} />
    <Sfx name="boom" at={at(96)} volume={0.8} />
    <Sfx name="whoosh" at={S.everest[0]} />
    <Sfx name="clang" at={at(109)} volume={0.45} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(119)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(8), at(58), at(96)]}
    cuts={[S.riddle[0], S.city[0], S.why[0], S.survey[0], S.end[0]]}
    keywords={["ghar", "Kaise?!", "percent", "naksha!", "bindu.", "hara", "neela", "twist!", "sadsath", "Everest", "dhamaka.", "sapna"]}
    sounds={<SoundEffects />}
  >
    {/* hook: houses pop off a city dot on a map. "GHAR NAHI?!" */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 30, top: 840 }}>
        <Person who="gyaanu" size={420} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(17)} />
      </div>
      <QMark x={30 + 127} y={720} />
      <div style={{ position: "absolute", left: 330, top: 780 }}>
        <MapSheet width={620} housesFrom={at(3)} />
      </div>
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="GHAR NAHI?!" at={at(3)} x={540} y={610} size={112} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 1265 }}>
        <Sticker text="5 second mein batao!" at={at(17)} rotate={-4} />
      </div>
    </SceneBlock>

    {/* the riddle, line by line, each crossed out on "nahi" */}
    <Between from={S.riddle[0]} to={S.riddle[1]}>
      <div style={{ position: "absolute", left: 720, top: 1030 }}>
        <Person who="gyaanu" size={320} at={S.riddle[0] + 2} talk={[[S.riddle[0], S.riddle[1]]]} flip />
      </div>
      <QMark x={720 + 97} y={930} />
    </Between>
    <SceneBlock name="riddle" from={S.riddle[0]} to={S.riddle[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Paheli: main kya hoon?" highlight="kya hoon?" at={S.riddle[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: SAFE.left, top: 520, display: "flex", flexDirection: "column", gap: 26 }}>
        <RiddleRow icon={<House size={110} />} text="Shahar hain, ghar nahi" at={at(21)} crossAt={at(27)} />
        <RiddleRow icon={<Tree size={120} />} text="Jungle hain, ped nahi" at={at(28)} crossAt={at(32)} />
        <RiddleRow icon={<Wave size={110} />} text="Samundar hain, paani nahi" at={at(33)} crossAt={at(37)} />
      </div>
    </SceneBlock>

    {/* question, countdown and reveal share one layout */}
    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #7" question={QUESTION} at={S.question[0]} size={50} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={340} correct={1} revealAt={name === "reveal" ? at(58) : undefined} crossAt={name === "reveal" ? at(59) : undefined} crossIndex={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1000} bannerTop={1185} />
    <SceneBlock name="reveal-extras" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(1010)}>
        <Title text="B = NAKSHA!" highlight="NAKSHA!" at={at(58)} size={120} showHandle={false} />
      </div>
    </SceneBlock>

    {/* act it out: the map opens, city, forest and sea light up */}
    <Between from={S.city[0]} to={S.sea[1]}>
      <div style={{ position: "absolute", left: 90, top: 560 }}>
        <MapSheet width={900} unfoldAt={S.city[0]} focus={{ city: at(65), forest: at(68), sea: at(73) }} />
      </div>
    </Between>
    <SceneBlock name="map-city" from={S.city[0]} to={S.city[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Shahar = ek bindu" highlight="bindu" at={S.city[0] + 4} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1270, transform: "translateX(-50%)" }}>
        <NameTag name="Ghar? Ek bhi nahi!" at={at(65)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="map-forest" from={S.forest[0]} to={S.forest[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jungle = hara rang" highlight="hara" at={S.forest[0]} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1270, transform: "translateX(-50%)" }}>
        <NameTag name="Ped? Ek bhi nahi!" at={at(68)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="map-sea" from={S.sea[0]} to={S.sea[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Samundar = neela rang" highlight="neela" at={S.sea[0]} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1270, transform: "translateX(-50%)" }}>
        <NameTag name="Paani? Ek boond nahi!" at={at(73)} tone="accent" />
      </div>
    </SceneBlock>

    {/* why: a dream and a picture both show houses */}
    <Between from={S.why[0]} to={S.why[1]}>
      <div style={{ position: "absolute", left: 70, top: 640 }}>
        <DreamCloud size={420} house />
      </div>
      <div style={{ position: "absolute", left: 560, top: 660 }}>
        <Painting size={420} />
      </div>
    </Between>
    <SceneBlock name="why" from={S.why[0]} to={S.why[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Sapne, tasveer mein ghar dikhte hain!" highlight="ghar" at={S.why[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 1040 }}>
        <NameTag name="Sapna" letter="A" at={S.why[0] + 4} />
      </div>
      <div style={{ position: "absolute", left: 620, top: 1040 }}>
        <NameTag name="Tasveer" letter="C" at={S.why[0] + 8} />
      </div>
    </SceneBlock>

    {/* twist 1: Survey of India, 1767 */}
    <Between from={S.survey[0]} to={S.survey[1]}>
      <div style={{ position: "absolute", left: 40, top: 900 }}>
        <Person who="gyaanu" size={380} at={S.survey[0] + 4} raiseAt={at(94)} />
      </div>
      <div style={{ position: "absolute", left: 400, top: 920 }}>
        <MapSheet width={420} unfoldAt={S.survey[0] + 6} />
      </div>
      <BigMark text="1767" at={at(94)} x={540} y={620} size={240} />
    </Between>
    <SceneBlock name="survey" from={S.survey[0]} to={S.survey[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Twist! Survey of India" highlight="Twist!" at={S.survey[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1290, transform: "translateX(-50%)" }}>
        <NameTag name="Bharat ka naksha banane wala" at={at(91)} tone="accent" />
      </div>
    </SceneBlock>

    {/* twist 2: Everest is named after the Survey's old boss */}
    <Between from={S.everest[0]} to={S.everest[1]}>
      <div style={{ position: "absolute", left: 220, top: 640 }}>
        <Everest size={640} />
      </div>
    </Between>
    <SceneBlock name="everest" from={S.everest[0]} to={S.everest[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Mount Everest ka naam?" highlight="Everest" at={S.everest[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1180, transform: "translateX(-50%)" }}>
        <NameTag name="George Everest: Survey ke boss" at={at(109)} tone="accent" />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1270, transform: "translateX(-50%)" }}>
        <NameTag name="Naam rakha gaya: 1865" at={at(109) + 10} />
      </div>
    </SceneBlock>

    <EndStage from={S.end[0]} to={S.end[1]} waveAt={at(119)} wrong="Sapna" sub="Us dost ko bhejo jo bolega: sapna!" tag="Sapna bolne wala dost" />
  </PuzzleReelShell>
);
