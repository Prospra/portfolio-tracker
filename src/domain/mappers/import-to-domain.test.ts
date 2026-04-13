import { describe, expect, it } from "vitest";

import { mapImportedRowToDomain } from "./import-to-domain";

describe("mapImportedRowToDomain", () => {
  it("preserves import row values while normalizing to asset and holding entities", () => {
    const mapped = mapImportedRowToDomain({
      rowNumber: 4,
      raw: {
        "Asset Name": "HDFC Bank",
      },
      assetName: "HDFC Bank",
      symbol: "HDFCBANK",
      assetClass: "indian-stock",
      accountName: "Zerodha",
      currency: "INR",
      quantity: 24,
      unitCost: 1420,
      currentPrice: 1685,
      fxToInr: 1,
      notes: "Imported test row",
      errors: [],
      warnings: [],
    });

    expect(mapped.asset.assetClass).toBe("indian-stock");
    expect(mapped.asset.name).toBe("HDFC Bank");
    expect(mapped.holding.accountName).toBe("Zerodha");
    expect(mapped.holding.quantity).toBe(24);
    expect(mapped.holding.currentPrice).toBe(1685);
    expect(mapped.holding.assetId).toBe(mapped.asset.id);
  });
});
