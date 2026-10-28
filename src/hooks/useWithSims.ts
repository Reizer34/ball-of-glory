import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "palmares:with-sims";

/**
 * Persisted "incluir mis simulaciones" toggle.
 * Starts off (SSR-safe), then restores the saved value after hydration so the
 * choice survives page reloads and navigation between sections.
 */
export function useWithSims() {
  const [withSims, setWithSimsState] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") setWithSimsState(true);
    } catch {
      // storage unavailable: keep default off
    }
  }, []);

  const setWithSims = useCallback((value: boolean) => {
    setWithSimsState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      // storage unavailable: session-only
    }
  }, []);

  return [withSims, setWithSims] as const;
}
