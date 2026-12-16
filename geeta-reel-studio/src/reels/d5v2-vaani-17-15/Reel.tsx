// Day 5 · Verse 2: Gita 17.15. Every cut, hit and sound uses a word index from captions.txt.
// Sentence starts were fixed by tools/snap-times.mjs, so run it again after any re-sync.
// v2 challenge opening (2026-11-16): 0 hook  4 promise  15 problem  23 guess  29 reveal  32 verse intro. Old v1 audio in public/reels/d5v2-vaani-17-15/_v1/.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { TypingBubble, Marked, EndScene, IntroScene, MeriSamajh, ShlokaScene, VerseReelShell, box } from "../../motion";
import { CountdownTicks, GuessCountdown, GuessStage } from "../../puzzle";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d5v2-vaani-17-15/mouth.json";
import words from "../../../public/reels/d5v2-vaani-17-15/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d5v2-vaani-17-15/vo.wav";
export const durationInFrames = t.duration(0.8, 50);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);
/** The 3 s guess countdown starts when the question ends. */
const COUNT_AT = t.end(28, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} volume={0.6} />
    <Sfx name="clang" at={w(4)} volume={0.4} />
    <Sfx name="whoosh" at={w(15)} />
    <Sfx name="dhol" at={w(15)} />
    <Sfx name="dhol" at={w(18)} />
    <Sfx name="boom" at={w(21)} volume={0.6} />
    <Sfx name="whoosh" at={w(23)} />
    <CountdownTicks at={COUNT_AT} seconds={3} />
    <Sfx name="boom" at={w(29)} />
    <Sfx name="whoosh" at={w(32)} />
    <Sfx name="shankh" at={w(32)} volume={0.3} />
    <Sfx name="whoosh" at={w(52)} />
    <Sfx name="dhol" at={w(60)} />
    <Sfx name="dhol" at={w(63)} />
    <Sfx name="dhol" at={w(74)} />
    <Sfx name="whoosh" at={w(80)} />
    <Sfx name="tick" at={w(89)} />
    <Sfx name="whoosh" at={w(97)} />
    <Sfx name="clang" at={w(107)} volume={0.5} />
    <Sfx name="dhol" at={w(111)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(29)]}
    calm={[[w(41), w(52)]]}
    cuts={[w(15), w(23), w(32), w(80), w(97)]}
    soft={[w(41), w(52)]}
    diyaFrom={w(32)}
    keywords={["Vaani", "comment", "roast", "Gita,", "vaani", "satya", "priya", "hitkari", "swadhyay", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    {/* Arjun with a "?" in frame 0, back for the countdown and the reveal (no scene name) */}
    <GuessStage show={[[0, w(15)], [w(23), w(32)]]} revealAt={w(29)} />
    <SceneBlock name="hook" from={0} to={w(15)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 5 · Verse 2" reference="Gita 17.15" at={60} /></div>
      <div style={box(SAFE.top + 80)}><Title text="Roast karna pasand hai?" highlight="Roast" at={-12} size={116} showHandle={false} /></div>
      <div style={box(SAFE.top + 250)}><Title text="Gita mein boli ka bhi ek tap hai. Naam guess karo!" highlight="tap" at={w(4)} size={70} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="roast" from={w(15)} to={w(23)}>
      <div style={box(SAFE.top + 30)}><Title text="Kisi ki reel. Kisi ka fail." highlight="fail." at={w(15)} size={92} showHandle={false} /></div>
      <div style={box(500)}><Title text="Roast ready." highlight="Roast" at={w(21)} size={100} showHandle={false} /></div>
      <TypingBubble at={w(15)} eraseAt={w(23) - 16} x={60} y={760} width={780} />
    </SceneBlock>
    <SceneBlock name="guess" from={w(23)} to={w(29)}>
      <div style={box(SAFE.top + 10)}><Title text="____ ka tap?" highlight="____" at={w(23)} size={120} showHandle={false} /></div>
      <GuessCountdown countAt={COUNT_AT} bannerAt={w(23) + 8} />
    </SceneBlock>
    <SceneBlock name="reveal" from={w(29)} to={w(32)}>
      <div style={box(SAFE.top + 60)}><Title text="VAANI KA TAP!" highlight="VAANI KA TAP!" at={w(29)} size={140} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(32)} to={w(41)} reference="Gita 17.15" number="17.15" speakerAt={w(37)} size={150} />
    <ShlokaScene from={w(41)} to={w(52)} id="17.15" lineAt={w(47)} />
    <SceneBlock name="meaning" from={w(52)} to={w(80)}>
      <div style={box(SAFE.top + 30)}>
        <Card at={w(52)}>
          <div style={{ fontSize: 36, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 17.15 ka arth: vaani ka tap</div>
          <Marked kind="tick" first at={w(52)} size={50}>Kisi ko udvigna na kare</Marked>
          <Marked kind="tick" at={w(60)} size={50}>Satya ho</Marked>
          <Marked kind="tick" at={w(63)} size={50}>Priya aur hitkari ho</Marked>
          <Marked kind="dot" at={w(69)} size={50}>Saath mein swadhyay ka abhyas</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(80)} to={w(97)}>
      <MeriSamajh at={w(80)} />
      <div style={box(340)}><Title text="Post se pehle ek second ruko." highlight="ek second" at={w(83)} size={84} showHandle={false} /></div>
      <div style={box(590)}><Title text="Sach hai? Kaam ka hai? Chubhega toh nahi?" highlight="Chubhega" at={w(89)} size={84} showHandle={false} /></div>
    </SceneBlock>
    <EndScene from={w(97)} to={END} keyword="VAANI" />
  </VerseReelShell>
);
