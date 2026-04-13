import type { FxQuote } from "@/domain/models";

export interface MarketDataService {
  getFxQuote(baseCurrency: string, quoteCurrency: string): Promise<FxQuote | null>;
}
