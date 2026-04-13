import type { CurrencyCode } from "@/domain/models/currency";

export interface Holding {
  id: string;
  assetId: string;
  accountName: string;
  quantity: number;
  unitCost: number;
  currentPrice: number;
  nativeCurrency: CurrencyCode;
  fxToInr: number;
  source: "seed" | "manual" | "import";
  startDate?: string;
  maturityDate?: string;
  lastUpdatedAt: string;
  notes?: string;
  importReference?: string;
}
