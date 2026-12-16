// Gita Quiz #1 (v2, story version): who asks the first question in the Gita? (Gita 1.1)
// Puzzle reel, Format B in STRATEGY.md, told with cartoon characters (src/characters).
// Word indices come from projects/q1-pehla-sawaal/captions.txt. Timed from the v2 voice (synced 2026-11-13; silence 11.24-16.77 s).
//  0 Gita padhi  8 Gita ka  15 A  17 B  19 C  21 Comment  24 Time shuru  [5 s silence]  26 Jawab  28 B  30 Arjun nahi
// 32 Hastinapur  35 Andhe raja  38 Saath  40 Sanjay  45 divya drishti  49 Raja poochte  52 Kurukshetra
// 64 Gita adhyay ek  69 Yaani  72 Sanjay  76 Sahi tha  78 Comment  82 Aur  86 bhejo  89 Arjun
// v1 (question card version) is kept in public/reels/q1-pehla-sawaal/_v1/.
import React from "react";
import { useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Sticker, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box, DrawMark, RayBurst } from "../../motion";
import { Battlefield, Beam, NameTag, Palace, Person, SpeechBubble, Throne, WordStream, type Who } from "../../characters";
import { CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QuestionCard } from "../../puzzle";
import { timing } from "../../timing";
import words from "../../../public/reels/q1-pehla-sawaal/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/q1-pehla-sawaal/vo.wav";
const PAUSE_AFTER = 25;
const est = (n: number) => n * 0.45 + (n > PAUSE_AFTER ? 5.4 : 0);
const at = (n: number) => t.at(n, est(n));
export const durationInFrames = t.duration(0.8, est(89) + 1.4);

const SECONDS = 5;
const COUNT_AT = t.end(PAUSE_AFTER, est(PAUSE_AFTER) + 0.4);

const S = {
  hook: [0, at(8)],
  question: [at(8), at(21)],
  countdown: [at(21), at(26)],
  reveal: [at(26), at(32)],
  palace: [at(32), at(49)],
  ask: [at(49), at(69)],
  twist: [at(69), at(76)],
  end: [at(76), durationInFrames],
} as const;

const HITS = [at(28), at(31)];

/** Shows children only between two frames, without naming a scene (for backdrops and characters). */
const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

// ---------- the line-up: three characters as the options A, B, C ----------
const LINE = { size: 440, top: 696 };
const LINEUP: { who: Who; name: string; letter: string; cx: number; word: number }[] = [
  { who: "arjun", name: "Arjun", letter: "A", cx: 210, word: 15 },
  { who: "dhritarashtra", name: "Dhritarashtra", letter: "B", cx: 510, word: 17 },
  { who: "sanjay", name: "Sanjay", letter: "C", cx: 810, word: 19 },
];
const LINE_W = LINE.size * (200 / 330);

const Bob: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => {
  const frame = useCurrentFrame();
  const dy = Math.sin((frame + delay) / 6) * 10;
  return <div aria-hidden style={{ position: "absolute", left: x - 30, top: y + dy, fontSize: 96, fontWeight: 800, color: myBrand.colors.gold, fontFamily: "Mukta", transform: `rotate(${Math.sin((frame + delay) / 9) * 10}deg)` }}>?</div>;
};

const Lineup: React.FC = () => {
  const frame = useCurrentFrame();
  const lit = frame >= at(28);
  return (
    <>
      {lit ? <RayBurst at={at(28)} x={510} y={LINE.top + 200} /> : null}
      {LINEUP.map((p, i) => {
        const right = p.who === "dhritarashtra";
        return (
          <div key={p.who} style={{ position: "absolute", left: p.cx - LINE_W / 2, top: LINE.top, opacity: lit && !right ? 0.35 : 1, transform: lit && right ? "scale(1.08)" : undefined, transformOrigin: "50% 100%" }}>
            <Person who={p.who} size={LINE.size} at={-30 + i * 4} raiseAt={right && lit ? at(28) : undefined} />
          </div>
        );
      })}
      {frame < at(26)
        ? LINEUP.filter((p) => p.who !== "dhritarashtra" || frame < at(21)).map((p, i) => <Bob key={p.who} x={p.cx} y={LINE.top - 120} delay={i * 13} />)
        : null}
      {frame >= at(30) ? (
        <div aria-hidden style={{ position: "absolute", left: 210 - 90, top: LINE.top + 120 }}>
          <DrawMark kind="cross" at={at(30)} size={180} />
        </div>
      ) : null}
    </>
  );
};

