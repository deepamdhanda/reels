// Day 3 · Verse 1: Gita 3.35. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 27, 36, 39, 44, 59, 65, 98, 102.
// 0 Uski  8 Uski job  10 Uska trip  12 Uski story  14 Aur  23 uski highlight  27 Gita  32 Shri  36-43 shloka  44 Apna  50 achhi  59 Paraya  65 Meri  68 yahan  78 Uski copy  84 apni raah  89 Us  98 Comment  102 Vasudev
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { EndScene, IntroScene, Marked, MeriSamajh, ShlokaScene, StoryRings, VerseReelShell, WalkPath, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d3v1-apna-3-35/mouth.json";
import words from "../../../public/reels/d3v1-apna-3-35/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d3v1-apna-3-35/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(0)} />
    <Sfx name="tick" at={w(8)} />
    <Sfx name="tick" at={w(10)} />
    <Sfx name="tick" at={w(12)} />
    <Sfx name="dhol" at={w(14)} />
    <Sfx name="clang" at={w(23)} volume={0.5} />
    <Sfx name="whoosh" at={w(27)} />
    <Sfx name="shankh" at={w(27)} volume={0.3} />
    <Sfx name="whoosh" at={w(44)} />
    <Sfx name="dhol" at={w(50)} />
    <Sfx name="clang" at={w(59)} volume={0.4} />
    <Sfx name="whoosh" at={w(65)} />
    <Sfx name="dhol" at={w(74)} />
    <Sfx name="dhol" at={w(84)} />
    <Sfx name="whoosh" at={w(89)} />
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
    hits={[w(14), w(23)]}
    calm={[[w(36), w(44)]]}
    cuts={[w(8), w(27), w(65), w(89)]}
    soft={[w(36), w(44)]}
    keywords={["boring", "compare", "highlight", "Gita,", "dharm", "kartavya", "raah", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(8)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 3 · Verse 1" reference="Gita 3.35" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Uski life dekh ke apni boring lagti hai?" highlight="boring" at={-24} size={104} /></div>
    </SceneBlock>
    <SceneBlock name="situation" from={w(8)} to={w(27)}>
      <div style={box(SAFE.top + 30)}>
        <StoryRings items={[{ icon: "briefcase", label: "Uski job", at: w(8) }, { icon: "plane", label: "Uska trip", at: w(10) }, { icon: "play", label: "Uski story", at: w(12) }]} />
      </div>
      <div style={box(590)}><Title text="Aur tum apni poori life compare kar rahe ho" highlight="compare" at={w(14)} size={72} showHandle={false} /></div>
      <div style={box(790)}><Title text="uski highlight reel se!" highlight="highlight reel" at={w(23)} size={84} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(27)} to={w(36)} reference="Gita 3.35" number="3.35" speakerAt={w(32)} />
    <ShlokaScene from={w(36)} to={w(44)} id="3.35" lineAt={w(39)} />
    <SceneBlock name="meaning" from={w(44)} to={w(65)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(44)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 3.35 ka arth</div>
          <Marked kind="tick" first at={w(44)}>Apna dharm, kamiyon ke saath bhi</Marked>
          <Marked kind="tick" at={w(50)}>Achhe nibhaye paraye dharm se behtar</Marked>
          <Marked kind="cross" at={w(59)}>Paraya dharm bhay dene wala</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(65)} to={w(89)}>
      <MeriSamajh at={w(65)} />
      <div style={box(335)}><Title text="Dharm yahan religion nahi, tumhara apna kartavya hai." highlight="apna kartavya" at={w(68)} size={72} showHandle={false} /></div>
      <div style={box(590)}><Title text="Uski copy se achha, apni raah par galtiyan." highlight="apni raah" at={w(78)} size={72} showHandle={false} /></div>
      <WalkPath at={w(78)} dur={w(89) - w(78)} x={60} y={790} height={220} />
    </SceneBlock>
    <EndScene from={w(89)} to={END} keyword="APNA" />
  </VerseReelShell>
);
