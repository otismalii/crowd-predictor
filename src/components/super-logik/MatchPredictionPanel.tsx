import { useQuery } from "@tanstack/react-query";
import { BrainCircuit, Check, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { usePredictionSlip } from "@/contexts/PredictionSlipContext";
import { Button } from "@/components/ui/button";
import type { Fixture } from "@/types/sportsbook";

type Prediction = {
  id: string;
  market_key: string;
  probabilities: Record<string, number>;
  rationale: { method?: string; expected_goals?: { home?: number; away?: number } } | null;
  uncertainty: { history_matches?: { home?: number; away?: number }; calibration?: string } | null;
  published_at: string | null;
  model: { display_name: string; version: string; description?: string | null } | null;
};

const marketName = (key: string) =>
  key === "1x2" ? "Match result"
    : key === "over_under_2_5" ? "Total goals · 2.5"
      : key === "btts" ? "Both teams to score"
        : key.replace(/[_-]/g, " ");

const selectionName = (market: string, key: string, fixture: Fixture) => {
  if (market === "1x2") return key === "home"
    ? (fixture.home_team?.name || "Home") + " win"
    : key === "away" ? (fixture.away_team?.name || "Away") + " win" : "Draw";
  if (market === "over_under_2_5") return (key === "over" ? "Over" : "Under") + " 2.5 goals";
  if (market === "btts") return key === "yes" ? "Both teams to score — Yes" : "Both teams to score — No";
  return key.replace(/[_-]/g, " ");
};

export default function MatchPredictionPanel({ fixture }: { fixture: Fixture }) {
  const { has, toggleSelection } = usePredictionSlip();
  const query = useQuery({
    queryKey: ["super-logik-match", fixture.id],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("super_logik_predictions")
        .select("id,market_key,probabilities,rationale,uncertainty,published_at,model:super_logik_models(display_name,version,description)")
        .eq("fixture_id", fixture.id)
        .eq("status", "published")
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(12);
      if (error) {
        console.error("[MatchPredictionPanel] Published prediction query failed", { code: error.code, message: error.message });
        throw new Error("PUBLISHED_MATCH_PREDICTIONS_QUERY_FAILED");
      }
      return (data || []) as Prediction[];
    },
    staleTime: 30_000,
  });

  const savePrediction = (row: Prediction, key: string, probability: number) => {
    if (!Number.isFinite(probability) || probability <= 0 || probability > 1) return;
    const label = selectionName(row.market_key, key, fixture);
    toggleSelection({
      matchId: fixture.id,
      market: row.market_key,
      selection: key,
      line: row.market_key === "over_under_2_5" ? 2.5 : null,
      modelImpliedReference: 1 / probability,
      matchLabel: (fixture.home_team?.name || "Home") + " vs " + (fixture.away_team?.name || "Away"),
      marketLabel: marketName(row.market_key),
      selectionLabel: label,
      kickoffAt: fixture.kickoff_at,
      priceSource: "model_fair_price",
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <BrainCircuit className="mt-1 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="pitch-kicker">Super Logik / Published model output</p>
          <h2 className="pitch-section-title mt-1">Match intelligence</h2>
          <p className="mt-1 text-xs text-muted-foreground">Versioned probabilities, method and model limitations. These are not bookmaker odds.</p>
        </div>
      </div>

      {query.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 2 }).map((_, index) => <div key={index} className="h-36 animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" />)}</div>
      ) : query.error ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
          <p className="text-sm font-semibold">Published predictions are temporarily unavailable.</p>
          <p className="mt-1 text-xs text-muted-foreground">This is a query error, not a zero-prediction result. No substitute forecast has been generated.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => query.refetch()}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      ) : !query.data?.length ? (
        <div className="pitch-empty">
          <BrainCircuit className="mx-auto h-7 w-7 text-muted-foreground/50" />
          <p className="mt-3 font-semibold">No published forecast for this fixture</p>
          <p className="mt-1 text-xs text-muted-foreground">A prediction appears only after the server-side model publishes a versioned record.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {query.data.map((row) => {
            const probabilities = Object.entries(row.probabilities || {}).filter(
              (entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]),
            );
            const history = row.uncertainty?.history_matches;
            const expectedGoals = row.rationale?.expected_goals;
            return (
              <article key={row.id} className="rounded-2xl border border-primary/15 bg-white/[.025] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold">{marketName(row.market_key)}</h3>
                    <p className="mt-1 text-[10px] text-muted-foreground">{row.model?.display_name || "Super Logik"} · {row.model?.version || "version unlisted"}</p>
                    {row.published_at && <p className="mt-1 text-[10px] text-muted-foreground">Published {new Date(row.published_at).toLocaleString()}</p>}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 px-2 py-1 text-[9px] font-bold uppercase text-primary">
                    <ShieldCheck className="h-3 w-3" /> Published
                  </span>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {probabilities.map(([key, value]) => {
                    const line = row.market_key === "over_under_2_5" ? 2.5 : null;
                    const saved = has(fixture.id, row.market_key, key, line);
                    const implied = value > 0 ? 1 / value : null;
                    return (
                      <div key={key} className="min-w-0 rounded-xl bg-black/20 p-3">
                        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-white/45">{selectionName(row.market_key, key, fixture)}</p>
                        <p className="mt-1 font-mono text-xl font-bold tabular-nums">{(value * 100).toFixed(1)}%</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">Model-implied reference: {implied ? implied.toFixed(2) : "—"}</p>
                        <Button
                          size="sm"
                          className="mt-3 w-full"
                          variant={saved ? "secondary" : "outline"}
                          disabled={!implied}
                          onClick={() => savePrediction(row, key, value)}
                        >
                          {saved ? <><Check className="mr-1 h-3.5 w-3.5" />Saved</> : <><Plus className="mr-1 h-3.5 w-3.5" />Save draft</>}
                        </Button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                  <div className="border-l border-primary/30 pl-3">
                    <p className="font-semibold text-foreground/80">Method</p>
                    <p className="mt-1 leading-5 text-muted-foreground">{row.rationale?.method || row.model?.description || "Method details are not attached to this prediction row."}</p>
                    {expectedGoals && <p className="mt-1 font-mono text-[10px] text-muted-foreground">Expected goals baseline: {expectedGoals.home?.toFixed(2) ?? "—"} – {expectedGoals.away?.toFixed(2) ?? "—"}</p>}
                  </div>
                  <div className="border-l border-white/15 pl-3">
                    <p className="font-semibold text-foreground/80">Coverage</p>
                    {history ? <p className="mt-1 font-mono text-[10px] text-muted-foreground">Recent-results sample: {history.home ?? "—"} home / {history.away ?? "—"} away</p> : <p className="mt-1 text-muted-foreground">Sample counts are not present on this prediction row.</p>}
                    <p className="mt-1 text-muted-foreground">{row.uncertainty?.calibration === "not_yet_established" ? "Calibration not yet established for this model." : "Probabilities are estimates, not guaranteed outcomes."}</p>
                  </div>
                </div>

                <p className="mt-4 text-[10px] leading-5 text-muted-foreground">Saving a selection adds it to a personal draft only. Betwise does not place or settle wagers.</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
