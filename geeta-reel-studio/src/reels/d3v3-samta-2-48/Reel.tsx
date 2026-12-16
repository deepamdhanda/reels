// Day 3 · Verse 3: Gita 2.48. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 35, 41, 67, 70, 79, 88, 101.
// 0 Jeet  4 haar  8 Marks  12 Offer  17 Tumhari  26 Gita  31 Shri  35-46 shloka  47 Yog  51 aasakti  55 Safalta  61 Isi  67 Meri  70 samaan  79 Matlab  81 result  88 Us  101 Comment  105 Vasudev
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { BalanceScale, EndScene, FlipWord, IntroScene, Marked, MeriSamajh, NotifyRow, ShlokaScene, VerseReelShell, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d3v3-samta-2-48/mouth.json";
import words from "../../../public/reels/d3v3-samta-2-48/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d3v3-samta-2-48/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="boom" at={w(4)} />
    <Sfx name="tick" at={w(8)} />
    <Sfx name="clang" at={w(12)} volume={0.4} />
    <Sfx name="dhol" at={w(17)} />
    <Sfx name="whoosh" at={w(26)} />
    <Sfx name="shankh" at={w(26)} volume={0.3} />
    <Sfx name="whoosh" at={w(47)} />
    <Sfx name="dhol" at={w(51)} />
    <Sfx name="dhol" at={w(55)} />
    <Sfx name="dhol" at={w(61)} />
    <Sfx name="whoosh" at={w(67)} />
    <Sfx name="dhol" at={w(81)} />
    <Sfx name="whoosh" at={w(88)} />
    <Sfx name="clang" at={w(101)} volume={0.5} />
    <Sfx name="dhol" at={w(105)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(4), w(17)]}
    calm={[[w(35), w(47)]]}
    cuts={[w(8), w(26), w(67), w(88)]}
    soft={[w(35), w(47)]}
    keywords={["hero,", "zero?", "result", "Gita,", "samaan", "samta", "ghamand", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(8)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 3 · Verse 3" reference="Gita 2.48" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Jeet gaye to hero," highlight="hero," at={-24} size={92} /></div>
      <div style={box(485)}><Title text="haar gaye to zero?" highlight="zero?" at={w(4)} size={92} showHandle={false} /></div>
      <div style={box(640)}><FlipWord first="HERO" second="ZERO" at={-20} flipAt={w(4)} size={210} /></div>
    </SceneBlock>
    <SceneBlock name="situation" from={w(8)} to={w(26)}>
      <div style={box(SAFE.top + 30)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <NotifyRow icon="tick" at={w(8)}>Marks aaye, toh khush</NotifyRow>
          <NotifyRow icon="cross" at={w(12)}>Offer nahi aaya, toh khatam</NotifyRow>
        </div>
      </div>
      <div style={box(720)}><Title text="Poori value ek result par?" highlight="ek result" at={w(17)} size={96} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(26)} to={w(35)} reference="Gita 2.48" number="2.48" speakerAt={w(31)} />
    <ShlokaScene from={w(35)} to={w(47)} id="2.48" lineAt={w(41)} />
    <SceneBlock name="meaning" from={w(47)} to={w(67)}>
      <div style={box(SAFE.top + 20)}>
        <Card at={w(47)} style={{ paddingTop: 34, paddingBottom: 34 }}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 14 }}>Gita 2.48 ka arth</div>
          <Marked kind="dot" first at={w(47)} size={56}>Yog mein sthit hokar</Marked>
          <Marked kind="dot" at={w(51)} size={56}>Aasakti chhodkar karm karo</Marked>
          <Marked kind="dot" at={w(55)} size={56}>Safalta, asafalta mein samaan</Marked>
          <Marked kind="tick" at={w(61)} size={56}>Isi samta ko yog kehte hain</Marked>
        </Card>
      </div>
      <BalanceScale at={w(55)} levelAt={w(59)} x={370} y={885} size={280} />
    </SceneBlock>
    <SceneBlock name="reflect" from={w(67)} to={w(88)}>
      <MeriSamajh at={w(67)} />
      <div style={box(340)}><Title text="Samaan rehne ka matlab fark na padna nahi hai." highlight="nahi hai." at={w(70)} size={80} showHandle={false} /></div>
      <div style={box(620)}><Title text="Result na tumhe tode, na ghamand de." highlight="na ghamand de." at={w(81)} size={88} showHandle={false} /></div>
    </SceneBlock>
    <EndScene from={w(88)} to={END} keyword="SAMTA" />
  </VerseReelShell>
);
