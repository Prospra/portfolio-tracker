import { z } from "zod";

import { assetClassValues } from "@/domain/constants/asset-class";
import { currencyValues } from "@/domain/constants/currencies";

export const importRowSchema = z.object({
  assetName: z.string().min(1, "Asset name is required."),
  assetClass: z.enum(assetClassValues).optional(),
  accountName: z.string().optional(),
  currency: z.enum(currencyValues).optional(),
  quantity: z.number().positive().optional(),
  unitCost: z.number().min(0).optional(),
  currentPrice: z.number().min(0).optional(),
  fxToInr: z.number().positive().optional(),
});
