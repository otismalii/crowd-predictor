import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { ArrowUpRight, BrainCircuit, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Fixture } from "@/types/sportsbook";

type PredictionRow = {
  id: string;
  fixture_id: string;
  market_key: string;
  probabilities: Record<string, number>;
  rationale?: { method?: string; expected_goals?: { home?: number; away?: number } };
  uncertainty?: { history_matches?: { home?: number; away?: number }; calibration?: string };
  published_at: string;
  model?: { display_name?: string; version?: string; description?: string | null } | null;
};

const marketLabel = (key: string) =>
  key === "1x2" ? "Match result"
    : key === "over_under_2_5" ? "Total goals · 2.5"
      : key === "btts" ? "Both teams to score"
        : key.replace(/[_-]/g, " ");

export default function SuperLogikPredictions({ fixtures }: { fixtures: Fixture[] }) {
  const ids = fixtures.map((fixture) => fixture.id);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isAdmin, setIsAdmin] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      if (active) setIsAdmin(data === true);
    });
    return () => { active = false; };
  }, [user?.id]);

  const generate = async () => {
    if (!ids.length || generating) return;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("super-logik-predict", { body: { fixture_ids: ids.slice(0, 20) } });
      if (error) {
        toast.error("Prediction run failed", { description: error.message });
        return;
      }
      const results = (data as { results?: Array<{ status: string }> } | null)?.results || [];
      const published = results.filter((row) => row.status === "published").length;
      toast.success("Super Logik run completed", { description: published + " new published fixture outputs." });
      await queryClient.invalidateQueries({ queryKey: ["super-logik-published"] });
    } finally {
      setGenerating(false);
    }
  };

  const query = useQuery({
    queryKey: ["super-logik-published", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("super_logik_predictions")
        .select("id,fixture_id,market_key,probabilities,rationale,uncertainty,published_at,model:super_logik_models(display_name,version,description)")
        .in("fixture_id", ids)
        .eq("status", "published")
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(100);
      if (error) {
        console.error("[SuperLogikPredictions] Published prediction query failed", { code: error.code, message: error.message });
        throw new Error("PUBLISHED_PREDICTIONS_QUERY_FAILED");
      }
      return (data || []) as PredictionRow[];
    },
    staleTime: 30_000,
  });

  return (
    <section className="mt-9">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="pitch-kicker">Super Logik / Model output</p>
          <h2 className="pitch-section-title mt-1">Published predictions</h2>
          <p className="mt-1 text-xs text-muted-foreground">Versioned model records matched to the fixtures in this view.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/performance" className="shrink-0 text-xs font-bold text-primary">View performance <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
          {isAdmin && <Button size="sm" onClick={generate} disabled={generating || !ids.length}>{generating ? "Running…" : "Run model"}</Button>}
        </div>
      </div>

      {!ids.length ? (
        <div className="pitch-empty">
          <BrainCircuit className="mx-auto h-6 w-6 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-semibold">No fixtures in this filter</p>
          <p className="mt-1 text-xs text-muted-foreground">Change the match window to inspect published model output.</p>
        </div>
      ) : query.isLoading ? (
        <div className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" />
      ) : query.error ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold">Published predictions are temporarily unavailable.</p>
          <p className="mt-1 text-xs text-muted-foreground">This is a data query failure, not an empty result. No sample predictions are substituted.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => query.refetch()}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      ) : query.data?.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {query.data.slice(0, 12).map((prediction) => {
            const fixture = fixtures.find((item) => item.id === prediction.fixture_id);
            const probabilities = Object.entries(prediction.probabilities || {}).filter(
              (entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]),
            );
            return (
              <article key={prediction.id} className="rounded-2xl border border-white/10 bg-white/[.025] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{fixture ? (fixture.home_team?.name || "Home") + " vs " + (fixture.away_team?.name || "Away") : "Fixture prediction"}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{marketLabel(prediction.market_key)} · {prediction.model?.display_name || "Super Logik"} {prediction.model?.version || ""}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-primary/20 px-2 py-1 text-[9px] font-bold uppercase text-primary">Published</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {probabilities.map(([key, value]) => (
                    <div key={key} className="rounded-xl bg-black/20 px-3 py-2">
                      <p className="text-[9px] uppercase text-white/45">{key.replace(/[_-]/g, " ")}</p>
                      <p className="mt-0.5 font-mono text-sm font-bold tabular-nums">{(value * 100).toFixed(1)}%</p>
                    </div>
                  ))}
                </div>
                {prediction.uncertainty?.history_matches && <p className="mt-2 text-[10px] text-muted-foreground">Recent sample: {prediction.uncertainty.history_matches.home ?? "—"} home / {prediction.uncertainty.history_matches.away ?? "—"} away</p>}
                {prediction.uncertainty?.calibration === "not_yet_established" && <p className="mt-1 text-[10px] text-amber-200/75">Calibration not yet established for this model.</p>}
                {prediction.rationale?.method && <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-muted-foreground">{prediction.rationale.method}</p>}
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-[10px] text-muted-foreground">{new Date(prediction.published_at).toLocaleString()}</p>
                  {fixture && <Link to={"/match/" + fixture.id} className="shrink-0 text-xs font-semibold text-primary">Inspect match <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="pitch-empty">
          <BrainCircuit className="mx-auto h-6 w-6 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-semibold">No published predictions for these fixtures</p>
          <p className="mt-1 text-xs text-muted-foreground">Only real, timestamped published model records are displayed.</p>
        </div>
      )}
    </section>
  );
}
