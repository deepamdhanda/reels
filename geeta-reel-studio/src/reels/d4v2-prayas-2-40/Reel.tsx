// Day 4 · Verse 2: Gita 2.40. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  4 promise  10 problem  17 guess  28 reveal  29 verse intro. Old v1 audio in public/reels/d4v2-prayas-2-40/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { StepsClimb, StreakDots, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d4v2-prayas-2-40/mouth.json";
import words from "../../../public/reels/d4v2-prayas-2-40/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d4v2-prayas-2-40/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(27, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} volume={0.6} />
    <Sfx name="clang" at={w(4)} volume={0.4} />
    <Sfx name="whoosh" at={w(10)} />
    <Sfx name="boom" at={w(10)} volume={0.6} />
    <Sfx name="dhol" at={w(13)} />
    <Sfx name="whoosh" at={w(17)} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(28)} />
    <Sfx name="whoosh" at={w(29)} />
    <Sfx name="shankh" at={w(29)} volume={0.3} />
    <Sfx name="whoosh" at={w(47)} />
    <Sfx name="dhol" at={w(61)} />
    <Sfx name="whoosh" at={w(73)} />
    <Sfx name="dhol" at={w(91)} />
    <Sfx name="whoosh" at={w(96)} />
    <Sfx name="clang" at={w(106)} volume={0.5} />
    <Sfx name="dhol" at={w(110)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(28)]}
    calm={[[w(38), w(47)]]}
    cuts={[w(10), w(17), w(29), w(73), w(96)]}
    soft={[w(38), w(47)]}
    diyaFrom={w(29)}
    keywords={["Vyarth!", "waste", "streak", "Gita,", "vyarth", "bhay", "thoda", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(10)], [w(17), w(29)]]} revealAt={w(28)} />
    <SceneBlock name="hook" from={0} to={w(10)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 4 · Verse 2" reference="Gita 2.40" at={60} /></div>
      <div style={box(SAFE.top + 80)}><Title text="Mehnat waste lagti hai?" highlight="waste" at={-12} size={116} showHandle={false} /></div>
      <div style={box(SAFE.top + 250)}><Title text="Gita ki ek line poori karo!" highlight="poori karo!" at={w(4)} size={70} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="streak" from={w(10)} to={w(17)}>
      <StreakDots at={w(10) - 12} missAt={w(10) + 8} x={60} y={SAFE.top + 30} />
      <div style={box(400)}><Title text="Streak toot gayi." highlight="toot gayi." at={w(10)} size={112} showHandle={false} /></div>
      <div style={box(560)}><Title text="Phir zero se shuru?" at={w(13)} size={92} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="guess" from={w(17)} to={w(28)}>
      <div style={box(SAFE.top + 10)}><Title text="Is maarg par koi prayas ____ nahi jaata." highlight="____" at={w(17)} size={80} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(17) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(28)} to={w(29)}>
      <div style={box(SAFE.top + 60)}><Title text="VYARTH!" highlight="VYARTH!" at={w(28)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(29)} to={w(38)} reference="Gita 2.40" number="2.40" speakerAt={w(34)} />
    <ShlokaScene from={w(38)} to={w(47)} id="2.40" lineAt={w(42)} />
    <SceneBlock name="meaning" from={w(47)} to={w(73)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(47)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 2.40 ka arth</div>
          <Marked kind="tick" first at={w(47)} size={56}>Is maarg par prayas vyarth nahi</Marked>
          <Marked kind="cross" at={w(55)} size={56}>Ulta phal bhi nahi</Marked>
          <Marked kind="tick" at={w(61)} size={56}>Thoda sa paalan bhi bade bhay se bachata hai</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(73)} to={w(96)}>
      <MeriSamajh at={w(73)} />
      <div style={box(330)}><Title text="Har koshish ki guarantee nahi." highlight="guarantee" at={w(76)} size={76} showHandle={false} /></div>
      <div style={box(520)}><Title text="Nishkaam karm ke raaste ki baat hai." highlight="Nishkaam karm" at={w(83)} size={76} showHandle={false} /></div>
      <div style={box(720)}><Title text="Aaj thoda sa karo." highlight="thoda sa" at={w(91)} size={92} showHandle={false} /></div>
      <StepsClimb at={w(91)} size={170} style={{ position: "absolute", left: 760, top: 830 }} />
    </SceneBlock>
    <EndScene from={w(96)} to={END} keyword="PRAYAS" />
  </VerseReelShell>
);
