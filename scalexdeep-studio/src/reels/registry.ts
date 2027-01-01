// Every reel the studio and the renderer know about. `npm run new -- <id>` adds a line here.
import type React from "react";
import type { ReelProps } from "../components";
import type { Word } from "../timing";
import { PRESETS } from "../presets";
import * as preview from "./preview/Reel";
import * as r_d1_rto_30 from "./d1-rto-30/Reel";
import * as r_d2_cod_late from "./d2-cod-late/Reel";
import * as r_d3_one_courier from "./d3-one-courier/Reel";
import * as r_d4_prepaid_discount from "./d4-prepaid-discount/Reel";
import * as r_d5_cod_confirm from "./d5-cod-confirm/Reel";
import * as r_d6_ndr_message from "./d6-ndr-message/Reel";
import * as r_d7_delivered_roas from "./d7-delivered-roas/Reel";
import * as r_d8_repeat_rto from "./d8-repeat-rto/Reel";
import * as r_d9_box_weight from "./d9-box-weight/Reel";
import * as r_d10_address_line from "./d10-address-line/Reel";
import * as r_d11_rto_missing from "./d11-rto-missing/Reel";
import * as r_d12_pincode_cod from "./d12-pincode-cod/Reel";
import * as r_d13_duplicate_order from "./d13-duplicate-order/Reel";
import * as r_d14_remittance_gap from "./d14-remittance-gap/Reel";
import * as r_d15_rto_restock from "./d15-rto-restock/Reel";
import * as r_d16_rto_cod_fee from "./d16-rto-cod-fee/Reel";
import * as r_d17_rto_damaged from "./d17-rto-damaged/Reel";
import * as r_d18_fake_attempt from "./d18-fake-attempt/Reel";
import * as r_d19_cod_advance from "./d19-cod-advance/Reel";
import * as r_d20_cancel_shipped from "./d20-cancel-shipped/Reel";
import * as r_d21_wrong_size from "./d21-wrong-size/Reel";
import * as r_d22_wrong_zone from "./d22-wrong-zone/Reel";
import * as r_d23_early_cod_fee from "./d23-early-cod-fee/Reel";
// <new-reel-imports>

export type ReelEntry = {
  id: string;
  Component: React.FC<ReelProps>;
  durationInFrames: number;
  /** Extra compositions of the same reel with other props, e.g. another brand preset. */
  variants?: { suffix: string; props: ReelProps }[];
};

export const REELS: ReelEntry[] = [
  { id: "Preview", Component: preview.Reel, durationInFrames: preview.durationInFrames, variants: [{ suffix: "Day", props: { brand: PRESETS.ledgerDay } }] },
  { id: "d1-rto-30", Component: r_d1_rto_30.Reel, durationInFrames: r_d1_rto_30.durationInFrames },
  { id: "d2-cod-late", Component: r_d2_cod_late.Reel, durationInFrames: r_d2_cod_late.durationInFrames },
  { id: "d3-one-courier", Component: r_d3_one_courier.Reel, durationInFrames: r_d3_one_courier.durationInFrames },
  { id: "d4-prepaid-discount", Component: r_d4_prepaid_discount.Reel, durationInFrames: r_d4_prepaid_discount.durationInFrames },
  { id: "d5-cod-confirm", Component: r_d5_cod_confirm.Reel, durationInFrames: r_d5_cod_confirm.durationInFrames },
  { id: "d6-ndr-message", Component: r_d6_ndr_message.Reel, durationInFrames: r_d6_ndr_message.durationInFrames },
  { id: "d7-delivered-roas", Component: r_d7_delivered_roas.Reel, durationInFrames: r_d7_delivered_roas.durationInFrames },
  { id: "d8-repeat-rto", Component: r_d8_repeat_rto.Reel, durationInFrames: r_d8_repeat_rto.durationInFrames },
  { id: "d9-box-weight", Component: r_d9_box_weight.Reel, durationInFrames: r_d9_box_weight.durationInFrames },
  { id: "d10-address-line", Component: r_d10_address_line.Reel, durationInFrames: r_d10_address_line.durationInFrames },
  { id: "d11-rto-missing", Component: r_d11_rto_missing.Reel, durationInFrames: r_d11_rto_missing.durationInFrames },
  { id: "d12-pincode-cod", Component: r_d12_pincode_cod.Reel, durationInFrames: r_d12_pincode_cod.durationInFrames },
  { id: "d13-duplicate-order", Component: r_d13_duplicate_order.Reel, durationInFrames: r_d13_duplicate_order.durationInFrames },
  { id: "d14-remittance-gap", Component: r_d14_remittance_gap.Reel, durationInFrames: r_d14_remittance_gap.durationInFrames },
  { id: "d15-rto-restock", Component: r_d15_rto_restock.Reel, durationInFrames: r_d15_rto_restock.durationInFrames },
  { id: "d16-rto-cod-fee", Component: r_d16_rto_cod_fee.Reel, durationInFrames: r_d16_rto_cod_fee.durationInFrames },
  { id: "d17-rto-damaged", Component: r_d17_rto_damaged.Reel, durationInFrames: r_d17_rto_damaged.durationInFrames },
  { id: "d18-fake-attempt", Component: r_d18_fake_attempt.Reel, durationInFrames: r_d18_fake_attempt.durationInFrames },
  { id: "d19-cod-advance", Component: r_d19_cod_advance.Reel, durationInFrames: r_d19_cod_advance.durationInFrames },
  { id: "d20-cancel-shipped", Component: r_d20_cancel_shipped.Reel, durationInFrames: r_d20_cancel_shipped.durationInFrames },
  { id: "d21-wrong-size", Component: r_d21_wrong_size.Reel, durationInFrames: r_d21_wrong_size.durationInFrames },
  { id: "d22-wrong-zone", Component: r_d22_wrong_zone.Reel, durationInFrames: r_d22_wrong_zone.durationInFrames },
  { id: "d23-early-cod-fee", Component: r_d23_early_cod_fee.Reel, durationInFrames: r_d23_early_cod_fee.durationInFrames },
  // <new-reel-entries>
];

export type { Word };
