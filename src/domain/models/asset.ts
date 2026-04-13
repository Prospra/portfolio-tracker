import type { CurrencyCode } from "@/domain/models/currency";

export type AssetClass =
  | "indian-stock"
  | "indian-mutual-fund"
  | "indian-etf"
  | "international-fund"
  | "fixed-deposit"
  | "gold"
  | "real-estate"
  | "crypto"
  | "cash"
  | "emergency-fund";

export type AssetSource = "seed" | "manual" | "import";

export interface Asset {
  id: string;
  name: string;
  symbol?: string;
  assetClass: AssetClass;
  nativeCurrency: CurrencyCode;
  source: AssetSource;
  valuationMethod: "quoted" | "manual";
  institution?: string;
  market?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
