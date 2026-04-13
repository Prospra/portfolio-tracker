import {
  calculateHoldingCostValue,
  calculateHoldingCurrentValue,
  calculateHoldingUnrealizedGainLoss,
  calculateHoldingUnrealizedGainLossPercent,
} from "@/domain/calculators/holding-metrics";
import { assetClassLabels } from "@/domain/constants/asset-class";
import type { Asset, Holding, HoldingsRowViewModel } from "@/domain/models";

export function mapHoldingsToRows(holdings: Holding[], assets: Asset[]): HoldingsRowViewModel[] {
  const assetLookup = new Map(assets.map((asset) => [asset.id, asset]));
  const totalPortfolioValue = holdings.reduce((sum, holding) => sum + calculateHoldingCurrentValue(holding), 0);

  return holdings
    .map((holding) => {
      const asset = assetLookup.get(holding.assetId);
      if (!asset) {
        return null;
      }

      const currentValue = calculateHoldingCurrentValue(holding);
      const row: HoldingsRowViewModel = {
        id: holding.id,
        assetId: asset.id,
        assetName: asset.name,
        symbol: asset.symbol,
        assetClass: asset.assetClass,
        accountName: holding.accountName,
        sourceLabel: holding.source === "import" ? "Imported" : holding.source === "manual" ? "Manual" : "Seed",
        nativeCurrency: holding.nativeCurrency,
        quantity: holding.quantity,
        currentPrice: holding.currentPrice,
        unitCost: holding.unitCost,
        costValueInInr: calculateHoldingCostValue(holding),
        currentValueInInr: currentValue,
        pnlInInr: calculateHoldingUnrealizedGainLoss(holding),
        pnlPercent: calculateHoldingUnrealizedGainLossPercent(holding),
        allocationPercent: totalPortfolioValue === 0 ? 0 : (currentValue / totalPortfolioValue) * 100,
        fxToInr: holding.fxToInr,
        lastUpdatedAt: holding.lastUpdatedAt,
      };

      return row;
    })
    .filter((value): value is HoldingsRowViewModel => value !== null)
    .sort((left, right) => right.currentValueInInr - left.currentValueInInr)
    .map((row) => ({
      ...row,
      sourceLabel: `${row.sourceLabel} · ${assetClassLabels[row.assetClass]}`,
    }));
}
