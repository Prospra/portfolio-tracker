export type CurrencyCode = "INR" | "USD" | "SEK" | "EUR" | "GBP";

export interface FxQuote {
  pair: string;
  baseCurrency: CurrencyCode;
  quoteCurrency: CurrencyCode;
  rate: number;
  asOf: string;
  source: "manual" | "market-data";
  stale: boolean;
}
