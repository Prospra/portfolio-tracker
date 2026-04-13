import type { AssetClass, CurrencyCode } from "@/domain/models";

export interface HoldingsRowViewModel {
  id: string;
  assetId: string;
  assetName: string;
  symbol?: string;
  assetClass: AssetClass;
  accountName: string;
  sourceLabel: string;
  nativeCurrency: CurrencyCode;
  quantity: number;
  currentPrice: number;
  unitCost: number;
  costValueInInr: number;
  currentValueInInr: number;
  pnlInInr: number;
  pnlPercent: number;
  allocationPercent: number;
  fxToInr: number;
  lastUpdatedAt: string;
}
