import type { AssetClass } from "@/domain/models";

export const assetClassValues = [
  "indian-stock",
  "indian-mutual-fund",
  "indian-etf",
  "international-fund",
  "fixed-deposit",
  "gold",
  "real-estate",
  "crypto",
  "cash",
  "emergency-fund",
] as const satisfies readonly AssetClass[];

export const assetClassOptions: { label: string; value: AssetClass }[] = [
  { label: "Indian Stock", value: "indian-stock" },
  { label: "Indian Mutual Fund", value: "indian-mutual-fund" },
  { label: "Indian ETF", value: "indian-etf" },
  { label: "International Equity/Fund", value: "international-fund" },
  { label: "Fixed Deposit", value: "fixed-deposit" },
  { label: "Gold", value: "gold" },
  { label: "Real Estate", value: "real-estate" },
  { label: "Crypto", value: "crypto" },
  { label: "Cash", value: "cash" },
  { label: "Emergency Fund", value: "emergency-fund" },
];

export const assetClassLabels: Record<AssetClass, string> = Object.fromEntries(
  assetClassOptions.map((option) => [option.value, option.label]),
) as Record<AssetClass, string>;
