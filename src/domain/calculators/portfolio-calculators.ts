import { assetClassLabels } from "@/domain/constants/asset-class";
import type { AllocationSlice, Asset, Holding, PortfolioSnapshot, PortfolioSummary } from "@/domain/models";
import {
  calculateHoldingCostValue,
  calculateHoldingCurrentValue,
  calculateHoldingUnrealizedGainLoss,
} from "@/domain/calculators/holding-metrics";

export function calculateAllocationByAssetClass(holdings: Holding[], assets: Asset[]): AllocationSlice[] {
  const assetLookup = new Map(assets.map((asset) => [asset.id, asset]));
  const totalValue = holdings.reduce((sum, holding) => sum + calculateHoldingCurrentValue(holding), 0);
  const valueByClass = new Map<string, number>();

  holdings.forEach((holding) => {
    const asset = assetLookup.get(holding.assetId);
    if (!asset) {
      return;
    }

    const nextValue = (valueByClass.get(asset.assetClass) ?? 0) + calculateHoldingCurrentValue(holding);
    valueByClass.set(asset.assetClass, nextValue);
  });

  return [...valueByClass.entries()]
    .map(([assetClass, valueInInr]) => ({
      assetClass,
      label: assetClassLabels[assetClass as keyof typeof assetClassLabels] ?? assetClass,
      valueInInr,
      percentage: totalValue === 0 ? 0 : (valueInInr / totalValue) * 100,
    }))
    .sort((left, right) => right.valueInInr - left.valueInInr);
}

export function calculatePortfolioSummary(snapshot: PortfolioSnapshot): PortfolioSummary {
  const totalCostInInr = snapshot.holdings.reduce((sum, holding) => sum + calculateHoldingCostValue(holding), 0);
  const totalValueInInr = snapshot.holdings.reduce((sum, holding) => sum + calculateHoldingCurrentValue(holding), 0);
  const unrealizedGainLossInInr = snapshot.holdings.reduce(
    (sum, holding) => sum + calculateHoldingUnrealizedGainLoss(holding),
    0,
  );
  const allocation = calculateAllocationByAssetClass(snapshot.holdings, snapshot.assets);
  const primaryGoal = snapshot.goals[0];

  return {
    totalCostInInr,
    totalValueInInr,
    unrealizedGainLossInInr,
    unrealizedGainLossPercent: totalCostInInr === 0 ? 0 : (unrealizedGainLossInInr / totalCostInInr) * 100,
    assetCount: snapshot.assets.length,
    holdingCount: snapshot.holdings.length,
    topAllocationLabel: allocation[0]?.label ?? "No holdings",
    topAllocationPercent: allocation[0]?.percentage ?? 0,
    goalTargetAmountInInr: primaryGoal?.targetAmountInInr ?? 0,
    goalProgressPercent:
      primaryGoal && primaryGoal.targetAmountInInr > 0 ? (totalValueInInr / primaryGoal.targetAmountInInr) * 100 : 0,
    lastUpdatedAt: snapshot.updatedAt,
  };
}