/** Name tags under the line-up. They live inside each scene so the self-check measures them. */
const LineupTags: React.FC<{ reveal?: boolean }> = ({ reveal }) => (
  <>
    {LINEUP.map((p) => (
      <div key={p.who} style={{ position: "absolute", top: LINE.top + LINE.size + 10, left: p.cx, transform: "translateX(-50%)" }}>
        <NameTag name={p.name} letter={p.letter} at={at(p.word)} tone={reveal && p.who === "dhritarashtra" ? "accent" : "dark"} />
      </div>
    ))}
  </>
);

// ---------- the palace: king on the throne, Sanjay beside him ----------
const KING = { left: 152, top: 700, size: 470 };
const SANJAY = { left: 640, top: 720, size: 450 };
const VISION = { x: 720, y: 480, r: 190 };
const sx = (p: { left: number; size: number }, vx: number) => p.left + vx * (p.size / 330);
const sy = (p: { top: number; size: number }, vy: number) => p.top + vy * (p.size / 330);

const PalaceStage: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Palace at={S.palace[0]} top={390} height={1110} />
      <div style={{ position: "absolute", left: 90, top: 640 }}>
        <Throne size={540} />
      </div>
      <div style={{ position: "absolute", left: KING.left, top: KING.top }}>
        <Person who="dhritarashtra" size={KING.size} at={S.palace[0] + 4} raiseAt={at(49)} talk={[[at(49), at(64)]]} />
      </div>
      <div style={{ position: "absolute", left: SANJAY.left, top: SANJAY.top }}>
        <Person who="sanjay" size={SANJAY.size} at={at(38)} glowAt={at(45)} talk={[[at(69), at(76)]]} />
      </div>
      {frame >= at(52) && frame < S.twist[0] ? (
        <>
          <Beam at={at(52)} from={[sx(SANJAY, 100), sy(SANJAY, 92)]} to={[VISION.x, VISION.y + VISION.r * 0.6]} />
          <Battlefield at={at(52)} x={VISION.x} y={VISION.y} r={VISION.r} />
        </>
      ) : null}
      {frame >= S.twist[0] ? <WordStream at={S.twist[0]} from={[sx(SANJAY, 100), sy(SANJAY, 120)]} to={[sx(KING, 67), sy(KING, 96)]} lift={140} /> : null}
    </>
  );
};

