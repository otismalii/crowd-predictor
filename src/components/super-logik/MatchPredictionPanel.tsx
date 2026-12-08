import { useQuery } from "@tanstack/react-query";
import { BrainCircuit, Check, Plus, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useBetSlip } from "@/contexts/BetSlipContext";
import { Button } from "@/components/ui/button";
import type { Fixture } from "@/types/sportsbook";

type Prediction = {
  id: string;
  market_key: string;
  probabilities: Record<string, number>;
  rationale: { expected_goals?: { home: number; away: number } };
  uncertainty: { history_matches?: { home?: number; away?: number }; calibration?: string };
  published_at: string | null;
  model: { display_name: string; version: string } | null;
};

const marketName = (key: string) => key === "1x2" ? "Match result" : key === "over_under_2_5" ? "Total goals 2.5" : key === "btts" ? "Both teams to score" : key;
const selectionName = (market: string, key: string, fixture: Fixture) => {
  if (market === "1x2") return key === "home" ? (fixture.home_team?.name || "Home") + " win" : key === "away" ? (fixture.away_team?.name || "Away") + " win" : "Draw";
  if (market === "over_under_2_5") return (key === "over" ? "Over" : "Under") + " 2.5 goals";
  if (market === "btts") return key === "yes" ? "Both teams to score — Yes" : "Both teams to score — No";
  return key;
};

export default function MatchPredictionPanel({ fixture }: { fixture: Fixture }) {
  const { has, toggleSelection } = useBetSlip();
  const query = useQuery({
    queryKey: ["super-logik-match", fixture.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("super_logik_predictions")
        .select("id,market_key,probabilities,rationale,uncertainty,published_at,model:super_logik_models(display_name,version)")
        .eq("fixture_id", fixture.id).eq("status", "published")
        .not("published_at", "is", null).lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false }).limit(12);
      if (error) throw error;
      return (data || []) as unknown as Prediction[];
    },
    staleTime: 30_000,
  });
  const savePrediction = (row: Prediction, key: string, probability: number) => {
    if (probability <= 0) return;
    const label = selectionName(row.market_key, key, fixture);
    toggleSelection({
      matchId: fixture.id,
      market: row.market_key,
      selection: key,
      line: row.market_key === "over_under_2_5" ? 2.5 : null,
      odds: 1 / probability,
      matchLabel: (fixture.home_team?.name || "Home") + " vs " + (fixture.away_team?.name || "Away"),
      marketLabel: marketName(row.market_key),
      selectionLabel: label,
      kickoffAt: fixture.kickoff_at,
      priceSource: "model_fair_price",
    });
  };

  return <section className="space-y-4">
    <div className="flex items-center gap-3"><BrainCircuit className="h-6 w-6 text-primary" /><div><h2 className="font-display text-xl font-bold">Super Logik analysis</h2><p className="text-xs text-muted-foreground">Published model probabilities and model-derived fair prices.</p></div></div>
    {query.isLoading ? <div className="h-28 animate-pulse rounded-xl bg-muted/30" /> : query.error ? <p className="rounded-xl border border-destructive/20 p-4 text-sm text-destructive">Prediction records could not be loaded.</p> :
      query.data?.length ? <div className="space-y-3">{query.data.map((row) => {
        const probabilities = Object.entries(row.probabilities).filter((entry) => typeof entry[1] === "number");
        return <article key={row.id} className="rounded-2xl border border-border/60 bg-card/50 p-4">
          <div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold capitalize">{marketName(row.market_key)}</h3><p className="mt-1 text-[10px] text-muted-foreground">{row.model?.display_name || "Super Logik"} · {row.model?.version || "version unlisted"}</p></div><span className="rounded-full border border-primary/20 px-2 py-1 text-[9px] font-bold uppercase text-primary">Published</span></div>
          <div className="mt-4 space-y-2">{probabilities.map(([key, value]) => {
            const label = selectionName(row.market_key, key, fixture);
            const fairPrice = value > 0 ? 1 / value : null;
            const saved = has(fixture.id, row.market_key, key, row.market_key === "over_under_2_5" ? 2.5 : null);
            return <div key={key} className="flex items-center justify-between gap-3 rounded-xl bg-muted/30 p-3"><div className="min-w-0"><p className="text-xs font-semibold">{label}</p><p className="mt-1 text-[10px] text-muted-foreground">{(value * 100).toFixed(1)}% probability · {fairPrice ? fairPrice.toFixed(2) : "—"} model fair price</p></div><Button size="sm" variant={saved ? "secondary" : "outline"} disabled={!fairPrice} onClick={() => savePrediction(row,key,value)}>{saved ? <><Check className="mr-1 h-3.5 w-3.5" />Saved</> : <><Plus className="mr-1 h-3.5 w-3.5" />Add</>}</Button></div>;
          })}</div>
          {row.rationale.expected_goals && <p className="mt-3 text-xs text-muted-foreground">Expected goals baseline: home {Number(row.rationale.expected_goals.home).toFixed(2)} · away {Number(row.rationale.expected_goals.away).toFixed(2)}</p>}
          <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Sample: {row.uncertainty.history_matches?.home ?? "—"} home-team matches / {row.uncertainty.history_matches?.away ?? "—"} away-team matches · calibration not yet established</div>
        </article>;
      })}</div> : <div className="rounded-2xl border border-dashed border-border p-7 text-center"><BrainCircuit className="mx-auto h-7 w-7 text-muted-foreground" /><p className="mt-3 text-sm font-semibold">No published prediction for this fixture</p><p className="mt-1 text-xs text-muted-foreground">Super Logik only displays model runs that passed its minimum evidence threshold and were published.</p></div>}
  </section>;
}
