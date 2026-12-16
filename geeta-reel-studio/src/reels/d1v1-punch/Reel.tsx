// Day 1 · Verse 1, punch edit sample: the approved d1v1 words, tightened by tools/tighten-voice.mjs.
// Every beat, cut and sound uses a word index from captions.words.json.
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand as myBrand } from "../../brand";
import { ReelFrame, SceneBlock, SeriesTag, Sfx, Sticker, useImpact, type ReelProps } from "../../components";
import { DIYA_BOX, SAFE } from "../../layout";
import { box, MotionBackdrop, RefreshRing, SendPlane, StepsClimb } from "../../motion";
import { BigIcon, Counter, PunchBeat, ShlokaBig, type Beat } from "../../motion/Punch";
import { Diya } from "../../symbols/Diya";
import { useVoice } from "../../symbols/useVoice";
import { timing } from "../../timing";
import voiceLevels from "../../../public/reels/d1v1-punch/mouth.json";
import words from "../../../public/reels/d1v1-punch/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/d1v1-punch/vo.wav";
export const durationInFrames = t.duration(0.8, 40);

const SHLOKA_FROM = t.at(41);
const SHLOKA_TO = t.at(49);

const BEATS: Beat[] = [
  { from: 0, to: 3, tone: "ink", hot: ["refresh"], max: 170 },
  { from: 3, to: 8, tone: "red", show: { 3: <Counter to={40} at={t.at(3)} /> }, hot: ["chaalees"], max: 170, art: <RefreshRing at={t.at(3)} size={300} /> },
  { from: 8, to: 14, tone: "saffron", hot: ["number"], max: 150 },
  { from: 14, to: 17, tone: "parchment", hot: ["mail"], art: <BigIcon icon="mail" at={t.at(14)} /> },
  { from: 17, to: 19, tone: "gold", hot: ["reply"], art: <BigIcon icon="reply" at={t.at(17)} /> },
  { from: 19, to: 22, tone: "saffron", hot: ["views"], art: <BigIcon icon="eye" at={t.at(19)} /> },
  { from: 22, to: 27, tone: "ink", hot: ["check"], max: 170 },
  { from: 27, to: 32, tone: "red", hot: ["kaam", "nahi"], max: 200 },
  { from: 32, to: 37, tone: "ink", hot: ["saintalees"], max: 130 },
  { from: 37, to: 41, tone: "ink", hot: ["shri", "krishna"], max: 150 },
  { from: 49, to: 54, tone: "parchment", hot: ["karm"], max: 170 },
  { from: 54, to: 58, tone: "ink", hot: ["kabhi", "nahi"], max: 180 },
  { from: 58, to: 64, tone: "gold", hot: ["kaaran"], max: 150 },
  { from: 64, to: 69, tone: "parchment", hot: ["chhodna"], max: 170 },
  { from: 69, to: 72, tone: "ink", hot: ["samajh"], max: 170 },
  { from: 72, to: 78, tone: "ink", hot: ["nahi"], max: 150 },
  { from: 78, to: 81, tone: "gold", hot: ["agla"], max: 210, art: <StepsClimb at={t.at(78)} size={300} /> },
  { from: 81, to: 84, tone: "saffron", hot: ["phone"], max: 210 },
  { from: 84, to: 87, tone: "parchment", hot: ["kaam"], max: 210 },
  { from: 87, to: 91, tone: "red", hot: ["dost"], max: 190 },
  { from: 91, to: 98, tone: "ink", hot: ["refresh"], max: 150 },
  { from: 98, to: 102, tone: "gold", hot: ["karm"], max: 190 },
  { from: 102, to: 107, tone: "saffron", hot: ["follow"], max: 170 },
];

const beatFrames = (i: number): [number, number] => {
  const from = i === 0 ? 0 : t.at(BEATS[i].from);
  const next = BEATS[i + 1];
  const to = BEATS[i].to === 41 ? SHLOKA_FROM : next ? t.at(next.from) : durationInFrames;
  return [from, to];
};

const HARD_CUTS = [3, 27, 81, 87].map((n) => t.at(n));
const REFLECT_FROM = t.at(69);
const REFLECT_TO = t.at(87);

const SoundEffects: React.FC = () => (
  <>
    <Sfx name="boom" at={0} />
    {BEATS.map((beat, i) => {
      const at = beatFrames(i)[0];
      if (i === 0 || (beat.from >= 32 && beat.from < 41)) return null;
      return (
        <React.Fragment key={beat.from}>
          <Sfx name="whoosh" at={at} volume={0.28} />
          <Sfx name="dhol" at={at} volume={0.5} />
        </React.Fragment>
      );
    })}
    {[0, 2, 4, 6, 8, 10].map((n) => <Sfx key={n} name="tick" at={t.at(3) + n} volume={0.4} />)}
    {HARD_CUTS.map((at) => <Sfx key={at} name="boom" at={at} volume={0.7} />)}
    <Sfx name="whoosh" at={t.at(32)} volume={0.3} />
    <Sfx name="riser" at={Math.max(0, t.at(37) - 12)} volume={0.35} />
    <Sfx name="shankh" at={t.at(37)} volume={0.28} />
  </>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, diya = true, debugSafeZones, probe }) => {
  const voice = useVoice(voiceLevels, words);
  const impact = useImpact(HARD_CUTS, { off: Boolean(probe), power: 24 });
  return (
    <ReelFrame brand={brand} audio={words.length ? AUDIO : undefined} debugSafeZones={debugSafeZones} probe={probe}>
      <SoundEffects />
      <SceneBlock name="shloka" from={SHLOKA_FROM} to={SHLOKA_TO}>
        <MotionBackdrop calm={[[SHLOKA_FROM, SHLOKA_TO]]} />
        <div style={box(SAFE.top + 40)}>
          <ShlokaBig id="2.47" at={SHLOKA_FROM} lineAt={t.at(45)} />
        </div>
        {diya ? <Diya voice={voice} size={DIYA_BOX.size} style={{ position: "absolute", left: DIYA_BOX.x, top: DIYA_BOX.y }} /> : null}
      </SceneBlock>
      <div style={{ position: "absolute", inset: 0, ...impact.style }}>
        {BEATS.map((beat, i) => {
          const [from, to] = beatFrames(i);
          return <PunchBeat key={beat.from} beat={beat} words={words} from={from} to={to} first={i === 0} still={Boolean(probe)} />;
        })}
        <SceneBlock name="tag" from={0} to={t.at(14)}>
          <div style={box(SAFE.top)}>
            <div style={{ width: "fit-content", background: brand.colors.bg, borderRadius: brand.radius, padding: "8px 18px 8px 8px" }}>
              <SeriesTag label="Day 1 · Verse 1" reference="Gita 2.47" at={-10} />
            </div>
          </div>
        </SceneBlock>
        <SceneBlock name="ours" from={REFLECT_FROM} to={REFLECT_TO}>
          <div style={box(SAFE.top)}>
            <Sticker text="Meri samajh mein" at={REFLECT_FROM} rotate={-2} style={{ width: "fit-content" }} />
          </div>
        </SceneBlock>
        <SceneBlock name="send" from={t.at(87)} to={t.at(98)}>
          <SendPlane at={t.at(87) + 4} from={[40, 1500]} to={[1040, 1290]} lift={90} />
        </SceneBlock>
      </div>
      <AbsoluteFill style={{ background: brand.colors.gold, opacity: impact.flash, pointerEvents: "none" }} />
    </ReelFrame>
  );
};
