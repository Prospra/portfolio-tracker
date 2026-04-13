import type { Asset, Holding, PortfolioSnapshot } from "@/domain/models";

export interface PortfolioRepository {
  getSnapshot(): Promise<PortfolioSnapshot>;
  saveSnapshot(snapshot: PortfolioSnapshot): Promise<PortfolioSnapshot>;
  seedIfEmpty(): Promise<PortfolioSnapshot>;
  appendPortfolioItems(items: { assets: Asset[]; holdings: Holding[] }): Promise<PortfolioSnapshot>;
}
