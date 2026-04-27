"use client";

import { useKiteAuth } from "@/context/KiteAuthContext";
import { useKiteHoldings } from "@/hooks/use-kite-holdings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, LogIn, AlertCircle } from "lucide-react";
import { PortfolioSummary } from "@/components/PortfolioSummary";
import { HoldingsTable } from "@/components/HoldingsTable";

export default function KiteHoldingsScreen() {
  const { isAuthenticated, isLoading: authLoading, login } = useKiteAuth();
  const {
    holdings,
    totalInvested,
    totalCurrent,
    totalPnl,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    refresh,
  } = useKiteHoldings(isAuthenticated);

  // ── Auth loading ────────────────────────────────────────────────────────────
  if (authLoading) {
    return <DashboardSkeleton />;
  }

  // ── Unauthenticated ─────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Connect your Zerodha account
          </h1>
          <p className="text-sm text-muted-foreground max-w-xs">
            Login with Kite to view and manage your holdings portfolio.
          </p>
        </div>
        <Button onClick={login} size="lg" className="gap-2">
          <LogIn className="h-4 w-4" />
          Login with Kite
        </Button>
      </div>
    );
  }

  // ── Data loading ─────────────────────────────────────────────────────────────
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // ── Error ────────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load holdings</AlertTitle>
          <AlertDescription className="flex items-center justify-between mt-1">
            <span>{error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              className="ml-4 gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // ── Dashboard ────────────────────────────────────────────────────────────────
  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            My Portfolio
          </h1>
          {lastUpdated && (
            <p className="text-sm text-muted-foreground mt-0.5">
              Last updated {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refresh}
          disabled={isRefreshing}
          className="gap-2"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <Separator />

      <PortfolioSummary
        totalInvested={totalInvested}
        totalCurrent={totalCurrent}
        totalPnl={totalPnl}
        count={holdings.length}
      />

      <HoldingsTable holdings={holdings} />
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-9 w-24" />
      </div>

      <Separator />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>

      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
