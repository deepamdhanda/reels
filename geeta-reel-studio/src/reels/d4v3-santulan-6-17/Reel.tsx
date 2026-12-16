// Day 4 · Verse 3: Gita 6.17. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  5 promise  14 problem  20 guess  25 reveal  26 verse intro. Old v1 audio in public/reels/d4v3-santulan-6-17/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { BalanceScale, BatteryDrain, ClockSpin, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d4v3-santulan-6-17/mouth.json";
import words from "../../../public/reels/d4v3-santulan-6-17/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d4v3-santulan-6-17/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(24, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} volume={0.6} />
    <Sfx name="clang" at={w(5)} volume={0.4} />
    <Sfx name="whoosh" at={w(14)} />
    <Sfx name="dhol" at={w(14)} />
    <Sfx name="boom" at={w(18)} volume={0.6} />
    <Sfx name="whoosh" at={w(20)} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(25)} />
    <Sfx name="whoosh" at={w(26)} />
    <Sfx name="shankh" at={w(26)} volume={0.3} />
    <Sfx name="whoosh" at={w(42)} />
    <Sfx name="dhol" at={w(46)} />
    <Sfx name="dhol" at={w(50)} />
    <Sfx name="whoosh" at={w(65)} />
    <Sfx name="dhol" at={w(75)} />
    <Sfx name="whoosh" at={w(88)} />
    <Sfx name="clang" at={w(98)} volume={0.5} />
    <Sfx name="dhol" at={w(102)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(25)]}
    calm={[[w(35), w(42)], [w(80), w(88)]]}
    cuts={[w(14), w(20), w(26), w(65), w(88)]}
    soft={[w(35), w(42), w(80)]}
    diyaFrom={w(26)}
    keywords={["Santulit!", "flex", "grind", "Gita,", "santulit", "yog", "neend", "doctor", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(14)], [w(20), w(26)]]} revealAt={w(25)} />
    <SceneBlock name="hook" from={0} to={w(14)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 4 · Verse 3" reference="Gita 6.17" at={60} /></div>
      <div style={box(SAFE.top + 80)}><Title text="3 baje tak jaagte ho?" highlight="3 baje" at={-12} size={116} showHandle={false} /></div>
      <div style={box(SAFE.top + 250)}><Title text="Neend ke liye Gita ka ek shabd. Guess karo!" highlight="ek shabd." at={w(5)} size={70} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="grind" from={w(14)} to={w(20)}>
      <BatteryDrain at={w(14)} x={60} y={SAFE.top + 30} width={440} />
      <div style={box(450)}><Title text="4 ghante neend." highlight="4 ghante" at={w(14)} size={100} showHandle={false} /></div>
      <div style={box(620)}><Title text="3 coffee." highlight="3 coffee." at={w(18)} size={100} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="guess" from={w(20)} to={w(25)}>
      <div style={box(SAFE.top + 10)}><Title text="Neend ke liye Gita ka 1 shabd?" highlight="1 shabd?" at={w(20)} size={80} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(20) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(25)} to={w(26)}>
      <div style={box(SAFE.top + 60)}><Title text="SANTULIT!" highlight="SANTULIT!" at={w(25)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(26)} to={w(35)} reference="Gita 6.17" number="6.17" speakerAt={w(31)} />
    <ShlokaScene from={w(35)} to={w(42)} id="6.17" lineAt={w(38)} />
    <SceneBlock name="meaning" from={w(42)} to={w(65)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(42)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 6.17 ka arth</div>
          <Marked kind="tick" first at={w(42)} size={54}>Khaana aur ghoomna santulit</Marked>
          <Marked kind="tick" at={w(46)} size={54}>Kaam mein prayas santulit</Marked>
          <Marked kind="tick" at={w(50)} size={54}>Sona aur jaagna santulit</Marked>
          <Marked kind="dot" at={w(54)} size={54}>Tab yog dukh mitane wala</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(65)} to={w(80)}>
      <MeriSamajh at={w(65)} />
      <div style={box(340)}><Title text="Neend kaatna mehnat ka saboot nahi." highlight="saboot nahi." at={w(68)} size={84} showHandle={false} /></div>
      <div style={box(600)}><Title text="Phone thoda pehle rakho." highlight="pehle" at={w(75)} size={76} showHandle={false} /></div>
      <BalanceScale at={w(68)} levelAt={w(75)} x={370} y={800} size={280} />
    </SceneBlock>
    <SceneBlock name="help" from={w(80)} to={w(88)}>
      <div style={box(SAFE.top + 60)}>
        <Card at={w(80)}><Marked kind="dot" first at={w(80)}>Thakaan na jaaye? Doctor se baat karo.</Marked></Card>
      </div>
    </SceneBlock>
    <EndScene from={w(88)} to={END} keyword="SANTULAN" />
  </VerseReelShell>
);
