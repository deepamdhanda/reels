// 5-Second Challenge #12 (sach ya jhooth, science myth): China ki Great Wall chaand se dikhti hai?
// (Answer HELD BACK for c13.) Also gives c11's answer (A, Oxford) right after the hook.
// Timed from the voice (synced 2026-11-27; silence about 39.1-44.5 s; sentence starts snapped). Key words:
//  0 China 2 Great 4 chaand 8 Sach 10 jhooth? 11 Sirf 13 percent 22 Paanch 26 Kal 29 A, 30 Oxford! 31 Oxford 34 Aztec
// 37 do 38 sau 39 saal 40 pehle 45 Sahi 48 shukriya! 49 Ab 53 China 55 Great 57 ikkees 58 hazaar 59 kilometre 62 lambi!
// 63 Aur 64 chaand? 65 Dharti 68 chaar 69 lakh 71 door! 72 Kehte 74 Great 80 chaand 83 dikhti 85 Toh 87 sach 89 jhooth?
// 90 A: 91 Sach. 92 B: 93 Jhooth. 94 Comment 97 A 99 B! 101 shuru! [5 s] 102 Jawab? 103 Kal 107 Us 108 dost 115 bolta
// 117 maine 118 padha 120 Aapka 122 A 125 Jawab 126 kal! 127 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark } from "../../motion";
import { DottedTrail, Globe, GreatWall, Moon, NameTag, Person, Stars, Telescope, University } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c12-great-wall/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c12-great-wall/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 54);
const COUNT_AT = t.end(101);

const S = {
  hook: [0, at(26)],
  kal: [at(26), at(49) - 12],
  wall: [at(49) - 12, at(63)],
  moon: [at(63), at(72)],
  claim: [at(72), at(85)],
  question: [at(85), at(94)],
  countdown: [at(94), at(102)],
  held: [at(102), at(120)],
  end: [at(120), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "SACH", icon: <DrawMark kind="tick" at={at(87)} size={140} />, at: at(87) },
  { label: "JHOOTH", icon: <DrawMark kind="cross" at={at(89)} size={140} />, at: at(89) },
];

const QUESTION = "China ki Great Wall chaand se dikhti hai: sach ya jhooth?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(4)} volume={0.5} />
    <Sfx name="boom" at={at(13)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(29)} volume={0.8} />
    <Sfx name="dhol" at={at(38)} />
    <Sfx name="whoosh" at={S.wall[0]} />
    <Sfx name="clang" at={at(55)} volume={0.5} />
    <Sfx name="dhol" at={at(58)} />
    <Sfx name="whoosh" at={S.moon[0]} />
    <Sfx name="dhol" at={at(69)} />
    <Sfx name="riser" at={S.claim[0]} volume={0.5} />
    <Sfx name="clang" at={at(80)} volume={0.5} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(87)} />
    <Sfx name="dhol" at={at(89)} />
    <Sfx name="clang" at={at(94)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(103)} />
    <Sfx name="dhol" at={at(118)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(126)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(13), at(29), at(103)]}
    cuts={[S.kal[0], S.wall[0], S.moon[0], S.claim[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Great", "Wall", "chaand", "jhooth?", "percent", "A,", "Oxford!", "sau", "saal", "shukriya!", "ikkees", "hazaar", "lambi!", "lakh", "door!", "dikhti", "shuru!", "Kal", "padha", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: the wall on the hills, the Moon in the sky, "CHAAND SE DIKHTI?", the 2% stamp */}
    <Between from={0} to={S.hook[1]}>
      <Stars opacity={0.7} count={40} />
      <div style={{ position: "absolute", left: 20, top: 880 }}>
        <PopIn at={-20}>
          <GreatWall size={460} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 690, top: 740 }}>
        <PopIn at={-16}>
          <Moon size={240} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 540 - 97, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(22)} />
      </div>
      <QMark x={540} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="CHAAND SE DIKHTI?" at={-6} x={540} y={600} size={88} />
      </div>
    </Between>
    {/* the stamp stays put across both names, so the hook reads as two short scenes */}
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(11)} to={name === "hook" ? at(11) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 120, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(22)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: A, Oxford; teaching at Oxford began 200+ years before the Aztec capital */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 540 - 180, top: 680 }}>
        <PopIn at={S.kal[0] + 4}>
          <University size={360} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="A) Oxford!" why="Aztec rajdhani se 200+ saal pehle" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Padhai 200+ saal pehle!" at={at(37)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(45)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the wall: more than 21,000 km long */}
    <Between from={S.wall[0]} to={S.wall[1]}>
      <div style={{ position: "absolute", left: 540 - 300, top: 660 }}>
        <PopIn at={S.wall[0] + 4}>
          <GreatWall size={600} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="wall" from={S.wall[0]} to={S.wall[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="China ki Great Wall" highlight="Great Wall" at={S.wall[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1090, transform: "translateX(-50%)" }}>
        <NameTag name="21,000+ km lambi!" at={at(57)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the Moon: about 4 lakh km from Earth */}
    <Between from={S.moon[0]} to={S.moon[1]}>
      <Stars count={70} />
      <div style={{ position: "absolute", left: 640, top: 600 }}>
        <PopIn at={S.moon[0] + 2}>
          <Moon size={280} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 110, top: 840 }}>
        <PopIn at={S.moon[0] + 4}>
          <Globe size={260} />
        </PopIn>
      </div>
      <DottedTrail at={at(65)} x1={330} y1={900} x2={700} y2={780} dur={24} />
    </Between>
    <SceneBlock name="moon" from={S.moon[0]} to={S.moon[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aur chaand?" highlight="chaand?" at={S.moon[0] + 2} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1150, transform: "translateX(-50%)" }}>
        <NameTag name="Lagbhag 4 lakh km door!" at={at(67)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the claim: "it is so big you can see it from the Moon" */}
    <Between from={S.claim[0]} to={S.claim[1]}>
      <Stars opacity={0.8} count={50} />
      <div style={{ position: "absolute", left: 700, top: 620 }}>
        <PopIn at={S.claim[0] + 2}>
          <Moon size={240} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 40, top: 880 }}>
        <PopIn at={S.claim[0] + 4}>
          <GreatWall size={440} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 640, top: 900 }}>
        <PopIn at={S.claim[0] + 8}>
          <Telescope size={200} />
        </PopIn>
      </div>
      <DottedTrail at={at(80)} x1={820} y1={860} x2={260} y2={930} dur={20} />
      <QMark x={540} y={800} delay={4} />
    </Between>
    <SceneBlock name="claim" from={S.claim[0]} to={S.claim[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Kehte hain: chaand se bhi dikhti hai!" highlight="chaand" at={S.claim[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1190, transform: "translateX(-50%)" }}>
        <NameTag name="Sach ya jhooth?" at={at(79)} />
      </div>
    </SceneBlock>

    {/* question and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #12" question={QUESTION} at={S.question[0]} size={54} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={380} correct={1} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A ya B" />

    {/* held back: the wall and the Moon with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <Stars opacity={0.6} count={40} />
      <div style={{ position: "absolute", left: 40, top: 760 }}>
        <GreatWall size={420} />
      </div>
      <div style={{ position: "absolute", left: 690, top: 680 }}>
        <Moon size={240} />
      </div>
      <QMark x={250} y={640} />
      <QMark x={810} y={620} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Sach ya jhooth? Kal pata chalega!" at={at(103) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'Maine padha tha' dost ko bhejo!" at={at(107)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(127)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(120)} text="A ya B?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
