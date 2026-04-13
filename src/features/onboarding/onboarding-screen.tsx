"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { assetClassOptions } from "@/domain/constants/asset-class";
import { currencyOptions } from "@/domain/constants/currencies";
import { onboardingService } from "@/domain/services/local-services";
import { onboardingSchema, type OnboardingFormValues } from "@/domain/validators/onboarding";

const assetClassGuidance: Record<string, string> = {
  "indian-stock": "Use symbol and broker account to preserve traceability when backend transactions arrive later.",
  "indian-mutual-fund": "Treat quantity as units and use the latest NAV as current price.",
  "indian-etf": "ETF entries behave like traded positions and can later attach to quote services.",
  "international-fund": "Preserve USD or other native currency and provide INR FX for local valuation.",
  "fixed-deposit": "Use maturity date and institution to prepare for future cash-flow modeling.",
  gold: "Gold can stay manual-priced in Phase 1 while still participating in allocation and P&L.",
  crypto: "Store wallet or exchange in account name to keep custody context visible.",
  cash: "Cash positions can use quantity 1 and total value as both cost and current price.",
  "emergency-fund": "Emergency funds should remain liquid and easy to identify separately from investment cash.",
  "real-estate": "Use quantity 1 and manual appraisal values until richer property models land.",
};

function Field({
  label,
  description,
  error,
  children,
}: {
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {children}
      {error ? <p className="text-xs text-loss">{error}</p> : null}
    </label>
  );
}

export function OnboardingScreen() {
  const router = useRouter();
  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      assetName: "",
      symbol: "",
      assetClass: "indian-stock",
      accountName: "",
      nativeCurrency: "INR",
      quantity: 1,
      unitCost: 0,
      currentPrice: 0,
      fxToInr: 1,
      institution: "",
      startDate: "",
      maturityDate: "",
      notes: "",
    },
  });

  const assetClass = form.watch("assetClass");
  const nativeCurrency = form.watch("nativeCurrency");

  React.useEffect(() => {
    if (nativeCurrency === "INR") {
      form.setValue("fxToInr", 1);
    }
  }, [form, nativeCurrency]);

  const onSubmit = form.handleSubmit(async (values) => {
    await onboardingService.createHolding(values);
    toast.success("Holding added to the local portfolio.");
    form.reset({
      ...values,
      assetName: "",
      symbol: "",
      accountName: "",
      institution: "",
      notes: "",
    });
    router.push("/holdings");
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manual Workflow"
        title="Add Holding"
        description="Create a holding manually through the same domain model the import flow uses, so both workflows stay backend-ready."
      />

      <section className="app-grid">
        <Card>
          <CardHeader>
            <CardDescription>Holding details</CardDescription>
            <CardTitle>Manual onboarding</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
              <Field label="Asset name" error={form.formState.errors.assetName?.message}>
                <Input {...form.register("assetName")} placeholder="Example: HDFC Bank" />
              </Field>

              <Field label="Ticker / symbol" description="Optional but useful for future quote integration.">
                <Input {...form.register("symbol")} placeholder="HDFCBANK" />
              </Field>

              <Field label="Asset class" error={form.formState.errors.assetClass?.message}>
                <Select options={assetClassOptions} {...form.register("assetClass")} />
              </Field>

              <Field label="Account / bucket" error={form.formState.errors.accountName?.message}>
                <Input {...form.register("accountName")} placeholder="Zerodha / RBI SGB / Ledger" />
              </Field>

              <Field label="Native currency" error={form.formState.errors.nativeCurrency?.message}>
                <Select options={currencyOptions} {...form.register("nativeCurrency")} />
              </Field>

              <Field label="FX to INR" description="Use `1` for INR positions." error={form.formState.errors.fxToInr?.message}>
                <Input type="number" step="0.0001" {...form.register("fxToInr")} />
              </Field>

              <Field label="Quantity / units" error={form.formState.errors.quantity?.message}>
                <Input type="number" step="0.0001" {...form.register("quantity")} />
              </Field>

              <Field label="Unit cost" error={form.formState.errors.unitCost?.message}>
                <Input type="number" step="0.01" {...form.register("unitCost")} />
              </Field>

              <Field label="Current price" error={form.formState.errors.currentPrice?.message}>
                <Input type="number" step="0.01" {...form.register("currentPrice")} />
              </Field>

              <Field label="Institution">
                <Input {...form.register("institution")} placeholder="UTI / IBKR / SBI / SEB" />
              </Field>

              <Field label="Start date">
                <Input type="date" {...form.register("startDate")} />
              </Field>

              <Field label="Maturity date" description="Helpful for fixed deposits and similar assets.">
                <Input type="date" {...form.register("maturityDate")} />
              </Field>

              <div className="md:col-span-2">
                <Field label="Notes">
                  <Textarea {...form.register("notes")} placeholder="Optional details, assumptions, or internal reminders." />
                </Field>
              </div>

              <div className="md:col-span-2 flex items-center gap-3">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  Save holding
                </Button>
                <p className="text-sm text-muted-foreground">
                  The resulting asset and holding are stored via the persistence abstraction, not directly from the UI.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-surface/75">
          <CardHeader>
            <CardDescription>Context</CardDescription>
            <CardTitle>Onboarding guidance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="font-medium">Current asset focus</p>
              <p className="mt-2 text-sm text-muted-foreground">{assetClassGuidance[assetClass]}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="font-medium">Why this matters</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Manual entries normalize into the same asset and holding entities as import rows, which keeps future API migration straightforward.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface-quiet/60 p-4">
              <p className="font-medium">Phase 2 migration seam</p>
              <p className="mt-2 text-sm text-muted-foreground">
                When a backend arrives, this form can switch from local services to API-backed services without reshaping the screen contract.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
