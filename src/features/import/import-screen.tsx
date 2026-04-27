"use client";

import * as React from "react";
import Link from "next/link";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorPanel } from "@/components/layout/state-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ImportPreviewResult } from "@/domain/models";
import { importService } from "@/domain/services/local-services";

export function ImportScreen() {
  const [preview, setPreview] = React.useState<ImportPreviewResult | null>(
    null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleFile = async (file: File | null) => {
    if (!file) {
      return;
    }

    try {
      setLoading(true);
      const nextPreview = await importService.previewFile(file);
      setPreview(nextPreview);
      setError(null);
      toast.success(`Preview built for ${file.name}`);
    } catch (previewError) {
      setError(
        previewError instanceof Error
          ? previewError.message
          : "Failed to preview import file.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!preview) {
      return;
    }

    try {
      setLoading(true);
      const result = await importService.commitPreview(preview);
      toast.success(
        `Imported ${result.importedCount} rows into the local portfolio.`,
      );
    } catch (commitError) {
      setError(
        commitError instanceof Error
          ? commitError.message
          : "Failed to import rows.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Primary Workflow"
        title="Import Holdings"
        description="Upload CSV or Excel workbooks, inspect the detected mapping, and commit validated rows into the local portfolio repository."
        actions={
          <>
            <Button asChild variant="outline">
              <a href="/downloads/phase-1-import-template.csv" download>
                <Download className="h-4 w-4" />
                Download template
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href="/api/kite/login">Import from Kite(Zerodha)</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/onboarding">Prefer manual entry?</Link>
            </Button>
          </>
        }
      />

      <Card className="border-primary/15 bg-hero-radial">
        <CardHeader>
          <CardDescription>Upload portfolio workbook</CardDescription>
          <CardTitle>Excel / CSV intake</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-surface-quiet/60 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-medium">Need a starting format?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Download the sample template and align your import file to these
                headers before uploading.
              </p>
            </div>
            <Button asChild>
              <a href="/downloads/phase-1-import-template.csv" download>
                <Download className="h-4 w-4" />
                Download sample CSV
              </a>
            </Button>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-primary/30 bg-surface-quiet/60 px-6 py-10 text-center transition-colors hover:border-primary/50">
            <Upload className="mb-3 h-8 w-8 text-primary" />
            <span className="font-medium">Choose `.csv` or `.xlsx` file</span>
            <span className="mt-2 text-sm text-muted-foreground">
              Phase 1 auto-detects core columns and lets you preview
              normalization before commit.
            </span>
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(event) =>
                void handleFile(event.target.files?.[0] ?? null)
              }
            />
          </label>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Supported inputs
              </p>
              <p className="mt-2 text-sm">
                Headers like asset name, quantity, cost, current price,
                currency, and account.
              </p>
              <a
                href="/downloads/phase-1-import-template.csv"
                download
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <Download className="h-4 w-4" />
                Download sample template
              </a>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Normalization target
              </p>
              <p className="mt-2 text-sm">
                Imported rows become the same domain asset and holding entities
                used by manual onboarding.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Persistence
              </p>
              <p className="mt-2 text-sm">
                Commits land in the local repository today and can move behind
                APIs later without rewriting screens.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {error ? <ErrorPanel label={error} /> : null}

      {!preview && !loading ? (
        <EmptyState
          title="No preview yet"
          description="Select a workbook to inspect rows, validation issues, and auto-detected column mapping."
          action={
            <Button asChild>
              <a href="/downloads/phase-1-import-template.csv" download>
                <Download className="h-4 w-4" />
                Download sample CSV
              </a>
            </Button>
          }
        />
      ) : null}

      {loading ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-6 text-muted-foreground">
            <FileSpreadsheet className="h-4 w-4 animate-pulse" />
            Processing workbook...
          </CardContent>
        </Card>
      ) : null}

      {preview ? (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardDescription>Source file</CardDescription>
                <CardTitle>{preview.fileName}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Valid rows</CardDescription>
                <CardTitle>{preview.validRowCount}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Needs attention</CardDescription>
                <CardTitle>{preview.invalidRowCount}</CardTitle>
              </CardHeader>
            </Card>
          </section>

          <Card>
            <CardHeader className="flex-row items-center justify-between gap-4">
              <div>
                <CardDescription>Auto-detected mapping</CardDescription>
                <CardTitle>Column interpretation</CardTitle>
              </div>
              <Button
                onClick={() => void handleCommit()}
                disabled={preview.validRowCount === 0 || loading}
              >
                Commit valid rows
              </Button>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Object.entries(preview.columnMapping).map(([field, header]) => (
                <div
                  key={field}
                  className="rounded-xl border border-border/70 bg-surface-quiet/60 px-4 py-3"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {field}
                  </p>
                  <p className="mt-2 font-medium">{header ?? "Not detected"}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Preview rows</CardDescription>
              <CardTitle>Validation and normalization view</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Asset</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.rows.slice(0, 12).map((row) => (
                    <TableRow key={row.rowNumber}>
                      <TableCell>{row.rowNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {row.assetName || "Missing asset name"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {row.accountName ?? "Imported holdings"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{row.assetClass ?? "Unmapped"}</TableCell>
                      <TableCell>{row.quantity ?? "-"}</TableCell>
                      <TableCell>
                        {row.currentPrice ?? row.unitCost ?? "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          {row.errors.length > 0 ? (
                            <Badge variant="loss">{row.errors[0]}</Badge>
                          ) : (
                            <Badge variant="gain">Ready</Badge>
                          )}
                          {row.warnings[0] ? (
                            <Badge variant="warning">{row.warnings[0]}</Badge>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
