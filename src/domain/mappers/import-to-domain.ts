import { createId } from "@/lib/utils/id";
import type { Asset, Holding, ImportedRow } from "@/domain/models";

export function mapImportedRowToDomain(row: ImportedRow): { asset: Asset; holding: Holding } {
  const timestamp = new Date().toISOString();
  const assetId = createId("asset");

  return {
    asset: {
      id: assetId,
      name: row.assetName,
      symbol: row.symbol || undefined,
      assetClass: row.assetClass ?? "cash",
      nativeCurrency: row.currency ?? "INR",
      source: "import",
      valuationMethod: "manual",
      createdAt: timestamp,
      updatedAt: timestamp,
      notes: row.notes,
    },
    holding: {
      id: createId("holding"),
      assetId,
      accountName: row.accountName || "Imported holdings",
      quantity: row.quantity ?? 1,
      unitCost: row.unitCost ?? row.currentPrice ?? 0,
      currentPrice: row.currentPrice ?? row.unitCost ?? 0,
      nativeCurrency: row.currency ?? "INR",
      fxToInr: row.fxToInr ?? 1,
      source: "import",
      importReference: `row-${row.rowNumber}`,
      lastUpdatedAt: timestamp,
      notes: row.notes,
    },
  };
}
