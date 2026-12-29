import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowUpRight, BrainCircuit, CalendarDays, ChevronRight, Clock3, Search } from "lucide-react";
import { fetchFixtures } from "@/services/sportsbookService";
import type { Fixture } from "@/types/sportsbook";
import { formatLiveScore } from "@/lib/fixturePresentation";
import { Button } from "@/components/ui/button";
import SuperLogikPredictions from "@/components/super-logik/SuperLogikPredictions";

type FixtureFilter = "today" | "live" | "upcoming";

const formatKickoff = (value: string) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
const formatMatchdayDate = (value: Date) => new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(value);

function FixtureRow({ fixture }: { fixture: Fixture }) {
  const live = fixture.status === "live";
  return (
    <Link to={`/match/${fixture.id}`} className="group grid grid-cols-[minmax(0,1fr)_76px_minmax(0,1fr)] items-center gap-2 rounded-xl sm:gap-3 border border-white/[.07] bg-white/[.025] px-4 py-4 transition hover:border-primary/40 hover:bg-white/[.045]">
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
    <div className="pitch-content">
      

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        <header className="mb-8 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="pitch-kicker">Betwise / Matchday desk</p>
              <h1 className="pitch-display mt-3 text-5xl font-extrabold leading-[.92] sm:text-7xl">TODAY'S<br />FOOTBALL.</h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
                Fixtures and live match state, with sourced football context kept separate from model forecasts.
              </p>
            </div>
            <div className="grid grid-cols-2 border-y border-white/10 py-4 lg:w-[320px] lg:border-y-0 lg:py-0 lg:pl-6">
              <div className="pr-4">
                <span className="pitch-kicker">Live now</span>
                <strong className="mt-2 block font-display text-4xl font-bold tabular-nums">{liveCount}</strong>
                <span className="mt-1 block text-[11px] text-muted-foreground">Matches in play</span>
              </div>
              <div className="border-l border-white/10 pl-4">
                <span className="pitch-kicker">Fixtures</span>
                <strong className="mt-2 block font-display text-4xl font-bold tabular-nums">{data?.length ?? 0}</strong>
                <span className="mt-1 block text-[11px] text-muted-foreground">In this view</span>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[.12em] text-muted-foreground">{formatMatchdayDate(new Date())}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/intelligence" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-xs font-semibold text-foreground/75 transition hover:border-primary/40 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                Open Intel <BrainCircuit className="h-4 w-4" />
              </Link>
              <Link to="/sports" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                Full match list <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <section id="fixtures" className="mt-9 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="pitch-kicker">Matchday / Fixture register</p><h2 className="pitch-section-title mt-1">Today’s matches</h2><p className="mt-1 text-xs text-muted-foreground">Provider-sourced fixtures. Missing scores and unavailable facts are never inferred.</p></div>
            <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search teams or competitions" placeholder="Search teams or competitions" className="h-11 w-full rounded-xl border border-white/10 bg-white/[.04] pl-10 pr-3 text-sm outline-none placeholder:text-white/30 focus:border-primary/50" /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {([{ id: "today", label: "Today", icon: CalendarDays }, { id: "live", label: "Live", icon: Activity }, { id: "upcoming", label: "Upcoming", icon: Clock3 }] as const).map((item) => <button key={item.id} onClick={() => setFilter(item.id)} type="button" aria-pressed={filter === item.id} className={filter === item.id ? "inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" : "inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-xs font-semibold text-white/65 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"}><item.icon className="h-3.5 w-3.5" />{item.label}</button>)}
            <Link to="/sports" className="ml-auto inline-flex min-h-11 items-center self-center px-3 text-xs font-bold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">All matches <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
            <span className="self-center text-[10px] text-muted-foreground">{fixtures.length} fixtures</span>
          </div>
          <div className="mt-4 space-y-2">
            {isLoading ? Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-[88px] animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" />) :
              error ? <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200"><p>Fixture data could not be loaded.</p><Button variant="outline" size="sm" className="mt-3 min-h-11" onClick={() => refetch()}>Retry</Button></div> :
              fixtures.length ? fixtures.map((fixture) => <FixtureRow key={fixture.id} fixture={fixture} />) :
              <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center"><CalendarDays className="mx-auto h-7 w-7 text-white/25" /><p className="mt-3 text-sm font-semibold">No fixtures in this view</p><p className="mt-1 text-xs text-white/40">Try another filter or check back when new fixture data is available.</p></div>}
          </div>
        </section>

        <SuperLogikPredictions fixtures={data || []} />

      </main>
      
    </div>
  );
}
