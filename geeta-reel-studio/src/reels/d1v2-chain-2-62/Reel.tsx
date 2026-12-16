// Day 1 · Verse 2: Gita 2.62-63. Every cut, hit and sound uses a word index from captions.txt.
// Word 46's start was corrected from the audio (17.69 s), so re-check it after any re-sync.
//  0 Ek  4 Ek  6 Aur  10 gussa  14 Pehle  18 Phir  21 Nahi  25 Gusse  35 Gita  42 Shri
// 46 2.62 line 1  49 2.62 line 2  52 2.63 line 1  55 2.63 line 2
// 57 Chintan  60 Lagaav  63 Ichha  66 Krodh  69 Moh  73 Phir  77 Aur  80 Meri  83 pehli  89 Wahin  92 Us  104 Comment  107 Vasudev
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../../brand";
import { Card, EndCard, Karaoke, Line, ReelFrame, SceneBlock, SeriesTag, Sfx, ShlokaCard, Sticker, Title, useImpact, type ReelProps } from "../../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { ChainRow, Feather, MotionBackdrop, NotifyRow, RayBurst, SceneWipes, SendPlane } from "../../motion";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d1v2-chain-2-62/mouth.json";
import words from "../../../public/reels/d1v2-chain-2-62/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d1v2-chain-2-62/vo.wav";
export const durationInFrames = t.duration(0.8, 52);

const S = {
  hook: [0, t.at(14, 4.7)],
  story: [t.at(14, 4.7), t.at(35, 12.3)],
  intro: [t.at(35, 12.3), t.at(46, 17.7)],
  shloka1: [t.at(46, 17.7), t.at(52, 24)], // Recited. No effects here, only the flute.
  shloka2: [t.at(52, 24), t.at(57, 30.8)], // Recited. No effects here, only the flute.
  chain1: [t.at(57, 30.8), t.at(66, 34.7)],
  chain2: [t.at(66, 34.7), t.at(80, 40.1)],
  reflect: [t.at(80, 40.1), t.at(92, 44.2)],
  end: [t.at(92, 44.2), t.duration(0.8, 52)],
} as const;

const HITS = [t.at(10, 3.5), t.at(21, 7.4), t.at(77, 38.9), t.at(90, 43.4), t.at(92, 44.2)];

