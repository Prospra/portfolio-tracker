import type { Asset, Holding, PortfolioSnapshot } from "@/domain/models";
import type { StorageAdapter } from "@/lib/storage/storage-adapter";
import { samplePortfolioSnapshot } from "@/domain/repositories/sample-portfolio";
import type { PortfolioRepository } from "@/domain/repositories/portfolio-repository";

const STORAGE_KEY = "portfolio-tracker::snapshot";
const SNAPSHOT_VERSION = 1;

export class LocalPortfolioRepository implements PortfolioRepository {
  constructor(private readonly storage: StorageAdapter) {}

  async getSnapshot() {
    return this.seedIfEmpty();
  }

  async saveSnapshot(snapshot: PortfolioSnapshot) {
    const nextSnapshot = {
      ...snapshot,
      version: SNAPSHOT_VERSION,
      updatedAt: new Date().toISOString(),
    };

    this.storage.setItem(STORAGE_KEY, JSON.stringify(nextSnapshot));
    return nextSnapshot;
  }

  async seedIfEmpty() {
    const raw = this.storage.getItem(STORAGE_KEY);

    if (!raw) {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(samplePortfolioSnapshot));
      return samplePortfolioSnapshot;
    }

    try {
      const parsed = JSON.parse(raw) as PortfolioSnapshot;
      if (parsed.version !== SNAPSHOT_VERSION) {
        this.storage.setItem(STORAGE_KEY, JSON.stringify(samplePortfolioSnapshot));
        return samplePortfolioSnapshot;
      }

      return parsed;
    } catch {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(samplePortfolioSnapshot));
      return samplePortfolioSnapshot;
    }
  }

  async appendPortfolioItems(items: { assets: Asset[]; holdings: Holding[] }) {
    const snapshot = await this.getSnapshot();

    return this.saveSnapshot({
      ...snapshot,
      assets: [...snapshot.assets, ...items.assets],
      holdings: [...snapshot.holdings, ...items.holdings],
    });
  }
}
