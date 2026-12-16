// Reel "sonu-sher-day2": Day 2 of the Sonu series. Kaala Thakur, the cage, Gajraj the elephant.
// Scene cuts and pop-ins come from the spoken words (public/reels/sonu-sher-day2/captions.words.json).
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { brand as myBrand } from "../../brand";
import { useBrand } from "../../brand-context";
import { Avatar } from "../../avatars/Avatar";
import { useMouth } from "../../avatars/useMouth";
import type { PoseCue } from "../../avatars/SpritePlayer";
import { Card, EndCard, Karaoke, Line, ReelFrame, SceneBlock, Sticker, Title, usePop, type ReelProps } from "../../components";
import { AVATAR_BOX, CAPTION_BOTTOM, HEIGHT, SAFE, SAFE_BOX, WIDTH } from "../../layout";
import { timing } from "../../timing";
import mouth from "../../../public/reels/sonu-sher-day2/mouth.json";
import words from "../../../public/reels/sonu-sher-day2/captions.words.json";

export const t = timing(words);
export const AUDIO = "reels/sonu-sher-day2/vo.wav";
export const durationInFrames = t.duration();

// Scene cuts on spoken words: [start frame, end frame].
const S = {
  hook: [0, t.at(7, 2.3)], // "Laal aankhen Sonu ko ghoor rahi thi!"
  villain: [t.at(7, 2.3), t.at(16, 6.2)], // "Jhaadiyon se nikla ... Kaala Thakur!"
  threat: [t.at(16, 6.2), t.at(30, 12.8)], // "Usne garajkar kaha ... pinjre mein jaayega!"
  cage: [t.at(30, 12.8), t.at(45, 18.3)], // "Thakur ne bada sa pinjra ... aankhen band kar li."
  dhum: [t.at(45, 18.3), t.at(52, 24.7)], // "Tabhi zameen kaanpne lagi. Dhum! Dhum! Dhum!"
  hero: [t.at(52, 24.7), t.at(66, 30.5)], // "Andhere se nikla ... Gajraj, aur saath mein maa sherni!"
  action: [t.at(66, 30.5), t.at(83, 38.3)], // "Gajraj ne soond se pinjra ... Thakur jaan bachaakar bhaaga."
  rakshak: [t.at(83, 38.3), t.at(97, 44.4)], // "Gajraj ne Sonu ko peeth par ... rakshak ho!"
  cliff: [t.at(97, 44.4), t.at(107, 48.6)], // "Par door pahaad par, ek kaala jaadugar jaag utha tha."
  end: [t.at(107, 48.6), t.duration()], // "Part 3 chahiye? Comment HAATHI!"
} as const;

// The three "Dhum!" hits and other impact moments: the whole frame shakes for a moment on each.
const HITS = [t.at(49, 20.6), t.at(50, 22.1), t.at(51, 23.1), t.at(17, 6.6), t.at(77, 34.8), t.at(74, 33.0)];

const poseCues: PoseCue[] = [{ at: 0, pose: "idle" }];

/** Slow Ken Burns zoom on every scene so the frame never sits still. */
const Drift: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [from, to], [1, 1.035], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "510px 40%" }}>{children}</div>;
};

