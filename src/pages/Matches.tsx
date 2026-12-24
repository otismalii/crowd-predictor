import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Activity, CalendarDays, Clock3, Radio, RefreshCw, Search, Trophy } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import { Button } from "@/components/ui/button";
import { fetchCompetitions, fetchFixtures, type FixtureWindow } from "@/services/sportsbookService";
import type { Fixture } from "@/types/sportsbook";

const VIEWS: { key: FixtureWindow; label: string; icon: typeof CalendarDays }[] = [
  { key: "live", label: "Live", icon: Activity },
  { key: "today", label: "Today", icon: CalendarDays },
  { key: "upcoming", label: "Upcoming", icon: Clock3 },
  { key: "results", label: "Results", icon: Trophy },
];

const isFixtureWindow = (value: string | null): value is FixtureWindow =>
  value === "live" || value === "today" || value === "upcoming" || value === "results";

const formatKickoff = (value: string) => new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
}).format(new Date(value));

function FixtureRow({ fixture }: { fixture: Fixture }) {
  const home = fixture.home_team?.name ?? "Home team";
  const away = fixture.away_team?.name ?? "Away team";
  const isLive = fixture.status === "live";
  const hasScore = isLive || fixture.status === "finished";
  const status = fixture.status === "finished" ? "Full time"
    : fixture.status === "postponed" ? "Postponed"
      : fixture.status === "cancelled" ? "Cancelled"
        : isLive ? (fixture.minute ? `LIVE · ${fixture.minute}'` : "LIVE")
          : formatKickoff(fixture.kickoff_at);

  return (
    <Link
      to={`/match/${fixture.id}`}
      className="group grid min-w-0 grid-cols-[minmax(0,1fr)_76px_minmax(0,1fr)] items-center gap-2 border-b border-white/[.07] px-2 py-4 transition hover:bg-white/[.025] sm:gap-4 sm:px-3"
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <TeamCrest name={home} logoUrl={fixture.home_team?.logo_url} size="md" />
        <span className="min-w-0 truncate text-xs font-semibold text-white/90 sm:text-sm">{home}</span>
      </div>
      <div className="min-w-0 text-center">
        {hasScore ? (
          <p className="font-display text-xl font-black tabular-nums sm:text-2xl">
            {fixture.home_score ?? "—"} : {fixture.away_score ?? "—"}
          </p>
        ) : (
          <span className="text-[10px] font-bold uppercase tracking-wide text-white/45">VS</span>
        )}
        <p className={isLive ? "mt-1 truncate text-[9px] font-bold uppercase text-emerald-300" : "mt-1 truncate text-[9px] text-white/45"}>
          {status}
        </p>
      </div>
      <div className="flex min-w-0 items-center justify-end gap-2 text-right">
        <span className="min-w-0 truncate text-xs font-semibold text-white/90 sm:text-sm">{away}</span>
        <TeamCrest name={away} logoUrl={fixture.away_team?.logo_url} size="md" />
      </div>
    </Link>
  );
}

