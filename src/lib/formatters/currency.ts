import type { CurrencyCode } from "@/domain/models";

export function formatCurrency(amount: number, currency: CurrencyCode = "INR", maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}
