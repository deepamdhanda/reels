// 5-Second Challenge #13 (maths/logic, A/B/C): bat aur ball ₹110, bat ball se ₹100 mehnga. Ball kitne ki?
// (Answer HELD BACK for c14.) Also gives c12's answer (B, jhooth) right after the hook.
// Timed from the voice (synced 2026-11-30; silence 40.54-45.95 s; options and end lines re-timed from measured
// speech segments). Key words:
//  0 Bat 2 ball, 3 ek 5 das 7 Ball 8 kitne 10 Sirf 12 percent 21 Paanch 25 Pehle, 28 jawab: 29 B, 30 jhooth! 31 Chaand
// 33 Great 35 bilkul 38 Sahi 41 shukriya! 42 Ab 46 Gully 47 cricket 50 Gyaanu 52 kharide 54 bat 57 ball. 58 Dono
// 60 ek 61 sau 62 das 64 Aur 65 bat, 66 ball 68 poore 69 sau 71 zyaada 72 mehnga 74 Toh 76 ball 77 kitne 80 A: 81 das
// 83 B: 84 paanch 86 C: 87 pandrah 89 Comment 92 A, 97 shuru! [5 s] 98 Jawab? 99 Kal 103 Us 104 dost 110 maths
// 112 topper 115 Aapka 117 A, 121 Jawab 122 kal! 123 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { CoinStack, CricketBall, CricketBat, GreatWall, Moon, NameTag, Person, PriceTag, SeeSaw, ShopCounter, Stars } from "../../characters";
import { AnswerCard, BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c13-bat-ball/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c13-bat-ball/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 57);
const COUNT_AT = t.end(97);

const S = {
  hook: [0, at(25)],
  kal: [at(25), at(42) - 12],
  shop: [at(42) - 12, at(64)],
  clue: [at(64), at(74)],
  question: [at(74), at(80)],
  options: [at(80), at(89)],
  countdown: [at(89), at(98)],
  held: [at(98), at(115)],
  end: [at(115), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "₹10", icon: <CoinStack size={150} count={2} />, at: at(80) },
  { label: "₹5", icon: <CoinStack size={150} count={1} />, at: at(83) },
  { label: "₹15", icon: <CoinStack size={150} count={3} />, at: at(86) },
];