const PalaceTags: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: KING.left + 10, top: 1185 }}>
      <NameTag name="Dhritarashtra" at={at(35)} />
    </div>
    <div style={{ position: "absolute", left: SANJAY.left + 30, top: 1185 }}>
      <NameTag name="Sanjay" at={at(40)} />
    </div>
  </>
);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="clang" at={at(1)} volume={0.45} />
    <Sfx name="boom" at={at(4)} volume={0.6} />
    <Sfx name="whoosh" at={S.question[0]} />
    <Sfx name="dhol" at={at(15)} />
    <Sfx name="dhol" at={at(17)} />
    <Sfx name="dhol" at={at(19)} />
    <Sfx name="clang" at={at(21)} volume={0.4} />
    <CountdownTicks at={COUNT_AT} seconds={SECONDS} />
    <Sfx name="boom" at={at(28)} />
    <Sfx name="clang" at={at(31)} volume={0.5} />
    <Sfx name="whoosh" at={S.palace[0]} />
    <Sfx name="riser" at={at(44)} volume={0.3} />
    <Sfx name="whoosh" at={at(52)} />
    <Sfx name="dhol" at={at(52)} />
    <Sfx name="shankh" at={at(64)} volume={0.3} />
    <Sfx name="whoosh" at={S.twist[0]} />
    <Sfx name="whoosh" at={S.end[0]} />
    <Sfx name="dhol" at={at(86)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={words}
    audio={AUDIO}
    hits={HITS}
    cuts={[S.question[0], S.palace[0], S.twist[0], S.end[0]]}
    keywords={["padhi", "paanch", "pehla", "sawaal", "Dhritarashtra!", "nahi!", "Hastinapur", "Sanjay", "drishti", "Kurukshetra", "zubaani", "bhejo"]}
    sounds={<SoundEffects />}
  >
    {/* backdrops and characters (no scene names) */}
    <Between from={0} to={S.palace[0]}>
      <Lineup />
    </Between>
    <Between from={S.palace[0]} to={S.end[0]}>
      <PalaceStage />
    </Between>
    <Between from={S.end[0]} to={durationInFrames}>
      <div style={{ position: "absolute", left: 540 - (380 * 200) / 330 / 2, top: 830 }}>
        <Person who="arjun" size={380} at={S.end[0] + 6} raiseAt={at(86)} />
      </div>
    </Between>

    {/* scenes with text */}
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 10)}>
        <Title text="Gita padhi hai?" highlight="padhi" at={-10} size={120} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 160)}>
        <Title text="5 SECOND mein batao!" highlight="5 SECOND" at={at(3)} size={92} showHandle={false} />
      </div>
      <LineupTags />
    </SceneBlock>

    {(["question", "countdown", "reveal"] as const).map((name) => (
      <SceneBlock key={name} name={name} from={S[name][0]} to={S[name][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard label="Gita Quiz #1" question="Gita ka sabse pehla sawaal kisne poocha?" at={S.question[0]} size={60} />
        </div>
        <LineupTags reveal={name === "reveal"} />
      </SceneBlock>
    ))}

    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 540 - 85, top: 556 }}>
        <Countdown at={COUNT_AT - 6} seconds={SECONDS} size={170} />
      </div>
      <div style={box(LINE.top + LINE.size + 92)}>
        <CommentBanner at={at(21)} text="Comment mein A, B ya C" sub="Time shuru!" />
      </div>
    </SceneBlock>

    <SceneBlock name="palace" from={S.palace[0]} to={S.palace[1]}>
      <div style={box(SAFE.top + 40)}>
        <Title text="Hastinapur ka mahal" highlight="Hastinapur" at={S.palace[0] + 4} size={96} showHandle={false} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 560 }}>
        <Sticker text="Divya drishti" at={at(45)} rotate={4} />
      </div>
      <PalaceTags />
    </SceneBlock>

    <SceneBlock name="ask" from={S.ask[0]} to={S.ask[1]}>
      <div style={{ position: "absolute", left: 70, top: 300 }}>
        <SpeechBubble text="Sanjay, Kurukshetra mein kya hua?" at={at(49)} width={440} size={48} />
      </div>
      <PalaceTags />
    </SceneBlock>

    <SceneBlock name="ask-ref" from={at(64)} to={S.ask[1]}>
      <div style={{ position: "absolute", left: 70, top: 620 }}>
        <Sticker text="Gita 1.1 · Pehla shlok" at={at(64)} rotate={-3} />
      </div>
    </SceneBlock>

    <SceneBlock name="twist" from={S.twist[0]} to={S.twist[1]}>
      <div style={box(SAFE.top + 4)}>
        <Title text="Poori Gita = Sanjay ki zubaani!" highlight="Sanjay ki zubaani!" at={S.twist[0] + 2} size={74} showHandle={false} />
      </div>
      <PalaceTags />
    </SceneBlock>

    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 10)}>
        <EndCard keyword="SAHI" lead="Tumhara jawab sahi tha?" sub="Us dost ko bhejo jo bolega Arjun" at={S.end[0]} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 1225, transform: "translateX(-50%)" }}>
        <NameTag name="Arjun bolne wala dost" at={at(86)} tone="accent" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
