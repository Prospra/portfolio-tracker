import Papa from "papaparse";
import readXlsxFile from "read-excel-file";

import { calculateAllocationByAssetClass, calculatePortfolioSummary } from "@/domain/calculators/portfolio-calculators";
import { mapImportedRowToDomain } from "@/domain/mappers/import-to-domain";
import { mapHoldingsToRows } from "@/domain/mappers/portfolio-view-mappers";
import type {
  Asset,
  CurrencyCode,
  Holding,
  ImportColumnMapping,
  ImportPreviewResult,
  ImportedRow,
  PortfolioSnapshot,
} from "@/domain/models";
import { LocalPortfolioRepository } from "@/domain/repositories/local-portfolio-repository";
import type { ImportService } from "@/domain/services/import-service";
import type { OnboardingService } from "@/domain/services/onboarding-service";
import type { PortfolioService } from "@/domain/services/portfolio-service";
import type { OnboardingFormValues } from "@/domain/validators/onboarding";
import { LocalStorageAdapter } from "@/lib/storage/local-storage-adapter";
import { createId } from "@/lib/utils/id";

const storage = new LocalStorageAdapter();
const repository = new LocalPortfolioRepository(storage);
const portfolioEventName = "portfolio-tracker:updated";

function emitPortfolioUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(portfolioEventName));
  }
}

function findMatchingAsset(snapshot: PortfolioSnapshot, candidate: Pick<Asset, "name" | "symbol" | "assetClass" | "nativeCurrency">) {
  const normalizedName = candidate.name.trim().toLowerCase();
  const normalizedSymbol = candidate.symbol?.trim().toLowerCase();

  return snapshot.assets.find((asset) => {
    const nameMatch = asset.name.trim().toLowerCase() === normalizedName;
    const classMatch = asset.assetClass === candidate.assetClass;
    const currencyMatch = asset.nativeCurrency === candidate.nativeCurrency;
    const symbolMatch = normalizedSymbol ? asset.symbol?.trim().toLowerCase() === normalizedSymbol : true;

    return nameMatch && classMatch && currencyMatch && symbolMatch;
  });
}

function normalizeHeader(header: string) {
  return header.toLowerCase().trim().replace(/[^a-z0-9]+/g, " ");
}

function detectColumns(headers: string[]): ImportColumnMapping {
  const lookup = Object.fromEntries(headers.map((header) => [normalizeHeader(header), header]));
  const pick = (matches: string[]) => matches.map((match) => lookup[match]).find(Boolean);

  return {
    assetName: pick(["asset name", "name", "instrument", "security"]),
    symbol: pick(["symbol", "ticker"]),
    assetClass: pick(["asset class", "category", "asset type"]),
    accountName: pick(["account", "account name", "platform", "broker"]),
    currency: pick(["currency", "native currency"]),
    quantity: pick(["quantity", "units", "shares"]),
    unitCost: pick(["unit cost", "cost", "avg cost", "average cost"]),
    currentPrice: pick(["current price", "price", "ltp", "latest price"]),
    fxToInr: pick(["fx to inr", "inr fx", "exchange rate"]),
    notes: pick(["notes", "comment"]),
  };
}

function readFileAsArrayBuffer(file: File) {
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file."));
    reader.readAsArrayBuffer(file);
  });
}

function readFileAsText(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file."));
    reader.readAsText(file);
  });
}

