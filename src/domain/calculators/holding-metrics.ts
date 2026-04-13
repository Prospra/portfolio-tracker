import type { Holding } from "@/domain/models";

export function calculateHoldingCostValue(holding: Holding) {
  return holding.quantity * holding.unitCost * holding.fxToInr;
}

export function calculateHoldingCurrentValue(holding: Holding) {
  return holding.quantity * holding.currentPrice * holding.fxToInr;
}

export function calculateHoldingUnrealizedGainLoss(holding: Holding) {
  return calculateHoldingCurrentValue(holding) - calculateHoldingCostValue(holding);
}

export function calculateHoldingUnrealizedGainLossPercent(holding: Holding) {
  const cost = calculateHoldingCostValue(holding);
  if (cost === 0) {
    return 0;
  }

  return (calculateHoldingUnrealizedGainLoss(holding) / cost) * 100;
}
