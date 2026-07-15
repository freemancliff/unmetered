"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { type Assumptions, DEFAULT_ASSUMPTIONS, assumptionsModified } from "@/data/assumptions";

interface AssumptionsContextValue {
  assumptions: Assumptions;
  setAssumptions: (a: Assumptions) => void;
  resetAssumptions: () => void;
  modified: boolean;
  exportJSON: () => string;
  importJSON: (json: string) => { ok: boolean; error?: string };
}

const AssumptionsContext = createContext<AssumptionsContextValue | null>(null);

export function AssumptionsProvider({ children }: { children: ReactNode }) {
  const [assumptions, setAssumptionsState] = useState<Assumptions>(DEFAULT_ASSUMPTIONS);

  const setAssumptions = useCallback((a: Assumptions) => setAssumptionsState(a), []);

  const resetAssumptions = useCallback(() => setAssumptionsState(DEFAULT_ASSUMPTIONS), []);

  const exportJSON = useCallback(
    () => JSON.stringify(assumptions, null, 2),
    [assumptions],
  );

  const importJSON = useCallback((json: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(json);
      if (
        typeof parsed !== "object" || parsed === null ||
        typeof parsed.productiveRate !== "number" ||
        typeof parsed.resistanceRate !== "number" ||
        typeof parsed.foreclosedRate !== "number" ||
        typeof parsed.conflictRates !== "object" ||
        typeof parsed.populationAnchors !== "object"
      ) {
        return { ok: false, error: "Invalid format — missing required fields." };
      }
      setAssumptionsState(parsed as Assumptions);
      return { ok: true };
    } catch {
      return { ok: false, error: "Invalid JSON." };
    }
  }, []);

  const modified = assumptionsModified(assumptions);

  return (
    <AssumptionsContext.Provider
      value={{ assumptions, setAssumptions, resetAssumptions, modified, exportJSON, importJSON }}
    >
      {children}
    </AssumptionsContext.Provider>
  );
}

export function useAssumptions(): AssumptionsContextValue {
  const ctx = useContext(AssumptionsContext);
  if (!ctx) throw new Error("useAssumptions must be used within AssumptionsProvider");
  return ctx;
}
