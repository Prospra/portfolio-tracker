"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";
import { KiteAuthProvider } from "@/context/KiteAuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
        <KiteAuthProvider>{children}</KiteAuthProvider>
      </TooltipProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          classNames: {
            toast: "border border-border bg-card text-card-foreground",
            description: "text-muted-foreground",
          },
        }}
      />
    </NextThemesProvider>
  );
}
