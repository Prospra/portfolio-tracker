"use client";

import Link from "next/link";
import { ArrowRight, Goal, RefreshCcw, TrendingDown, TrendingUp, WalletCards } from "lucide-react";

import { AllocationChart } from "@/components/charts/allocation-chart";
import { EmptyState } from "@/components/layout/empty-state";
import { ErrorPanel, LoadingPanel } from "@/components/layout/state-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { portfolioService } from "@/domain/services/local-services";
import { usePortfolioData } from "@/hooks/use-portfolio-data";
import { formatCompactCurrency, formatCurrency } from "@/lib/formatters/currency";
import { formatPercent } from "@/lib/formatters/number";
import { formatRelativeDateLabel } from "@/lib/utils/date";

function MetricCard({
  title,
  value,
  detail,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  trend?: "gain" | "loss";
}) {
  const isGain = trend === "gain";
  const isLoss = trend === "loss";

  return (
    <Card className="bg-surface/75">
      <CardHeader className="pb-3">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="font-display text-2xl">{value}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {isGain ? <TrendingUp className="h-4 w-4 text-gain" /> : null}
          {isLoss ? <TrendingDown className="h-4 w-4 text-loss" /> : null}
          <span className={isGain ? "text-gain" : isLoss ? "text-loss" : undefined}>{detail}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardScreen() {
  const { data, error, loading, reload } = usePortfolioData();

  if (loading) {
    return <LoadingPanel label="Building your portfolio command center..." />;
  }

  if (error || !data) {
    return <ErrorPanel label={error ?? "Unable to load dashboard data."} />;
  }

  if (data.holdings.length === 0) {
    return (
      <EmptyState
        title="No holdings yet"
        description="Import a spreadsheet or add your first holding manually to start seeing portfolio intelligence."
        action={
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/import">Import holdings</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/onboarding">Add manually</Link>
            </Button>
          </div>
        }
      />
    );
  }

  const gainLossVariant = data.summary.unrealizedGainLossInInr >= 0 ? "gain" : "loss";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Command Center"
        title="Portfolio Dashboard"
        description="A local-first view of your full balance sheet, normalized into INR while preserving original asset context."
        actions={
          <>
            <Button variant="outline" onClick={() => void portfolioService.resetToSeedData().then(reload)}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Reset seed data
            </Button>
            <Button asChild>
              <Link href="/import">
                Import latest workbook
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </>
        }
      />

      <section className="app-grid">
        <Card className="overflow-hidden border-primary/15 bg-hero-radial">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-3">
                <Badge variant={gainLossVariant}>{data.summary.unrealizedGainLossInInr >= 0 ? "Portfolio Ahead" : "Portfolio Drawdown"}</Badge>
                <div>
                  <CardDescription>Current net worth across tracked holdings</CardDescription>
                  <CardTitle className="mt-2 font-display text-4xl">{formatCurrency(data.summary.totalValueInInr, "INR")}</CardTitle>
                </div>
              </div>
              <div className="rounded-2xl border border-white/5 bg-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Last sync</p>
                <p className="mt-2 font-medium">{formatRelativeDateLabel(data.summary.lastUpdatedAt)}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 border-t border-white/5 pt-6 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Invested cost</p>
              <p className="mt-2 text-xl font-semibold">{formatCompactCurrency(data.summary.totalCostInInr, "INR")}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Unrealized P&L</p>
              <p className={`mt-2 text-xl font-semibold ${gainLossVariant === "gain" ? "text-gain" : "text-loss"}`}>
                {formatCompactCurrency(data.summary.unrealizedGainLossInInr, "INR")}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Goal progress</p>
              <p className="mt-2 text-xl font-semibold">{formatPercent(data.summary.goalProgressPercent)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface/75">
          <CardHeader>
            <CardDescription>Strategic context</CardDescription>
            <CardTitle className="text-xl">Phase 1 readiness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <div className="flex items-center gap-3">
                <WalletCards className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Tracked holdings</p>
                  <p className="text-sm text-muted-foreground">{data.summary.holdingCount} live positions across {data.summary.assetCount} assets</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <div className="flex items-center gap-3">
                <Goal className="h-5 w-5 text-accent" />
                <div>
                  <p className="font-medium">Largest allocation</p>
                  <p className="text-sm text-muted-foreground">
                    {data.summary.topAllocationLabel} at {data.summary.topAllocationPercent.toFixed(1)}% of current value
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="text-sm text-muted-foreground">
                The current local-first architecture already keeps persistence, import normalization, and valuation logic out of the UI layer.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Current value"
          value={formatCompactCurrency(data.summary.totalValueInInr, "INR")}
          detail={`${data.summary.holdingCount} holdings active`}
        />
        <MetricCard
          title="Unrealized gain/loss"
          value={formatCompactCurrency(data.summary.unrealizedGainLossInInr, "INR")}
          detail={formatPercent(data.summary.unrealizedGainLossPercent)}
          trend={gainLossVariant}
        />
        <MetricCard
          title="Top allocation"
          value={data.summary.topAllocationLabel}
          detail={`${data.summary.topAllocationPercent.toFixed(1)}% of portfolio`}
        />
        <MetricCard
          title="Freedom corpus goal"
          value={formatCompactCurrency(data.summary.goalTargetAmountInInr, "INR")}
          detail={`${formatPercent(data.summary.goalProgressPercent)} achieved`}
        />
      </section>

      <section className="app-grid">
        <Card>
          <CardHeader>
            <CardDescription>Allocation by asset class</CardDescription>
            <CardTitle>Portfolio mix</CardTitle>
          </CardHeader>
          <CardContent>
            <AllocationChart data={data.allocation} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Largest positions by INR value</CardDescription>
            <CardTitle>Top holdings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.holdings.slice(0, 5).map((holding) => (
              <div
                key={holding.id}
                className="flex items-center justify-between rounded-xl border border-border/70 bg-surface-quiet/60 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{holding.assetName}</p>
                  <p className="text-xs text-muted-foreground">{holding.sourceLabel}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCompactCurrency(holding.currentValueInInr, "INR")}</p>
                  <p className={holding.pnlInInr >= 0 ? "text-xs text-gain" : "text-xs text-loss"}>
                    {holding.pnlInInr >= 0 ? "+" : ""}
                    {formatCurrency(holding.pnlInInr, "INR")}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
