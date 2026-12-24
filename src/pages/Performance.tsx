import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChartNoAxesCombined, ShieldCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

type Metrics = { resolved_count: number; accuracy: number | null; mean_brier_score: number | null; mean_log_loss: number | null };
const metric = (value: number | null | undefined, digits = 1) => value == null ? "—" : (value * 100).toFixed(digits) + "%";

export default function Performance() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [isAdmin, setIsAdmin] = useState(false);
  const [scoring, setScoring] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      if (active) setIsAdmin(data === true);
    });
    return () => { active = false; };
  }, [user?.id]);

  const runScoring = async () => {
    if (scoring) return;
    setScoring(true);
    try {
      const { data: fixtures, error: fixtureError } = await supabase.from("platform_matches")
        .select("id").eq("status", "finished").order("kickoff_at", { ascending: false }).limit(100);
      if (fixtureError) { toast.error("Could not load completed fixtures"); return; }
      const { data, error } = await supabase.functions.invoke("super-logik-score", {
        body: { fixture_ids: (fixtures || []).map((fixture) => fixture.id) },
      });
      if (error) { toast.error("Scoring run failed", { description: error.message }); return; }
      const results = (data as { results?: Array<{ status: string; scored?: number }> } | null)?.results || [];
      const scored = results.reduce((sum, row) => sum + (row.scored || 0), 0);
      toast.success("Scoring run completed", { description: scored + " predictions scored." });
      await client.invalidateQueries({ queryKey: ["super-logik-performance"] });
    } finally {
      setScoring(false);
    }
  };

  const query = useQuery({
    queryKey: ["super-logik-performance"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("fn_super_logik_performance");
      if (error) throw error;
      const row = data?.[0];
      return (row || { resolved_count: 0, accuracy: null, mean_brier_score: null, mean_log_loss: null }) as Metrics;
    },
    staleTime: 60_000,
  });
  const metrics = query.data;

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Performance — Betwise" description="Transparent Super Logik prediction scoring and calibration metrics." />
      <Navbar />
      <main className="container max-w-5xl py-6 sm:py-9">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="pitch-kicker">Super Logik / Quality report</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><ChartNoAxesCombined className="h-5 w-5" /></span>
              <h1 className="pitch-display text-4xl font-extrabold sm:text-5xl">Performance</h1>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Prediction quality is scored against verified match outcomes. User-reported external wager results are never mixed into model metrics.</p>
          </div>
          {isAdmin && <Button size="sm" onClick={runScoring} disabled={scoring}>{scoring ? "Scoring…" : "Score completed"}</Button>}
        </header>

        {query.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-xl bg-white/5" />)}</div>
        ) : query.error ? (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
            <p className="font-semibold">Performance metrics are unavailable.</p>
            <p className="mt-1 text-xs text-muted-foreground">The aggregate scoring service could not return a result. No zero or fabricated score is substituted.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => query.refetch()}><RefreshCw className="mr-2 h-3.5 w-3.5" />Retry</Button>
          </div>
        ) : (
          <>
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Metric label="Resolved predictions" value={String(metrics?.resolved_count ?? 0)} />
              <Metric label="Top-outcome accuracy" value={metric(metrics?.accuracy)} />
              <Metric label="Mean Brier score" value={metrics?.mean_brier_score == null ? "—" : metrics.mean_brier_score.toFixed(4)} />
              <Metric label="Mean log loss" value={metrics?.mean_log_loss == null ? "—" : metrics.mean_log_loss.toFixed(4)} />
            </section>
            <section className="mt-5 rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-6">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h2 className="mt-3 text-lg font-bold">How the model is measured</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Metrics are calculated from published predictions with verified completed-match outcomes. Accuracy is the share where the highest-probability outcome matched the recorded outcome. Brier score and log loss are averaged from stored scoring results. A zero sample is shown as unavailable, never as a perfect score.</p>
              <p className="mt-3 text-xs text-muted-foreground">Resolved sample: {metrics?.resolved_count ?? 0}. User-reported bookmaker records are not included.</p>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 font-mono text-3xl font-black tabular-nums">{value}</p>
    </div>
  );
}
