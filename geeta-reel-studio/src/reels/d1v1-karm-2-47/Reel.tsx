// Day 1 · Verse 1: Gita 2.47. Every cut, hit and sound uses a word index from captions.txt.
// Word 41's start was corrected from the audio (15.54 s), so re-check it after any re-sync.
//  0 Result  3 chaalees  8 Jaise  14 Placement  17 Uska  19 Reel  27 Bas  32 Gita  37 Shri
// 41 shloka line 1  45 shloka line 2  49 Adhikaar  54 phal  58 Phal  64 Aur  69 Meri  72 result  78 Agla  81 Toh
// 87 Us  98 Comment  102 Vasudev
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../../brand";
import { BigNumber, Card, EndCard, Karaoke, Line, ReelFrame, SceneBlock, SeriesTag, Sfx, ShlokaCard, Sticker, Title, useImpact, type ReelProps } from "../../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { Feather, Marked, MotionBackdrop, NotifyRow, RayBurst, RefreshRing, SceneWipes, SendPlane, StepsClimb } from "../../motion";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d1v1-karm-2-47/mouth.json";
import words from "../../../public/reels/d1v1-karm-2-47/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d1v1-karm-2-47/vo.wav";
export const durationInFrames = t.duration(0.8, 45);

const S = {
  hook: [0, t.at(14, 4.7)],
  check: [t.at(14, 4.7), t.at(32, 10.9)],
  intro: [t.at(32, 10.9), t.at(41, 15.5)],
  shloka: [t.at(41, 15.5), t.at(49, 22.2)], // Recited. No effects here, only the flute.
  meaning: [t.at(49, 22.2), t.at(69, 29.8)],
  reflect: [t.at(69, 29.8), t.at(87, 36.6)],
  end: [t.at(87, 36.6), t.duration(0.8, 45)],
} as const;

const HITS = [t.at(3, 1.6), t.at(27, 9.6), t.at(64, 27.8), t.at(81, 34.2), t.at(87, 36.6)];

const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 68 }}>{children}</span>;
const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={0} />
    <Sfx name="clang" at={t.at(3, 1.6)} />
    <Sfx name="whoosh" at={t.at(14, 4.7)} />
    <Sfx name="dhol" at={t.at(14, 4.7)} />
    <Sfx name="dhol" at={t.at(17, 6)} />
    <Sfx name="dhol" at={t.at(19, 7.1)} />
    <Sfx name="boom" at={t.at(27, 9.6)} />
    <Sfx name="whoosh" at={t.at(32, 10.9)} />
    <Sfx name="shankh" at={t.at(32, 10.9)} volume={0.3} />
    <Sfx name="whoosh" at={t.at(49, 22.2)} />
    <Sfx name="dhol" at={t.at(54, 24.2)} />
    <Sfx name="clang" at={t.at(64, 27.8)} volume={0.4} />
    <Sfx name="whoosh" at={t.at(69, 29.8)} />
    <Sfx name="dhol" at={t.at(78, 33.1)} />
    <Sfx name="boom" at={t.at(81, 34.2)} volume={0.7} />
    <Sfx name="whoosh" at={t.at(87, 36.6)} />
    <Sfx name="clang" at={t.at(98, 39.2)} volume={0.5} />
    <Sfx name="dhol" at={t.at(102, 41.1)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  const impact = useImpact(HITS, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? AUDIO : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      <SoundEffects />
      <MotionBackdrop calm={[S.shloka]} />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
          <div style={box(SAFE.top)}>
            <SeriesTag label="Day 1 · Verse 1" reference="Gita 2.47" at={-10} />
          </div>
          <div style={box(SAFE.top + 90)}>
            <Title text="Result ka refresh" highlight="refresh" at={-10} size={100} />
          </div>
          <div style={box(530)}>
            <BigNumber to={40} at={t.at(3, 1.6)} label="baar" size={210} />
          </div>
          <RefreshRing at={t.at(3, 1.6)} size={210} style={{ position: "absolute", left: 650, top: 520 }} />
          <div style={box(790)}>
            <Title text="Jaise number badal jayega!" at={t.at(8, 2.8)} size={76} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="check" from={S.check[0]} to={S.check[1]}>
          <div style={box(SAFE.top + 40)}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <NotifyRow icon="mail" at={S.check[0]}>Placement ka mail</NotifyRow>
              <NotifyRow icon="reply" at={t.at(17, 6)}>Uska reply</NotifyRow>
              <NotifyRow icon="eye" at={t.at(19, 7.1)}>Reel ke views</NotifyRow>
            </div>
          </div>
          <div style={box(735)}>
            <Title text="Bas kaam nahi ho raha!" highlight="kaam" at={t.at(27, 9.6)} size={100} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="intro" from={S.intro[0]} to={S.intro[1]}>
          <RayBurst at={S.intro[0]} x={480} y={410} />
          <Feather at={S.intro[0] + 6} x={700} y={730} size={210} rotate={12} />
          <div style={box(SAFE.top + 100)}>
            <Title text="Gita 2.47" highlight="2.47" at={S.intro[0]} size={170} showHandle={false} />
          </div>
          <div style={box(620)}>
            <Title text="Shri Krishna kehte hain" highlight="Shri Krishna" at={t.at(37, 14)} size={84} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
          <div style={box(SAFE_BOX.y + 20)}>
            <ShlokaCard id="2.47" at={S.shloka[0]} lineAt={[t.at(45, 18.7)]} />
          </div>
        </SceneBlock>

        <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
          <div style={box(SAFE.top + 40)}>
            <Card at={S.meaning[0]}>
              <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 2.47 ka arth</div>
              <Marked kind="tick" first at={S.meaning[0]}>Adhikaar sirf karm par</Marked>
              <Marked kind="cross" at={t.at(54, 24.2)}>Phal par kabhi nahi</Marked>
              <Marked kind="cross" at={t.at(58, 25.3)}>Phal ko kaaran mat banao</Marked>
              <Marked kind="cross" at={t.at(64, 27.8)}>Karm chhodna bhi mat!</Marked>
            </Card>
          </div>
        </SceneBlock>

        <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
          <div style={box(SAFE.top + 20)}>
            <Sticker text="Meri samajh mein" at={S.reflect[0]} rotate={-2} style={{ width: "fit-content" }} />
          </div>
          <div style={box(340)}>
            <Title text="Result tumhare haath mein nahi." at={t.at(72, 31)} size={84} showHandle={false} />
          </div>
          <div style={box(560)}>
            <Title text="Agla step hai." highlight="Agla step" at={t.at(78, 33.1)} size={110} showHandle={false} />
          </div>
          <StepsClimb at={t.at(78, 33.1)} size={170} style={{ position: "absolute", left: 790, top: 540 }} />
          <div style={box(740)}>
            <Title text="Phone rakho. Kaam uthao!" highlight="Phone rakho." at={t.at(81, 34.2)} size={76} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
          <div style={box(SAFE.top + 20)}>
            <EndCard keyword="KARM" lead="Us dost ko bhejo" sub="Vasudev Ki Gita follow karo" at={S.end[0]} />
          </div>
          <SendPlane at={S.end[0] + 6} />
        </SceneBlock>

        {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
        <SceneWipes cuts={[S.check[0], S.intro[0], S.reflect[0], S.end[0]]} soft={[S.shloka[0], S.meaning[0]]} />
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} hideDevanagari perChunk={4} keywords={["refresh", "kaam", "Gita,", "karm", "phal", "result", "Agla", "phone", "bhejo", "follow"]} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
