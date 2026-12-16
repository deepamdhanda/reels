// Day 2 · Verse 1: Gita 6.34. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 33, 54, 74.
// 0 Dimaag  5 Raat  13 Woh  17 Usne  21 Kal  24 Ek  28 tabs  33 Gita  38 Yeh  43-53 shloka  54 Hey  59 balwan  63 Ise  71 Meri  74 Arjun  82 Toh  87 Us  97 Comment  101 Vasudev
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { BrowserTabs, ClockSpin, EndScene, IntroScene, Marked, MeriSamajh, NotifyRow, PulseRings, ShlokaScene, VerseReelShell, WindLines, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d2v1-mann-6-34/mouth.json";
import words from "../../../public/reels/d2v1-mann-6-34/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d2v1-mann-6-34/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={w(5)} />
    <Sfx name="tick" at={w(13)} />
    <Sfx name="dhol" at={w(17)} />
    <Sfx name="dhol" at={w(21)} />
    <Sfx name="whoosh" at={w(24)} />
    <Sfx name="clang" at={w(28)} volume={0.5} />
    <Sfx name="whoosh" at={w(33)} />
    <Sfx name="shankh" at={w(33)} volume={0.3} />
    <Sfx name="whoosh" at={w(54)} />
    <Sfx name="dhol" at={w(59)} />
    <Sfx name="whoosh" at={w(63)} />
    <Sfx name="whoosh" at={w(71)} />
    <Sfx name="dhol" at={w(74)} />
    <Sfx name="boom" at={w(82)} volume={0.6} />
    <Sfx name="whoosh" at={w(87)} />
    <Sfx name="clang" at={w(97)} volume={0.5} />
    <Sfx name="dhol" at={w(101)} />
  </>
);

export const Reel: React.FC<ReelProps> = (props) => (
  <VerseReelShell
    {...props}
    words={words}
    levels={voiceLevels}
    audio={AUDIO}
    hits={[w(5), w(28), w(82)]}
    calm={[[w(43), w(54)]]}
    cuts={[w(13), w(33), w(71), w(87)]}
    soft={[w(43), w(54)]}
    keywords={["Dimaag", "tabs", "Gita,", "mann", "Arjun", "akele", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(13)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 2 · Verse 1" reference="Gita 6.34" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Dimaag band hi nahi hota?" highlight="Dimaag" at={-24} size={92} /></div>
      <div style={box(620)}><Title text="Raat ke teen baje bhi!" highlight="teen baje" at={w(5)} size={84} showHandle={false} /></div>
      <ClockSpin at={w(5)} x={400} y={740} size={240} />
    </SceneBlock>
    <SceneBlock name="situation" from={w(13)} to={w(33)}>
      <div style={box(SAFE.top + 30)}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <NotifyRow icon="chat" at={w(13)}>Woh baat kyun boli</NotifyRow>
          <NotifyRow icon="chat" at={w(17)}>Usne aisa kyun kaha</NotifyRow>
          <NotifyRow icon="clock" at={w(21)}>Kal kya hoga</NotifyRow>
        </div>
      </div>
      <BrowserTabs at={w(24)} x={60} y={725} />
      <div style={box(840)}><Title text="Tabs khulte ja rahe hain!" highlight="Tabs" at={w(28)} size={72} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(33)} to={w(43)} reference="Gita 6.34" number="6.34" speakerAt={w(38)} speaker="Yeh Arjun ne kaha tha" speakerHighlight="Arjun" />
    <ShlokaScene from={w(43)} to={w(54)} id="6.34" lineAt={w(49)} />
    <SceneBlock name="meaning" from={w(54)} to={w(71)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(54)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 6.34 ka arth · Arjun ke shabd</div>
          <Marked kind="dot" first at={w(54)} size={56}>Krishna, mann chanchal hai</Marked>
          <Marked kind="dot" at={w(59)} size={56}>Balwan hai, hathi hai</Marked>
          <Marked kind="dot" at={w(63)} size={56}>Ise rokna hawa ko rokne jaisa</Marked>
        </Card>
      </div>
      <WindLines at={w(63)} x={60} y={820} />
    </SceneBlock>
    <SceneBlock name="reflect" from={w(71)} to={w(87)}>
      <MeriSamajh at={w(71)} />
      <div style={box(340)}><Title text="Arjun jaisa yoddha bhi yeh bol raha hai." highlight="Arjun" at={w(74)} size={84} showHandle={false} /></div>
      <div style={box(640)}><Title text="Tum akele nahi ho." highlight="akele nahi" at={w(82)} size={110} showHandle={false} /></div>
      <PulseRings at={w(82)} x={510} y={1170} radius={360} />
    </SceneBlock>
    <EndScene from={w(87)} to={END} keyword="MANN" />
  </VerseReelShell>
);
