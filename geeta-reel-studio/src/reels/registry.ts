// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as preview from "./preview/Reel";
import * as shlokaProof from "./shloka-proof/Reel";
import * as r_channel_trailer from "./channel-trailer/Reel";
import * as r_d1v1 from "./d1v1-karm-2-47/Reel";
import * as r_d1v2 from "./d1v2-chain-2-62/Reel";
import * as r_d1v3 from "./d1v3-khud-6-5/Reel";
import * as r_d2v1 from "./d2v1-mann-6-34/Reel";
import * as r_d2v2 from "./d2v2-abhyas-6-35/Reel";
import * as r_d2v3 from "./d2v3-phase-2-14/Reel";
import * as r_d3v1 from "./d3v1-apna-3-35/Reel";
import * as r_d3v2 from "./d3v2-follow-3-21/Reel";
import * as r_d3v3 from "./d3v3-samta-2-48/Reel";
import * as r_d1v1_punch from "./d1v1-punch/Reel";
import * as r_d4v1 from "./d4v1-kaushal-2-50/Reel";
import * as r_d4v2 from "./d4v2-prayas-2-40/Reel";
import * as r_d4v3 from "./d4v3-santulan-6-17/Reel";
import * as r_d5v1 from "./d5v1-samudra-2-70/Reel";
import * as r_d5v2 from "./d5v2-vaani-17-15/Reel";
import * as r_d5v3 from "./d5v3-samdrishti-5-18/Reel";
import * as r_q1_pehla_sawaal from "./q1-pehla-sawaal/Reel";
import * as r_q2 from "./q2-shankh-ka-naam/Reel";
import * as r_q3 from "./q3-sena-ka-hisaab/Reel";
import * as r_q4 from "./q4-kaunsa-parv/Reel";
import * as r_d7v2_vichar_18_63 from "./d7v2-vichar-18-63/Reel";
import * as r_d7v3_sharan_18_66 from "./d7v3-sharan-18-66/Reel";
import * as r_d6v1_shishya_2_7 from "./d6v1-shishya-2-7/Reel";
import * as r_d6v2_utho_2_3 from "./d6v2-utho-2-3/Reel";
import * as r_d6v3_aatma_2_20 from "./d6v3-aatma-2-20/Reel";
import * as r_d7v1_dharm_4_7 from "./d7v1-dharm-4-7/Reel";
import * as r_d7v1b_teen_4_8 from "./d7v1b-teen-4-8/Reel";
import * as r_d8v1_dushman_3_37 from "./d8v1-dushman-3-37/Reel";
import * as r_d8v2_dhuaan_3_38 from "./d8v2-dhuaan-3-38/Reel";
import * as r_d8v3_indriyan_3_41 from "./d8v3-indriyan-3-41/Reel";
import * as r_d9v1_seedhi_3_42 from "./d9v1-seedhi-3-42/Reel";
import * as r_d9v2_mahabaho_3_43 from "./d9v2-mahabaho-3-43/Reel";
import * as r_q5_surya_se_manu from "./q5-surya-se-manu/Reel";
import * as r_q6_rajarshi_4_2 from "./q6-rajarshi-4-2/Reel";
import * as r_q7_uttam_rahasya_4_3 from "./q7-uttam-rahasya-4-3/Reel";
import * as r_q8_arjun_ka_sawaal_4_4 from "./q8-arjun-ka-sawaal-4-4/Reel";
import * as r_q9_bahut_janm_4_5 from "./q9-bahut-janm-4-5/Reel";
import * as r_q10_prakriti_4_6 from "./q10-prakriti-4-6/Reel";
import * as r_q11_sabse_bade_pandav from "./q11-sabse-bade-pandav/Reel";
import * as r_q12_yuddh_kitne_din from "./q12-yuddh-kitne-din/Reel";
import * as r_q13_pandav_senapati from "./q13-pandav-senapati/Reel";
import * as r_3d1_chakravyuh from "./3d1-chakravyuh/Reel";
import * as r_3d2_lakshagriha from "./3d2-lakshagriha/Reel";
import * as r_3d3_akshauhini from "./3d3-akshauhini/Reel";
import * as r_q14_chidiya_ka_nishana from "./q14-chidiya-ka-nishana/Reel";
import * as r_q15_bhishma_58_raatein from "./q15-bhishma-58-raatein/Reel";
import * as r_q16_paanch_gaon from "./q16-paanch-gaon/Reel";
import * as r_q17_kitne_bache from "./q17-kitne-bache/Reel";
import * as r_q18_shalya_ki_daawat from "./q18-shalya-ki-daawat/Reel";
import * as r_q19_paanch_teer from "./q19-paanch-teer/Reel";
import * as r_q20_shami_ka_ped from "./q20-shami-ka-ped/Reel";
import * as r_q21_karna_ki_shakti from "./q21-karna-ki-shakti/Reel";
import * as r_q22_yaksh_ka_sawaal from "./q22-yaksh-ka-sawaal/Reel";
import * as r_q23_bheem_ki_thali from "./q23-bheem-ki-thali/Reel";
import * as r_q24_swarg_ka_saathi from "./q24-swarg-ka-saathi/Reel";
import * as r_q25_pehla_mauka from "./q25-pehla-mauka/Reel";
import * as r_q26_kavach_kyun_utaara from "./q26-kavach-kyun-utaara/Reel";
import * as r_q27_bhishma_ka_raaz from "./q27-bhishma-ka-raaz/Reel";
import * as r_q28_teeron_ka_takiya from "./q28-teeron-ka-takiya/Reel";
import * as r_q29_zameen_mein_teer from "./q29-zameen-mein-teer/Reel";
import * as r_q30_karna_ke_aansu from "./q30-karna-ke-aansu/Reel";
import * as r_q31_drona_ko_kyun_chuna from "./q31-drona-ko-kyun-chuna/Reel";
import * as r_q32_zinda_pakadna from "./q32-zinda-pakadna/Reel";
import * as r_q33_trigart_ki_kasam from "./q33-trigart-ki-kasam/Reel";
import * as r_q34_hazaaron_roop from "./q34-hazaaron-roop/Reel";
import * as r_q35_yudhishthir_kaise_bache from "./q35-yudhishthir-kaise-bache/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  {
    id: "Preview",
    Component: preview.Reel,
    durationInFrames: preview.durationInFrames,
    variants: [
      { suffix: "ParchmentDawn", props: { brand: PRESETS.parchmentDawn } },
      { suffix: "YamunaBlue", props: { brand: PRESETS.yamunaBlue } },
    ],
  },
  { id: "ShlokaProof", Component: shlokaProof.Reel, durationInFrames: shlokaProof.durationInFrames },
  { id: "channel-trailer", Component: r_channel_trailer.Reel, durationInFrames: r_channel_trailer.durationInFrames },
  { id: "d1v1-karm-2-47", Component: r_d1v1.Reel, durationInFrames: r_d1v1.durationInFrames },
  { id: "d1v1-punch", Component: r_d1v1_punch.Reel, durationInFrames: r_d1v1_punch.durationInFrames },
  { id: "d1v2-chain-2-62", Component: r_d1v2.Reel, durationInFrames: r_d1v2.durationInFrames },
  { id: "d1v3-khud-6-5", Component: r_d1v3.Reel, durationInFrames: r_d1v3.durationInFrames },
  { id: "d2v1-mann-6-34", Component: r_d2v1.Reel, durationInFrames: r_d2v1.durationInFrames },
  { id: "d2v2-abhyas-6-35", Component: r_d2v2.Reel, durationInFrames: r_d2v2.durationInFrames },
  { id: "d2v3-phase-2-14", Component: r_d2v3.Reel, durationInFrames: r_d2v3.durationInFrames },
  { id: "d3v1-apna-3-35", Component: r_d3v1.Reel, durationInFrames: r_d3v1.durationInFrames },
  { id: "d3v2-follow-3-21", Component: r_d3v2.Reel, durationInFrames: r_d3v2.durationInFrames },
  { id: "d3v3-samta-2-48", Component: r_d3v3.Reel, durationInFrames: r_d3v3.durationInFrames },
  { id: "d4v1-kaushal-2-50", Component: r_d4v1.Reel, durationInFrames: r_d4v1.durationInFrames },
  { id: "d4v2-prayas-2-40", Component: r_d4v2.Reel, durationInFrames: r_d4v2.durationInFrames },
  { id: "d4v3-santulan-6-17", Component: r_d4v3.Reel, durationInFrames: r_d4v3.durationInFrames },
  { id: "d5v1-samudra-2-70", Component: r_d5v1.Reel, durationInFrames: r_d5v1.durationInFrames },
  { id: "d5v2-vaani-17-15", Component: r_d5v2.Reel, durationInFrames: r_d5v2.durationInFrames },
  { id: "d5v3-samdrishti-5-18", Component: r_d5v3.Reel, durationInFrames: r_d5v3.durationInFrames },
  { id: "q1-pehla-sawaal", Component: r_q1_pehla_sawaal.Reel, durationInFrames: r_q1_pehla_sawaal.durationInFrames },
  { id: "q2-shankh-ka-naam", Component: r_q2.Reel, durationInFrames: r_q2.durationInFrames },
  { id: "q3-sena-ka-hisaab", Component: r_q3.Reel, durationInFrames: r_q3.durationInFrames },
  { id: "q4-kaunsa-parv", Component: r_q4.Reel, durationInFrames: r_q4.durationInFrames },
  { id: "d7v2-vichar-18-63", Component: r_d7v2_vichar_18_63.Reel, durationInFrames: r_d7v2_vichar_18_63.durationInFrames },
  { id: "d7v3-sharan-18-66", Component: r_d7v3_sharan_18_66.Reel, durationInFrames: r_d7v3_sharan_18_66.durationInFrames },
  { id: "d6v1-shishya-2-7", Component: r_d6v1_shishya_2_7.Reel, durationInFrames: r_d6v1_shishya_2_7.durationInFrames },
  { id: "d6v2-utho-2-3", Component: r_d6v2_utho_2_3.Reel, durationInFrames: r_d6v2_utho_2_3.durationInFrames },
  { id: "d6v3-aatma-2-20", Component: r_d6v3_aatma_2_20.Reel, durationInFrames: r_d6v3_aatma_2_20.durationInFrames },
  { id: "d7v1-dharm-4-7", Component: r_d7v1_dharm_4_7.Reel, durationInFrames: r_d7v1_dharm_4_7.durationInFrames },
  { id: "d7v1b-teen-4-8", Component: r_d7v1b_teen_4_8.Reel, durationInFrames: r_d7v1b_teen_4_8.durationInFrames },
  { id: "d8v1-dushman-3-37", Component: r_d8v1_dushman_3_37.Reel, durationInFrames: r_d8v1_dushman_3_37.durationInFrames },
  { id: "d8v2-dhuaan-3-38", Component: r_d8v2_dhuaan_3_38.Reel, durationInFrames: r_d8v2_dhuaan_3_38.durationInFrames },
  { id: "d8v3-indriyan-3-41", Component: r_d8v3_indriyan_3_41.Reel, durationInFrames: r_d8v3_indriyan_3_41.durationInFrames },
  { id: "d9v1-seedhi-3-42", Component: r_d9v1_seedhi_3_42.Reel, durationInFrames: r_d9v1_seedhi_3_42.durationInFrames },
  { id: "d9v2-mahabaho-3-43", Component: r_d9v2_mahabaho_3_43.Reel, durationInFrames: r_d9v2_mahabaho_3_43.durationInFrames },
  { id: "q5-surya-se-manu", Component: r_q5_surya_se_manu.Reel, durationInFrames: r_q5_surya_se_manu.durationInFrames },
  { id: "q6-rajarshi-4-2", Component: r_q6_rajarshi_4_2.Reel, durationInFrames: r_q6_rajarshi_4_2.durationInFrames },
  { id: "q7-uttam-rahasya-4-3", Component: r_q7_uttam_rahasya_4_3.Reel, durationInFrames: r_q7_uttam_rahasya_4_3.durationInFrames },
  { id: "q8-arjun-ka-sawaal-4-4", Component: r_q8_arjun_ka_sawaal_4_4.Reel, durationInFrames: r_q8_arjun_ka_sawaal_4_4.durationInFrames },
  { id: "q9-bahut-janm-4-5", Component: r_q9_bahut_janm_4_5.Reel, durationInFrames: r_q9_bahut_janm_4_5.durationInFrames },
  { id: "q10-prakriti-4-6", Component: r_q10_prakriti_4_6.Reel, durationInFrames: r_q10_prakriti_4_6.durationInFrames },
  { id: "q11-sabse-bade-pandav", Component: r_q11_sabse_bade_pandav.Reel, durationInFrames: r_q11_sabse_bade_pandav.durationInFrames },
  { id: "q12-yuddh-kitne-din", Component: r_q12_yuddh_kitne_din.Reel, durationInFrames: r_q12_yuddh_kitne_din.durationInFrames },
  { id: "q13-pandav-senapati", Component: r_q13_pandav_senapati.Reel, durationInFrames: r_q13_pandav_senapati.durationInFrames },
  { id: "3d1-chakravyuh", Component: r_3d1_chakravyuh.Reel, durationInFrames: r_3d1_chakravyuh.durationInFrames },
  { id: "3d2-lakshagriha", Component: r_3d2_lakshagriha.Reel, durationInFrames: r_3d2_lakshagriha.durationInFrames },
  { id: "3d3-akshauhini", Component: r_3d3_akshauhini.Reel, durationInFrames: r_3d3_akshauhini.durationInFrames },
  { id: "q14-chidiya-ka-nishana", Component: r_q14_chidiya_ka_nishana.Reel, durationInFrames: r_q14_chidiya_ka_nishana.durationInFrames },
  { id: "q15-bhishma-58-raatein", Component: r_q15_bhishma_58_raatein.Reel, durationInFrames: r_q15_bhishma_58_raatein.durationInFrames },
  { id: "q16-paanch-gaon", Component: r_q16_paanch_gaon.Reel, durationInFrames: r_q16_paanch_gaon.durationInFrames },
  { id: "q17-kitne-bache", Component: r_q17_kitne_bache.Reel, durationInFrames: r_q17_kitne_bache.durationInFrames },
  { id: "q18-shalya-ki-daawat", Component: r_q18_shalya_ki_daawat.Reel, durationInFrames: r_q18_shalya_ki_daawat.durationInFrames },
  { id: "q19-paanch-teer", Component: r_q19_paanch_teer.Reel, durationInFrames: r_q19_paanch_teer.durationInFrames },
  { id: "q20-shami-ka-ped", Component: r_q20_shami_ka_ped.Reel, durationInFrames: r_q20_shami_ka_ped.durationInFrames },
  { id: "q21-karna-ki-shakti", Component: r_q21_karna_ki_shakti.Reel, durationInFrames: r_q21_karna_ki_shakti.durationInFrames },
  { id: "q22-yaksh-ka-sawaal", Component: r_q22_yaksh_ka_sawaal.Reel, durationInFrames: r_q22_yaksh_ka_sawaal.durationInFrames },
  { id: "q23-bheem-ki-thali", Component: r_q23_bheem_ki_thali.Reel, durationInFrames: r_q23_bheem_ki_thali.durationInFrames },
  { id: "q24-swarg-ka-saathi", Component: r_q24_swarg_ka_saathi.Reel, durationInFrames: r_q24_swarg_ka_saathi.durationInFrames },
  { id: "q25-pehla-mauka", Component: r_q25_pehla_mauka.Reel, durationInFrames: r_q25_pehla_mauka.durationInFrames },
  { id: "q26-kavach-kyun-utaara", Component: r_q26_kavach_kyun_utaara.Reel, durationInFrames: r_q26_kavach_kyun_utaara.durationInFrames },
  { id: "q27-bhishma-ka-raaz", Component: r_q27_bhishma_ka_raaz.Reel, durationInFrames: r_q27_bhishma_ka_raaz.durationInFrames },
  { id: "q28-teeron-ka-takiya", Component: r_q28_teeron_ka_takiya.Reel, durationInFrames: r_q28_teeron_ka_takiya.durationInFrames },
  { id: "q29-zameen-mein-teer", Component: r_q29_zameen_mein_teer.Reel, durationInFrames: r_q29_zameen_mein_teer.durationInFrames },
  { id: "q30-karna-ke-aansu", Component: r_q30_karna_ke_aansu.Reel, durationInFrames: r_q30_karna_ke_aansu.durationInFrames },
  { id: "q31-drona-ko-kyun-chuna", Component: r_q31_drona_ko_kyun_chuna.Reel, durationInFrames: r_q31_drona_ko_kyun_chuna.durationInFrames },
  { id: "q32-zinda-pakadna", Component: r_q32_zinda_pakadna.Reel, durationInFrames: r_q32_zinda_pakadna.durationInFrames },
  { id: "q33-trigart-ki-kasam", Component: r_q33_trigart_ki_kasam.Reel, durationInFrames: r_q33_trigart_ki_kasam.durationInFrames },
  { id: "q34-hazaaron-roop", Component: r_q34_hazaaron_roop.Reel, durationInFrames: r_q34_hazaaron_roop.durationInFrames },
  { id: "q35-yudhishthir-kaise-bache", Component: r_q35_yudhishthir_kaise_bache.Reel, durationInFrames: r_q35_yudhishthir_kaise_bache.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
