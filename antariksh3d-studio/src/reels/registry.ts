// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as r_a1_chaand_gap from "./a1-chaand-gap/Reel";
import * as r_a2_sooraj_football from "./a2-sooraj-football/Reel";
import * as r_a3_sooraj_gayab from "./a3-sooraj-gayab/Reel";
import * as r_a4_sooraj_mein_prithvi from "./a4-sooraj-mein-prithvi/Reel";
import * as r_a5_car_se_chaand from "./a5-car-se-chaand/Reel";
import * as r_a6_venus_ulta_din from "./a6-venus-ulta-din/Reel";
import * as r_a7_jupiter_wazan from "./a7-jupiter-wazan/Reel";
import * as r_a8_shani_tairega from "./a8-shani-tairega/Reel";
import * as r_a9_chaand_door from "./a9-chaand-door/Reel";
import * as r_a10_voyager_ek_din from "./a10-voyager-ek-din/Reel";
import * as r_a11_pluto_vs_bharat from "./a11-pluto-vs-bharat/Reel";
import * as r_a12_neutron_tara from "./a12-neutron-tara/Reel";
import * as r_a13_mangal_pahaad from "./a13-mangal-pahaad/Reel";
import * as r_a14_europa_samundar from "./a14-europa-samundar/Reel";
import * as r_a15_sabse_paas_taara from "./a15-sabse-paas-taara/Reel";
// <new-reel-imports>

type Entry = { id: string; Component: React.FC<ReelProps>; durationInFrames: number; variants?: { suffix: string; props: ReelProps }[] };

export const REELS: Entry[] = [
  { id: "a1-chaand-gap", Component: r_a1_chaand_gap.Reel, durationInFrames: r_a1_chaand_gap.durationInFrames },
  { id: "a2-sooraj-football", Component: r_a2_sooraj_football.Reel, durationInFrames: r_a2_sooraj_football.durationInFrames },
  { id: "a3-sooraj-gayab", Component: r_a3_sooraj_gayab.Reel, durationInFrames: r_a3_sooraj_gayab.durationInFrames },
  { id: "a4-sooraj-mein-prithvi", Component: r_a4_sooraj_mein_prithvi.Reel, durationInFrames: r_a4_sooraj_mein_prithvi.durationInFrames },
  { id: "a5-car-se-chaand", Component: r_a5_car_se_chaand.Reel, durationInFrames: r_a5_car_se_chaand.durationInFrames },
  { id: "a6-venus-ulta-din", Component: r_a6_venus_ulta_din.Reel, durationInFrames: r_a6_venus_ulta_din.durationInFrames },
  { id: "a7-jupiter-wazan", Component: r_a7_jupiter_wazan.Reel, durationInFrames: r_a7_jupiter_wazan.durationInFrames },
  { id: "a8-shani-tairega", Component: r_a8_shani_tairega.Reel, durationInFrames: r_a8_shani_tairega.durationInFrames },
  { id: "a9-chaand-door", Component: r_a9_chaand_door.Reel, durationInFrames: r_a9_chaand_door.durationInFrames },
  { id: "a10-voyager-ek-din", Component: r_a10_voyager_ek_din.Reel, durationInFrames: r_a10_voyager_ek_din.durationInFrames },
  { id: "a11-pluto-vs-bharat", Component: r_a11_pluto_vs_bharat.Reel, durationInFrames: r_a11_pluto_vs_bharat.durationInFrames },
  { id: "a12-neutron-tara", Component: r_a12_neutron_tara.Reel, durationInFrames: r_a12_neutron_tara.durationInFrames },
  { id: "a13-mangal-pahaad", Component: r_a13_mangal_pahaad.Reel, durationInFrames: r_a13_mangal_pahaad.durationInFrames },
  { id: "a14-europa-samundar", Component: r_a14_europa_samundar.Reel, durationInFrames: r_a14_europa_samundar.durationInFrames },
  { id: "a15-sabse-paas-taara", Component: r_a15_sabse_paas_taara.Reel, durationInFrames: r_a15_sabse_paas_taara.durationInFrames },
  // <new-reel-entries>
];

export { PRESETS };
export type { Word };
