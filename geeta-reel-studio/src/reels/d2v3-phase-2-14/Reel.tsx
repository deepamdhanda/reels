// Day 2 · Verse 3: Gita 2.14. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 38, 41, 43, 63, 66, 93.
// 0 Yeh  7 Aaj  13 Aur  24 Dono  29 Gita  34 Shri  38-42 shloka  43 Sardi  46 sukh  49 indriyon  55 Ye  60 Inhe  63 Meri  66 sehne  73 Matlab  83 Us  93 Comment  97 Vasudev. This reel stays gentle: no hard hits.
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { EndScene, IntroScene, Marked, MeriSamajh, MoonPhases, PulseRings, SeasonOrbit, ShlokaScene, VerseReelShell, WaveLine, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d2v3-phase-2-14/mouth.json";
import words from "../../../public/reels/d2v3-phase-2-14/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d2v3-phase-2-14/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="whoosh" at={w(7)} />
    <Sfx name="dhol" at={w(24)} />
    <Sfx name="whoosh" at={w(29)} />
    <Sfx name="shankh" at={w(29)} volume={0.3} />
    <Sfx name="whoosh" at={w(43)} />
    <Sfx name="dhol" at={w(46)} />
    <Sfx name="dhol" at={w(55)} />
    <Sfx name="whoosh" at={w(63)} />
    <Sfx name="dhol" at={w(73)} />
    <Sfx name="whoosh" at={w(83)} />
    <Sfx name="dhol" at={w(93)} />
    <Sfx name="dhol" at={w(97)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[]}
    calm={[[w(38), w(43)]]}
    cuts={[]}
    soft={[w(7), w(29), w(38), w(43), w(63), w(83)]}
    keywords={["phase", "badal", "Gita,", "sukh", "dukh,", "sehna", "kahani", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(7)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 2 · Verse 3" reference="Gita 2.14" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Yeh phase hamesha ke liye nahi hai." highlight="phase" at={-24} size={100} /></div>
      <MoonPhases at={-30} x={60} y={740} />
    </SceneBlock>
    <SceneBlock name="situation" from={w(7)} to={w(29)}>
      <div style={box(SAFE.top + 30)}><Title text="Aaj sab kharab lag raha hai." at={w(7)} size={76} showHandle={false} /></div>
      <div style={box(400)}><Title text="Jab sab achha tha, laga yeh hamesha rahega." at={w(13)} size={72} showHandle={false} /></div>
      <WaveLine at={w(13)} dur={w(28) - w(13)} x={60} y={590} height={230} />
      <div style={box(850)}><Title text="Dono baar, sab badal gaya." highlight="badal gaya." at={w(24)} size={72} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(29)} to={w(38)} reference="Gita 2.14" number="2.14" speakerAt={w(34)} />
    <ShlokaScene from={w(38)} to={w(43)} id="2.14" lineAt={w(41)} />
    <SceneBlock name="meaning" from={w(43)} to={w(63)}>
      <div style={box(SAFE.top + 20)}>
        <Card at={w(43)} style={{ paddingTop: 36, paddingBottom: 36 }}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 16 }}>Gita 2.14 ka arth</div>
          <Marked kind="dot" first at={w(43)} size={56}>Sardi aur garmi</Marked>
          <Marked kind="dot" at={w(46)} size={56}>Sukh aur dukh</Marked>
          <Marked kind="dot" at={w(49)} size={56}>Indriyon ke sparsh se milte hain</Marked>
          <Marked kind="dot" at={w(55)} size={56}>Aate-jaate hain, tikte nahi</Marked>
          <Marked kind="tick" at={w(60)} size={56}>Inhe sehna seekho</Marked>
        </Card>
      </div>
      <SeasonOrbit at={w(43)} x={800} y={250} size={140} />
    </SceneBlock>
    <SceneBlock name="reflect" from={w(63)} to={w(83)}>
      <MeriSamajh at={w(63)} />
      <div style={box(340)}><Title text="Sehne ka matlab chup rehna nahi hai." highlight="chup rehna nahi" at={w(66)} size={84} showHandle={false} /></div>
      <div style={box(620)}><Title text="Is phase ko apni poori kahani mat maano." highlight="poori kahani" at={w(73)} size={84} showHandle={false} /></div>
      <PulseRings at={w(73)} x={510} y={1170} radius={320} />
    </SceneBlock>
    <EndScene from={w(83)} to={END} keyword="SABR" />
  </VerseReelShell>
);
