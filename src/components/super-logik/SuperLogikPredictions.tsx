import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { ArrowUpRight, BrainCircuit } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Fixture } from "@/types/sportsbook";

type PredictionRow = {
  id: string;
  fixture_id: string;
  market_key: string;
  probabilities: Record<string, number>;
  published_at: string;
  model?: { display_name?: string; version?: string } | null;
};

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
  }, [user]);

  const generate = async () => {
    if (!ids.length || generating) return;
    setGenerating(true);
    const { data, error } = await supabase.functions.invoke("super-logik-predict", { body: { fixture_ids: ids.slice(0, 20) } });
    setGenerating(false);
    if (error) { toast.error("Prediction run failed", { description: error.message }); return; }
    const results = (data as { results?: Array<{ status: string }> } | null)?.results || [];
    const published = results.filter((row) => row.status === "published").length;
    toast.success("Super Logik run completed", { description: published + " fixtures published or refreshed." });
    await queryClient.invalidateQueries({ queryKey: ["super-logik-published"] });
  };
  const query = useQuery({
    queryKey: ["super-logik-published", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("super_logik_predictions")
        .select("id,fixture_id,market_key,probabilities,published_at,model:super_logik_models(display_name,version)")
        .in("fixture_id", ids)
        .eq("status", "published")
        .not("published_at", "is", null)
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data || []) as unknown as PredictionRow[];
    },
    staleTime: 30_000,
  });

  return <section className="mt-9">
    <div className="mb-4 flex items-end justify-between gap-3">
      <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Super Logik</p><h2 className="mt-1 text-2xl font-black">Published predictions</h2><p className="mt-1 text-xs text-white/45">Published, versioned model records only.</p></div>
      <div className="flex items-center gap-3"><Link to="/performance" className="shrink-0 text-xs font-bold text-primary">View performance</Link>{isAdmin && <Button size="sm" onClick={generate} disabled={generating || !ids.length}>{generating ? "Running…" : "Run model"}</Button>}</div>
    </div>
    {query.isLoading ? <div className="h-24 animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" /> :
      query.error ? <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-4 text-xs text-red-200">Prediction records could not be loaded.</div> :
      query.data?.length ? <div className="grid gap-3 md:grid-cols-2">
        {query.data.slice(0, 12).map((prediction) => {
          const fixture = fixtures.find((item) => item.id === prediction.fixture_id);
          const probabilities = Object.entries(prediction.probabilities || {}).filter((entry): entry is [string, number] => typeof entry[1] === "number");
          return <article key={prediction.id} className="rounded-2xl border border-primary/15 bg-white/[.025] p-4">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-bold">{fixture ? (fixture.home_team?.name || "Home") + " vs " + (fixture.away_team?.name || "Away") : "Fixture prediction"}</p><p className="mt-1 text-[10px] uppercase tracking-wider text-white/40">{prediction.market_key.replace(/[_-]/g, " ")} · {prediction.model?.display_name || "Super Logik"} {prediction.model?.version || ""}</p></div><span className="shrink-0 rounded-full border border-primary/20 px-2 py-1 text-[9px] font-bold uppercase text-primary">Published</span></div>
            <div className="mt-4 flex flex-wrap gap-2">{probabilities.map(([key, value]) => <div key={key} className="rounded-xl bg-black/20 px-3 py-2"><p className="text-[9px] uppercase text-white/40">{key.replace(/[_-]/g, " ")}</p><p className="mt-0.5 font-mono text-sm font-bold">{(value * 100).toFixed(1)}%</p></div>)}</div>
            <p className="mt-3 text-[10px] text-white/35">Published {new Date(prediction.published_at).toLocaleString()}</p>
            {fixture && <Link to={"/match/" + fixture.id} className="mt-3 inline-flex text-xs font-semibold text-primary">Inspect match <ArrowUpRight className="ml-1 h-3.5 w-3.5" /></Link>}
          </article>;
        })}
      </div> : <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center"><BrainCircuit className="mx-auto h-6 w-6 text-white/25" /><p className="mt-2 text-sm font-semibold">No published predictions yet</p><p className="mt-1 text-xs text-white/40">The fixture feed is live. Predictions appear after a model run is reviewed and published.</p></div>}
  </section>;
}
