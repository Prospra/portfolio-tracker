// app/import/page.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useKiteHoldings } from "@/hooks/use-kite-holdings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";

type ImportStatus =
  | "idle"
  | "fetching"
  | "preview"
  | "importing"
  | "done"
  | "error";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

export default function ImportPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const kiteStatus = searchParams.get("kite"); // "success" | "error" | null

  const [status, setStatus] = useState<ImportStatus>(
    kiteStatus === "success" ? "fetching" : "idle",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { holdings, isLoading, error, refresh } = useKiteHoldings(
    kiteStatus === "success",
  );

  // Once the hook resolves after the OAuth return, move to preview
  useEffect(() => {
    if (kiteStatus !== "success") return;
    if (isLoading) {
      setStatus("fetching");
      return;
    }
    if (error) {
      setStatus("error");
      setErrorMessage(error);
      return;
    }
    if (holdings.length > 0) {
      setStatus("preview");
    }
  }, [kiteStatus, isLoading, error, holdings]);

  // Kite redirected back with an error
  useEffect(() => {
    if (kiteStatus === "error") {
      setStatus("error");
      setErrorMessage("Kite login failed or was cancelled. Please try again.");
    }
  }, [kiteStatus]);

  function handleConnectKite() {
    // Pass this page as returnTo so the callback sends the user back here
    window.location.href = "/api/kite/login?returnTo=/kite-import";
  }

  const handleImport = useCallback(async () => {
    setStatus("importing");
    try {
      // Replace this with your real persistence call —
      // e.g. POST to /api/portfolio/save, insert into your DB, etc.
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setStatus("done");
    } catch {
      setStatus("error");
      setErrorMessage("Failed to save holdings. Please try again.");
    }
  }, []);

  // ── Idle: initial CTA ──────────────────────────────────────────────────────
  if (status === "idle") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Import holdings
          </h1>
          <p className="text-muted-foreground">
            Connect your Zerodha account to import your equity holdings
            directly.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kite by Zerodha</CardTitle>
            <CardDescription>
              You'll be redirected to Kite's secure login page to authorise
              access. We only read your holdings — we cannot place orders on
              your behalf.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
              {[
                "Read-only access to your holdings",
                "Your credentials never touch our servers",
                "Authorisation expires at 6 AM the next day",
              ].map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                  {point}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button onClick={handleConnectKite} className="w-full gap-2">
              Import from Kite (Zerodha)
              <ExternalLink className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // ── Fetching: skeleton while hook loads ────────────────────────────────────
  if (status === "fetching") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (status === "error") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Import failed</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            setStatus("idle");
            setErrorMessage(null);
            // Clear the kite query param so the page resets cleanly
            router.replace("/import");
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  // ── Done ───────────────────────────────────────────────────────────────────
  if (status === "done") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 space-y-6">
        <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle>Holdings imported</AlertTitle>
          <AlertDescription>
            {holdings.length} stocks have been added to your portfolio.
          </AlertDescription>
        </Alert>
        <Button
          className="w-full"
          onClick={() => router.push("/kite-holdings")}
        >
          View portfolio
        </Button>
      </div>
    );
  }

  // ── Preview + Importing ────────────────────────────────────────────────────
  const totalInvested = holdings.reduce((s, h) => s + h.invested_value, 0);
  const totalCurrent = holdings.reduce((s, h) => s + h.current_value, 0);
  const totalPnl = totalCurrent - totalInvested;
  const pnlPositive = totalPnl >= 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Review holdings
        </h1>
        <p className="text-muted-foreground mt-1">
          {holdings.length} stocks found in your Zerodha demat account. Confirm
          to import them.
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Invested", value: formatCurrency(totalInvested) },
          { label: "Current value", value: formatCurrency(totalCurrent) },
          {
            label: "Total P&L",
            value: `${pnlPositive ? "+" : ""}${formatCurrency(totalPnl)}`,
            color: pnlPositive ? "text-emerald-600" : "text-red-600",
          },
        ].map((s) => (
          <Card key={s.label} className="py-3">
            <CardContent className="px-4 py-0">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-base font-semibold mt-0.5 ${s.color ?? ""}`}>
                {s.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator />

      {/* Holdings preview table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Avg. price</TableHead>
              <TableHead className="text-right">LTP</TableHead>
              <TableHead className="text-right">P&L</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {holdings.map((h) => {
              const positive = h.pnl >= 0;
              return (
                <TableRow key={`${h.tradingsymbol}-${h.exchange}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{h.tradingsymbol}</span>
                      <Badge variant="outline" className="text-xs font-normal">
                        {h.exchange}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {h.quantity}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatCurrency(h.average_price)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(h.last_price)}
                  </TableCell>
                  <TableCell
                    className={`text-right tabular-nums text-sm font-medium ${
                      positive ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {positive ? "+" : ""}
                    {formatCurrency(h.pnl)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Action footer */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          onClick={handleImport}
          disabled={status === "importing"}
          className="flex-1 gap-2"
        >
          {status === "importing" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Importing...
            </>
          ) : (
            `Import ${holdings.length} holdings`
          )}
        </Button>
        <Button
          variant="outline"
          onClick={() => router.replace("/import")}
          disabled={status === "importing"}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
