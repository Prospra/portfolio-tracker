"use client";

import { useCallback, useEffect, useState } from "react";

import { portfolioService, portfolioUpdatedEventName } from "@/domain/services/local-services";
import type { PortfolioOverview } from "@/domain/services/portfolio-service";

export function usePortfolioData() {
  const [data, setData] = useState<PortfolioOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      await portfolioService.seedIfEmpty();
      const overview = await portfolioService.getOverview();
      setData(overview);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load portfolio data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();

    const handler = () => {
      void load();
    };

    window.addEventListener(portfolioUpdatedEventName, handler);
    return () => window.removeEventListener(portfolioUpdatedEventName, handler);
  }, [load]);

  return {
    data,
    error,
    loading,
    reload: load,
  };
}
