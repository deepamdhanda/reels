// Cartoon characters for story and puzzle reels. Original flat SVG drawings, made in code.
// Reverence: these are human characters of the Mahabharata only. Never draw Shri Krishna (or any
// deity) as a cartoon character, and never make a deity talk. Use a symbol (feather, conch, chariot) instead.
//
// Every character breathes and blinks on its own. Optional cues are absolute frames:
//   at      entrance (rises in)
//   talk    frame ranges where the mouth moves
//   raiseAt the right hand lifts (asking, pointing)
//   glowAt  the eyes glow (Sanjay's divya drishti)
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useBrand } from "../brand-context";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Colours that are not part of a page brand: skin, hair and cloth. */
export const CAST = {
  skin: "#D39A6A",
  skinShade: "#B07850",
  line: "#2A1408",
  white: "#F6F0E6",
  grey: "#D9D2C6",
  hair: "#24160F",
  arjunRobe: "#2F5DA0",
  skinDeep: "#7B4A2C",
  skinDeepShade: "#5C3520",
  wood: "#7A4A22",
  suit: "#7B4FD0",
};

export type Who = "dhritarashtra" | "sanjay" | "arjun" | "gyaanu" | "kushking" | "host" | "cleopatra" | "behen";

type Props = {
  who: Who;
  /** Height in px. Width is 0.62 of it. */
  size?: number;
  at?: number;
  talk?: readonly (readonly [number, number])[];
  raiseAt?: number;
  glowAt?: number;
  /** Mirror the drawing so the character faces the other way. */
  flip?: boolean;
  /** Grey hair and a walking stick (gyaanu also gets a white moustache, behen a bun instead of pigtails). */
  old?: boolean;
  style?: React.CSSProperties;
};

const W = 200;
const H = 330;

