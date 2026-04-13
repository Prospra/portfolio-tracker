import type { AllocationSlice, HoldingsRowViewModel, PortfolioSnapshot, PortfolioSummary } from "@/domain/models";

export interface PortfolioOverview {
  snapshot: PortfolioSnapshot;
  summary: PortfolioSummary;
  allocation: AllocationSlice[];
  holdings: HoldingsRowViewModel[];
}

export interface PortfolioService {
  getOverview(): Promise<PortfolioOverview>;
  getSnapshot(): Promise<PortfolioSnapshot>;
  seedIfEmpty(): Promise<void>;
  resetToSeedData(): Promise<void>;
}
