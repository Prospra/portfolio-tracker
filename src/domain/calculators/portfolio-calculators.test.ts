import { describe, expect, it } from "vitest";

import { calculateHoldingCostValue, calculateHoldingCurrentValue } from "./holding-metrics";
import { calculateAllocationByAssetClass, calculatePortfolioSummary } from "./portfolio-calculators";
import { samplePortfolioSnapshot } from "../repositories/sample-portfolio";

describe("portfolio calculators", () => {
  it("computes cost and current value in INR for a holding", () => {
    const holding = samplePortfolioSnapshot.holdings.find((item) => item.id === "holding_vti");
    expect(holding).toBeDefined();

    expect(calculateHoldingCostValue(holding!)).toBeCloseTo(581798.4, 1);
    expect(calculateHoldingCurrentValue(holding!)).toBeCloseTo(733920, 0);
  });

  it("builds allocation slices ordered by current value", () => {
    const allocation = calculateAllocationByAssetClass(samplePortfolioSnapshot.holdings, samplePortfolioSnapshot.assets);

    expect(allocation[0]?.assetClass).toBe("real-estate");
    expect(allocation[0]?.valueInInr).toBeGreaterThan(allocation[1]?.valueInInr ?? 0);
  });

  it("builds a top-level summary with goal progress", () => {
    const summary = calculatePortfolioSummary(samplePortfolioSnapshot);

    expect(summary.totalValueInInr).toBeGreaterThan(summary.totalCostInInr);
    expect(summary.holdingCount).toBe(samplePortfolioSnapshot.holdings.length);
    expect(summary.goalProgressPercent).toBeGreaterThan(0);
  });
});