const QUESTION = "Bat + ball = ₹110. Bat, ball se ₹100 mehnga. Ball kitne ki?";

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(5)} volume={0.5} />
    <Sfx name="boom" at={at(12)} />
    <Sfx name="whoosh" at={S.kal[0]} />
    <Sfx name="boom" at={at(29)} volume={0.8} />
    <Sfx name="dhol" at={at(35)} />
    <Sfx name="whoosh" at={S.shop[0]} />
    <Sfx name="dhol" at={at(47)} />
    <Sfx name="clang" at={at(57)} volume={0.5} />
    <Sfx name="dhol" at={at(62)} />
    <Sfx name="whoosh" at={S.clue[0]} />
    <Sfx name="clang" at={at(69)} volume={0.5} />
    <Sfx name="riser" at={at(72)} volume={0.4} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(80)} />
    <Sfx name="dhol" at={at(83)} />
    <Sfx name="dhol" at={at(86)} />
    <Sfx name="clang" at={at(89)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(99)} />
    <Sfx name="dhol" at={at(112)} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(122)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(12), at(29), at(99)]}
    cuts={[S.kal[0], S.shop[0], S.clue[0], S.question[0], S.held[0], S.end[0]]}
    keywords={["Bat", "ball,", "das", "kitne", "percent", "B,", "jhooth!", "bilkul", "shukriya!", "cricket", "Gyaanu", "sau", "poore", "mehnga", "paanch", "pandrah", "shuru!", "Kal", "topper", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: bat, ball and a swinging ₹110 tag, "BALL KITNE KI?", the 2% stamp, Gyaanu with "?" */}
    <Between from={0} to={S.hook[1]}>
      <div style={{ position: "absolute", left: 90, top: 760 }}>
        <PopIn at={-20}>
          <CricketBat size={480} tilt={-12} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 200, top: 1150 }}>
        <PopIn at={-16}>
          <CricketBall size={140} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 660, top: 780 }}>
        <PopIn at={-18}>
          <PriceTag text="₹110" size={280} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 540 - 97, top: 1000 }}>
        <Person who="gyaanu" size={320} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(21)} />
      </div>
      <QMark x={540} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="BALL KITNE KI?" at={-6} x={540} y={620} size={96} />
      </div>
    </Between>
    {/* the stamp stays put across both names, so the hook reads as two short scenes */}
    {(["hook", "dare"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={name === "hook" ? S.hook[0] : at(10)} to={name === "hook" ? at(10) : S.hook[1]}>
        <div style={box(SAFE.top + 10)}>
          <ChallengeStamp at={-12} />
        </div>
        {name === "dare" ? (
          <div style={{ position: "absolute", left: 120, top: 1290 }}>
            <Sticker text="5 second mein batao!" at={at(21)} rotate={-4} />
          </div>
        ) : null}
      </SceneBlock>
    ))}

    {/* yesterday's answer: B, jhooth; the Great Wall cannot be seen from the Moon */}
    <Between from={S.kal[0]} to={S.kal[1]}>
      <Stars opacity={0.6} count={40} />
      <div style={{ position: "absolute", left: 80, top: 760 }}>
        <PopIn at={S.kal[0] + 4}>
          <GreatWall size={420} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 690, top: 700 }}>
        <PopIn at={S.kal[0] + 6}>
          <Moon size={220} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="kal" from={S.kal[0]} to={S.kal[1]}>
      <div style={box(SAFE.top + 10)}>
        <AnswerCard label="Kal ka jawab" answer="B) Jhooth!" why="Chaand se Great Wall bilkul nahi dikhti" at={S.kal[0] + 2} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Source: NASA" at={at(33)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="Sahi bataane waalon, shukriya!" at={at(38)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the shop: Gyaanu buys a bat and a ball for gully cricket, ₹110 together */}
    <Between from={S.shop[0]} to={S.shop[1]}>
      <div style={{ position: "absolute", left: 540 - 380, top: 640 }}>
        <PopIn at={S.shop[0] + 4}>
          <ShopCounter width={760} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 540 - 97, top: 1000 }}>
        <Person who="gyaanu" size={320} at={at(50) - 6} talk={[[at(50), S.shop[1]]]} raiseAt={at(54)} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 900 }}>
        <PopIn at={at(54)}>
          <CricketBat size={340} tilt={14} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 790, top: 1110 }}>
        <PopIn at={at(57)}>
          <CricketBall size={120} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="shop" from={S.shop[0]} to={S.shop[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Gully cricket ka saamaan!" highlight="cricket" at={S.shop[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 470, transform: "translateX(-50%)" }}>
        <NameTag name="Bat + ball = ₹110" at={at(58)} tone="accent" />
      </div>
    </SceneBlock>

    {/* the clue: the bat outweighs the ball by exactly ₹100 */}
    <Between from={S.clue[0]} to={S.clue[1]}>
      <div style={{ position: "absolute", left: 540 - 380, top: 700 }}>
        <PopIn at={S.clue[0] + 2}>
          <SeeSaw at={at(68)} width={760} left={
              <div style={{ transform: "rotate(-78deg)", marginBottom: -104 }}>
                <CricketBat size={280} />
              </div>
            } right={<CricketBall size={110} />} />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="clue" from={S.clue[0]} to={S.clue[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Bat, ball se ₹100 mehnga!" highlight="₹100" at={S.clue[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1200, transform: "translateX(-50%)" }}>
        <NameTag name="Bat = Ball + ₹100" at={at(69)} tone="accent" />
      </div>
    </SceneBlock>

    {/* question and countdown share one layout */}
    {(["question", "options", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #13" question={QUESTION} at={S.question[0]} size={52} />
        </div>
        <OptionCards options={OPTIONS} top={680} height={340} correct={1} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1055} bannerTop={1240} text="Comment mein A, B ya C" />

    {/* held back: bat and ball with "?" marks, then the share line */}
    <Between from={S.held[0]} to={S.held[1]}>
      <div style={{ position: "absolute", left: 160, top: 700 }}>
        <CricketBat size={380} tilt={-10} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 860 }}>
        <CricketBall size={150} />
      </div>
      <QMark x={250} y={640} />
      <QMark x={775} y={760} delay={6} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="₹10, ₹5 ya ₹15? Kal pata chalega!" at={at(99) + 6} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1215, transform: "translateX(-50%)" }}>
        <NameTag name="'Maths topper' dost ko bhejo!" at={at(103)} tone="accent" />
      </div>
    </SceneBlock>

    {/* end: answer tomorrow, follow */}
    <Between from={S.end[0]} to={S.end[1]}>
      <div style={{ position: "absolute", left: 540 - (340 * 200) / 330 / 2, top: 920 }}>
        <Person who="gyaanu" size={340} at={S.end[0] + 4} raiseAt={at(123)} talk={[[S.end[0], S.end[1]]]} />
      </div>
    </Between>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <HeldBackCard at={S.end[0]} />
      </div>
      <div style={box(770)}>
        <CommentBanner at={at(115)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 50%" }}>{children}</div>;
};
