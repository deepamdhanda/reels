// Day 5 · Verse 1: Gita 2.70. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  3 promise  10 problem  17 guess  27 reveal  28 verse intro. Old v1 audio in public/reels/d5v1-samudra-2-70/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { NotifyRow, OceanRivers, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d5v1-samudra-2-70/mouth.json";
import words from "../../../public/reels/d5v1-samudra-2-70/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d5v1-samudra-2-70/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(26, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} volume={0.6} />
    <Sfx name="clang" at={w(3)} volume={0.4} />
    <Sfx name="whoosh" at={w(10)} />
    <Sfx name="dhol" at={w(10)} />
    <Sfx name="dhol" at={w(12)} />
    <Sfx name="boom" at={w(14)} volume={0.6} />
    <Sfx name="whoosh" at={w(17)} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(27)} />
    <Sfx name="whoosh" at={w(28)} />
    <Sfx name="shankh" at={w(28)} volume={0.3} />
    <Sfx name="whoosh" at={w(49)} />
    <Sfx name="dhol" at={w(72)} />
    <Sfx name="whoosh" at={w(79)} />
    <Sfx name="dhol" at={w(86)} />
    <Sfx name="whoosh" at={w(94)} />
    <Sfx name="clang" at={w(105)} volume={0.5} />
    <Sfx name="dhol" at={w(109)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(27)]}
    calm={[[w(37), w(49)]]}
    cuts={[w(10), w(17), w(28), w(79), w(94)]}
    soft={[w(37), w(49)]}
    diyaFrom={w(28)}
    keywords={["Shanti!", "sukoon", "khaali", "Gita,", "samudra", "shanti", "ichha", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(10)], [w(17), w(28)]]} revealAt={w(27)} />
    <SceneBlock name="hook" from={0} to={w(10)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 5 · Verse 1" reference="Gita 2.70" at={60} /></div>
      <div style={box(SAFE.top + 80)}><Title text="Sukoon kab milega?" highlight="Sukoon" at={-12} size={116} showHandle={false} /></div>
      <div style={box(SAFE.top + 250)}><Title text="Gita ka jawab ek shabd. Guess karo!" highlight="ek shabd." at={w(3)} size={70} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="wants" from={w(10)} to={w(17)}>
      <div style={box(SAFE.top + 40)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <NotifyRow icon="play" at={w(10)}>Naya phone</NotifyRow>
          <NotifyRow icon="chat" at={w(12)}>Naya crush</NotifyRow>
        </div>
      </div>
      <div style={box(620)}><Title text="Phir bhi khaali?" highlight="khaali?" at={w(14)} size={110} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="guess" from={w(17)} to={w(27)}>
      <div style={box(SAFE.top + 10)}><Title text="Jo ichhaon ke peeche nahi bhaagta, use kya milta hai?" highlight="kya milta hai?" at={w(17)} size={68} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(17) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(27)} to={w(28)}>
      <div style={box(SAFE.top + 60)}><Title text="SHANTI!" highlight="SHANTI!" at={w(27)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(28)} to={w(37)} reference="Gita 2.70" number="2.70" speakerAt={w(33)} />
    <ShlokaScene from={w(37)} to={w(49)} id="2.70" lineAt={w(41)} size={48} />
    <SceneBlock name="meaning" from={w(49)} to={w(79)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(49)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 2.70 ka arth</div>
          <Marked kind="dot" first at={w(49)} size={54}>Nadiyan girti hain, samudra achal</Marked>
          <Marked kind="tick" at={w(60)} size={54}>Ichhayen jisme samaa jaayen, use shanti</Marked>
          <Marked kind="cross" at={w(72)} size={54}>Peeche bhaagne wale ko nahi</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(79)} to={w(94)}>
      <MeriSamajh at={w(79)} />
      <div style={box(340)}><Title text="Ichha aana galat nahi." highlight="galat nahi." at={w(82)} size={88} showHandle={false} /></div>
      <div style={box(540)}><Title text="Har ichha ke peeche bhaagna thaka deta hai." highlight="thaka" at={w(86)} size={72} showHandle={false} /></div>
      <OceanRivers at={w(82)} x={100} y={770} width={820} height={250} />
    </SceneBlock>
    <EndScene from={w(94)} to={END} keyword="SAMUDRA" />
  </VerseReelShell>
);
