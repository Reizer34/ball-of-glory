import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "palmares:with-sims";
const listeners = new Set<(value: boolean) => void>();

/**
 * Persisted "incluir mis simulaciones" toggle.
 * Starts off (SSR-safe), then restores the saved value after hydration so the
 * choice survives page reloads and navigation between sections.
 */
export function useWithSims() {
  const [withSims, setWithSimsState] = useState(false);

  useEffect(() => {
    listeners.add(setWithSimsState);
    try {
      setWithSimsState(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // storage unavailable: keep default off
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setWithSimsState(event.newValue === "1");
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(setWithSimsState);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setWithSims = useCallback((value: boolean) => {
    listeners.forEach((listener) => listener(value));
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      // storage unavailable: session-only
    }
  }, []);

  return [withSims, setWithSims] as const;
}
