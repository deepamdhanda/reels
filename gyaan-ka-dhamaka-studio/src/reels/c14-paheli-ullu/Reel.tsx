// 5-Second Challenge #14 (riddle, A/B/C): "Jitna zyaada loge, utna zyaada peeche chhodoge. Main kya hoon?"
// A) Saans B) Photo C) Kadam. (Answer HELD BACK for c15.) Also gives c13's answer (B, ₹5) right after the hook.
// Timed from the voice (synced 2026-12-02; silence 37.89-43.36 s; several words re-timed by hand from measured
// speech segments). Key words:
//  0 Ek 1 cheez, 2 jitni 4 loge, 7 peeche 8 chhodoge! 9 Kya 12 Sirf 14 percent 23 Paanch 26 batao! 27 Pehle, 30 jawab:
// 31 B, 32 paanch 34 Bat 38 ball 40 Sahi 43 shukriya! 44 Ab 47 paheli. 48 Raat 50 jungle 53 ullu 55 Gyaanu 57 roka,
// 58 aur 59 bola: 60 Main 64 Tum 66 jitna 68 loge, 71 peeche 73 jaoge. 74 Batao, 77 hoon? 78 A: 79 saans. 80 B:
// 81 photo. 82 C: 83 kadam. 84 Comment 87 A, 92 shuru! [5 s] 93 Jawab? 94 Kal 98 Us 99 dost 104 paheli 106 atak
// 109 Aapka 111 A, 115 Jawab 116 kal! 117 Follow
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE, SAFE_BOX } from "../../layout";
import { box } from "../../motion";
import { AirPuff, Branch, Camera, CoinStack, CricketBall, CricketBat, Footprints, Moon, NameTag, NightJungle, Owl, Person, PriceTag, SpeechBubble, Stars, ThoughtCloud } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c14-paheli-ullu/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c14-paheli-ullu/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 54);
const COUNT_AT = t.end(92);

const S = {
  hook: [0, at(27)],
  kal: [at(27), at(44) - 12],
  jungle: [at(44) - 12, at(58)],
  riddle: [at(58), at(74)],
  question: [at(74), at(78)],
  options: [at(78), at(84)],
  countdown: [at(84), at(93)],
  held: [at(93), at(109)],
  end: [at(109), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Saans", icon: <AirPuff size={150} />, at: at(78) },
  { label: "Photo", icon: <Camera size={150} />, at: at(80) },
  { label: "Kadam", icon: <Footprints size={150} />, at: at(82) },
];

const QUESTION = "Jitna zyaada loge, utna zyaada peeche chhodoge. Main kya hoon?";
const RIDDLE = "Jitna zyaada loge, utna zyaada peeche chhodoge!";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(7)} volume={0.5} />
    <Sfx name="boom" at={at(14)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(31)} volume={0.8} />
    <Sfx name="dhol" at={at(34)} />
    <Sfx name="whoosh" at={S.jungle[0]} />
    <Sfx name="dhol" at={at(47)} />
    <Sfx name="whoosh" at={at(53)} volume={0.5} />
    <Sfx name="clang" at={at(57)} volume={0.5} />
    <Sfx name="riser" at={at(66)} volume={0.35} />
    <Sfx name="dhol" at={at(71)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(78)} />
    <Sfx name="dhol" at={at(80)} />
    <Sfx name="dhol" at={at(82)} />
    <Sfx name="clang" at={at(84)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(94)} />
    <Sfx name="dhol" at={at(104)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(116)} />
  </>
);

/** The night sky: stars, the moon and the jungle line, shared by every story scene. */
const NightSky: React.FC<{ moon?: boolean }> = ({ moon = false }) => (
  <>
    <Stars opacity={0.7} count={45} />
    {moon ? (
      <div style={{ position: "absolute", left: 800, top: 560 }}>
        <Moon size={170} />
      </div>
    ) : null}
    <NightJungle top={1330} />
  </>
);

