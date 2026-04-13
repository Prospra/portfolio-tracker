import type { Asset } from "@/domain/models/asset";
import type { CurrencyCode } from "@/domain/models/currency";
import type { Holding } from "@/domain/models/holding";

export interface InvestmentGoal {
  id: string;
  label: string;
  targetAmountInInr: number;
  targetDate?: string;
}

export interface PortfolioSettings {
  baseCurrency: CurrencyCode;
  ownerLabel: string;
}

export interface PortfolioSnapshot {
  version: number;
  settings: PortfolioSettings;
  assets: Asset[];
  holdings: Holding[];
  goals: InvestmentGoal[];
  updatedAt: string;
}

export interface AllocationSlice {
  assetClass: string;
  label: string;
  valueInInr: number;
  percentage: number;
}

export interface PortfolioSummary {
  totalCostInInr: number;
  totalValueInInr: number;
  unrealizedGainLossInInr: number;
  unrealizedGainLossPercent: number;
  assetCount: number;
  holdingCount: number;
  topAllocationLabel: string;
  topAllocationPercent: number;
  goalTargetAmountInInr: number;
  goalProgressPercent: number;
  lastUpdatedAt: string;
}
