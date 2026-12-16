// Day 5 · Verse 3: Gita 5.18. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  4 promise  11 problem  20 guess  27 reveal  29 verse intro. Old v1 audio in public/reels/d5v3-samdrishti-5-18/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { EqualRow, EyeBlink, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d5v3-samdrishti-5-18/mouth.json";
import words from "../../../public/reels/d5v3-samdrishti-5-18/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d5v3-samdrishti-5-18/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(26, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="clang" at={w(4)} volume={0.25} />
    <Sfx name="whoosh" at={w(11)} />
    <Sfx name="dhol" at={w(11)} volume={0.6} />
    <Sfx name="dhol" at={w(16)} volume={0.6} />
    <Sfx name="whoosh" at={w(20)} />
    <CountdownTicks at={COUNT_AT} seconds={3} riser={false} />
    <Sfx name="whoosh" at={w(27)} />
    <Sfx name="whoosh" at={w(29)} />
    <Sfx name="shankh" at={w(29)} volume={0.3} />
    <Sfx name="whoosh" at={w(48)} />
    <Sfx name="whoosh" at={w(75)} />
    <Sfx name="dhol" at={w(87)} />
    <Sfx name="whoosh" at={w(92)} />
    <Sfx name="clang" at={w(103)} volume={0.4} />
    <Sfx name="dhol" at={w(107)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[]}
    calm={[[w(38), w(75)]]}
    cuts={[w(11), w(20), w(29), w(92)]}
    soft={[w(38), w(48), w(75)]}
    diyaFrom={w(29)}
    keywords={["Samaan", "judge", "tone", "Gita,", "samaan", "izzat", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(11)], [w(20), w(29)]]} revealAt={w(27)} calm />
    <SceneBlock name="hook" from={0} to={w(11)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 5 · Verse 3" reference="Gita 5.18" at={60} /></div>
      <div style={box(SAFE.top + 95)}><Title text="Title dekh ke izzat?" highlight="izzat?" at={-12} size={104} showHandle={false} /></div>
      <div style={box(SAFE.top + 350)}><Title text="Gita ka jawab do shabd. Guess karo!" highlight="do shabd." at={w(4)} size={62} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="tone" from={w(11)} to={w(20)}>
      <div style={box(SAFE.top + 30)}><Title text="Delivery wale se alag tone." highlight="alag tone." at={w(11)} size={88} showHandle={false} /></div>
      <div style={box(490)}><Title text="Boss se alag tone." highlight="alag tone." at={w(16)} size={88} showHandle={false} /></div>
      <EyeBlink at={w(11) + 20} x={680} y={760} size={190} />
    </SceneBlock>
    <SceneBlock name="guess" from={w(20)} to={w(27)}>
      <div style={box(SAFE.top + 10)}><Title text="Gyani sabko kis drishti se dekhte hain?" highlight="kis drishti" at={w(20)} size={80} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(20) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(27)} to={w(29)}>
      <div style={box(SAFE.top + 60)}><Title text="SAMAAN DRISHTI!" highlight="SAMAAN DRISHTI!" at={w(27)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(29)} to={w(38)} reference="Gita 5.18" number="5.18" speakerAt={w(34)} />
    <ShlokaScene from={w(38)} to={w(48)} id="5.18" lineAt={w(42)} />
    <SceneBlock name="meaning" from={w(48)} to={w(75)}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(48)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 5.18 ka arth</div>
          <Marked kind="dot" first at={w(48)} size={50}>Vidya-vinay sampann brahman</Marked>
          <Marked kind="dot" at={w(55)} size={50}>Gaay, haathi, kutta</Marked>
          <Marked kind="dot" at={w(61)} size={50}>Shvapaak, jise samaaj neecha maanta tha</Marked>
          <Marked kind="tick" at={w(68)} size={50}>Gyani: sabko samaan drishti</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(75)} to={w(92)}>
      <MeriSamajh at={w(75)} />
      <div style={box(340)}><Title text="Hum aaj bhi title dekh kar izzat dete hain." highlight="title" at={w(78)} size={78} showHandle={false} /></div>
      <div style={box(590)}><Title text="Tone ek rakho, sabke liye." highlight="sabke liye." at={w(87)} size={84} showHandle={false} /></div>
      <EqualRow at={w(78)} levelAt={w(87)} x={60} y={800} />
    </SceneBlock>
    <EndScene from={w(92)} to={END} keyword="SAMDRISHTI" />
  </VerseReelShell>
);