export const Person: React.FC<Props> = ({ who, size = 460, at = -30, talk = [], raiseAt, glowAt, flip, old, style }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 120 } });
  const breathe = 1 + 0.012 * Math.sin(frame / 11 + (who === "sanjay" ? 1.5 : who === "arjun" ? 3 : 0));
  const sway = Math.sin(frame / 23 + (who === "arjun" ? 2 : 0)) * 1.2;

  const talking = talk.some(([a, z]) => frame >= a && frame < z);
  const mouthOpen = talking ? 1.5 + 4.5 * Math.abs(Math.sin(frame * 0.9)) : 1.4;
  const blinkPhase = (frame + (who === "arjun" ? 40 : 0)) % 96;
  const eyeOpen = blinkPhase < 4 ? 0.1 : 1;
  const raise = raiseAt === undefined ? 0 : spring({ frame: frame - raiseAt, fps, config: { damping: 12, stiffness: 140 } });
  const glow = glowAt === undefined ? 0 : interpolate(frame - glowAt, [0, 10], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(frame / 4));
  const headTilt = talking ? Math.sin(frame / 5) * 2 : sway;

  const robe = who === "dhritarashtra" ? b.colors.accent2 : who === "sanjay" ? b.colors.surface : who === "gyaanu" ? b.colors.accent2 : who === "kushking" ? CAST.white : who === "host" ? CAST.suit : who === "cleopatra" ? CAST.white : who === "behen" ? b.colors.accent : CAST.arjunRobe;
  const skin = who === "kushking" ? CAST.skinDeep : CAST.skin;
  const shade = who === "kushking" ? CAST.skinDeepShade : CAST.skinShade;
  const trim = b.colors.gold;
  const hair = old ? CAST.grey : CAST.hair;
  const width = size * (W / H);

  // Right arm (viewer's right) rises from hanging (0) to asking (-125 degrees).
  const rightArm = -125 * raise;
  const leftArm = who === "arjun" ? 18 : 4;

  return (
    <div style={{ width, height: size, opacity: interpolate(frame - at, [0, 6], [0, 1], clamp), transform: `translateY(${(1 - enter) * 80}px)`, ...style }}>
      <svg width={width} height={size} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", transform: `${flip ? "scaleX(-1) " : ""}scaleY(${breathe})`, transformOrigin: "50% 100%" }}>
        {/* soft floor shadow */}
        <ellipse cx={100} cy={324} rx={62} ry={8} fill="#000" opacity={0.25} />

        {/* Arjun: quiver and long hair behind the body */}
        {who === "arjun" ? (
          <>
            <rect x={122} y={120} width={16} height={86} rx={6} fill={CAST.wood} transform="rotate(18 130 160)" />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${128 + i * 6} 118 l-6 -18 l12 0 Z`} fill={b.colors.gold} transform="rotate(18 130 160)" />
            ))}
            <path d="M66 86 Q60 150 76 168 L124 168 Q140 150 134 86 Z" fill={CAST.hair} />
          </>
        ) : null}

        {/* Cleopatra: straight black hair falling to the shoulders, behind the head */}
        {who === "cleopatra" ? <path d="M62 70 Q60 140 70 150 L130 150 Q140 140 138 70 Z" fill={CAST.hair} /> : null}

        {/* left arm (behind the body) */}
        <g transform={`rotate(${leftArm} 72 158)`}>
          <rect x={60} y={150} width={24} height={98} rx={12} fill={robe} stroke={CAST.line} strokeOpacity={0.15} strokeWidth={2} />
          <circle cx={72} cy={252} r={12} fill={skin} />
        </g>
        {who === "arjun" ? (
          // The bow, held in the left hand.
          <g transform={`rotate(${leftArm} 72 158)`}>
            <path d="M66 170 Q24 252 66 334" fill="none" stroke={CAST.wood} strokeWidth={9} strokeLinecap="round" />
            <line x1={66} y1={170} x2={66} y2={334} stroke={CAST.white} strokeWidth={2} opacity={0.8} />
          </g>
        ) : null}

        {/* robe */}
        <path d="M62 150 Q100 138 138 150 L152 322 Q100 332 48 322 Z" fill={robe} />
        <path d="M100 152 L100 326" stroke={trim} strokeWidth={5} />
        <path d="M50 316 Q100 326 150 316" fill="none" stroke={trim} strokeWidth={6} />
        {who === "arjun" ? <path d="M70 150 Q100 140 130 150 L126 214 Q100 224 74 214 Z" fill={b.colors.gold} stroke={CAST.line} strokeOpacity={0.25} strokeWidth={2} /> : null}
        {who === "sanjay" ? <path d="M64 152 L132 250" stroke={b.colors.accent} strokeWidth={10} /> : null}
        {who === "gyaanu" ? <path d="M106 176 L88 214 L102 214 L92 248 L118 204 L104 204 L114 176 Z" fill={b.colors.gold} /> : null}
        {who === "behen" ? (
          <g fill={b.colors.gold}>
            <circle cx={80} cy={210} r={7} />
            <circle cx={118} cy={240} r={7} />
            <circle cx={84} cy={280} r={7} />
            <circle cx={122} cy={292} r={7} />
          </g>
        ) : null}
        {who === "kushking" ? <path d="M70 150 Q100 196 130 150 Q100 176 70 150 Z" fill={b.colors.gold} /> : null}
        {who === "kushking" ? <path d="M60 230 L140 230" stroke={b.colors.gold} strokeWidth={8} /> : null}
        {who === "cleopatra" ? (
          // broad beaded collar and a belt sash
          <>
            <path d="M64 150 Q100 214 136 150 Q100 170 64 150 Z" fill={b.colors.gold} stroke={CAST.line} strokeOpacity={0.25} strokeWidth={2} />
            <path d="M72 162 Q100 200 128 162" fill="none" stroke={b.colors.accent} strokeWidth={4} />
            <path d="M78 172 Q100 194 122 172" fill="none" stroke={CAST.arjunRobe} strokeWidth={4} />
            <path d="M58 236 L142 236" stroke={b.colors.gold} strokeWidth={7} />
          </>
        ) : null}

        {/* walking stick, held in front at the left hand */}
        {old ? <path d="M70 246 L34 326 M70 246 Q62 232 76 230" fill="none" stroke={CAST.wood} strokeWidth={9} strokeLinecap="round" /> : null}

        {/* neck */}
        <rect x={89} y={118} width={22} height={34} rx={6} fill={shade} />
        <path d="M76 148 Q100 174 124 148" fill="none" stroke={trim} strokeWidth={6} strokeLinecap="round" />
        {who === "host" ? (
          // game-show host: white shirt front and a bow tie
          <>
            <path d="M86 154 L100 200 L114 154 Z" fill={CAST.white} />
            <path d="M82 152 L100 162 L82 172 Z M118 152 L100 162 L118 172 Z" fill={b.colors.accent} />
            <circle cx={100} cy={162} r={5} fill={b.colors.accent} />
          </>
        ) : null}

        {/* head */}
        <g transform={`rotate(${headTilt} 100 120)`}>
          <ellipse cx={67} cy={96} rx={6} ry={9} fill={shade} />
          <ellipse cx={133} cy={96} rx={6} ry={9} fill={shade} />
          <ellipse cx={100} cy={92} rx={33} ry={37} fill={skin} />

          {who === "dhritarashtra" ? (
            <>
              {/* white hair, beard and moustache; eyes always closed */}
              <path d="M67 82 Q64 120 72 128 L72 92 Z M133 82 Q136 120 128 128 L128 92 Z" fill={CAST.grey} />
              <path d="M70 104 Q72 150 100 156 Q128 150 130 104 Q120 132 100 132 Q80 132 70 104 Z" fill={CAST.white} />
              <path d="M84 113 Q100 106 116 113 Q100 118 84 113 Z" fill={CAST.white} />
              <path d="M82 90 Q89 96 96 90 M104 90 Q111 96 118 90" fill="none" stroke={CAST.line} strokeWidth={3} strokeLinecap="round" />
              <path d="M80 80 L95 82 M105 82 L120 80" stroke={CAST.grey} strokeWidth={4} strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* open eyes that blink */}
              <g transform={`translate(0 ${92 * (1 - eyeOpen)}) scale(1 ${eyeOpen})`}>
                <ellipse cx={89} cy={92} rx={6} ry={7} fill={CAST.white} />
                <ellipse cx={111} cy={92} rx={6} ry={7} fill={CAST.white} />
                <circle cx={90} cy={93} r={3.6} fill={CAST.line} />
                <circle cx={112} cy={93} r={3.6} fill={CAST.line} />
              </g>
              <path d="M81 80 L96 79 M104 79 L119 80" stroke={hair} strokeWidth={4} strokeLinecap="round" />
              {who === "cleopatra" ? <path d="M83 94 L75 92 M117 94 L125 92" stroke={CAST.line} strokeWidth={3} strokeLinecap="round" /> : null}
              {who === "sanjay" ? <path d="M88 111 Q100 106 112 111 Q100 115 88 111 Z" fill={CAST.hair} /> : null}
              {who === "gyaanu" && old ? <path d="M84 113 Q100 105 116 113 Q100 118 84 113 Z" fill={CAST.white} /> : null}
              {who === "gyaanu" ? (
                <g fill="none" stroke={CAST.line} strokeWidth={3}>
                  <circle cx={89} cy={92} r={11} />
                  <circle cx={111} cy={92} r={11} />
                  <path d="M100 92 L100 92 M78 90 L68 86 M122 90 L132 86" />
                </g>
              ) : null}
            </>
          )}

          {/* nose and mouth */}
          <path d="M100 95 Q96 106 102 108" fill="none" stroke={shade} strokeWidth={3} strokeLinecap="round" />
          {who !== "dhritarashtra" || talking ? <ellipse cx={100} cy={who === "dhritarashtra" ? 121 : 119} rx={7} ry={mouthOpen} fill="#7A2A20" /> : null}

          {/* headgear */}
          {who === "dhritarashtra" ? (
            <g>
              <path d="M66 64 L72 30 L86 50 L100 20 L114 50 L128 30 L134 64 Z" fill={b.colors.gold} stroke={CAST.line} strokeOpacity={0.3} strokeWidth={2} />
              <rect x={64} y={58} width={72} height={12} rx={4} fill={b.colors.gold} />
              <circle cx={100} cy={46} r={6} fill={b.colors.accent2} />
            </g>
          ) : who === "sanjay" ? (
            <g>
              <ellipse cx={100} cy={64} rx={40} ry={26} fill={b.colors.accent} />
              <path d="M62 66 Q100 44 138 66 M66 56 Q100 36 134 56" fill="none" stroke={b.colors.accent2} strokeWidth={3} opacity={0.5} />
              <circle cx={100} cy={52} r={6} fill={b.colors.gold} />
            </g>
          ) : who === "gyaanu" ? (
            old ? (
              <path d="M66 84 Q62 56 100 54 Q138 56 134 84 Q120 70 100 72 Q80 70 66 84 Z" fill={hair} />
            ) : (
              <path d="M66 82 Q62 50 80 44 L76 30 L92 40 L98 22 L108 40 L122 28 L120 46 Q138 54 134 82 Q118 62 100 64 Q82 62 66 82 Z" fill={CAST.hair} />
            )
          ) : who === "behen" ? (
            // fringe; pigtails with gold ties when young, a bun on top when old
            <g>
              {old ? <circle cx={100} cy={50} r={17} fill={hair} /> : (
                <>
                  <ellipse cx={56} cy={104} rx={12} ry={22} fill={hair} />
                  <ellipse cx={144} cy={104} rx={12} ry={22} fill={hair} />
                  <circle cx={60} cy={84} r={6} fill={b.colors.gold} />
                  <circle cx={140} cy={84} r={6} fill={b.colors.gold} />
                </>
              )}
              <path d="M64 88 Q58 52 100 54 Q142 52 136 88 Q126 70 112 72 L100 64 L88 72 Q74 70 64 88 Z" fill={hair} />
            </g>
          ) : who === "kushking" ? (
            <g>
              <path d="M66 74 Q66 40 100 38 Q134 40 134 74 Z" fill={b.colors.gold} stroke={CAST.line} strokeOpacity={0.3} strokeWidth={2} />
              <rect x={64} y={68} width={72} height={10} rx={4} fill={b.colors.gold} />
              <path d="M92 66 Q88 52 94 46 Q100 52 96 66 Z M108 66 Q104 52 110 46 Q116 52 112 66 Z" fill={b.colors.accent} />
            </g>
          ) : who === "cleopatra" ? (
            // straight fringe with a plain gold band and one blue gem (no cobra: no religious symbol)
            <g>
              <path d="M64 86 Q60 52 100 50 Q140 52 136 86 L130 78 L130 74 L70 74 L70 78 Z" fill={CAST.hair} />
              <rect x={64} y={62} width={72} height={9} rx={4} fill={b.colors.gold} />
              <circle cx={100} cy={66} r={6} fill={CAST.arjunRobe} stroke={b.colors.gold} strokeWidth={2} />
            </g>
          ) : who === "host" ? (
            // shiny side-parted hair
            <path d="M66 84 Q60 50 100 48 Q140 50 134 84 Q128 62 108 62 L96 56 Q80 60 66 84 Z" fill={CAST.hair} />
          ) : (
            <g>
              <path d="M68 62 Q100 30 132 62 L128 68 L72 68 Z" fill={b.colors.gold} stroke={CAST.line} strokeOpacity={0.3} strokeWidth={2} />
              <path d="M100 38 L100 18" stroke={b.colors.gold} strokeWidth={5} strokeLinecap="round" />
              <circle cx={100} cy={16} r={5} fill={b.colors.accent2} />
            </g>
          )}

          {/* divya drishti: the eyes glow */}
          {glow > 0 ? (
            <g opacity={glow}>
              <circle cx={89} cy={92} r={16} fill={b.colors.gold} opacity={0.35} />
              <circle cx={111} cy={92} r={16} fill={b.colors.gold} opacity={0.35} />
              <circle cx={89} cy={92} r={6} fill="#FFF6D6" />
              <circle cx={111} cy={92} r={6} fill="#FFF6D6" />
            </g>
          ) : null}
        </g>

        {/* right arm (in front), rises to ask or point */}
        <g transform={`rotate(${rightArm} 128 158)`}>
          <rect x={116} y={150} width={24} height={98} rx={12} fill={robe} stroke={CAST.line} strokeOpacity={0.15} strokeWidth={2} />
          <circle cx={128} cy={252} r={12} fill={skin} />
        </g>
      </svg>
    </div>
  );
};

/** A sitting king: the throne behind, the person in front. */
export const Throne: React.FC<{ size?: number }> = ({ size = 520 }) => {
  const b = useBrand();
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 160 200" aria-hidden>
      <path d="M20 200 L20 60 Q20 10 80 6 Q140 10 140 60 L140 200 Z" fill={b.colors.accent2} stroke={b.colors.gold} strokeWidth={6} />
      <path d="M36 190 L36 66 Q36 26 80 22 Q124 26 124 66 L124 190" fill="none" stroke={b.colors.gold} strokeWidth={3} opacity={0.7} />
      <circle cx={80} cy={40} r={10} fill={b.colors.gold} />
      <rect x={8} y={140} width={28} height={60} rx={8} fill={b.colors.gold} />
      <rect x={124} y={140} width={28} height={60} rx={8} fill={b.colors.gold} />
    </svg>
  );
};
