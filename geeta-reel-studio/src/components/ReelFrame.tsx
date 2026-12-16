import React from "react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import type { Brand } from "../brand";
import { BrandProvider, useBrand } from "../brand-context";
import { MUSIC } from "../music";
import { Mandala } from "../symbols/Mandala";
import { LayoutProbe } from "./probe";
import { SafeZones } from "./SafeZones";

/** Props every reel accepts. `npm run check` and the studio use the last two. */
export type ReelProps = {
  brand?: Brand;
  /** Show the diya whose flame follows the voice. */
  diya?: boolean;
  /** Draw the Instagram UI zones on top (checking only, never the final render). */
  debugSafeZones?: boolean;
  /** Log layout measurements for `npm run check`. */
  probe?: boolean;
};

const Inner: React.FC<{ audio?: string; debugSafeZones?: boolean; probe?: boolean; children: React.ReactNode }> = ({ audio, debugSafeZones, probe, children }) => {
  const b = useBrand();
  const { durationInFrames, fps } = useVideoConfig();
  const musicVolume = (f: number) => {
    if (!MUSIC) return 0;
    const fade = Math.max(1, MUSIC.fadeSec * fps);
    const edge = Math.min(1, Math.max(0, f / fade), Math.max(0, (durationInFrames - f) / fade));
    return (audio ? MUSIC.underVoice : MUSIC.alone) * edge;
  };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 62%, ${b.colors.bg2} 0%, ${b.colors.bg} 68%)` }}>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      {MUSIC ? <Audio src={staticFile(MUSIC.file)} loop loopVolumeCurveBehavior="extend" volume={musicVolume} /> : null}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Mandala color={b.colors.gold} />
      </AbsoluteFill>
      {children}
      {debugSafeZones ? <SafeZones /> : null}
      {probe ? <LayoutProbe /> : null}
    </AbsoluteFill>
  );
};

/** Wraps a reel: brand, sacred background, voice audio, debug overlay, probe. */
export const ReelFrame: React.FC<{ brand: Brand; audio?: string; debugSafeZones?: boolean; probe?: boolean; children: React.ReactNode }> = ({ brand, children, ...rest }) => (
  <BrandProvider brand={brand}>
    <Inner {...rest}>{children}</Inner>
  </BrandProvider>
);
