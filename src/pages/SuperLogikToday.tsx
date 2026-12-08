import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowUpRight, BrainCircuit, CalendarDays, ChevronRight, CircleUserRound, Clock3, Search, ShieldCheck, Sparkles } from "lucide-react";
import { fetchFixtures } from "@/services/sportsbookService";
import type { Fixture } from "@/types/sportsbook";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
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
        {live ? <><span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Live</span><p className="mt-1 font-mono text-lg font-bold">{fixture.home_score ?? 0} : {fixture.away_score ?? 0}</p><p className="text-[10px] text-muted-foreground">{fixture.minute ? `${fixture.minute}'` : "In play"}</p></> :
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
    <div className="min-h-screen bg-[#080d0a] pb-24 text-white">
      <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#080d0a]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary"><BrainCircuit className="h-5 w-5" /></span>
            <span className="font-display text-lg font-black tracking-[.14em]">BETWISE<span className="text-primary">.</span></span>
            <span className="hidden border-l border-white/15 pl-2 text-[10px] font-semibold uppercase tracking-[.16em] text-white/45 sm:inline">Powered by Super Logik</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/" className="text-sm font-semibold text-primary">Today</Link>
            <Link to="/sports" className="text-sm text-white/60 hover:text-white">Matches</Link>
            <Link to="/my-slips" className="text-sm text-white/60 hover:text-white">My Slips</Link>
            <Link to="/performance" className="text-sm text-white/60 hover:text-white">Performance</Link>
          </nav>
          <Link to={user ? `/profile/${user.id}` : "/auth"} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/5">
            <CircleUserRound className="h-4 w-4" /> <span className="hidden sm:inline">{profile?.username || (user ? "Account" : "Sign in")}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(ellipse_at_85%_20%,rgba(22,163,74,.20),transparent_42%),linear-gradient(135deg,#101b14,#0b110d_65%)] p-6 sm:p-10">
          <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border border-primary/10" />
          <div className="absolute -right-2 -top-12 h-56 w-56 rounded-full border border-primary/10" />
          <div className="relative max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Intelligence before action</div>
            <h1 className="max-w-2xl text-4xl font-black leading-[.98] tracking-tight sm:text-6xl">READ THE GAME.<br /><span className="text-primary">KNOW THE SIGNAL.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-white/60 sm:text-base">Super Logik is the intelligence engine behind Betwise. Explore fixtures, inspect evidence and follow predictions with transparent performance.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#fixtures" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110">Explore matches <ArrowUpRight className="h-4 w-4" /></a>
              <Link to="/intelligence" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-semibold text-white/80 hover:bg-white/5">Intelligence desk <BrainCircuit className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="relative mt-8 grid max-w-xl grid-cols-2 gap-3 sm:absolute sm:bottom-8 sm:right-8 sm:mt-0 sm:w-64">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4"><Activity className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-black">{liveCount}</p><p className="text-[10px] uppercase tracking-wider text-white/45">Live in this view</p></div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4"><ShieldCheck className="mb-2 h-4 w-4 text-primary" /><p className="text-sm font-bold">Evidence-led</p><p className="mt-1 text-[10px] text-white/45">No fabricated stats</p></div>
          </div>
        </section>

        <section id="fixtures" className="mt-9 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-primary">Match intelligence</p><h2 className="mt-1 text-3xl font-black">The fixture desk</h2><p className="mt-1 text-xs text-white/45">Live match records from the connected football data layer.</p></div>
            <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teams or competitions" className="h-11 w-full rounded-xl border border-white/10 bg-white/[.04] pl-10 pr-3 text-sm outline-none placeholder:text-white/30 focus:border-primary/50" /></div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {([{ id: "today", label: "Today", icon: CalendarDays }, { id: "live", label: "Live", icon: Activity }, { id: "upcoming", label: "Upcoming", icon: Clock3 }] as const).map((item) => <button key={item.id} onClick={() => setFilter(item.id)} className={filter === item.id ? "inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground" : "inline-flex h-9 items-center gap-2 rounded-full border border-white/10 px-4 text-xs font-semibold text-white/55 hover:bg-white/5"}><item.icon className="h-3.5 w-3.5" />{item.label}</button>)}
            <span className="ml-auto self-center text-[10px] text-white/35">{fixtures.length} fixtures</span>
          </div>
          <div className="mt-4 space-y-2">
            {isLoading ? Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-[88px] animate-pulse rounded-2xl border border-white/5 bg-white/[.025]" />) :
              error ? <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm text-red-200"><p>Fixture data could not be loaded.</p><Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>Retry</Button></div> :
              fixtures.length ? fixtures.map((fixture) => <FixtureRow key={fixture.id} fixture={fixture} />) :
              <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center"><CalendarDays className="mx-auto h-7 w-7 text-white/25" /><p className="mt-3 text-sm font-semibold">No fixtures in this view</p><p className="mt-1 text-xs text-white/40">Try another filter or check back when new fixture data is available.</p></div>}
          </div>
        </section>

        <SuperLogikPredictions fixtures={data || []} />

        <section className="mt-9 rounded-2xl border border-primary/15 bg-primary/[.045] p-5 sm:p-6">
          <div className="flex items-start gap-3"><BrainCircuit className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><h3 className="text-lg font-bold">Super Logik prediction engine</h3><p className="mt-1 max-w-3xl text-sm leading-6 text-white/55">The fixture desk is connected to canonical match records. Published model predictions, immutable evidence snapshots and calibration metrics will appear here only when their underlying records are available and verified. No placeholder probabilities or invented confidence scores are displayed.</p><Link to="/intelligence" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Open intelligence desk <ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div>
        </section>
      </main>
    </div>
  );
}
