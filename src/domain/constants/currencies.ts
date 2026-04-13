import type { CurrencyCode } from "@/domain/models";

export const currencyValues = ["INR", "USD", "SEK", "EUR", "GBP"] as const satisfies readonly CurrencyCode[];

export const currencyOptions: { label: string; value: CurrencyCode }[] = [
  { label: "Indian Rupee (INR)", value: "INR" },
  { label: "US Dollar (USD)", value: "USD" },
  { label: "Swedish Krona (SEK)", value: "SEK" },
  { label: "Euro (EUR)", value: "EUR" },
  { label: "British Pound (GBP)", value: "GBP" },
];