export default function Matches() {
  const { competitionSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedView = searchParams.get("view") ?? (searchParams.get("live") === "1" ? "live" : null);
  const view: FixtureWindow = isFixtureWindow(requestedView) ? requestedView : "today";
  const [search, setSearch] = useState("");

  const fixturesQuery = useQuery({
    queryKey: ["matches-board", view, competitionSlug ?? null],
    queryFn: async () => {
      const result = await fetchFixtures({ window: view, competitionSlug: competitionSlug ?? null, limit: 60 });
      if (result.error) throw new Error("The match feed could not be loaded.");
      return result.data;
    },
    staleTime: 30_000,
    refetchInterval: view === "live" ? 30_000 : false,
  });

  const competitionsQuery = useQuery({
    queryKey: ["active-competitions"],
    queryFn: async () => {
      const result = await fetchCompetitions();
      if (result.error) throw new Error("Competition filters are temporarily unavailable.");
      return result.data;
    },
    staleTime: 5 * 60_000,
  });

  const fixtures = useMemo(() => (fixturesQuery.data ?? []).filter((fixture) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return [fixture.home_team?.name, fixture.away_team?.name, fixture.competition?.name]
      .some((value) => value?.toLowerCase().includes(term));
  }), [fixturesQuery.data, search]);

  const activeCompetition = (competitionsQuery.data ?? []).find((item) => item.slug === competitionSlug);

  const updateView = (next: FixtureWindow) => {
    const params = new URLSearchParams(searchParams);
    if (next === "today") params.delete("view");
    else params.set("view", next);
    setSearchParams(params, { replace: true });
  };

  const updateCompetition = (slug: string) => {
    navigate({ pathname: slug ? `/sports/${slug}` : "/sports", search: location.search });
  };

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Matches — Betwise" description="Browse canonical live, upcoming and completed football fixtures." />
      <Navbar />
      <main className="container max-w-6xl py-6 sm:py-9">
        <header className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="pitch-kicker">Betwise / Matchday</p>
            <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">Matches</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">One fixture index for live action, upcoming games and verified results. Open a match to inspect its published model output.</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              aria-label="Search loaded matches"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search teams or competitions"
              className="pitch-search w-full pl-10"
            />
          </div>
        </header>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" aria-label="Match status filters">
            {VIEWS.map((item) => {
              const Icon = item.icon;
              const active = view === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateView(item.key)}
                  className={active ? "pitch-tab active min-h-11" : "pitch-tab min-h-11"}
                >
                  <Icon className="mr-1.5 inline h-3.5 w-3.5" />{item.label}
                  {item.key === "live" && <Radio className="ml-1.5 inline h-3 w-3" />}
                </button>
              );
            })}
          </div>
          <label className="flex w-full flex-col gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:max-w-xs">
            Competition
            <select
              value={competitionSlug ?? ""}
              onChange={(event) => updateCompetition(event.target.value)}
              disabled={competitionsQuery.isLoading || !!competitionsQuery.error}
              className="pitch-search h-11 w-full"
            >
              <option value="">All competitions</option>
              {(competitionsQuery.data ?? []).map((competition) => (
                <option key={competition.id} value={competition.slug}>{competition.name}</option>
              ))}
            </select>
          </label>
        </div>

        {competitionSlug && (
          <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>{activeCompetition?.name ?? "Selected competition"}</span>
            <button type="button" onClick={() => updateCompetition("")} className="min-h-10 font-semibold text-primary hover:text-foreground">Clear competition</button>
          </div>
        )}

        <section aria-live="polite">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="pitch-section-title">{VIEWS.find((item) => item.key === view)?.label} fixtures</h2>
            <span className="text-[10px] text-muted-foreground">{fixtures.length} shown</span>
          </div>
          {fixturesQuery.isLoading ? (
            <div className="space-y-1">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-20 animate-pulse border-b border-white/5 bg-white/[.02]" />)}</div>
          ) : fixturesQuery.error ? (
            <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm">
              <p>Match data is temporarily unavailable. No sample fixtures have been inserted.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => fixturesQuery.refetch()}>
                <RefreshCw className="mr-2 h-3.5 w-3.5" /> Retry
              </Button>
            </div>
          ) : fixtures.length ? (
            <div className="overflow-hidden border-t border-white/[.07]">
              {fixtures.map((fixture) => <FixtureRow key={fixture.id} fixture={fixture} />)}
            </div>
          ) : (
            <div className="pitch-empty">
              <CalendarDays className="mx-auto h-7 w-7 text-muted-foreground/45" />
              <p className="mt-3 text-sm font-semibold">No fixtures in this view</p>
              <p className="mt-1 text-xs text-muted-foreground">Try another match window or remove the competition/search filter.</p>
            </div>
          )}
          <p className="mt-3 text-[10px] text-muted-foreground/60">Search applies to the fetched result set; it does not query the full fixture archive.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
