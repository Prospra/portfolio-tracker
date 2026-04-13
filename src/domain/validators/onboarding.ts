import { z } from "zod";

import { assetClassValues } from "@/domain/constants/asset-class";
import { currencyValues } from "@/domain/constants/currencies";

export const onboardingSchema = z.object({
  assetName: z.string().min(2, "Asset name is required."),
  symbol: z.string().trim().optional(),
  assetClass: z.enum(assetClassValues),
  accountName: z.string().min(2, "Account or bucket is required."),
  nativeCurrency: z.enum(currencyValues),
  quantity: z.coerce.number().positive("Quantity must be greater than zero."),
  unitCost: z.coerce.number().min(0, "Cost cannot be negative."),
  currentPrice: z.coerce.number().min(0, "Current price cannot be negative."),
  fxToInr: z.coerce.number().positive("FX rate to INR must be greater than zero."),
  institution: z.string().trim().optional(),
  startDate: z.string().optional(),
  maturityDate: z.string().optional(),
  notes: z.string().trim().optional(),
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;
