"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { AllocationSlice } from "@/domain/models";
import { formatCompactCurrency, formatCurrency } from "@/lib/formatters/currency";

const colors = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export function AllocationChart({ data }: { data: AllocationSlice[] }) {
  if (data.length === 0) {
    return <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">No allocation data yet.</div>;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="valueInInr" nameKey="label" innerRadius={70} outerRadius={95} paddingAngle={4}>
              {data.map((entry, index) => (
                <Cell key={entry.assetClass} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value, "INR")}
              contentStyle={{
                borderRadius: 16,
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div
            key={item.assetClass}
            className="flex items-center justify-between rounded-xl border border-border/70 bg-surface-quiet/60 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.percentage.toFixed(1)}% of current value</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatCompactCurrency(item.valueInInr, "INR")}</p>
              <p className="text-xs text-muted-foreground">{formatCurrency(item.valueInInr, "INR")}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
