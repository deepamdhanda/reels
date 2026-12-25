// Look preview for @pehlekaunjayega, no voice needed: npm run preview  (or npm run check -- Preview)
// A 5-Second Challenge with the house look. "Zyaadatar log fail": Frederick (2005), Cognitive Reflection Test. Maths checked: ball x, bat x + 100, 2x + 100 = 110, so x = 5.
import React from "react";
import { brand as myBrand } from "../../brand";
import { EndCard, SceneBlock, Sfx, Title, type ReelProps } from "../../components";
import { SAFE } from "../../layout";
import { box } from "../../motion";
import { AnswerCard, CommentBanner, Countdown, CountdownTicks, PuzzleReelShell, QuestionCard } from "../../puzzle";
import { sec } from "../../timing";

export const durationInFrames = sec(19);
const S = { hook: [0, sec(2.5)], question: [sec(2.5), sec(6)], countdown: [sec(6), sec(11.5)], reveal: [sec(11.5), sec(15.5)], end: [sec(15.5), sec(19)] } as const;
const Q = { label: "5-Second Challenge #0", question: "Bat aur ball ₹110 ke. Bat, ball se ₹100 mehenga. Ball kitne ka?", options: ["₹10", "₹5", "₹1"], correct: 1 };

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <PuzzleReelShell
    brand={brand}
    debugSafeZones={debugSafeZones}
    probe={probe}
    words={[]}
    audio=""
    hits={[S.reveal[0]]}
    cuts={[S.question[0], S.reveal[0], S.end[0]]}
    keywords={[]}
    sounds={
      <>
        <Sfx name="boom" at={sec(0.3)} />
        <CountdownTicks at={sec(6.3)} />
        <Sfx name="boom" at={S.reveal[0]} />
      </>
    }
  >
    <SceneBlock name="hook" from={S.hook[0]} to={S.hook[1]}>
      <div style={box(SAFE.top + 120)}>
        <Title text="Zyaadatar log yahan fail!" highlight="fail!" at={-10} size={130} showHandle={false} />
      </div>
      <div style={box(SAFE.top + 520)}>
        <Title text="Tum 5 second mein batao" highlight="5 second" at={sec(1)} size={84} showHandle={false} />
      </div>
    </SceneBlock>
    {(["question", "countdown"] as const).map((n) => (
      <SceneBlock key={n} name={n} from={S[n][0]} to={S[n][1]}>
        <div style={box(SAFE.top + 10)}>
          <QuestionCard {...Q} at={S.question[0]} optionsAt={[sec(3.5), sec(4.2), sec(4.9)]} />
        </div>
      </SceneBlock>
    ))}
    <SceneBlock name="countdown-extras" from={S.countdown[0]} to={S.countdown[1]}>
      <div style={{ position: "absolute", left: 540 - 130 - 30, top: 1000 }}>
        <Countdown at={sec(6.3)} size={260} />
      </div>
    </SceneBlock>
    <SceneBlock name="reveal" from={S.reveal[0]} to={S.reveal[1]}>
      <div style={box(SAFE.top + 40)}>
        <AnswerCard answer="₹5" why="Ball ₹5 + bat ₹105 = ₹110. ₹10 wala jawab galat hai!" source="Classic brain teaser" at={S.reveal[0]} />
      </div>
    </SceneBlock>
    <SceneBlock name="end" from={S.end[0]} to={S.end[1]}>
      <div style={box(SAFE.top + 20)}>
        <EndCard keyword="DHAMAKA" lead="Sahi tha?" sub="Us dost ko bhejo jo ₹10 bolega" at={S.end[0]} />
      </div>
      <div style={box(1150)}>
        <CommentBanner at={S.end[0] + 10} text="Agla challenge kal!" sub="Follow karo" />
      </div>
    </SceneBlock>
  </PuzzleReelShell>
);