/** Decaying camera shake after each hit frame. */
const Shake: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  let amp = 0;
  for (const h of HITS) {
    const d = frame - h;
    if (d >= 0 && d < 12) amp = Math.max(amp, 10 * (1 - d / 12));
  }
  const x = Math.sin(frame * 2.1) * amp;
  const y = Math.cos(frame * 2.7) * amp * 0.6;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${x}px, ${y}px)` }}>{children}</div>;
};

/** Night jungle background: drifting fireflies in the brand colours. */
const Fireflies: React.FC = () => {
  const frame = useCurrentFrame();
  const b = useBrand();
  const dots = Array.from({ length: 18 }, (_, i) => {
    const x = (i * 197) % WIDTH;
    const y = (i * 331) % HEIGHT;
    const dx = Math.sin(frame / 40 + i) * 30;
    const dy = Math.cos(frame / 55 + i * 1.7) * 40;
    const o = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(frame / 12 + i * 2));
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + dx,
          top: y + dy,
          width: 10 + (i % 3) * 4,
          height: 10 + (i % 3) * 4,
          borderRadius: 999,
          background: i % 2 ? b.colors.accent : b.colors.accent2,
          opacity: o,
          filter: "blur(2px)",
        }}
      />
    );
  });
  return <div style={{ position: "absolute", inset: 0 }}>{dots}</div>;
};

/** Hook visual: two glowing eyes in the dark that blink. */
const Eyes: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const pop = usePop(at);
  const blink = (frame - at) % 45 > 40 ? 0.1 : 1;
  const eye: React.CSSProperties = {
    width: 170,
    height: 90 * blink,
    borderRadius: "50%",
    background: b.colors.accent2,
    boxShadow: `0 0 60px 20px ${b.colors.accent2}`,
  };
  return (
    <div data-el="eyes" data-kind="content" style={{ position: "absolute", left: SAFE_BOX.x + 130, top, width: 640, height: 90, padding: "0 16px", boxSizing: "border-box", display: "flex", justifyContent: "space-between", alignItems: "center", ...pop.style }}>
      <div style={{ ...eye, transform: "rotate(12deg)" }} />
      <div style={{ ...eye, transform: "rotate(-12deg)" }} />
    </div>
  );
};

/** Cage that slides in toward Sonu. */
const Cage: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const x = interpolate(frame, [at, at + 30], [SAFE_BOX.x + 530, SAFE_BOX.x + 470], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      data-el="cage"
      data-kind="content"
      style={{
        position: "absolute",
        left: x,
        top,
        opacity: interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        width: 360,
        height: 380,
        border: `10px solid ${b.colors.text}`,
        borderRadius: 24,
        display: "flex",
        justifyContent: "space-evenly",
        boxSizing: "border-box",
      }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ width: 10, height: "100%", background: b.colors.text, opacity: 0.9 }} />
      ))}
    </div>
  );
};

/** Small round "character token" with a name, used for Sonu. */
const Token: React.FC<{ at: number; label: string; left: number; top: number }> = ({ at, label, left, top }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const pop = usePop(at);
  const tremble = Math.sin(frame * 1.3) * 4;
  return (
    <div data-el="token" data-kind="content" style={{ position: "absolute", left, top, padding: "0 8px", ...pop.style }}>
      <div
        style={{
          width: 300,
          height: 300,
          borderRadius: 999,
          background: b.colors.surface,
          border: `8px solid ${b.colors.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: b.fontFamily,
          fontWeight: 800,
          fontSize: 62,
          color: b.colors.accent,
          transform: `translateX(${tremble}px)`,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Big impact word ("DHUM!") that pops and settles. */
const Impact: React.FC<{ at: number; text: string; left: number; top: number; size: number }> = ({ at, text, left, top, size }) => {
  const b = useBrand();
  const pop = usePop(at);
  return (
    <div data-el={`impact-${text}-${at}`} data-kind="content" style={{ position: "absolute", left, top, ...pop.style, fontFamily: b.fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1, color: b.colors.accent, letterSpacing: 2 }}>
      {text}
    </div>
  );
};

/** Warm golden glow behind the hero. */
const HeroGlow: React.FC<{ at: number }> = ({ at }) => {
  const b = useBrand();
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 20], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 1 + 0.05 * Math.sin(frame / 8);
  return (
    <div
      style={{
        position: "absolute",
        left: WIDTH / 2 - 450,
        top: 380,
        width: 900,
        height: 900,
        borderRadius: 999,
        background: `radial-gradient(circle, ${b.colors.accent} 0%, ${b.colors.accent2}88 35%, transparent 70%)`,
        opacity: o,
        transform: `scale(${pulse})`,
      }}
    />
  );
};

