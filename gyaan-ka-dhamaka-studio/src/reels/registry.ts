// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as preview from "./preview/Reel";
import * as r_c1_pyramids from "./c1-pyramids/Reel";
import * as r_c2_machines from "./c2-machines/Reel";
import * as r_c3_machhar from "./c3-machhar/Reel";
import * as r_c4_bijli from "./c4-bijli/Reel";
import * as r_c5_teen_fact from "./c5-teen-fact/Reel";
import * as r_c6_kagaz_chaand from "./c6-kagaz-chaand/Reel";
import * as r_c7_naksha from "./c7-naksha/Reel";
import * as r_c8_teen_darwaze from "./c8-teen-darwaze/Reel";
import * as r_c9_time_zone from "./c9-time-zone/Reel";
import * as r_c10_ghonga from "./c10-ghonga/Reel";
import * as r_c11_oxford_aztec from "./c11-oxford-aztec/Reel";
import * as r_c12_great_wall from "./c12-great-wall/Reel";
import * as r_c13_bat_ball from "./c13-bat-ball/Reel";
import * as r_c14_paheli_ullu from "./c14-paheli-ullu/Reel";
import * as r_c15_chhota_desh from "./c15-chhota-desh/Reel";
import * as r_c16_ek_jhooth from "./c16-ek-jhooth/Reel";
import * as r_c17_taalaab_patte from "./c17-taalaab-patte/Reel";
import * as r_c18_cleopatra from "./c18-cleopatra/Reel";
import * as r_c19_daud_race from "./c19-daud-race/Reel";
import * as r_c20_shutarmurg from "./c20-shutarmurg/Reel";
import * as r_c21_registaan from "./c21-registaan/Reel";
import * as r_c22_paheli_geela from "./c22-paheli-geela/Reel";
import * as r_c23_behen_umar from "./c23-behen-umar/Reel";
import * as r_c24_28_din from "./c24-28-din/Reel";
import * as r_c25_ghanta from "./c25-ghanta/Reel";
import * as r_c26_bakri from "./c26-bakri/Reel";
import * as r_c27_kilo_kapas from "./c27-kilo-kapas/Reel";
import * as r_c28_ghadi_suiyan from "./c28-ghadi-suiyan/Reel";
import * as r_c29_janamdin from "./c29-janamdin/Reel";
import * as r_c30_biscuit from "./c30-biscuit/Reel";
import * as r_c31_sikka from "./c31-sikka/Reel";
import * as r_c32_haath_milana from "./c32-haath-milana/Reel";
import * as r_3d1_panama from "./3d1-panama/Reel";
import * as r_3d2_gol_dhakkan from "./3d2-gol-dhakkan/Reel";
import * as r_3d3_train_mod from "./3d3-train-mod/Reel";
import * as r_c33_dharti_rassi from "./c33-dharti-rassi/Reel";
import * as r_c34_badi_pizza from "./c34-badi-pizza/Reel";
import * as r_c35_average_speed from "./c35-average-speed/Reel";
import * as r_c36_teen_cut_cake from "./c36-teen-cut-cake/Reel";
import * as r_c37_ghoomta_sikka from "./c37-ghoomta-sikka/Reel";
import * as r_c38_shatranj_square from "./c38-shatranj-square/Reel";
import * as r_c39_domino from "./c39-domino/Reel";
import * as r_c40_everest_se_ooncha from "./c40-everest-se-ooncha/Reel";
import * as r_c41_barf_glass from "./c41-barf-glass/Reel";
import * as r_c42_patri_patthar from "./c42-patri-patthar/Reel";
import * as r_c43_khidki_gol from "./c43-khidki-gol/Reel";
import * as r_c44_khidki_chhed from "./c44-khidki-chhed/Reel";
import * as r_c45_pen_dhakkan from "./c45-pen-dhakkan/Reel";
import * as r_c46_golf_gaddhe from "./c46-golf-gaddhe/Reel";
import * as r_c47_tyre_kaale from "./c47-tyre-kaale/Reel";
import * as r_c48_pul_gap from "./c48-pul-gap/Reel";
import * as r_c49_chips_hawa from "./c49-chips-hawa/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  { id: "Preview", Component: preview.Reel, durationInFrames: preview.durationInFrames, variants: [{ suffix: "Day", props: { brand: PRESETS.dhamakaDay } }] },
  { id: "c1-pyramids", Component: r_c1_pyramids.Reel, durationInFrames: r_c1_pyramids.durationInFrames },
  { id: "c2-machines", Component: r_c2_machines.Reel, durationInFrames: r_c2_machines.durationInFrames },
  { id: "c3-machhar", Component: r_c3_machhar.Reel, durationInFrames: r_c3_machhar.durationInFrames },
  { id: "c4-bijli", Component: r_c4_bijli.Reel, durationInFrames: r_c4_bijli.durationInFrames },
  { id: "c5-teen-fact", Component: r_c5_teen_fact.Reel, durationInFrames: r_c5_teen_fact.durationInFrames },
  { id: "c6-kagaz-chaand", Component: r_c6_kagaz_chaand.Reel, durationInFrames: r_c6_kagaz_chaand.durationInFrames },
  { id: "c7-naksha", Component: r_c7_naksha.Reel, durationInFrames: r_c7_naksha.durationInFrames },
  { id: "c8-teen-darwaze", Component: r_c8_teen_darwaze.Reel, durationInFrames: r_c8_teen_darwaze.durationInFrames },
  { id: "c9-time-zone", Component: r_c9_time_zone.Reel, durationInFrames: r_c9_time_zone.durationInFrames },
  { id: "c10-ghonga", Component: r_c10_ghonga.Reel, durationInFrames: r_c10_ghonga.durationInFrames },
  { id: "c11-oxford-aztec", Component: r_c11_oxford_aztec.Reel, durationInFrames: r_c11_oxford_aztec.durationInFrames },
  { id: "c12-great-wall", Component: r_c12_great_wall.Reel, durationInFrames: r_c12_great_wall.durationInFrames },
  { id: "c13-bat-ball", Component: r_c13_bat_ball.Reel, durationInFrames: r_c13_bat_ball.durationInFrames },
  { id: "c14-paheli-ullu", Component: r_c14_paheli_ullu.Reel, durationInFrames: r_c14_paheli_ullu.durationInFrames },
  { id: "c15-chhota-desh", Component: r_c15_chhota_desh.Reel, durationInFrames: r_c15_chhota_desh.durationInFrames },
  { id: "c16-ek-jhooth", Component: r_c16_ek_jhooth.Reel, durationInFrames: r_c16_ek_jhooth.durationInFrames },
  { id: "c17-taalaab-patte", Component: r_c17_taalaab_patte.Reel, durationInFrames: r_c17_taalaab_patte.durationInFrames },
  { id: "c18-cleopatra", Component: r_c18_cleopatra.Reel, durationInFrames: r_c18_cleopatra.durationInFrames },
  { id: "c19-daud-race", Component: r_c19_daud_race.Reel, durationInFrames: r_c19_daud_race.durationInFrames },
  { id: "c20-shutarmurg", Component: r_c20_shutarmurg.Reel, durationInFrames: r_c20_shutarmurg.durationInFrames },
  { id: "c21-registaan", Component: r_c21_registaan.Reel, durationInFrames: r_c21_registaan.durationInFrames },
  { id: "c22-paheli-geela", Component: r_c22_paheli_geela.Reel, durationInFrames: r_c22_paheli_geela.durationInFrames },
  { id: "c23-behen-umar", Component: r_c23_behen_umar.Reel, durationInFrames: r_c23_behen_umar.durationInFrames },
  { id: "c24-28-din", Component: r_c24_28_din.Reel, durationInFrames: r_c24_28_din.durationInFrames },
  { id: "c25-ghanta", Component: r_c25_ghanta.Reel, durationInFrames: r_c25_ghanta.durationInFrames },
  { id: "c26-bakri", Component: r_c26_bakri.Reel, durationInFrames: r_c26_bakri.durationInFrames },
  { id: "c27-kilo-kapas", Component: r_c27_kilo_kapas.Reel, durationInFrames: r_c27_kilo_kapas.durationInFrames },
  { id: "c28-ghadi-suiyan", Component: r_c28_ghadi_suiyan.Reel, durationInFrames: r_c28_ghadi_suiyan.durationInFrames },
  { id: "c29-janamdin", Component: r_c29_janamdin.Reel, durationInFrames: r_c29_janamdin.durationInFrames },
  { id: "c30-biscuit", Component: r_c30_biscuit.Reel, durationInFrames: r_c30_biscuit.durationInFrames },
  { id: "c31-sikka", Component: r_c31_sikka.Reel, durationInFrames: r_c31_sikka.durationInFrames },
  { id: "c32-haath-milana", Component: r_c32_haath_milana.Reel, durationInFrames: r_c32_haath_milana.durationInFrames },
  { id: "3d1-panama", Component: r_3d1_panama.Reel, durationInFrames: r_3d1_panama.durationInFrames },
  { id: "3d2-gol-dhakkan", Component: r_3d2_gol_dhakkan.Reel, durationInFrames: r_3d2_gol_dhakkan.durationInFrames },
  { id: "3d3-train-mod", Component: r_3d3_train_mod.Reel, durationInFrames: r_3d3_train_mod.durationInFrames },
  { id: "c33-dharti-rassi", Component: r_c33_dharti_rassi.Reel, durationInFrames: r_c33_dharti_rassi.durationInFrames },
  { id: "c34-badi-pizza", Component: r_c34_badi_pizza.Reel, durationInFrames: r_c34_badi_pizza.durationInFrames },
  { id: "c35-average-speed", Component: r_c35_average_speed.Reel, durationInFrames: r_c35_average_speed.durationInFrames },
  { id: "c36-teen-cut-cake", Component: r_c36_teen_cut_cake.Reel, durationInFrames: r_c36_teen_cut_cake.durationInFrames },
  { id: "c37-ghoomta-sikka", Component: r_c37_ghoomta_sikka.Reel, durationInFrames: r_c37_ghoomta_sikka.durationInFrames },
  { id: "c38-shatranj-square", Component: r_c38_shatranj_square.Reel, durationInFrames: r_c38_shatranj_square.durationInFrames },
  { id: "c39-domino", Component: r_c39_domino.Reel, durationInFrames: r_c39_domino.durationInFrames },
  { id: "c40-everest-se-ooncha", Component: r_c40_everest_se_ooncha.Reel, durationInFrames: r_c40_everest_se_ooncha.durationInFrames },
  { id: "c41-barf-glass", Component: r_c41_barf_glass.Reel, durationInFrames: r_c41_barf_glass.durationInFrames },
  { id: "c42-patri-patthar", Component: r_c42_patri_patthar.Reel, durationInFrames: r_c42_patri_patthar.durationInFrames },
  { id: "c43-khidki-gol", Component: r_c43_khidki_gol.Reel, durationInFrames: r_c43_khidki_gol.durationInFrames },
  { id: "c44-khidki-chhed", Component: r_c44_khidki_chhed.Reel, durationInFrames: r_c44_khidki_chhed.durationInFrames },
  { id: "c45-pen-dhakkan", Component: r_c45_pen_dhakkan.Reel, durationInFrames: r_c45_pen_dhakkan.durationInFrames },
  { id: "c46-golf-gaddhe", Component: r_c46_golf_gaddhe.Reel, durationInFrames: r_c46_golf_gaddhe.durationInFrames },
  { id: "c47-tyre-kaale", Component: r_c47_tyre_kaale.Reel, durationInFrames: r_c47_tyre_kaale.durationInFrames },
  { id: "c48-pul-gap", Component: r_c48_pul_gap.Reel, durationInFrames: r_c48_pul_gap.durationInFrames },
  { id: "c49-chips-hawa", Component: r_c49_chips_hawa.Reel, durationInFrames: r_c49_chips_hawa.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
