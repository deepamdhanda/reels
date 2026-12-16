// 5-Second Challenge #8 (maths/logic, probability): teen darwaze, car ya bakri. Darwaza badloge? (Answer HELD BACK for c9.)
// Timed from the voice (synced 2026-11-23; silence 28.2-33.7 s; sentence starts snapped). Key words:
//  0 Car 3 bakri? 4 Sirf 6 percent 15 Paanch 19 Teen 22 Ek 25 car 26 do 29 bakri 30 Aapne 31 chuna 33 ek 34 Host 43 hamesha
// 49 Woh 50 kholta 53 teen 54 bakri! 55 Ab 59 darwaza 60 badloge? 61 A 63 B 66 C 70 Comment 78 shuru [5 s] 79 Jawab 80 Kal
// 84 Ek 85 hint 86 unnees 91 magazine 96 Hazaaron 102 jawab 103 galat 105 PhD 109 Aapka 111 A 115 Jawab 116 kal 117 Follow
import React from "react";
import { brand as myBrand } from "../../brand";
import { SceneBlock, Sfx, Sticker, Title, usePop, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { Car, DoorRow, FlyingLetters, Goat, Magazine, MiniDoors, NameTag, Person, SpeechBubble } from "../../characters";
import { BigMark, Between, ChallengeStamp, CommentBanner, CountdownStage, CountdownTicks, HeldBackCard, OptionCards, PuzzleReelShell, QMark, QuestionCard, type Option } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/c8-teen-darwaze/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/c8-teen-darwaze/vo.wav";
const at = (n: number) => t.at(n);
export const durationInFrames = t.duration(1.0, 50);
const COUNT_AT = t.end(78);

const S = {
  hook: [0, at(19)],
  rules: [at(19), at(30)],
  pick: [at(30), at(41)],
  host: [at(41), at(49)],
  open: [at(49), at(55)],
  question: [at(55), at(70)],
  countdown: [at(70), at(79)],
  held: [at(79), at(84)],
  hint: [at(84), at(96)],
  letters: [at(96), at(109)],
  end: [at(109), durationInFrames],
} as const;

const OPTIONS: Option[] = [
  { label: "Badlo", icon: <MiniDoors kind="switch" size={250} />, at: at(61) },
  { label: "Wahi raho", icon: <MiniDoors kind="stay" size={250} />, at: at(63) },
  { label: "Fark nahi", icon: <MiniDoors kind="half" size={250} />, at: at(66) },
];

const QUESTION = "Aapne darwaza 1 chuna. Host ne 3 khola: bakri! Ab darwaza badloge?";

// The row of doors used from the rules to the open door (one layout, so nothing jumps).
const ROW_TOP = 560;
const ROW_W = 250;
const ROW_GAP = 34;
const ROW_LEFT = 540 - (3 * ROW_W + 2 * ROW_GAP) / 2;
const doorCentre = (i: number) => ROW_LEFT + i * (ROW_W + ROW_GAP) + ROW_W / 2;

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} volume={0.35} />
    <Sfx name="clang" at={at(3)} volume={0.5} />
    <Sfx name="boom" at={at(6)} />
    <Sfx name="whoosh" at={S.rules[0]} />
    <Sfx name="dhol" at={at(25)} />
    <Sfx name="dhol" at={at(29)} />
    <Sfx name="dhol" at={at(33)} />
    <Sfx name="whoosh" at={at(34)} volume={0.5} />
    <Sfx name="whoosh" at={at(50)} volume={0.4} />
    <Sfx name="boom" at={at(54)} />
    <Sfx name="whoosh" at={S.question[0]} volume={0.5} />
    <Sfx name="dhol" at={at(61)} />
    <Sfx name="dhol" at={at(63)} />
    <Sfx name="dhol" at={at(66)} />
    <Sfx name="clang" at={at(70)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} />
    <Sfx name="boom" at={at(80)} />
    <Sfx name="whoosh" at={S.hint[0]} />
    <Sfx name="boom" at={at(86)} volume={0.7} />
    <Sfx name="whoosh" at={S.letters[0]} />
    <Sfx name="dhol" at={at(103)} />
    <Sfx name="clang" at={at(105)} volume={0.45} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(116)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={[at(6), at(54), at(80)]}
    cuts={[S.rules[0], S.pick[0], S.question[0], S.held[0], S.hint[0], S.end[0]]}
    keywords={["bakri?", "percent", "car,", "bakri.", "ek.", "hamesha", "bakri!", "badloge?", "shuru!", "Kal", "nabbe", "galat", "PhD", "kal!"]}
    sounds={<SoundEffects />}
  >
    {/* hook: three rattling doors, "CAR YA BAKRI?", the 2% stamp */}
    <Between from={0} to={S.hook[1]}>
      <DoorRow top={760} width={220} gap={28} doors={[{ num: 1, shakeFrom: 0 }, { num: 2, shakeFrom: 7 }, { num: 3, shakeFrom: 14 }]} />
      <div style={{ position: "absolute", left: 10, top: 1000 }}>
        <Person who="gyaanu" size={300} at={-30} talk={[[0, S.hook[1]]]} raiseAt={at(15)} />
      </div>
      <QMark x={10 + 91} y={900} />
      <div style={{ position: "absolute", inset: 0, whiteSpace: "nowrap" }}>
        <BigMark text="CAR YA BAKRI?" at={-6} x={540} y={600} size={96} />
      </div>
    </Between>
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <ChallengeStamp at={-12} />
      </div>
      <div style={{ position: "absolute", left: 470, top: 1265 }}>
        <Sticker text="5 second mein batao!" at={at(15)} rotate={-4} />
      </div>
    </SceneBlock>

    {/* the story: one row of doors from the rules to the open door */}
    <Between from={S.rules[0]} to={S.open[1]}>
      <DoorRow top={ROW_TOP} width={ROW_W} gap={ROW_GAP} doors={[{ num: 1, glowAt: at(33) }, { num: 2 }, { num: 3, openAt: at(51), behind: "goat" }]} />
    </Between>

    {/* rules: 1 car, 2 bakri */}
    <Between from={S.rules[0]} to={S.rules[1]}>
      <div style={{ position: "absolute", left: 110, top: 1010, opacity: 1 }}>
        <PopIn at={at(25)}>
          <Car size={290} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 500, top: 990 }}>
        <PopIn at={at(29)}>
          <Goat size={200} />
        </PopIn>
      </div>
      <div style={{ position: "absolute", left: 710, top: 990 }}>
        <PopIn at={at(29) + 4}>
          <Goat size={200} flip />
        </PopIn>
      </div>
    </Between>
    <SceneBlock name="rules" from={S.rules[0]} to={S.rules[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="1 car, 2 bakri!" highlight="1 car, 2 bakri!" at={S.rules[0] + 2} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 255, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="1 car" at={at(25)} tone="accent" />
      </div>
      <div style={{ position: "absolute", left: 710, top: 1210, transform: "translateX(-50%)" }}>
        <NameTag name="2 bakri" at={at(29)} tone="accent" />
      </div>
    </SceneBlock>

    {/* pick: Gyaanu chooses door 1 */}
    <Between from={S.pick[0]} to={S.pick[1]}>
      <div style={{ position: "absolute", left: 430, top: 990 }}>
        <Person who="gyaanu" size={300} at={S.pick[0] + 2} talk={[[S.pick[0], S.pick[1]]]} raiseAt={at(31)} flip />
      </div>
    </Between>
    <SceneBlock name="pick" from={S.pick[0]} to={S.pick[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Aapne chuna: darwaza 1" highlight="darwaza 1" at={S.pick[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: doorCentre(0), top: 1010, transform: "translateX(-50%)" }}>
        <NameTag name="Aapka darwaza" at={at(33)} tone="accent" />
      </div>
    </SceneBlock>

    {/* host: he knows where the car is, and always opens a goat door */}
    <Between from={at(34)} to={S.open[1]}>
      <div style={{ position: "absolute", left: 740, top: 990 }}>
        <Person who="host" size={300} at={at(34) + 2} talk={[[at(43), at(49)]]} raiseAt={at(50)} flip />
      </div>
    </Between>
    <SceneBlock name="host" from={S.host[0]} to={S.host[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Host ko pata hai car kahan hai!" highlight="pata hai" at={S.host[0] + 2} size={84} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 1010 }}>
        <SpeechBubble text="Main hamesha bakri wala darwaza kholta hoon!" at={at(43)} tail="right" size={44} width={600} />
      </div>
    </SceneBlock>

    {/* door 3 opens: a goat */}
    <SceneBlock name="open" from={S.open[0]} to={S.open[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Darwaza 3 khula: BAKRI!" highlight="BAKRI!" at={S.open[0] + 2} size={80} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 1060 }}>
        <Sticker text="Car: darwaza 1 ya 2?" at={at(54)} rotate={-3} />
      </div>
    </SceneBlock>

    {/* question and countdown share one layout */}
    {(["question", "countdown"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="5-Second Challenge #8" question={QUESTION} at={S.question[0]} size={52} />
        </div>
        <OptionCards options={OPTIONS} top={640} height={340} correct={0} />
      </SceneBlock>
    ))}
    <CountdownStage from={S.countdown[0]} to={S.countdown[1]} countAt={COUNT_AT} ringTop={1000} bannerTop={1185} />

    {/* held back: the doors stay shut */}
    <Between from={S.held[0]} to={S.held[1]}>
      <DoorRow top={ROW_TOP + 60} width={ROW_W} gap={ROW_GAP} doors={[{ num: 1, shakeFrom: S.held[0] }, { num: 2, shakeFrom: S.held[0] + 6 }, { num: 3, openAt: S.held[0] - 40, behind: "goat" }]} />
      <QMark x={doorCentre(0)} y={ROW_TOP - 60} />
      <QMark x={doorCentre(1)} y={ROW_TOP - 60} delay={9} />
    </Between>
    <SceneBlock name="held" from={S.held[0]} to={S.held[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Jawab? Kal ki reel mein!" highlight="Kal" at={S.held[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, transform: "translateX(-50%)" }}>
        <NameTag name="Car kahan hai? Kal pata chalega!" at={at(80) + 6} tone="accent" />
      </div>
    </SceneBlock>

    {/* hint: 1990, a magazine printed the answer, then thousands of letters said it was wrong */}
    <Between from={S.hint[0]} to={S.letters[1]}>
      <div style={{ position: "absolute", left: 540 - 170, top: 470 }}>
        <Magazine width={340} at={S.hint[0] + 4} />
      </div>
      <FlyingLetters at={at(96)} cx={540} cy={700} count={18} every={2} />
    </Between>
    <SceneBlock name="hint" from={S.hint[0]} to={S.hint[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Ek hint: saal 1990" highlight="1990" at={S.hint[0] + 2} size={92} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1010, transform: "translateX(-50%)" }}>
        <NameTag name="Ek magazine ne jawab chhapa" at={at(91)} tone="accent" />
      </div>
    </SceneBlock>
    <SceneBlock name="letters" from={S.letters[0]} to={S.letters[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Hazaaron chitthiyaan aayi!" highlight="Hazaaron" at={S.letters[0] + 2} size={88} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1100, transform: "translateX(-50%)" }}>
        <NameTag name="&quot;Jawab galat hai!&quot;" at={at(102)} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1200, transform: "translateX(-50%)" }}>
        <NameTag name="PhD waalon ne bhi!" at={at(105)} tone="accent" />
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
        <CommentBanner at={at(111)} text="A, B ya C?" sub="Comment mein guess karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);

/** Springs a decoration in at a frame (for props that have no entrance of their own). */
const PopIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: from, children }) => {
  const pop = usePop(from);
  return <div style={{ transform: pop.style.transform, opacity: pop.style.opacity, transformOrigin: "50% 100%" }}>{children}</div>;
};
