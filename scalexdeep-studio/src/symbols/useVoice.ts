import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../timing";

/**
 * Voice level (0 silent .. 1 loud) for the current frame, used by the diya flame.
 * Reads public/reels/<id>/mouth.json when it has data, otherwise follows the caption words.
 */
export const useVoice = (levels: number[] | undefined, words: Word[]): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (levels && levels.length) return levels[Math.min(frame, levels.length - 1)] ?? 0;
  const t = frame / fps;
  const w = words.find((x) => t >= x.start && t <= x.end);
  return w ? 0.35 + 0.45 * Math.abs(Math.sin((t - w.start) * 18)) : 0;
};
