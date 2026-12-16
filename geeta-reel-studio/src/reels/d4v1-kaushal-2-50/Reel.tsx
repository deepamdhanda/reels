// Day 4 · Verse 1: Gita 2.50. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  3 promise  13 problem  19 guess  24 reveal  25 verse intro. Old v1 audio in public/reels/d4v1-kaushal-2-50/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { BrowserTabs, PulseRings, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d4v1-kaushal-2-50/mouth.json";
import words from "../../../public/reels/d4v1-kaushal-2-50/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d4v1-kaushal-2-50/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(23, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} volume={0.6} />
    <Sfx name="clang" at={w(3)} volume={0.4} />
    <Sfx name="whoosh" at={w(13)} />
    <Sfx name="dhol" at={w(13)} />
    <Sfx name="dhol" at={w(15)} />
    <Sfx name="boom" at={w(17)} volume={0.6} />
    <Sfx name="whoosh" at={w(19)} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(24)} />
    <Sfx name="whoosh" at={w(25)} />
    <Sfx name="shankh" at={w(25)} volume={0.3} />
    <Sfx name="whoosh" at={w(43)} />
    <Sfx name="dhol" at={w(59)} />
    <Sfx name="whoosh" at={w(65)} />
    <Sfx name="dhol" at={w(74)} />
    <Sfx name="whoosh" at={w(84)} />
    <Sfx name="clang" at={w(93)} volume={0.5} />
    <Sfx name="dhol" at={w(97)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(24)]}
    calm={[[w(34), w(43)]]}
    cuts={[w(13), w(19), w(25), w(65), w(84)]}
    soft={[w(34), w(43)]}
    diyaFrom={w(25)}
    keywords={["Kaushal!", "busy", "focus", "Gita,", "yog", "kaushal", "dhyaan", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(13)], [w(19), w(25)]]} revealAt={w(24)} />
    <SceneBlock name="hook" from={0} to={w(13)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 4 · Verse 1" reference="Gita 2.50" at={60} /></div>
      <div style={box(SAFE.top + 80)}><Title text="Busy rehte ho?" highlight="Busy" at={-12} size={116} showHandle={false} /></div>
      <div style={box(SAFE.top + 250)}><Title text="Achhe kaam ke liye Gita ka ek shabd. Guess karo!" highlight="ek shabd." at={w(3)} size={70} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="busy" from={w(13)} to={w(19)}>
      <BrowserTabs at={w(13)} x={60} y={SAFE.top + 20} width={860} />
      <div style={box(365)}><Title text="Das tabs." at={w(13)} size={84} showHandle={false} /></div>
      <div style={box(460)}><Title text="Teen meetings." at={w(15)} size={84} showHandle={false} /></div>
      <div style={box(555)}><Title text="Zero focus." highlight="Zero focus." at={w(17)} size={110} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="guess" from={w(19)} to={w(24)}>
      <div style={box(SAFE.top + 10)}><Title text="Achhe kaam ke liye Gita ka 1 shabd?" highlight="1 shabd?" at={w(19)} size={80} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(19) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(24)} to={w(25)}>
      <div style={box(SAFE.top + 60)}><Title text="KAUSHAL!" highlight="KAUSHAL!" at={w(24)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(25)} to={w(34)} reference="Gita 2.50" number="2.50" speakerAt={w(30)} />
    <ShlokaScene from={w(34)} to={w(43)} id="2.50" lineAt={w(38)} />
    <SceneBlock name="meaning" from={w(43)} to={w(65)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(43)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 2.50 ka arth</div>
          <Marked kind="dot" first at={w(43)} size={56}>Buddhi se yukt manushya</Marked>
          <Marked kind="dot" at={w(47)} size={56}>Punya aur paap dono chhod deta hai</Marked>
          <Marked kind="tick" at={w(55)} size={56}>Isliye yog mein lago</Marked>
          <Marked kind="tick" at={w(59)} size={56}>Yog hi karmon mein kaushal</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(65)} to={w(84)}>
      <PulseRings at={w(74)} x={510} y={1170} radius={280} />
      <MeriSamajh at={w(65)} />
      <div style={box(340)}><Title text="Kaushal matlab zyada kaam nahi." highlight="zyada kaam" at={w(68)} size={84} showHandle={false} /></div>
      <div style={box(590)}><Title text="Ek kaam. Poora dhyaan. Bina ghabrahat." highlight="Poora dhyaan." at={w(74)} size={84} showHandle={false} /></div>
    </SceneBlock>
    <EndScene from={w(84)} to={END} keyword="KAUSHAL" />
  </VerseReelShell>
);
