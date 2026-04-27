"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => Promise<void>;
};

const KiteAuthContext = createContext<AuthState | null>(null);

export function KiteAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Probe the holdings endpoint on mount — if it returns 401, user isn't logged in.
  // This is safer than exposing a separate /api/kite/me endpoint since it piggybacks
  // on the HttpOnly cookie check already in place.
  useEffect(() => {
    fetch("/api/kite/holdings")
      .then((res) => setIsAuthenticated(res.ok))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(() => {
    window.location.href = "/api/kite/login";
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/kite/logout", { method: "DELETE" });
    setIsAuthenticated(false);
  }, []);

  return (
    <KiteAuthContext.Provider
      value={{ isAuthenticated, isLoading, login, logout }}
    >
      {children}
    </KiteAuthContext.Provider>
  );
}

export function useKiteAuth() {
  const ctx = useContext(KiteAuthContext);
  if (!ctx) throw new Error("useKiteAuth must be used inside KiteAuthProvider");
  return ctx;
}
