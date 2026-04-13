"use client";

import * as React from "react";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";

import { EmptyState } from "@/components/layout/empty-state";
import { ErrorPanel, LoadingPanel } from "@/components/layout/state-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { assetClassLabels } from "@/domain/constants/asset-class";
import type { HoldingsRowViewModel } from "@/domain/models";
import { usePortfolioData } from "@/hooks/use-portfolio-data";
import { formatCurrency } from "@/lib/formatters/currency";
import { formatNumber, formatPercent } from "@/lib/formatters/number";
import { formatRelativeDateLabel } from "@/lib/utils/date";

const columns: ColumnDef<HoldingsRowViewModel>[] = [
  {
    accessorKey: "assetName",
    header: "Holding",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.assetName}</p>
        <p className="text-xs text-muted-foreground">{row.original.symbol ?? row.original.accountName}</p>
      </div>
    ),
  },
  {
    accessorKey: "accountName",
    header: "Account",
  },
  {
    accessorKey: "quantity",
    header: "Units",
    cell: ({ row }) => formatNumber(row.original.quantity),
  },
  {
    accessorKey: "costValueInInr",
    header: "Cost (INR)",
    cell: ({ row }) => formatCurrency(row.original.costValueInInr, "INR"),
  },
  {
    accessorKey: "currentValueInInr",
    header: "Current (INR)",
    cell: ({ row }) => formatCurrency(row.original.currentValueInInr, "INR"),
  },
  {
    accessorKey: "pnlInInr",
    header: "P&L",
    cell: ({ row }) => (
      <span className={row.original.pnlInInr >= 0 ? "text-gain" : "text-loss"}>
        {formatCurrency(row.original.pnlInInr, "INR")}
      </span>
    ),
  },
  {
    accessorKey: "allocationPercent",
    header: "Allocation",
    cell: ({ row }) => formatPercent(row.original.allocationPercent),
  },
  {
    accessorKey: "lastUpdatedAt",
    header: "Updated",
    cell: ({ row }) => formatRelativeDateLabel(row.original.lastUpdatedAt),
  },
];

function HoldingsTable({ rows }: { rows: HoldingsRowViewModel[] }) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "currentValueInInr", desc: true }]);
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                {header.isPlaceholder ? null : (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 text-left"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </button>
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function HoldingsScreen() {
  const { data, error, loading } = usePortfolioData();
  const [query, setQuery] = React.useState("");

  if (loading) {
    return <LoadingPanel label="Loading holdings workspace..." />;
  }

  if (error || !data) {
    return <ErrorPanel label={error ?? "Unable to load holdings."} />;
  }

  const filteredRows = data.holdings.filter((row) => {
    const search = query.toLowerCase();
    return (
      row.assetName.toLowerCase().includes(search) ||
      row.accountName.toLowerCase().includes(search) ||
      row.sourceLabel.toLowerCase().includes(search)
    );
  });

  if (filteredRows.length === 0 && !query) {
    return (
      <EmptyState
        title="No holdings available"
        description="Import a spreadsheet or add a holding manually to start building the portfolio ledger."
      />
    );
  }

  const groupedRows = filteredRows.reduce<Record<string, HoldingsRowViewModel[]>>((accumulator, row) => {
    accumulator[row.assetClass] = [...(accumulator[row.assetClass] ?? []), row];
    return accumulator;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Holdings"
        description="Grouped holdings ledger with local sorting, INR normalization, and source tracking for imported versus manual entries."
      />

      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Portfolio ledger</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {filteredRows.length} visible holdings across {Object.keys(groupedRows).length} asset class buckets
            </p>
          </div>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by holding, account, or source..."
            className="md:max-w-sm"
          />
        </CardHeader>
      </Card>

      {Object.entries(groupedRows).map(([assetClass, rows]) => (
        <Card key={assetClass}>
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>{assetClassLabels[assetClass as keyof typeof assetClassLabels] ?? assetClass}</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">{rows.length} holdings in this bucket</p>
            </div>
            <Badge variant="outline">{formatCurrency(rows.reduce((sum, row) => sum + row.currentValueInInr, 0), "INR")}</Badge>
          </CardHeader>
          <CardContent>
            <HoldingsTable rows={rows} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
