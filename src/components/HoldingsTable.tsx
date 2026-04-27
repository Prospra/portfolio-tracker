"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from "lucide-react";
import { KiteHolding } from "@/app/api/kite/holdings/route";

type EnrichedHolding = KiteHolding & {
  current_value: number;
  invested_value: number;
  total_pnl_percentage: number;
};

type SortKey = keyof EnrichedHolding;
type SortDir = "asc" | "desc";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

function SortIcon({
  columnKey,
  sortKey,
  sortDir,
}: {
  columnKey: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
}) {
  if (columnKey !== sortKey) {
    return (
      <ArrowUpDown className="ml-1.5 h-3.5 w-3.5 text-muted-foreground/50" />
    );
  }
  return sortDir === "asc" ? (
    <ArrowUp className="ml-1.5 h-3.5 w-3.5" />
  ) : (
    <ArrowDown className="ml-1.5 h-3.5 w-3.5" />
  );
}

function PnlCell({ value, percent }: { value: number; percent: number }) {
  const positive = value >= 0;
  return (
    <div
      className={`text-right ${positive ? "text-emerald-600" : "text-red-600"}`}
    >
      <p className="font-medium">
        {positive ? "+" : ""}
        {formatCurrency(value)}
      </p>
      <p className="text-xs">
        {positive ? "+" : ""}
        {percent.toFixed(2)}%
      </p>
    </div>
  );
}

type Column = {
  key: SortKey;
  label: string;
  align?: "right";
  tooltip?: string;
};

const columns: Column[] = [
  { key: "tradingsymbol", label: "Symbol" },
  { key: "quantity", label: "Qty", align: "right" },
  { key: "average_price", label: "Avg. price", align: "right" },
  {
    key: "last_price",
    label: "LTP",
    align: "right",
    tooltip: "Last traded price",
  },
  { key: "invested_value", label: "Invested", align: "right" },
  { key: "current_value", label: "Current", align: "right" },
  { key: "pnl", label: "P&L", align: "right" },
  {
    key: "day_change_percentage",
    label: "Day change",
    align: "right",
    tooltip: "Change since yesterday's close",
  },
];

export function HoldingsTable({ holdings }: { holdings: EnrichedHolding[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("tradingsymbol");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [search, setSearch] = useState("");

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const filtered = holdings
    .filter((h) => h.tradingsymbol.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      const dir = sortDir === "asc" ? 1 : -1;
      if (typeof aVal === "string" && typeof bVal === "string") {
        return aVal.localeCompare(bVal) * dir;
      }
      return ((aVal as number) - (bVal as number)) * dir;
    });

  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Holdings</CardTitle>
              <CardDescription>
                {filtered.length} of {holdings.length} stocks
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search symbol..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead
                      key={col.key}
                      className={col.align === "right" ? "text-right" : ""}
                    >
                      {col.tooltip ? (
                        <Tooltip>
                          <TooltipTrigger>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSort(col.key)}
                              className={`-ml-3 h-8 gap-0 font-medium ${
                                col.align === "right"
                                  ? "flex-row-reverse ml-auto"
                                  : ""
                              }`}
                            >
                              {col.label}
                              <SortIcon
                                columnKey={col.key}
                                sortKey={sortKey}
                                sortDir={sortDir}
                              />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{col.tooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSort(col.key)}
                          className={`-ml-3 h-8 gap-0 font-medium ${
                            col.align === "right"
                              ? "flex-row-reverse ml-auto -mr-3"
                              : ""
                          }`}
                        >
                          {col.label}
                          <SortIcon
                            columnKey={col.key}
                            sortKey={sortKey}
                            sortDir={sortDir}
                          />
                        </Button>
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-32 text-center text-muted-foreground"
                    >
                      No holdings match your search.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((h) => {
                    const dayPositive = h.day_change_percentage >= 0;
                    return (
                      <TableRow key={`${h.tradingsymbol}-${h.exchange}`}>
                        {/* Symbol + Exchange */}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {h.tradingsymbol}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-xs font-normal"
                            >
                              {h.exchange}
                            </Badge>
                          </div>
                          {h.discrepancy && (
                            <Badge variant="loss" className="mt-1 text-xs">
                              Discrepancy
                            </Badge>
                          )}
                        </TableCell>

                        {/* Quantity */}
                        <TableCell className="text-right tabular-nums">
                          {h.quantity}
                          {h.t1_quantity > 0 && (
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="ml-1 text-xs text-amber-500 cursor-help">
                                  +{h.t1_quantity}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>
                                  {h.t1_quantity} shares pending T+1 delivery
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </TableCell>

                        {/* Avg. Price */}
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {formatCurrency(h.average_price)}
                        </TableCell>

                        {/* LTP */}
                        <TableCell className="text-right tabular-nums font-medium">
                          {formatCurrency(h.last_price)}
                        </TableCell>

                        {/* Invested */}
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {formatCurrency(h.invested_value)}
                        </TableCell>

                        {/* Current Value */}
                        <TableCell className="text-right tabular-nums font-medium">
                          {formatCurrency(h.current_value)}
                        </TableCell>

                        {/* Overall P&L */}
                        <TableCell>
                          <PnlCell
                            value={h.pnl}
                            percent={h.total_pnl_percentage}
                          />
                        </TableCell>

                        {/* Day Change */}
                        <TableCell
                          className={`text-right tabular-nums text-sm ${
                            dayPositive ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {dayPositive ? "+" : ""}
                          {h.day_change_percentage.toFixed(2)}%
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
