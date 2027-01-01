// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as demo from "./demo/Reel";
import * as r_sonu_sher_day1 from "./sonu-sher-day1/Reel";
import * as r_sonu_sher_day2 from "./sonu-sher-day2/Reel";
import * as r_sonu_sher_day3 from "./sonu-sher-day3/Reel";
import * as r_sonu_sher_day4 from "./sonu-sher-day4/Reel";
import * as r_sonu_sher_day5 from "./sonu-sher-day5/Reel";
import * as r_sonu_sher_day6 from "./sonu-sher-day6/Reel";
import * as r_sonu_sher_day7 from "./sonu-sher-day7/Reel";
import * as r_sonu_sher_day8 from "./sonu-sher-day8/Reel";
import * as r_sonu_sher_day9 from "./sonu-sher-day9/Reel";
import * as r_sonu_sher_day10 from "./sonu-sher-day10/Reel";
import * as r_sonu_sher_day11 from "./sonu-sher-day11/Reel";
import * as r_sonu_sher_day12 from "./sonu-sher-day12/Reel";
import * as r_sonu_sher_day13 from "./sonu-sher-day13/Reel";
import * as r_sonu_sher_day14 from "./sonu-sher-day14/Reel";
import * as r_sonu_sher_day15 from "./sonu-sher-day15/Reel";
import * as r_sonu_sher_day16 from "./sonu-sher-day16/Reel";
import * as r_sonu_sher_day17 from "./sonu-sher-day17/Reel";
import * as r_sonu_sher_day18 from "./sonu-sher-day18/Reel";
import * as r_sonu_sher_day19 from "./sonu-sher-day19/Reel";
import * as r_sonu_sher_day20 from "./sonu-sher-day20/Reel";
import * as r_sonu_sher_day21 from "./sonu-sher-day21/Reel";
import * as r_sonu_sher_day22 from "./sonu-sher-day22/Reel";
import * as r_sonu_sher_day23 from "./sonu-sher-day23/Reel";
import * as r_sonu_sher_day24 from "./sonu-sher-day24/Reel";
import * as r_sonu_sher_day25 from "./sonu-sher-day25/Reel";
import * as r_sonu_sher_day26 from "./sonu-sher-day26/Reel";
import * as r_sonu_sher_day27 from "./sonu-sher-day27/Reel";
import * as r_sonu_sher_day28 from "./sonu-sher-day28/Reel";
import * as r_sonu_sher_day29 from "./sonu-sher-day29/Reel";
import * as r_sonu_sher_day30 from "./sonu-sher-day30/Reel";
import * as r_sonu_sher_day31 from "./sonu-sher-day31/Reel";
import * as r_sonu_sher_day32 from "./sonu-sher-day32/Reel";
import * as r_sonu_sher_day33 from "./sonu-sher-day33/Reel";
import * as r_sonu_sher_day34 from "./sonu-sher-day34/Reel";
import * as r_golu_jaadui_aam from "./golu-jaadui-aam/Reel";
import * as r_gajraj_ki_chheenk from "./gajraj-ki-chheenk/Reel";
import * as r_chuhiya_sher_ka_bachcha from "./chuhiya-sher-ka-bachcha/Reel";
import * as r_kachhua_ulta_gir_gaya from "./kachhua-ulta-gir-gaya/Reel";
import * as r_mendhak_bana_raja from "./mendhak-bana-raja/Reel";
import * as r_ullu_din_mein_dekha from "./ullu-din-mein-dekha/Reel";
import * as r_bandar_shikari_ki_topi from "./bandar-shikari-ki-topi/Reel";
import * as r_gajraj_ko_lagi_hichki from "./gajraj-ko-lagi-hichki/Reel";
import * as r_cheel_le_udi_jhola from "./cheel-le-udi-jhola/Reel";
import * as r_golu_chala_chaand_pakadne from "./golu-chala-chaand-pakadne/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another avatar style or brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  {
    id: "Demo",
    Component: demo.Reel,
    durationInFrames: demo.durationInFrames,
    variants: [
      { suffix: "Illustrated", props: { avatar: "illustrated" } },
      { suffix: "Pixel", props: { avatar: "pixel" } },
      { suffix: "Danger", props: { brand: PRESETS.toongappeDanger } },
      { suffix: "Sunny", props: { brand: PRESETS.toongappeSunny } },
      { suffix: "BoldDark", props: { brand: PRESETS.boldDark } },
      { suffix: "SoftPastel", props: { brand: PRESETS.softPastel } },
    ],
  },
  { id: "sonu-sher-day1", Component: r_sonu_sher_day1.Reel, durationInFrames: r_sonu_sher_day1.durationInFrames },
  { id: "sonu-sher-day2", Component: r_sonu_sher_day2.Reel, durationInFrames: r_sonu_sher_day2.durationInFrames },
  { id: "sonu-sher-day3", Component: r_sonu_sher_day3.Reel, durationInFrames: r_sonu_sher_day3.durationInFrames },
  { id: "sonu-sher-day4", Component: r_sonu_sher_day4.Reel, durationInFrames: r_sonu_sher_day4.durationInFrames },
  { id: "sonu-sher-day5", Component: r_sonu_sher_day5.Reel, durationInFrames: r_sonu_sher_day5.durationInFrames },
  { id: "sonu-sher-day6", Component: r_sonu_sher_day6.Reel, durationInFrames: r_sonu_sher_day6.durationInFrames },
  { id: "sonu-sher-day7", Component: r_sonu_sher_day7.Reel, durationInFrames: r_sonu_sher_day7.durationInFrames },
  { id: "sonu-sher-day8", Component: r_sonu_sher_day8.Reel, durationInFrames: r_sonu_sher_day8.durationInFrames },
  { id: "sonu-sher-day9", Component: r_sonu_sher_day9.Reel, durationInFrames: r_sonu_sher_day9.durationInFrames },
  { id: "sonu-sher-day10", Component: r_sonu_sher_day10.Reel, durationInFrames: r_sonu_sher_day10.durationInFrames },
  { id: "sonu-sher-day11", Component: r_sonu_sher_day11.Reel, durationInFrames: r_sonu_sher_day11.durationInFrames },
  { id: "sonu-sher-day12", Component: r_sonu_sher_day12.Reel, durationInFrames: r_sonu_sher_day12.durationInFrames },
  { id: "sonu-sher-day13", Component: r_sonu_sher_day13.Reel, durationInFrames: r_sonu_sher_day13.durationInFrames },
  { id: "sonu-sher-day14", Component: r_sonu_sher_day14.Reel, durationInFrames: r_sonu_sher_day14.durationInFrames },
  { id: "sonu-sher-day15", Component: r_sonu_sher_day15.Reel, durationInFrames: r_sonu_sher_day15.durationInFrames },
  { id: "sonu-sher-day16", Component: r_sonu_sher_day16.Reel, durationInFrames: r_sonu_sher_day16.durationInFrames },
  { id: "sonu-sher-day17", Component: r_sonu_sher_day17.Reel, durationInFrames: r_sonu_sher_day17.durationInFrames },
  { id: "sonu-sher-day18", Component: r_sonu_sher_day18.Reel, durationInFrames: r_sonu_sher_day18.durationInFrames },
  { id: "sonu-sher-day19", Component: r_sonu_sher_day19.Reel, durationInFrames: r_sonu_sher_day19.durationInFrames },
  { id: "sonu-sher-day20", Component: r_sonu_sher_day20.Reel, durationInFrames: r_sonu_sher_day20.durationInFrames },
  { id: "sonu-sher-day21", Component: r_sonu_sher_day21.Reel, durationInFrames: r_sonu_sher_day21.durationInFrames },
  { id: "sonu-sher-day22", Component: r_sonu_sher_day22.Reel, durationInFrames: r_sonu_sher_day22.durationInFrames },
  { id: "sonu-sher-day23", Component: r_sonu_sher_day23.Reel, durationInFrames: r_sonu_sher_day23.durationInFrames },
  { id: "sonu-sher-day24", Component: r_sonu_sher_day24.Reel, durationInFrames: r_sonu_sher_day24.durationInFrames },
  { id: "sonu-sher-day25", Component: r_sonu_sher_day25.Reel, durationInFrames: r_sonu_sher_day25.durationInFrames },
  { id: "sonu-sher-day26", Component: r_sonu_sher_day26.Reel, durationInFrames: r_sonu_sher_day26.durationInFrames },
  { id: "sonu-sher-day27", Component: r_sonu_sher_day27.Reel, durationInFrames: r_sonu_sher_day27.durationInFrames },
  { id: "sonu-sher-day28", Component: r_sonu_sher_day28.Reel, durationInFrames: r_sonu_sher_day28.durationInFrames },
  { id: "sonu-sher-day29", Component: r_sonu_sher_day29.Reel, durationInFrames: r_sonu_sher_day29.durationInFrames },
  { id: "sonu-sher-day30", Component: r_sonu_sher_day30.Reel, durationInFrames: r_sonu_sher_day30.durationInFrames },
  { id: "sonu-sher-day31", Component: r_sonu_sher_day31.Reel, durationInFrames: r_sonu_sher_day31.durationInFrames },
  { id: "sonu-sher-day32", Component: r_sonu_sher_day32.Reel, durationInFrames: r_sonu_sher_day32.durationInFrames },
  { id: "sonu-sher-day33", Component: r_sonu_sher_day33.Reel, durationInFrames: r_sonu_sher_day33.durationInFrames },
  { id: "sonu-sher-day34", Component: r_sonu_sher_day34.Reel, durationInFrames: r_sonu_sher_day34.durationInFrames },
  { id: "golu-jaadui-aam", Component: r_golu_jaadui_aam.Reel, durationInFrames: r_golu_jaadui_aam.durationInFrames },
  { id: "gajraj-ki-chheenk", Component: r_gajraj_ki_chheenk.Reel, durationInFrames: r_gajraj_ki_chheenk.durationInFrames },
  { id: "chuhiya-sher-ka-bachcha", Component: r_chuhiya_sher_ka_bachcha.Reel, durationInFrames: r_chuhiya_sher_ka_bachcha.durationInFrames },
  { id: "kachhua-ulta-gir-gaya", Component: r_kachhua_ulta_gir_gaya.Reel, durationInFrames: r_kachhua_ulta_gir_gaya.durationInFrames },
  { id: "mendhak-bana-raja", Component: r_mendhak_bana_raja.Reel, durationInFrames: r_mendhak_bana_raja.durationInFrames },
  { id: "ullu-din-mein-dekha", Component: r_ullu_din_mein_dekha.Reel, durationInFrames: r_ullu_din_mein_dekha.durationInFrames },
  { id: "bandar-shikari-ki-topi", Component: r_bandar_shikari_ki_topi.Reel, durationInFrames: r_bandar_shikari_ki_topi.durationInFrames },
  { id: "gajraj-ko-lagi-hichki", Component: r_gajraj_ko_lagi_hichki.Reel, durationInFrames: r_gajraj_ko_lagi_hichki.durationInFrames },
  { id: "cheel-le-udi-jhola", Component: r_cheel_le_udi_jhola.Reel, durationInFrames: r_cheel_le_udi_jhola.durationInFrames },
  { id: "golu-chala-chaand-pakadne", Component: r_golu_chala_chaand_pakadne.Reel, durationInFrames: r_golu_chala_chaand_pakadne.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
