// Reel "channel-trailer": the page's first video. Every cut, hit and sound uses a word index from captions.txt.
// If the words change, re-check these indexes.
//  0 Yuddh  5 Aur  8 dhanush  11 Tab  14 Uth  16 Yeh  19 Yahin  23 Bhagavad  25 Athaarah  27 Saat
// 30 shloka line 1  34 shloka line 2  38 Adhikaar  42 phal  45 Aur  51 Ab  58 Roz  61 Roz
// 64 Vasudev Ki Gita  69 Aapko  73 Jai
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../../brand";
import { BigNumber, Card, FollowCard, Karaoke, Line, ReelFrame, SceneBlock, Sfx, ShlokaCard, Sticker, Title, useImpact, type ReelProps } from "../../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/channel-trailer/mouth.json";
import words from "../../../public/reels/channel-trailer/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/channel-trailer/vo.wav";
export const durationInFrames = t.duration(0.8, 40);

const S = {
  hook: [0, t.at(11, 4)], // "Yuddh shuru hone wala tha. Aur Arjun ne dhanush chhod diya!"
  krishna: [t.at(11, 4), t.at(19, 8)], // "Tab Krishna bole: Uth, Parantap! Yeh kamzori chhod!"
  gita: [t.at(19, 8), t.at(30, 13)], // "Yahin se shuru hui Bhagavad Gita. Athaarah adhyay. Saat sau shlok."
  shloka: [t.at(30, 13), t.at(38, 20)], // Gita 2.47, recited. No effects here, only the flute.
  meaning: [t.at(38, 20), t.at(51, 25)], // "Adhikaar karm par hai, phal par nahi. Aur karm se bhaagna bhi nahi!"
  promise: [t.at(51, 25), t.at(64, 30)], // "Ab yeh gyaan, roz aapke phone par. Roz ek shlok. Roz ek reel."
  end: [t.at(64, 30), t.duration(0.8, 40)], // "Vasudev Ki Gita follow karo! Aapko Vasudev ka vasta. Jai Shri Krishna!"
} as const;

// The biggest moments: camera shake and a red flash land on these frames.
const HITS = [0, t.at(8, 2.8), t.at(14, 5), t.at(17, 6.5), t.at(23, 10), t.at(45, 23), t.at(61, 29), t.at(64, 30)];

const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 72 }}>{children}</span>;
const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={0} />
    <Sfx name="clang" at={t.at(8, 2.8)} />
    <Sfx name="boom" at={t.at(8, 2.8)} volume={0.6} />
    <Sfx name="whoosh" at={t.at(11, 4)} />
    <Sfx name="clang" at={t.at(14, 5)} />
    <Sfx name="boom" at={t.at(14, 5)} />
    <Sfx name="dhol" at={t.at(17, 6.5)} />
    <Sfx name="riser" at={Math.max(0, t.at(23, 10) - 66)} volume={0.3} />
    <Sfx name="boom" at={t.at(23, 10)} />
    <Sfx name="shankh" at={t.at(23, 10)} volume={0.3} />
    <Sfx name="dhol" at={t.at(25, 11)} />
    <Sfx name="dhol" at={t.at(27, 12)} />
    <Sfx name="whoosh" at={t.at(38, 20)} />
    <Sfx name="dhol" at={t.at(42, 22)} />
    <Sfx name="clang" at={t.at(45, 23)} volume={0.4} />
    <Sfx name="whoosh" at={t.at(51, 25)} />
    <Sfx name="dhol" at={t.at(58, 27.5)} />
    <Sfx name="boom" at={t.at(61, 29)} />
    <Sfx name="clang" at={t.at(64, 30)} />
    <Sfx name="boom" at={t.at(64, 30)} volume={0.6} />
    <Sfx name="dhol" at={t.at(69, 32)} />
    <Sfx name="shankh" at={t.at(73, 34)} volume={0.35} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  const impact = useImpact(HITS, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? AUDIO : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      <SoundEffects />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
          <div style={box(SAFE.top + 40)}>
            <Title text="Yuddh shuru hone wala tha." at={0} size={100} />
          </div>
          <div style={box(590)}>
            <Title text="Arjun ne dhanush chhod diya!" highlight="dhanush" at={t.at(5, 1.8)} size={100} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="krishna" from={S.krishna[0]} to={S.krishna[1]}>
          <div style={box(SAFE.top + 40)}>
            <Title text="Tab Krishna bole" highlight="Krishna" at={S.krishna[0]} size={84} showHandle={false} />
          </div>
          <div style={box(400)}>
            <Title text="Uth, Parantap!" highlight="Uth," at={t.at(14, 5)} size={136} showHandle={false} />
          </div>
          <div style={box(760)}>
            <Title text="Yeh kamzori chhod!" at={t.at(16, 6.2)} size={88} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="gita" from={S.gita[0]} to={S.gita[1]}>
          <div style={box(SAFE.top + 30)}>
            <Title text="Bhagavad Gita" highlight="Gita" at={S.gita[0]} size={116} showHandle={false} />
          </div>
          <div style={box(420)}>
            <BigNumber to={18} at={t.at(25, 11)} label="adhyay" size={210} />
          </div>
          <div style={box(680)}>
            <BigNumber to={700} at={t.at(27, 12)} label="shlok" size={210} />
          </div>
        </SceneBlock>

        <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
          <div style={box(SAFE_BOX.y + 20)}>
            <ShlokaCard id="2.47" at={S.shloka[0]} lineAt={[t.at(34, 16.5)]} />
          </div>
        </SceneBlock>

        <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
          <div style={box(300)}>
            <Card at={S.meaning[0]}>
              <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 2.47 ka arth</div>
              <Line first at={S.meaning[0]}><Big>Adhikaar karm par</Big></Line>
              <Line at={t.at(42, 22)}><Big>Phal par nahi</Big></Line>
              <Line at={t.at(45, 23)}><Big>Karm se bhaagna bhi nahi!</Big></Line>
            </Card>
          </div>
        </SceneBlock>

        <SceneBlock name="promise" from={S.promise[0]} to={S.promise[1]}>
          <div style={box(SAFE.top + 40)}>
            <Title text="Ab yeh gyaan, roz aapke phone par." highlight="aapke phone par." at={S.promise[0]} size={92} showHandle={false} />
          </div>
          <div style={box(640)}>
            <BigNumber to={1} at={t.at(61, 29)} label={<>reel<br />har din</>} size={260} />
          </div>
          <Sticker text="Roz ek shlok" at={t.at(58, 27.5)} rotate={-5} style={{ position: "absolute", left: 650, top: 1150 }} />
        </SceneBlock>

        <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
          <div style={box(250)}>
            <FollowCard lead="Roz ek reel" at={S.end[0]} sub="Aapko Vasudev ka vasta" subAt={t.at(69, 32)} closing="Jai Shri Krishna!" closingAt={t.at(73, 34)} />
          </div>
        </SceneBlock>

        {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} perChunk={4} keywords={["Arjun", "Krishna", "Uth", "Gita", "Roz", "follow"]} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
