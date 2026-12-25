import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PredictionSelection } from "@/types/sportsbook";

const STORAGE_KEY = "betwise.prediction-drafts.v1";
const LEGACY_STORAGE_KEYS = ["betwise.betslip.v1", "pagaza.betslip.v1"];

export type PredictionSlipContextValue = {
  selections: PredictionSelection[];
  toggleSelection: (selection: PredictionSelection) => void;
  removeSelection: (matchId: string, market: string, selection: string, line: number | null) => void;
  replaceSelections: (next: PredictionSelection[]) => void;
  clear: () => void;
  has: (matchId: string, market: string, selection: string, line: number | null) => boolean;
};

const PredictionSlipContext = createContext<PredictionSlipContextValue | null>(null);

const keyOf = (matchId: string, market: string, selection: string, line: number | null) =>
  `${matchId}|${market}|${selection}|${line ?? ""}`;

function normalizeSelection(value: unknown): PredictionSelection | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const referenceValue = typeof item.modelImpliedReference === "number"
    ? item.modelImpliedReference
    : item.odds;
  const rawLine = item.line;
  if (rawLine !== undefined && rawLine !== null && (typeof rawLine !== "number" || !Number.isFinite(rawLine))) return null;
  const line: number | null = typeof rawLine === "number" ? rawLine : null;

  if (
    typeof item.matchId !== "string"
    || typeof item.market !== "string"
    || typeof item.selection !== "string"
    || typeof referenceValue !== "number"
    || !Number.isFinite(referenceValue)
    || referenceValue <= 0
    || typeof item.matchLabel !== "string"
    || typeof item.marketLabel !== "string"
    || typeof item.selectionLabel !== "string"
    || typeof item.kickoffAt !== "string"
  ) return null;

  return {
    matchId: item.matchId,
    market: item.market,
    selection: item.selection,
    line,
    modelImpliedReference: referenceValue,
    matchLabel: item.matchLabel,
    marketLabel: item.marketLabel,
    selectionLabel: item.selectionLabel,
    kickoffAt: item.kickoffAt,
    ...(item.priceSource === "market_reference" || item.priceSource === "model_fair_price"
      ? { priceSource: item.priceSource }
      : {}),
  };
}

function parseSelections(raw: string | null): PredictionSelection[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(normalizeSelection).filter((item): item is PredictionSelection => item !== null)
      : null;
  } catch {
    return null;
  }
}

/**
 * Draft migration is copy-first: legacy keys are removed only after the new
 * key has been written successfully. No server wager or financial record is
 * read, modified or deleted by this client-side migration.
 */
function readStoredDrafts(): PredictionSelection[] {
  if (typeof window === "undefined") return [];

  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEY);
    const current = parseSelections(currentRaw) ?? [];
    const legacySelections = LEGACY_STORAGE_KEYS
      .map((legacyKey) => ({ key: legacyKey, value: parseSelections(window.localStorage.getItem(legacyKey)) }))
      .filter((entry) => entry.value?.length);

    const merged = new Map<string, PredictionSelection>();
    // Current-format selections win if the same fixture/pick exists in both formats.
    for (const item of legacySelections.flatMap((entry) => entry.value ?? [])) {
      merged.set(keyOf(item.matchId, item.market, item.selection, item.line), item);
    }
    for (const item of current) {
      merged.set(keyOf(item.matchId, item.market, item.selection, item.line), item);
    }
    const selections = Array.from(merged.values());

    if (currentRaw === null || legacySelections.length > 0) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selections));
        // Delete old keys only after the canonical copy is written successfully.
        for (const entry of legacySelections) window.localStorage.removeItem(entry.key);
      } catch {
        // Keep every legacy key intact if the canonical write cannot be completed.
      }
    }

    return selections;
  } catch {
    return [];
  }
}

export function PredictionSlipProvider({ children }: { children: React.ReactNode }) {
  const [selections, setSelections] = useState<PredictionSelection[]>(readStoredDrafts);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selections));
    } catch {
      // Drafts remain in memory for this session when browser storage is unavailable.
    }
  }, [selections]);

  const toggleSelection = useCallback((next: PredictionSelection) => {
    setSelections((current) => {
      const key = keyOf(next.matchId, next.market, next.selection, next.line);
      if (current.some((item) => keyOf(item.matchId, item.market, item.selection, item.line) === key)) {
        return current.filter((item) => keyOf(item.matchId, item.market, item.selection, item.line) !== key);
      }

      // Keep one choice per fixture so a saved draft cannot contain conflicting picks.
      const withoutFixture = current.filter((item) => item.matchId !== next.matchId);
      return [...withoutFixture, next];
    });
  }, []);

  const removeSelection = useCallback((matchId: string, market: string, selection: string, line: number | null) => {
    const key = keyOf(matchId, market, selection, line);
    setSelections((current) => current.filter((item) => keyOf(item.matchId, item.market, item.selection, item.line) !== key));
  }, []);

  const replaceSelections = useCallback((next: PredictionSelection[]) => setSelections(next), []);
  const clear = useCallback(() => setSelections([]), []);

  const has = useCallback(
    (matchId: string, market: string, selection: string, line: number | null) =>
      selections.some((item) => keyOf(item.matchId, item.market, item.selection, item.line) === keyOf(matchId, market, selection, line)),
    [selections],
  );

  const value = useMemo(
    () => ({ selections, toggleSelection, removeSelection, replaceSelections, clear, has }),
    [selections, toggleSelection, removeSelection, replaceSelections, clear, has],
  );

  return <PredictionSlipContext.Provider value={value}>{children}</PredictionSlipContext.Provider>;
}

export function usePredictionSlip() {
  const value = useContext(PredictionSlipContext);
  if (!value) throw new Error("usePredictionSlip must be used inside a PredictionSlipProvider");
  return value;
}