/** The owl perched on a branch from the right edge. `top` is the owl's top; the branch sits under its feet. */
const OwlOnBranch: React.FC<{ left: number; top: number; size?: number; at?: number; talk?: readonly (readonly [number, number])[]; flapAt?: number }> = ({ left, top, size = 300, at: from = -30, talk, flapAt }) => (
  <>
    <div style={{ position: "absolute", left: left - 120, top: top + size - 50 }}>
      <Branch width={1080 - (left - 120)} />
    </div>
    <div style={{ position: "absolute", left, top }}>
      <Owl size={size} at={from} talk={talk} flapAt={flapAt} />
    </div>
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(14), at(31), at(94)]}
    cuts={[S.kal[0], S.jungle[0], S.riddle[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["cheez,", "zyaada", "peeche", "chhodoge!", "percent", "B,", "rupaye!", "shukriya!", "paheli.", "jungle", "ullu", "Gyaanu", "loge,", "jaoge.", "saans.", "photo.", "kadam.", "shuru!", "Kal", "atak", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: a night jungle, the riddler owl on a branch, "JITNA LOGE... UTNA CHHODOGE?", the 2% stamp, Gyaanu with "?" */}
    <Between from={0} to={S.hook[1]}>
      <NightSky />
      <OwlOnBranch left={660} top={830} size={300} at={-30} flapAt={at(7)} />
      <div style={{ position: "absolute", left: 150, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(23)} />
      </div>
      <QMark x={250} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="JITNA LOGE..." at={-6} x={540} y={590} size={84} />
        <BigMark text="UTNA CHHODOGE?" at={at(5)} x={540} y={690} size={84} />
      </div>
    </Between>
    {/* the stamp stays put across both names, so the hook reads as two short scenes */}
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(12)} to={name === "hook" ? at(12) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 380, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(23)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, ₹5 (bat ₹105 + ball ₹5 = ₹110) */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <div style={{ position: "absolute", left: 130, top: 740 }}>
        <PopIn at={S.kal[0] + 4}>
          <CricketBat size={340} tilt={-10} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 700, top: 760 }}>
        <PopIn at={at(32)}>
          <PriceTag text="₹5" size={220} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 720, top: 920 }}>
        <PopIn at={at(38)}>
          <CricketBall size={110} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 460, top: 860 }}>
        <PopIn at={at(32)}>
          <CoinStack size={130} count={1} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) ₹5!" why="Bat ₹105 + ball ₹5 = ₹110" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Fark? Poore ₹100!" at={at(36)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(40)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the jungle at night: Gyaanu walks in, the owl swoops onto a branch and stops him */}
    <Between from={S.jungle[0]} to={S.jungle[1]}>
      <NightSky moon />
      <OwlOnBranch left={660} top={830} size={300} at={at(53) - 4} flapAt={at(53)} />
      <WalkIn from={S.jungle[0] + 4} to={at(51)} startX={-260} endX={150} top={1000}>
        <Person who="gyaanu" size={320} at={-30} talk={[]} raiseAt={at(57)} />
      </WalkIn>
    </Between>
    <SceneBlock name="jungle" from={S.jungle[0]} to={S.jungle[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aaj ki paheli!" highlight="paheli" at={S.jungle[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 470, transform: "translateX(-50%)" }}>
        <NameTag name="Raat, jungle aur ek ullu..." at={at(48)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the riddle: the owl speaks it, Gyaanu thinks */}
    <Between from={S.riddle[0]} to={S.riddle[1]}>
      <NightSky />
      <OwlOnBranch left={660} top={830} size={300} talk={[[at(60), at(73) + 12]]} />
      <div style={{ position: "absolute", left: 150, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 840 }}>
        <ThoughtCloud at={at(66)} width={200} height={130}>
          <span style={{ fontSize: 70, fontWeight: 900, color: "#121226", lineHeight: 1 }}>?</span>
        </ThoughtCloud>
      </div>
    </Between>
    <SceneBlock name="riddle" from={S.riddle[0]} to={S.riddle[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ullu ki paheli" highlight="paheli" at={S.riddle[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: SAFE_BOX.x + 20, top: 470, width: SAFE_BOX.width - 40 }}>
        <SpeechBubble text={RIDDLE} at={at(64)} tail="right" size={54} />
      </div>
    </SceneBlock>

    {/* question, options and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #14" question={QUESTION} at={S.question[0]} size={52} />
        </div>
        <OptionCards options={OPTIONS} top={680} height={340} correct={2} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: the owl and Gyaanu with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <NightSky />
      <OwlOnBranch left={660} top={700} size={280} />
      <div style={{ position: "absolute", left: 180, top: 720 }}>
        <Person who="gyaanu" size={320} at={-30} raiseAt={at(98)} />
      </div>
      <QMark x={280} y={620} />
      <QMark x={770} y={600} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="A, B ya C? Kal pata chalega!" at={at(94) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Paheli mein atakne wale dost ko bhejo!" at={at(98)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(117)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(109)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};

/** Slides a character in from `startX` to `endX` between two frames, with a little walking bounce. */
const WalkIn: React.FC<{ from: number; to: number; startX: number; endX: number; top: number; children: React.ReactNode }> = ({ from, to, startX, endX, top, children }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [from, to], [startX, endX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walking = frame >= from && frame < to;
  const bounce = walking ? -Math.abs(Math.sin(frame / 4)) * 14 : 0;
  return <div style={{ position: "absolute", left: x, top: top + bounce }}>{children}</div>;
};
