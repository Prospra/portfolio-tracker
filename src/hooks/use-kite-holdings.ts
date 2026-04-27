"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { KiteHolding } from "@/app/api/kite/holdings/route";

type EnrichedHolding = KiteHolding & {
  current_value: number;
  invested_value: number;
  total_pnl_percentage: number;
};

type HoldingsState = {
  holdings: EnrichedHolding[];
  total: number;
  totalInvested: number;
  totalCurrent: number;
  totalPnl: number;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
};

// Poll every 60 seconds during market hours (9:15 AM – 3:30 PM IST)
const POLL_INTERVAL_MS = 60_000;

function isMarketHours(): boolean {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const totalMinutes = hours * 60 + minutes;
  const dayOfWeek = ist.getUTCDay(); // 0 = Sunday

  const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
  const isOpen = totalMinutes >= 9 * 60 + 15 && totalMinutes <= 15 * 60 + 30;
  return isWeekday && isOpen;
}

export function useKiteHoldings(enabled = true): HoldingsState {
  const [holdings, setHoldings] = useState<EnrichedHolding[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchHoldings = useCallback(async (isBackgroundRefresh = false) => {
    if (isBackgroundRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const res = await fetch("/api/kite/holdings");

      if (res.status === 401) {
        // Redirect to login — session has expired
        window.location.href = "/api/kite/login";
        return;
      }

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Failed to fetch holdings");
      }

      const { data } = await res.json();
      setHoldings(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    if (!enabled) return;
    fetchHoldings(false);
  }, [enabled, fetchHoldings]);

  // Auto-polling during market hours
  useEffect(() => {
    if (!enabled) return;

    function scheduleNext() {
      timerRef.current = setTimeout(async () => {
        if (isMarketHours()) {
          await fetchHoldings(true);
        }
        scheduleNext();
      }, POLL_INTERVAL_MS);
    }

    scheduleNext();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, fetchHoldings]);

  // Derived portfolio-level aggregates
  const totalInvested = holdings.reduce((sum, h) => sum + h.invested_value, 0);
  const totalCurrent = holdings.reduce((sum, h) => sum + h.current_value, 0);
  const totalPnl = totalCurrent - totalInvested;

  return {
    holdings,
    total: holdings.length,
    totalInvested,
    totalCurrent,
    totalPnl,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    refresh: () => fetchHoldings(true),
  };
}
