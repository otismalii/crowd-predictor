import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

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
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => { if (active) setIsAdmin(data === true); });
    return () => { active = false; };
  }, [user]);
  const runScoring = async () => {
    setScoring(true);
    const { data: fixtures, error: fixtureError } = await supabase.from("platform_matches")
      .select("id").eq("status", "finished").order("kickoff_at", { ascending: false }).limit(100);
    if (fixtureError) { setScoring(false); toast.error("Could not load completed fixtures"); return; }
    const { data, error } = await supabase.functions.invoke("super-logik-score", { body: { fixture_ids: (fixtures || []).map((fixture) => fixture.id) } });
    setScoring(false);
    if (error) { toast.error("Scoring run failed", { description: error.message }); return; }
    const results = (data as { results?: Array<{ status: string; scored?: number }> } | null)?.results || [];
    const scored = results.reduce((sum, row) => sum + (row.scored || 0), 0);
    toast.success("Scoring run completed", { description: scored + " predictions scored." });
    await client.invalidateQueries({ queryKey: ["super-logik-performance"] });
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
  return <main className="min-h-screen bg-[#080d0a] px-4 py-8 pb-24 text-white sm:px-6"><div className="mx-auto max-w-4xl">
    <div className="flex items-center justify-between gap-3"><Link to="/" className="inline-flex items-center gap-2 text-xs text-white/50 hover:text-white"><ArrowLeft className="h-4 w-4" /> Today</Link>{isAdmin && <Button size="sm" onClick={runScoring} disabled={scoring}>{scoring ? "Scoring…" : "Score completed"}</Button>}</div>
    <div className="mt-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><ChartNoAxesCombined className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Super Logik</p><h1 className="text-3xl font-black">Performance</h1></div></div>
    {query.isLoading ? <div className="mt-7 h-40 animate-pulse rounded-2xl bg-white/5" /> : query.error ? <div className="mt-7 rounded-2xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200">Performance metrics are unavailable. Apply the Super Logik database migrations before loading this dashboard.</div> :
      <><section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Resolved predictions</p><p className="mt-2 font-mono text-3xl font-black">{metrics?.resolved_count ?? 0}</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Top-outcome accuracy</p><p className="mt-2 font-mono text-3xl font-black">{metric(metrics?.accuracy)}</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Mean Brier score</p><p className="mt-2 font-mono text-3xl font-black">{metrics?.mean_brier_score == null ? "—" : metrics.mean_brier_score.toFixed(4)}</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-[10px] uppercase tracking-wider text-white/40">Mean log loss</p><p className="mt-2 font-mono text-3xl font-black">{metrics?.mean_log_loss == null ? "—" : metrics.mean_log_loss.toFixed(4)}</p></div>
      </section>
      <section className="mt-5 rounded-2xl border border-white/10 bg-white/[.025] p-6"><ShieldCheck className="h-6 w-6 text-primary" /><h2 className="mt-3 text-lg font-bold">Scoring methodology</h2><p className="mt-2 text-sm leading-6 text-white/55">Metrics are calculated from published predictions with verified completed-match outcomes. Accuracy is the share where the highest-probability outcome matched the recorded outcome. Brier score and log loss are averaged from stored scoring results. A zero sample is shown as unavailable, never as a perfect score.</p><p className="mt-3 text-xs text-white/35">Resolved sample: {metrics?.resolved_count ?? 0}. User-reported bookmaker wager results are not included.</p></section></>}
  </div></main>;
}
