import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Activity, ArrowUpRight, BrainCircuit, CalendarDays, ChevronRight, Clock3, Search } from "lucide-react";
import { fetchFixtures } from "@/services/sportsbookService";
import type { Fixture } from "@/types/sportsbook";
import { formatLiveScore } from "@/lib/fixturePresentation";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SuperLogikPredictions from "@/components/super-logik/SuperLogikPredictions";

type FixtureFilter = "today" | "live" | "upcoming";

const formatKickoff = (value: string) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value));

function FixtureRow({ fixture }: { fixture: Fixture }) {
  const live = fixture.status === "live";
  return (
    <Link to={`/match/${fixture.id}`} className="group grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-white/[.07] bg-white/[.025] px-4 py-4 transition hover:border-primary/40 hover:bg-white/[.045]">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {fixture.home_team?.logo_url ? <img src={fixture.home_team.logo_url} alt="" className="h-7 w-7 object-contain" /> : <span className="h-7 w-7 rounded-full bg-white/10" />}
          <span className="truncate text-sm font-semibold">{fixture.home_team?.short_name || fixture.home_team?.name || "Home team"}</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          {fixture.away_team?.logo_url ? <img src={fixture.away_team.logo_url} alt="" className="h-7 w-7 object-contain" /> : <span className="h-7 w-7 rounded-full bg-white/10" />}
          <span className="truncate text-sm font-semibold">{fixture.away_team?.short_name || fixture.away_team?.name || "Away team"}</span>
        </div>
      </div>
      <div className="min-w-[76px] text-center">
        {live ? <><span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Live</span><p className="mt-1 font-mono text-lg font-bold">{formatLiveScore(fixture.home_score, fixture.away_score)}</p><p className="text-[10px] text-muted-foreground">{fixture.minute ? `${fixture.minute}'` : "In play"}</p></> :
          <><p className="font-mono text-sm font-semibold">{formatKickoff(fixture.kickoff_at)}</p><p className="mt-1 text-[10px] text-muted-foreground">{new Date(fixture.kickoff_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</p></>}
      </div>
      <div className="flex min-w-0 items-center justify-end gap-2 text-right">
        <div className="min-w-0"><div className="flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground"><span className="truncate">{fixture.competition?.name || "Competition"}</span></div><p className="mt-1 text-[10px] text-muted-foreground">{fixture.venue || "Match centre"}</p></div>
        <ChevronRight className="h-4 w-4 shrink-0 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  );
}

export default function SuperLogikToday() {
  const { user, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedView = searchParams.get("view");
  const filter: FixtureFilter = requestedView === "live" || requestedView === "upcoming" ? requestedView : "today";
  const setFilter = (next: FixtureFilter) => setSearchParams((current) => { const params = new URLSearchParams(current); if (next === "today") params.delete("view"); else params.set("view", next); return params; }, { replace: true });
  const [search, setSearch] = useState("");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["super-logik-fixtures", filter],
    queryFn: async () => {
      const result = await fetchFixtures({ window: filter, limit: 30 });
      if (result.error) throw new Error(result.error);
      return result.data;
    },
    staleTime: 30_000,
    refetchInterval: filter === "live" ? 30_000 : false,
  });
  const fixtures = useMemo(() => (data || []).filter((fixture) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return [fixture.home_team?.name, fixture.away_team?.name, fixture.competition?.name].some((value) => value?.toLowerCase().includes(term));
  }), [data, search]);
  const liveCount = (data || []).filter((fixture) => fixture.status === "live").length;

  return (
    <div className="pitch-page min-h-screen pb-24">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="pitch-hero relative mb-7 overflow-hidden rounded-[2rem] p-5 sm:p-9">
          <div className="pitch-hero-orbit" />
          <div className="relative z-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div>
              <p className="pitch-kicker">Betwise / Today</p>
              <h1 className="pitch-display mt-2 text-5xl font-extrabold leading-[.92] sm:text-7xl">READ THE GAME.<br /><span className="pitch-gradient-text">START HERE.</span></h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">Your matchday overview: canonical fixtures, published Super Logik forecasts and the context behind each model output.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="#fixtures" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground">Explore today <ArrowUpRight className="h-4 w-4" /></a>
                <Link to="/intelligence" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-xs font-semibold text-foreground/80 hover:bg-white/5">Open Intel <BrainCircuit className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="pitch-signal-block">
              <span className="pitch-signal-line" />
              <span className="pitch-kicker">Live matchday</span>
              <strong className="mt-2 block font-display text-3xl font-bold tabular-nums">{liveCount}</strong>
              <span className="mt-1 block text-[11px] text-muted-foreground">Live fixtures in this view</span>
            </div>
          </div>
          <div className="pitch-hero-grid" />
        </section>

        <section id="fixtures" className="mt-9 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Match intelligence</p><h2 className="pitch-section-title mt-1">Fixture desk</h2><p className="mt-1 text-xs text-muted-foreground">Live match records from the canonical football data layer.</p></div>
            <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teams or competitions" className="h-11 w-full rounded-xl border border-white/10 bg-white/[.04] pl-10 pr-3 text-sm outline-none placeholder:text-white/30 focus:border-primary/50" /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {([{ id: "today", label: "Today", icon: CalendarDays }, { id: "live", label: "Live", icon: Activity }, { id: "upcoming", label: "Upcoming", icon: Clock3 }] as const).map((item) => <button key={item.id} onClick={() => setFilter(item.id)} className={filter === item.id ? "inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground" : "inline-flex h-9 items-center gap-2 rounded-full border border-white/10 px-4 text-xs font-semibold text-white/55 hover:bg-white/5"}><item.icon className="h-3.5 w-3.5" />{item.label}</button>)}
            <Link to="/sports" className="ml-auto self-center text-[10px] font-bold text-primary">All matches <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
            <span className="self-center text-[10px] text-muted-foreground">{fixtures.length} fixtures</span>
          </div>
          <div className="mt-4 space-y-2">
            {isLoading ? Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-[88px] animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" />) :
              error ? <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200"><p>Fixture data could not be loaded.</p><Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>Retry</Button></div> :
              fixtures.length ? fixtures.map((fixture) => <FixtureRow key={fixture.id} fixture={fixture} />) :
              <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center"><CalendarDays className="mx-auto h-7 w-7 text-white/25" /><p className="mt-3 text-sm font-semibold">No fixtures in this view</p><p className="mt-1 text-xs text-white/40">Try another filter or check back when new fixture data is available.</p></div>}
          </div>
        </section>

        <SuperLogikPredictions fixtures={data || []} />

      </main>
      <Footer />
    </div>
  );
}
