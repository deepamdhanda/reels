// Day 1 · Verse 3: Gita 6.5. Every cut, hit and sound uses a word index from captions.txt.
// Word 39 and 40's times were corrected from the audio (15.0 s and 16.5 s), so re-check them after any re-sync.
//  0 Tumhara  6 Comment  9 Tum  11 Mujhse  14 Sab  18 Main  22 Yeh  26 Kisi  30 Gita  35 Shri
// 39 shloka line 1  41 shloka line 2  45 Apne  51 Khud  56 Tum  61 Aur  66 Meri  69 khud  74 jaise
// 80 Aur  94 Madad  99 Us  110 Comment  114 Vasudev
// The help scene (words 80-98) stays calm on purpose: no shake, flash or hard hits.
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../../brand";
import { Card, EndCard, Karaoke, Line, ReelFrame, SceneBlock, SeriesTag, Sfx, ShlokaCard, Sticker, Title, useImpact, type ReelProps } from "../../components";
import { CAPTION_BOTTOM, DIYA_BOX, SAFE, SAFE_BOX } from "../../layout";
import { Feather, HeartBeat, Marked, MotionBackdrop, NotifyRow, RayBurst, SceneWipes, SendPlane } from "../../motion";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d1v3-khud-6-5/mouth.json";
import words from "../../../public/reels/d1v3-khud-6-5/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d1v3-khud-6-5/vo.wav";
export const durationInFrames = t.duration(0.8, 48);

const S = {
  hook: [0, t.at(11, 4.9)],
  voices: [t.at(11, 4.9), t.at(30, 10.8)],
  intro: [t.at(30, 10.8), t.at(39, 15)],
  shloka: [t.at(39, 15), t.at(45, 22)], // Recited. No effects here, only the flute.
  meaning: [t.at(45, 22), t.at(66, 28.6)],
  reflect: [t.at(66, 28.6), t.at(80, 32.2)],
  help: [t.at(80, 32.2), t.at(99, 38.5)], // Calm scene.
  end: [t.at(99, 38.5), t.duration(0.8, 48)],
} as const;

const HITS = [t.at(9, 4.4), t.at(22, 8.7), t.at(61, 27.1), t.at(99, 38.5)];