const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 68 }}>{children}</span>;
const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="whoosh" at={0} />
    <Sfx name="tick" at={t.at(3, 0.8)} />
    <Sfx name="tick" at={t.at(5, 1.7)} />
    <Sfx name="boom" at={t.at(10, 3.5)} />
    <Sfx name="whoosh" at={t.at(14, 4.7)} />
    <Sfx name="dhol" at={t.at(18, 6.3)} />
    <Sfx name="clang" at={t.at(21, 7.4)} volume={0.6} />
    <Sfx name="dhol" at={t.at(30, 10.4)} />
    <Sfx name="whoosh" at={t.at(35, 12.3)} />
    <Sfx name="shankh" at={t.at(35, 12.3)} volume={0.3} />
    <Sfx name="whoosh" at={t.at(57, 30.8)} />
    <Sfx name="dhol" at={t.at(60, 32.3)} />
    <Sfx name="dhol" at={t.at(63, 33.5)} />
    <Sfx name="dhol" at={t.at(66, 34.7)} />
    <Sfx name="dhol" at={t.at(69, 35.6)} />
    <Sfx name="dhol" at={t.at(73, 37.6)} />
    <Sfx name="boom" at={t.at(77, 38.9)} />
    <Sfx name="whoosh" at={t.at(80, 40.1)} />
    <Sfx name="clang" at={t.at(90, 43.4)} volume={0.6} />
    <Sfx name="whoosh" at={t.at(92, 44.2)} />
    <Sfx name="clang" at={t.at(104, 47.2)} volume={0.5} />
    <Sfx name="dhol" at={t.at(107, 48.3)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  const impact = useImpact(HITS, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? AUDIO : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      <SoundEffects />
      <MotionBackdrop calm={[[S.shloka1[0], S.shloka2[1]]]} />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
          <div style={box(SAFE.top)}>
            <SeriesTag label="Day 1 · Verse 2" reference="Gita 2.62-63" at={-10} />
          </div>
          <div style={box(SAFE.top + 90)}>
            <Title text="Ek chhota sa scroll. Ek photo." highlight="scroll." at={-24} size={92} />
          </div>
          <div style={box(650)}>
            <Title text="Raat 3 baje gussa kisi aur pe!" highlight="gussa" at={t.at(7, 2.7)} size={100} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="story" from={S.story[0]} to={S.story[1]}>
          <div style={box(SAFE.top + 40)}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <NotifyRow icon="eye" at={S.story[0]}>Pehle ek baar dekha</NotifyRow>
              <NotifyRow icon="refresh" at={t.at(18, 6.3)}>Phir baar baar</NotifyRow>
              <NotifyRow icon="flame" at={t.at(21, 7.4)}>Nahi mila, toh gussa</NotifyRow>
            </div>
          </div>
          <div style={box(735)}>
            <Title text="Uska sorry aaj tak baaki hai." highlight="sorry" at={t.at(25, 8.9)} size={88} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="intro" from={S.intro[0]} to={S.intro[1]}>
          <RayBurst at={S.intro[0]} x={480} y={410} />
          <Feather at={S.intro[0] + 6} x={700} y={730} size={210} rotate={12} />
          <div style={box(SAFE.top + 100)}>
            <Title text="Gita 2.62-63" highlight="2.62-63" at={S.intro[0]} size={140} showHandle={false} />
          </div>
          <div style={box(620)}>
            <Title text="Shri Krishna kehte hain" highlight="Shri Krishna" at={t.at(42, 16.2)} size={84} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="shloka1" from={S.shloka1[0]} to={S.shloka1[1]}>
          <div style={box(SAFE_BOX.y + 20)}>
            <ShlokaCard id="2.62" at={S.shloka1[0]} lineAt={[t.at(49, 20.7)]} />
          </div>
        </SceneBlock>

        <SceneBlock name="shloka2" from={S.shloka2[0]} to={S.shloka2[1]}>
          <div style={box(SAFE_BOX.y + 20)}>
            <ShlokaCard id="2.63" at={S.shloka2[0]} lineAt={[t.at(55, 27.5)]} />
          </div>
        </SceneBlock>

        <SceneBlock name="chain1" from={S.chain1[0]} to={S.chain1[1]}>
          <div style={box(SAFE.top)}>
            <Card at={S.chain1[0]}>
              <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 12 }}>Gita 2.62-63 ka arth</div>
              <Line first at={S.chain1[0]}><Big>Chintan se lagaav</Big></Line>
              <Line at={t.at(60, 32.3)}><Big>Lagaav se ichha</Big></Line>
              <Line at={t.at(63, 33.5)}><Big>Ichha se krodh</Big></Line>
            </Card>
          </div>
        </SceneBlock>

        <SceneBlock name="chainlinks" from={S.chain1[0]} to={S.chain2[1]}>
          <ChainRow x={80} y={880} at={[S.chain1[0], t.at(60, 32.3), t.at(63, 33.5), t.at(66, 34.7), t.at(69, 35.6), t.at(73, 37.6), t.at(77, 38.9)]} />
        </SceneBlock>

        <SceneBlock name="chain2" from={S.chain2[0]} to={S.chain2[1]}>
          <div style={box(SAFE.top)}>
            <Card at={S.chain2[0]}>
              <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 12 }}>Gita 2.62-63 ka arth</div>
              <Line first at={S.chain2[0]}><Big>Krodh se moh</Big></Line>
              <Line at={t.at(69, 35.6)}><Big>Moh se smriti bhramit</Big></Line>
              <Line at={t.at(73, 37.6)}><Big>Phir buddhi ka naash</Big></Line>
              <Line at={t.at(77, 38.9)}><Big>Aur phir patan</Big></Line>
            </Card>
          </div>
        </SceneBlock>

        <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
          <ChainRow x={80} y={880} at={[0, 0, 0, 0, 0, 0, 0]} breakAt={t.at(89, 42.8)} />
          <div style={box(SAFE.top + 20)}>
            <Sticker text="Meri samajh mein" at={S.reflect[0]} rotate={-2} style={{ width: "fit-content" }} />
          </div>
          <div style={box(340)}>
            <Title text="Pehli kadi: baar baar dekhna." highlight="baar baar dekhna." at={t.at(83, 41.1)} size={92} showHandle={false} />
          </div>
          <div style={box(640)}>
            <Title text="Wahin ruk jao!" highlight="ruk jao!" at={t.at(89, 42.8)} size={120} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
          <div style={box(SAFE.top + 20)}>
            <EndCard keyword="RUK" lead="Us dost ko bhejo" sub="Vasudev Ki Gita follow karo" at={S.end[0]} />
          </div>
          <SendPlane at={S.end[0] + 6} />
        </SceneBlock>

        {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
        <SceneWipes cuts={[S.story[0], S.intro[0], S.reflect[0], S.end[0]]} soft={[S.shloka1[0], S.chain1[0]]} />
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} hideDevanagari perChunk={4} keywords={["scroll.", "gussa", "gussa.", "sorry", "Gita,", "krodh.", "patan.", "ruk", "bhejo", "follow"]} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
