// Photo-animation reel, driven by data: projects/<id>/scenes.json + the reel's word timings.
// Every scene is a full-screen illustrated picture (npm run images) with a slow camera move (Ken Burns),
// a soft cross-fade into the next, a short title at the top, word-synced captions at the bottom,
// background music under the voice and sound effects on spoken words. Camera shake + flash on "hits".
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";
import { CAPTION_BOTTOM, SAFE, SAFE_BOX } from "../layout";
import { MUSIC_FILES, MUSIC_LEVEL, type MusicName } from "../music";
import { timing, type Word } from "../timing";
import { EndCard } from "./EndCard";
import { Karaoke } from "./Karaoke";
import { SceneBlock } from "./probe";
import { Sfx, type SfxName } from "./Sfx";
import { Sticker } from "./Sticker";
import { Title } from "./Title";

export type Motion = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "pan-up" | "pan-down";
export type PhotoScene = {
  name: string;
  /** Scene starts when this word (0 = first spoken word) starts. */
  fromWord: number;
  /** What to draw (used by npm run images). */
  image?: string;
  cast?: string[];
  motion?: Motion;
  title?: string;
  highlight?: string;
  /** Word the title pops in on (default: the scene start). */
  titleWord?: number;
  sticker?: { text: string; word: number; side?: "left" | "right" };
  sfx?: { name: SfxName; word: number; volume?: number }[];
  /** Words that hit hard: camera shake + flash. */
  hits?: number[];
  /** CTA end card instead of a title. */
  end?: { keyword: string; lead?: string; sub?: string };
};
export type PhotoSpec = { music?: MusicName | null; keywords?: string[]; scenes: PhotoScene[] };

const FADE = 9;

const Camera: React.FC<{ src: string; motion: Motion; len: number; fadeIn: boolean }> = ({ src, motion, len, fadeIn }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = p * p * (3 - 2 * p) * 0.6 + p * 0.4;
  const z = motion === "zoom-out" ? 1.18 - 0.16 * ease : motion === "zoom-in" ? 1.02 + 0.16 * ease : 1.14;
  const dx = motion === "pan-left" ? 50 - 100 * ease : motion === "pan-right" ? -50 + 100 * ease : 0;
  const dy = motion === "pan-up" ? 60 - 120 * ease : motion === "pan-down" ? -60 + 120 * ease : 0;
  // A slight breathing so even a held frame never looks frozen.
  const breath = 1 + 0.006 * Math.sin(f / 11);
  const opacity = fadeIn ? interpolate(f, [0, FADE], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return (
    <AbsoluteFill data-kind="picture" style={{ opacity, overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${dx}px, ${dy}px) scale(${z * breath})` }} />
    </AbsoluteFill>
  );
};

export const PhotoReel: React.FC<{ id: string; spec: PhotoSpec; words: Word[]; probe?: boolean }> = ({ id, spec, words, probe }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const t = timing(words);
  const at = (w: number) => t.at(Math.max(0, Math.min(words.length - 1, w)));
  const starts = spec.scenes.map((s, i) => (i === 0 ? 0 : at(s.fromWord)));
  const ends = starts.map((_, i) => (i + 1 < starts.length ? starts[i + 1] : durationInFrames));

  // Shake + flash on hit words
  const hits = spec.scenes.flatMap((s) => (s.hits || []).map(at));
  let amp = 0;
  for (const h of hits) { const d = frame - h; if (d >= 0 && d < 12) amp = Math.max(amp, 1 - d / 12); }
  const shake = probe ? {} : { transform: `translate(${(Math.sin(frame * 2.3) * 14 * amp).toFixed(1)}px, ${(Math.cos(frame * 3.1) * 9 * amp).toFixed(1)}px)` };

  const music = spec.music === undefined ? "playful" : spec.music;
  const musicVolume = (f: number) => {
    const fade = MUSIC_LEVEL.fadeSec * fps;
    return MUSIC_LEVEL.underVoice * Math.min(1, f / fade, Math.max(0, (durationInFrames - f) / fade));
  };

  return (
    <AbsoluteFill>
      {music ? <Audio src={staticFile(MUSIC_FILES[music])} loop loopVolumeCurveBehavior="extend" volume={musicVolume} /> : null}
      {spec.scenes.flatMap((s) => (s.sfx || []).map((x, k) => <Sfx key={`${s.name}-${k}`} name={x.name} at={at(x.word)} volume={x.volume} />))}

      {/* Pictures, each overlapping the next by a short cross-fade */}
      <AbsoluteFill style={shake}>
        {spec.scenes.map((s, i) => (
          <Sequence key={s.name} from={starts[i]} durationInFrames={Math.max(1, ends[i] - starts[i] + (i + 1 < spec.scenes.length ? FADE : 0))} layout="none">
            <Camera src={`reels/${id}/img/${s.name}.png`} motion={s.motion || (i % 2 ? "zoom-out" : "zoom-in")} len={ends[i] - starts[i] + FADE} fadeIn={i > 0} />
          </Sequence>
        ))}
      </AbsoluteFill>

      {/* Readability: dark gradient at the top (titles) and bottom (captions) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 62%, rgba(0,0,0,.7) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: probe ? 0 : amp * amp * 0.35 }} />

      {spec.scenes.map((s, i) => (
        <SceneBlock key={s.name} name={s.name} from={starts[i]} to={ends[i]}>
          {s.end ? (
            <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top: 520 }}>
              <EndCard keyword={s.end.keyword} lead={s.end.lead} sub={s.end.sub} at={starts[i]} />
            </div>
          ) : s.title ? (
            <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, top: SAFE.top + 30 }}>
              <Title text={s.title} highlight={s.highlight} at={s.titleWord !== undefined ? at(s.titleWord) : starts[i]} size={s.title.length > 18 ? 84 : 104} showHandle={i === 0} />
            </div>
          ) : null}
          {s.sticker ? (
            <Sticker text={s.sticker.text} at={at(s.sticker.word)} rotate={s.sticker.side === "left" ? -7 : 7} style={{ position: "absolute", top: 1040, ...(s.sticker.side === "left" ? { left: SAFE_BOX.x + 20 } : { right: 1080 - SAFE_BOX.x - SAFE_BOX.width + 20 }) }} />
          ) : null}
        </SceneBlock>
      ))}

      <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
        <Karaoke words={words} perChunk={4} keywords={spec.keywords || []} />
      </div>
      <span style={{ display: "none" }}>{b.handle}</span>
    </AbsoluteFill>
  );
};
