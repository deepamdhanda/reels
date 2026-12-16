// Day 3 · Verse 2: Gita 3.21. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 35, 36, 62.
// 0 Tum  2 follow  5 woh  10 Uski language  12 Uska style  14 Uski soch  16 Dheere  23 Gita  28 Shri  32-38 shloka  39 Shreshth  45 doosre  51 Woh  56 sansaar  62 Meri  65 apni  70 Aur  73 koi  79 Chhota  84 Us  93 Comment  97 Vasudev
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { EndScene, EyeBlink, FollowButton, FollowerLine, IntroScene, Marked, MeriSamajh, NotifyRow, ShlokaScene, VerseReelShell, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d3v2-follow-3-21/mouth.json";
import words from "../../../public/reels/d3v2-follow-3-21/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d3v2-follow-3-21/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="tick" at={w(2)} />
    <Sfx name="boom" at={w(5)} />
    <Sfx name="tick" at={w(10)} />
    <Sfx name="tick" at={w(12)} />
    <Sfx name="tick" at={w(14)} />
    <Sfx name="dhol" at={w(16)} />
    <Sfx name="clang" at={w(18)} volume={0.4} />
    <Sfx name="whoosh" at={w(23)} />
    <Sfx name="shankh" at={w(23)} volume={0.3} />
    <Sfx name="whoosh" at={w(39)} />
    <Sfx name="dhol" at={w(45)} />
    <Sfx name="dhol" at={w(51)} />
    <Sfx name="dhol" at={w(56)} />
    <Sfx name="whoosh" at={w(62)} />
    <Sfx name="dhol" at={w(70)} />
    <Sfx name="dhol" at={w(79)} />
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
    hits={[w(5), w(18)]}
    calm={[[w(32), w(39)]]}
    cuts={[w(10), w(23), w(62), w(84)]}
    soft={[w(32), w(39)]}
    keywords={["follow", "bana", "tumhara", "Gita,", "pramaan", "following", "dekh", "bhejo"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(10)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 3 · Verse 2" reference="Gita 3.21" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Tum jise follow karte ho," highlight="follow" at={-24} size={92} /></div>
      <FollowButton at={-20} tapAt={w(3)} x={60} y={590} />
      <div style={box(740)}><Title text="woh tumhe bana raha hai!" highlight="bana" at={w(5)} size={96} showHandle={false} /></div>
    </SceneBlock>
    <SceneBlock name="situation" from={w(10)} to={w(23)}>
      <div style={box(SAFE.top + 30)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <NotifyRow icon="chat" at={w(10)}>Uski language</NotifyRow>
          <NotifyRow icon="play" at={w(12)}>Uska style</NotifyRow>
          <NotifyRow icon="cloud" at={w(14)}>Uski soch</NotifyRow>
        </div>
      </div>
      <div style={box(740)}><Title text="Dheere dheere, sab tumhara ho jaata hai." highlight="tumhara" at={w(16)} size={84} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(23)} to={w(32)} reference="Gita 3.21" number="3.21" speakerAt={w(28)} />
    <ShlokaScene from={w(32)} to={w(39)} id="3.21" lineAt={w(35)} />
    <SceneBlock name="meaning" from={w(39)} to={w(62)}>
      <div style={box(SAFE.top + 20)}>
        <Card at={w(39)} style={{ paddingTop: 36, paddingBottom: 36 }}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 16 }}>Gita 3.21 ka arth</div>
          <Marked kind="dot" first at={w(39)} size={56}>Shreshth vyakti jo karta hai</Marked>
          <Marked kind="dot" at={w(45)} size={56}>Doosre bhi wahi karte hain</Marked>
          <Marked kind="dot" at={w(51)} size={56}>Jo pramaan rakhta hai</Marked>
          <Marked kind="dot" at={w(56)} size={56}>Sansaar usi ke peeche chalta hai</Marked>
        </Card>
      </div>
      <FollowerLine at={w(45)} x={60} y={905} height={130} />
    </SceneBlock>
    <SceneBlock name="reflect" from={w(62)} to={w(84)}>
      <MeriSamajh at={w(62)} />
      <EyeBlink at={w(73)} x={760} y={225} size={170} />
      <div style={box(340)}><Title text="Apni following list check karo." highlight="following list" at={w(65)} size={84} showHandle={false} /></div>
      <div style={box(560)}><Title text="Koi tumhe bhi dekh raha hai." highlight="tumhe bhi" at={w(73)} size={96} showHandle={false} /></div>
      <div style={box(800)}><Title text="Chhota bhai, dost, koi junior." at={w(79)} size={68} showHandle={false} /></div>
    </SceneBlock>
    <EndScene from={w(84)} to={END} keyword="PRAMAAN" />
  </VerseReelShell>
);
