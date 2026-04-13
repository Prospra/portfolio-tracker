"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoonStar, PieChart, Rows3, Sheet, SunMedium, Wallet } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: PieChart },
  { href: "/holdings", label: "Holdings", icon: Rows3 },
  { href: "/import", label: "Import", icon: Sheet },
  { href: "/onboarding", label: "Add Holding", icon: Wallet },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen">
      <div className="container flex min-h-screen flex-col py-6">
        <header className="mb-6 rounded-[1.5rem] border border-white/5 bg-surface/80 p-4 shadow-glow backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="section-label">Phase 1 · Local First</div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/15 p-2 text-primary">
                  <PieChart className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-semibold">Portfolio Tracker</p>
                  <p className="text-sm text-muted-foreground">
                    Multi-asset command center with local-first import and onboarding workflows.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      active ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
