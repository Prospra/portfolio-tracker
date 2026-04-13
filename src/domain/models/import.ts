import type { AssetClass, CurrencyCode } from "@/domain/models";

export interface RawImportRow {
  rowNumber: number;
  values: Record<string, string>;
}

export interface ImportedRow {
  rowNumber: number;
  raw: Record<string, string>;
  assetName: string;
  symbol?: string;
  assetClass?: AssetClass;
  accountName?: string;
  currency?: CurrencyCode;
  quantity?: number;
  unitCost?: number;
  currentPrice?: number;
  fxToInr?: number;
  notes?: string;
  errors: string[];
  warnings: string[];
}

export interface ImportColumnMapping {
  assetName?: string;
  symbol?: string;
  assetClass?: string;
  accountName?: string;
  currency?: string;
  quantity?: string;
  unitCost?: string;
  currentPrice?: string;
  fxToInr?: string;
  notes?: string;
}

export interface ImportPreviewResult {
  fileName: string;
  format: "csv" | "xlsx";
  headers: string[];
  columnMapping: ImportColumnMapping;
  rows: ImportedRow[];
  validRowCount: number;
  invalidRowCount: number;
  warnings: string[];
}
