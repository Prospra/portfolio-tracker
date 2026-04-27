import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Layers, DollarSign } from "lucide-react";

type Props = {
  totalInvested: number;
  totalCurrent: number;
  totalPnl: number;
  count: number;
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

export function PortfolioSummary({
  totalInvested,
  totalCurrent,
  totalPnl,
  count,
}: Props) {
  const pnlPercent =
    totalInvested > 0 ? ((totalPnl / totalInvested) * 100).toFixed(2) : "0.00";
  const isPositive = totalPnl >= 0;

  const cards = [
    {
      label: "Holdings",
      value: `${count} stocks`,
      sub: "in your demat",
      icon: <Layers className="h-4 w-4 text-muted-foreground" />,
      color: null,
    },
    {
      label: "Invested",
      value: formatCurrency(totalInvested),
      sub: "total cost basis",
      icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
      color: null,
    },
    {
      label: "Current value",
      value: formatCurrency(totalCurrent),
      sub: "at last traded price",
      icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
      color: null,
    },
    {
      label: "Total P&L",
      value: `${isPositive ? "+" : ""}${formatCurrency(totalPnl)}`,
      sub: `${isPositive ? "+" : ""}${pnlPercent}% overall`,
      icon: isPositive ? (
        <TrendingUp className="h-4 w-4 text-emerald-500" />
      ) : (
        <TrendingDown className="h-4 w-4 text-red-500" />
      ),
      color: isPositive ? "text-emerald-600" : "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.label}
            </CardTitle>
            {card.icon}
          </CardHeader>
          <CardContent>
            <p
              className={`text-xl font-semibold tracking-tight ${
                card.color ?? "text-foreground"
              }`}
            >
              {card.value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