const PAD = 34;
const Box: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: SAFE_BOX.x + PAD, top, width: SAFE_BOX.width - 2 * PAD }}>{children}</div>
);

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, avatar = "none", debugSafeZones, probe }) => {
  const m = useMouth(mouth, words);
  return (
    <ReelFrame brand={brand} audio={AUDIO} debugSafeZones={debugSafeZones} probe={probe}>
      <Fireflies />
      <Shake>
        {/* 1. Hook: glowing eyes in the dark */}
        <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
          <Drift from={S.hook[0]} to={S.hook[1]}>
            <Box top={SAFE.top + 40}>
              <Title text="Laal aankhen ghoor rahi thi!" highlight="Laal aankhen" at={0} size={118} />
            </Box>
            <Eyes at={t.at(2, 0.5)} top={900} />
            <Sticker text="DAY 2" at={8} rotate={8} style={{ position: "absolute", left: 700, top: 1120 }} />
          </Drift>
        </SceneBlock>

        {/* 2. The watcher: Kaala Thakur */}
        <SceneBlock name="villain" from={S.villain[0]} to={S.villain[1]}>
          <Drift from={S.villain[0]} to={S.villain[1]}>
            <Box top={SAFE.top + 80}>
              <Title text="Shikari ka bada bhai..." highlight="bada bhai" at={S.villain[0]} size={84} showHandle={false} />
            </Box>
            <Box top={640}>
              <Title text="KAALA THAKUR!" highlight="KAALA" at={t.at(14, 4.4)} size={140} showHandle={false} />
            </Box>
            <Sticker text="VILLAIN" at={t.at(15, 4.5) + 6} rotate={-7} style={{ position: "absolute", left: 560, top: 1060 }} />
          </Drift>
        </SceneBlock>

        {/* 3. The threat */}
        <SceneBlock name="threat" from={S.threat[0]} to={S.threat[1]}>
          <Drift from={S.threat[0]} to={S.threat[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Thakur garja:" highlight="garja" at={S.threat[0]} size={96} showHandle={false} />
            </Box>
            <Box top={560}>
              <Card at={t.at(19, 8.1)}>
                <Line first at={t.at(19, 8.1)}>"Tune mere bhai ka shikaar bigaada?"</Line>
                <Line at={t.at(25, 10.7)}>"Ab tu PINJRE mein jaayega!"</Line>
              </Card>
            </Box>
            <Sticker text="PINJRA!" at={t.at(27, 11)} rotate={6} style={{ position: "absolute", left: 600, top: 1090 }} />
          </Drift>
        </SceneBlock>

        {/* 4. The cage slides toward Sonu */}
        <SceneBlock name="cage" from={S.cage[0]} to={S.cage[1]}>
          <Drift from={S.cage[0]} to={S.cage[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Pinjra Sonu ki taraf!" highlight="Pinjra" at={S.cage[0]} size={100} showHandle={false} />
            </Box>
            <Token at={t.at(35, 14.1)} label="SONU" left={SAFE_BOX.x + 50} top={700} />
            <Cage at={t.at(34, 13.8)} top={660} />
            <Sticker text="aankhen band..." at={t.at(41, 16.9)} rotate={-5} style={{ position: "absolute", left: 120, top: 1110 }} />
          </Drift>
        </SceneBlock>

        {/* 5. The ground shakes: DHUM DHUM DHUM */}
        <SceneBlock name="dhum" from={S.dhum[0]} to={S.dhum[1]}>
          <Drift from={S.dhum[0]} to={S.dhum[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Zameen kaanpne lagi..." highlight="kaanpne" at={S.dhum[0]} size={96} showHandle={false} />
            </Box>
            <Impact at={t.at(49, 20.6)} text="DHUM!" left={SAFE_BOX.x + 50} top={560} size={150} />
            <Impact at={t.at(50, 22.1)} text="DHUM!" left={SAFE_BOX.x + 280} top={760} size={160} />
            <Impact at={t.at(51, 23.1)} text="DHUM!" left={SAFE_BOX.x + 70} top={980} size={180} />
          </Drift>
        </SceneBlock>

        {/* 6. Twist: Gajraj and the mother lioness */}
        <SceneBlock name="hero" from={S.hero[0]} to={S.hero[1]}>
          <HeroGlow at={t.at(58, 26.6)} />
          <Drift from={S.hero[0]} to={S.hero[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Jungle ka raja..." highlight="raja" at={S.hero[0]} size={90} showHandle={false} />
            </Box>
            <Box top={560}>
              <Title text="GAJRAJ!" highlight="GAJRAJ!" at={t.at(60, 27.2)} size={200} showHandle={false} />
            </Box>
            <Box top={820}>
              <Title text="vishaal haathi" at={t.at(58, 26.6)} size={72} showHandle={false} />
            </Box>
            <Sticker text="+ MAA SHERNI!" at={t.at(64, 28.8)} rotate={-6} style={{ position: "absolute", left: 380, top: 1080 }} />
          </Drift>
        </SceneBlock>

        {/* 7. Resolution */}
        <SceneBlock name="action" from={S.action[0]} to={S.action[1]}>
          <Drift from={S.action[0]} to={S.action[1]}>
            <Box top={SAFE.top + 60}>
              <Card at={t.at(68, 31.3)}>
                <Line first at={t.at(68, 31.3)}>Soond se pinjra uthaya</Line>
                <Line at={t.at(73, 32.9)}>...aur door phenk diya!</Line>
                <Line at={t.at(76, 34.1)}>Sherni dahaadi</Line>
                <Line at={t.at(79, 36.0)}>Thakur bhaag gaya!</Line>
              </Card>
            </Box>
            <Impact at={t.at(77, 34.8)} text="ROAR!" left={SAFE_BOX.x + 380} top={880} size={150} />
            <Sticker text="BHAAGO!" at={t.at(82, 37.0)} rotate={-6} style={{ position: "absolute", left: 140, top: 1090 }} />
          </Drift>
        </SceneBlock>

        {/* 8. Sonu becomes the jungle's protector */}
        <SceneBlock name="rakshak" from={S.rakshak[0]} to={S.rakshak[1]}>
          <HeroGlow at={t.at(90, 40.4)} />
          <Drift from={S.rakshak[0]} to={S.rakshak[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Sonu, Gajraj ki peeth par" highlight="Gajraj" at={S.rakshak[0]} size={86} showHandle={false} />
            </Box>
            <Box top={660}>
              <Title text="Jungle ka RAKSHAK!" highlight="RAKSHAK!" at={t.at(90, 40.4)} size={130} showHandle={false} />
            </Box>
            <Sticker text="HERO" at={t.at(95, 43.1)} rotate={7} style={{ position: "absolute", left: 660, top: 1090 }} />
          </Drift>
        </SceneBlock>

        {/* 9. Cliffhanger */}
        <SceneBlock name="cliff" from={S.cliff[0]} to={S.cliff[1]}>
          <Drift from={S.cliff[0]} to={S.cliff[1]}>
            <Box top={SAFE.top + 60}>
              <Title text="Par door pahaad par..." highlight="pahaad" at={S.cliff[0]} size={90} showHandle={false} />
            </Box>
            <Box top={620}>
              <Title text="Kaala jaadugar jaag utha!" highlight="Kaala jaadugar" at={t.at(102, 46.6)} size={120} showHandle={false} />
            </Box>
            <Eyes at={t.at(104, 47.2)} top={1060} />
          </Drift>
        </SceneBlock>

        {/* 10. CTA */}
        <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
          <Box top={300}>
            <EndCard keyword="HAATHI" lead="Part 3 chahiye?" sub="Part 3 sabse pehle aapko" at={S.end[0]} />
          </Box>
        </SceneBlock>
      </Shake>

      {avatar !== "none" ? (
        <div style={{ position: "absolute", left: AVATAR_BOX.x, top: AVATAR_BOX.y }}>
          <Avatar style={avatar} mouth={m} cues={poseCues} size={AVATAR_BOX.size} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: SAFE_BOX.x, width: SAFE_BOX.width, bottom: CAPTION_BOTTOM }}>
        <Karaoke words={words} perChunk={4} keywords={["Thakur!", "pinjre", "Dhum!", "Gajraj,", "Gajraj", "sherni!", "rakshak", "jaadugar", "HAATHI!"]} />
      </div>
    </ReelFrame>
  );
};