function parseNumber(value?: string) {
  if (!value) {
    return undefined;
  }

  const normalized = value.replace(/,/g, "").trim();
  if (!normalized) {
    return undefined;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeAssetClass(value?: string): Asset["assetClass"] | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.toLowerCase().trim();
  const mapping: Record<string, Asset["assetClass"]> = {
    stock: "indian-stock",
    stocks: "indian-stock",
    "indian stock": "indian-stock",
    "mutual fund": "indian-mutual-fund",
    mutualfund: "indian-mutual-fund",
    mf: "indian-mutual-fund",
    etf: "indian-etf",
    "indian etf": "indian-etf",
    international: "international-fund",
    "international fund": "international-fund",
    "us stock": "international-fund",
    fd: "fixed-deposit",
    "fixed deposit": "fixed-deposit",
    gold: "gold",
    crypto: "crypto",
    cash: "cash",
    "emergency fund": "emergency-fund",
    "real estate": "real-estate",
    property: "real-estate",
  };

  return mapping[normalized];
}

function normalizeCurrency(value?: string): CurrencyCode | undefined {
  if (!value) {
    return undefined;
  }

  const upper = value.toUpperCase().trim();
  return ["INR", "USD", "SEK", "EUR", "GBP"].includes(upper) ? (upper as CurrencyCode) : undefined;
}

function mapRow(raw: Record<string, string>, rowNumber: number, mapping: ImportColumnMapping): ImportedRow {
  const assetName = (mapping.assetName ? raw[mapping.assetName] : "")?.trim();
  const assetClass = normalizeAssetClass(mapping.assetClass ? raw[mapping.assetClass] : undefined);
  const quantity = parseNumber(mapping.quantity ? raw[mapping.quantity] : undefined);
  const unitCost = parseNumber(mapping.unitCost ? raw[mapping.unitCost] : undefined);
  const currentPrice = parseNumber(mapping.currentPrice ? raw[mapping.currentPrice] : undefined);
  const currency = normalizeCurrency(mapping.currency ? raw[mapping.currency] : undefined) ?? "INR";
  const fxToInr = parseNumber(mapping.fxToInr ? raw[mapping.fxToInr] : undefined) ?? (currency === "INR" ? 1 : undefined);

  const row: ImportedRow = {
    rowNumber,
    raw,
    assetName: assetName ?? "",
    symbol: mapping.symbol ? raw[mapping.symbol] : undefined,
    assetClass,
    accountName: mapping.accountName ? raw[mapping.accountName] : undefined,
    currency,
    quantity,
    unitCost,
    currentPrice,
    fxToInr,
    notes: mapping.notes ? raw[mapping.notes] : undefined,
    errors: [],
    warnings: [],
  };

  if (!row.assetName) {
    row.errors.push("Asset name missing.");
  }

  if (!row.assetClass) {
    row.warnings.push("Asset class not recognized. It will default to cash unless corrected later.");
  }

  if (!row.quantity || row.quantity <= 0) {
    row.errors.push("Quantity must be greater than zero.");
  }

  if (row.unitCost === undefined && row.currentPrice === undefined) {
    row.errors.push("Either unit cost or current price is required.");
  }

  if (!row.fxToInr) {
    row.errors.push("FX to INR is required for non-INR assets.");
  }

  if (!row.accountName) {
    row.warnings.push("No account name found. Imported rows will be grouped under Imported holdings.");
  }

  return row;
}

async function parseCsv(file: File) {
  const text = await readFileAsText(file);
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  return {
    headers: result.meta.fields ?? [],
    rows: result.data,
  };
}

async function parseSpreadsheet(file: File) {
  const buffer = await readFileAsArrayBuffer(file);
  const workbookRows = await readXlsxFile(buffer);
  const [headerRow, ...valueRows] = workbookRows;
  const headers = (headerRow ?? []).map((cell) => String(cell ?? "").trim()).filter(Boolean);

  return {
    headers,
    rows: valueRows.map((row) =>
      Object.fromEntries(headers.map((header, index) => [header, String(row[index] ?? "").trim()])),
    ),
  };
}

class LocalPortfolioService implements PortfolioService {
  async getOverview() {
    const snapshot = await repository.getSnapshot();
    return {
      snapshot,
      summary: calculatePortfolioSummary(snapshot),
      allocation: calculateAllocationByAssetClass(snapshot.holdings, snapshot.assets),
      holdings: mapHoldingsToRows(snapshot.holdings, snapshot.assets),
    };
  }

  async getSnapshot() {
    return repository.getSnapshot();
  }

  async seedIfEmpty() {
    await repository.seedIfEmpty();
  }

  async resetToSeedData() {
    const snapshot = await repository.seedIfEmpty();
    await repository.saveSnapshot({
      ...snapshot,
      assets: snapshot.assets.filter((asset) => asset.source === "seed"),
      holdings: snapshot.holdings.filter((holding) => holding.source === "seed"),
    });
    emitPortfolioUpdated();
  }
}

class LocalImportService implements ImportService {
  async previewFile(file: File): Promise<ImportPreviewResult> {
    const lowerName = file.name.toLowerCase();
    const format = lowerName.endsWith(".csv") ? "csv" : "xlsx";
    const parsed = format === "csv" ? await parseCsv(file) : await parseSpreadsheet(file);
    const columnMapping = detectColumns(parsed.headers);
    const rows = parsed.rows.map((row, index) => mapRow(row, index + 2, columnMapping));
    const invalidRowCount = rows.filter((row) => row.errors.length > 0).length;

    return {
      fileName: file.name,
      format,
      headers: parsed.headers,
      columnMapping,
      rows,
      validRowCount: rows.length - invalidRowCount,
      invalidRowCount,
      warnings: parsed.headers.length === 0 ? ["No structured headers detected in the uploaded file."] : [],
    };
  }

  async commitPreview(preview: ImportPreviewResult) {
    const validRows = preview.rows.filter((row) => row.errors.length === 0);
    const snapshot = await repository.getSnapshot();
    const nextAssets = [...snapshot.assets];
    const nextHoldings = [...snapshot.holdings];

    validRows.forEach((row) => {
      const mapped = mapImportedRowToDomain(row);
      const matchingAsset = findMatchingAsset(
        { ...snapshot, assets: nextAssets, holdings: nextHoldings },
        mapped.asset,
      );

      const assetId = matchingAsset?.id ?? mapped.asset.id;

      if (!matchingAsset) {
        nextAssets.push(mapped.asset);
      }

      nextHoldings.push({
        ...mapped.holding,
        assetId,
      });
    });

    await repository.saveSnapshot({
      ...snapshot,
      assets: nextAssets,
      holdings: nextHoldings,
    });

    emitPortfolioUpdated();

    return {
      importedCount: validRows.length,
    };
  }
}

class LocalOnboardingService implements OnboardingService {
  async createHolding(input: OnboardingFormValues) {
    const timestamp = new Date().toISOString();
    const assetId = createId("asset");
    const snapshot: PortfolioSnapshot = await repository.getSnapshot();

    const asset: Asset = {
      id: assetId,
      name: input.assetName,
      symbol: input.symbol || undefined,
      assetClass: input.assetClass,
      nativeCurrency: input.nativeCurrency,
      source: "manual" as const,
      valuationMethod: "manual" as const,
      institution: input.institution || undefined,
      notes: input.notes || undefined,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const holding: Holding = {
      id: createId("holding"),
      assetId,
      accountName: input.accountName,
      quantity: input.quantity,
      unitCost: input.unitCost,
      currentPrice: input.currentPrice,
      nativeCurrency: input.nativeCurrency,
      fxToInr: input.fxToInr,
      source: "manual" as const,
      startDate: input.startDate || undefined,
      maturityDate: input.maturityDate || undefined,
      notes: input.notes || undefined,
      lastUpdatedAt: timestamp,
    };

    const matchingAsset = findMatchingAsset(snapshot, asset);

    await repository.saveSnapshot({
      ...snapshot,
      assets: matchingAsset ? snapshot.assets : [...snapshot.assets, asset],
      holdings: [
        ...snapshot.holdings,
        {
          ...holding,
          assetId: matchingAsset?.id ?? assetId,
        },
      ],
    });

    emitPortfolioUpdated();
    return {
      ...holding,
      assetId: matchingAsset?.id ?? assetId,
    };
  }
}

export const portfolioService: PortfolioService = new LocalPortfolioService();
export const importService: ImportService = new LocalImportService();
export const onboardingService: OnboardingService = new LocalOnboardingService();
export const portfolioUpdatedEventName = portfolioEventName;
