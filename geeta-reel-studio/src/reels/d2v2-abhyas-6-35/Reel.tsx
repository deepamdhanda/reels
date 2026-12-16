// Day 2 · Verse 2: Gita 6.35. Every cut, hit and sound uses a word index from captions.txt.
// These word start times were corrected from the audio, so re-check them after any re-sync: 38, 49, 50, 70, 107.
// 0 Krishna  5 overthink  8 Log  14 Jaise  20 Par  25 haan  29 Gita  34 Shri  38-48 shloka  49 Nissandeh  54 ise  58 Par  63 ise  70 Meri  73 mann  78 Phir  83 Aur (calm)  96 Us  107 Comment  111 Vasudev
import React from "react";
import { Card, SceneBlock, SeriesTag, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { DrawMark, EndScene, IntroScene, Marked, MeriSamajh, PulseRings, ReturnLoop, ShlokaScene, SwitchToggle, VerseReelShell, box } from "../../motion";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d2v2-abhyas-6-35/mouth.json";
import words from "../../../public/reels/d2v2-abhyas-6-35/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d2v2-abhyas-6-35/vo.wav";
export const durationInFrames = t.duration(0.8, 48);
const END = durationInFrames;
const w = (i: number) => t.at(i, 0);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={w(0)} />
    <Sfx name="boom" at={w(5)} />
    <Sfx name="whoosh" at={w(8)} />
    <Sfx name="dhol" at={w(14)} />
    <Sfx name="clang" at={w(18)} volume={0.4} />
    <Sfx name="dhol" at={w(20)} />
    <Sfx name="whoosh" at={w(29)} />
    <Sfx name="shankh" at={w(29)} volume={0.3} />
    <Sfx name="whoosh" at={w(49)} />
    <Sfx name="dhol" at={w(58)} />
    <Sfx name="whoosh" at={w(70)} />
    <Sfx name="dhol" at={w(76)} />
    <Sfx name="dhol" at={w(82)} />
    <Sfx name="whoosh" at={w(96)} />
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
    hits={[w(5), w(20)]}
    calm={[[w(38), w(49)], [w(83), w(96)]]}
    cuts={[w(8), w(29), w(70), w(96)]}
    soft={[w(38), w(49), w(83)]}
    keywords={["overthink", "switch", "mushkil", "Gita,", "abhyas", "wapas", "professional", "bhejo", "follow"]}
    sounds={<SoundEffects />}
  >
    <SceneBlock name="hook" from={0} to={w(8)}>
      <div style={box(SAFE.top)}><SeriesTag label="Day 2 · Verse 2" reference="Gita 6.35" at={-10} /></div>
      <div style={box(SAFE.top + 90)}><Title text="Krishna ne yeh nahi kaha," highlight="Krishna" at={-24} size={92} /></div>
      <div style={box(590)}><Title text="Overthink mat karo!" highlight="Overthink" at={w(5)} size={116} showHandle={false} /></div>
      <div style={{ position: "absolute", left: 420, top: 850 }}><DrawMark kind="cross" at={w(7)} size={150} /></div>
    </SceneBlock>
    <SceneBlock name="people" from={w(8)} to={w(29)}>
      <div style={box(SAFE.top + 30)}><Title text="Log bolte hain, itna mat socho." highlight="itna mat socho." at={w(8)} size={84} showHandle={false} /></div>
      <div style={box(480)}><Title text="Jaise dimaag mein koi switch ho!" highlight="switch" at={w(14)} size={72} showHandle={false} /></div>
      <SwitchToggle at={w(18)} x={380} y={650} width={280} />
      <div style={box(830)}><Title text="Krishna ne pehle maana: haan, yeh mushkil hai." highlight="mushkil" at={w(20)} size={68} showHandle={false} /></div>
    </SceneBlock>
    <IntroScene from={w(29)} to={w(38)} reference="Gita 6.35" number="6.35" speakerAt={w(34)} />
    <ShlokaScene from={w(38)} to={w(49)} id="6.35" lineAt={w(43)} />
    <SceneBlock name="meaning" from={w(49)} to={w(70)}>
      <div style={box(SAFE.top + 40)}>
        <Card at={w(49)}>
          <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 6.35 ka arth</div>
          <Marked kind="dot" first at={w(49)}>Mann chanchal hai</Marked>
          <Marked kind="dot" at={w(54)}>Ise rokna kathin hai</Marked>
          <Marked kind="tick" at={w(58)}>Par abhyas aur vairagya se</Marked>
          <Marked kind="tick" at={w(63)}>Vash mein kiya ja sakta hai</Marked>
        </Card>
      </div>
    </SceneBlock>
    <SceneBlock name="reflect" from={w(70)} to={w(83)}>
      <MeriSamajh at={w(70)} />
      <div style={box(340)}><Title text="Mann bhaage, toh wapas lao." highlight="wapas lao." at={w(73)} size={88} showHandle={false} /></div>
      <div style={box(560)}><Title text="Phir bhaage, phir wapas lao." highlight="phir wapas lao." at={w(78)} size={72} showHandle={false} /></div>
      <ReturnLoop at={w(73)} x={90} y={745} height={270} />
    </SceneBlock>
    <SceneBlock name="help" from={w(83)} to={w(96)}>
      <div style={box(SAFE.top + 60)}>
        <Card at={w(83)}>
          <Marked kind="dot" first at={w(83)}>Agar yeh neend chheen raha hai</Marked>
          <Marked kind="dot" at={w(90)}>Kisi professional se baat karo</Marked>
        </Card>
      </div>
    </SceneBlock>
    <EndScene from={w(96)} to={END} keyword="ABHYAS" />
  </VerseReelShell>
);
