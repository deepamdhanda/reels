// Proofreading sheet, not a reel to post. Shows every verse in the library, one per second-long
// scene, so `npm run check -- ShlokaProof` proves each verse fits and lets a person read each one.
import React from "react";
import { brand as myBrand } from "../../brand";
import { ReelFrame, SceneBlock, ShlokaCard, type ReelProps } from "../../components";
import { SAFE_BOX } from "../../layout";
import { SHLOKAS, type ShlokaId } from "../../shlokas/library";

const ids = Object.keys(SHLOKAS) as ShlokaId[];
const EACH = 30;

export const durationInFrames = ids.length * EACH;

export const Reel: React.FC<ReelProps> = ({ brand = myBrand, debugSafeZones, probe }) => (
  <ReelFrame brand={brand} debugSafeZones={debugSafeZones} probe={probe}>
    {ids.map((id, i) => (
      <SceneBlock key={id} name={`verse ${id}`} from={i * EACH} to={(i + 1) * EACH}>
        <div style={{ position: "absolute", left: SAFE_BOX.x, top: SAFE_BOX.y + 20, width: SAFE_BOX.width }}>
          <ShlokaCard id={id} at={-20} lineAt={SHLOKAS[id].lines.slice(1).map(() => -20)} />
        </div>
      </SceneBlock>
    ))}
  </ReelFrame>
);