const Big: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 68 }}>{children}</span>;
const box = (top: number): React.CSSProperties => ({ position: "absolute", left: SAFE_BOX.x, top, width: SAFE_BOX.width });

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={0} />
    <Sfx name="tick" at={t.at(6, 2.8)} />
    <Sfx name="clang" at={t.at(9, 4.4)} />
    <Sfx name="boom" at={t.at(9, 4.4)} volume={0.7} />
    <Sfx name="dhol" at={t.at(14, 6.3)} />
    <Sfx name="dhol" at={t.at(18, 7.5)} />
    <Sfx name="boom" at={t.at(22, 8.7)} volume={0.7} />
    <Sfx name="whoosh" at={t.at(30, 10.8)} />
    <Sfx name="shankh" at={t.at(30, 10.8)} volume={0.3} />
    <Sfx name="whoosh" at={t.at(45, 22)} />
    <Sfx name="dhol" at={t.at(56, 25.3)} />
    <Sfx name="clang" at={t.at(61, 27.1)} volume={0.4} />
    <Sfx name="whoosh" at={t.at(66, 28.6)} />
    <Sfx name="whoosh" at={t.at(99, 38.5)} />
    <Sfx name="dhol" at={t.at(110, 42)} />
    <Sfx name="dhol" at={t.at(114, 43.8)} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  const impact = useImpact(HITS, { off: Boolean(probe) });
  return (
    <ReelFrame brand={brand} audio={words.length ? AUDIO : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      <SoundEffects />
      <MotionBackdrop calm={[S.shloka, S.help]} />
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
          <div style={box(SAFE.top)}>
            <SeriesTag label="Day 1 · Verse 3" reference="Gita 6.5" at={-10} />
          </div>
          <div style={box(SAFE.top + 90)}>
            <Title text="Tumhara sabse bada hater?" highlight="hater?" at={-24} size={92} />
          </div>
          <div style={box(590)}>
            <Title text="Comment section nahi." at={t.at(6, 2.8)} size={68} showHandle={false} />
          </div>
          <div style={box(690)}>
            <Title text="Tum khud!" highlight="Tum khud!" at={t.at(9, 4.4) - 12} size={170} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="voices" from={S.voices[0]} to={S.voices[1]}>
          <div style={box(SAFE.top + 40)}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <NotifyRow icon="cloud" at={S.voices[0]}>Mujhse nahi hoga</NotifyRow>
              <NotifyRow icon="cloud" at={t.at(14, 6.3)}>Sab aage nikal gaye</NotifyRow>
              <NotifyRow icon="cloud" at={t.at(18, 7.5)}>Main hi aisa kyun</NotifyRow>
            </div>
          </div>
          <div style={box(735)}>
            <Title text="Kisne bola? Kisi aur ne nahi." highlight="Kisne bola?" at={t.at(22, 8.7)} size={88} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="intro" from={S.intro[0]} to={S.intro[1]}>
          <RayBurst at={S.intro[0]} x={480} y={410} />
          <Feather at={S.intro[0] + 6} x={700} y={730} size={210} rotate={12} />
          <div style={box(SAFE.top + 100)}>
            <Title text="Gita 6.5" highlight="6.5" at={S.intro[0]} size={170} showHandle={false} />
          </div>
          <div style={box(620)}>
            <Title text="Shri Krishna kehte hain" highlight="Shri Krishna" at={t.at(35, 13.5)} size={84} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="shloka" from={S.shloka[0]} to={S.shloka[1]}>
          <div style={box(SAFE_BOX.y + 20)}>
            <ShlokaCard id="6.5" at={S.shloka[0]} lineAt={[t.at(41, 18.4)]} />
          </div>
        </SceneBlock>

        <SceneBlock name="meaning" from={S.meaning[0]} to={S.meaning[1]}>
          <div style={box(SAFE.top + 40)}>
            <Card at={S.meaning[0]}>
              <div style={{ fontSize: 38, fontWeight: 700, opacity: 0.7, marginBottom: 20 }}>Gita 6.5 ka arth</div>
              <Marked kind="tick" first at={S.meaning[0]}>Khud ko upar uthao</Marked>
              <Marked kind="cross" at={t.at(51, 24.2)}>Khud ko girne mat do</Marked>
              <Marked kind="dot" at={t.at(56, 25.3)}>Tum hi apne mitra</Marked>
              <Marked kind="dot" at={t.at(61, 27.1)}>Tum hi apne shatru</Marked>
            </Card>
          </div>
        </SceneBlock>

        <SceneBlock name="reflect" from={S.reflect[0]} to={S.reflect[1]}>
          <div style={box(SAFE.top + 20)}>
            <Sticker text="Meri samajh mein" at={S.reflect[0]} rotate={-2} style={{ width: "fit-content" }} />
          </div>
          <div style={box(360)}>
            <Title text="Khud se waise baat karo" at={t.at(69, 29.6)} size={92} showHandle={false} />
          </div>
          <div style={box(600)}>
            <Title text="jaise best friend se." highlight="best friend" at={t.at(74, 30.8)} size={92} showHandle={false} />
          </div>
          <HeartBeat at={t.at(74, 30.8)} x={410} y={810} size={180} />
        </SceneBlock>

        <SceneBlock name="help" from={S.help[0]} to={S.help[1]}>
          <div style={box(SAFE.top + 40)}>
            <Card at={S.help[0]}>
              <Line first at={S.help[0]}><Big>Andar bahut bhaari lage?</Big></Line>
              <Line at={t.at(85, 34.2)}><Big>Kisi apne se baat karo</Big></Line>
              <Line at={t.at(89, 35.3)}><Big>Ya professional se</Big></Line>
            </Card>
          </div>
          <div style={box(745)}>
            <Title text="Madad maangna kamzori nahi hai." highlight="Madad" at={t.at(94, 37.1)} size={72} showHandle={false} />
          </div>
        </SceneBlock>

        <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
          <div style={box(SAFE.top + 20)}>
            <EndCard keyword="MITRA" lead="Us dost ko bhejo" sub="Vasudev Ki Gita follow karo" at={S.end[0]} />
          </div>
          <SendPlane at={S.end[0] + 6} />
        </SceneBlock>

        {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
        <SceneWipes cuts={[S.voices[0], S.intro[0], S.reflect[0], S.end[0]]} soft={[S.shloka[0], S.meaning[0], S.help[0]]} />
        <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
          <Karaoke words={words} hideDevanagari perChunk={4} keywords={["hater", "khud!", "Gita,", "mitra", "shatru.", "Madad", "bhejo", "follow"]} />
        </div>
      </div>
      <AbsoluteFill style={{ background: brand.colors.accent2, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
