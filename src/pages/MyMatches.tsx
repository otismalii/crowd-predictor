import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Heart, RefreshCw, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import { Button } from "@/components/ui/button";
import { getFavoriteTeamIds } from "@/services/favoritesService";
import { fetchFixtures } from "@/services/sportsbookService";
import { useAuth } from "@/contexts/AuthContext";
import type { Fixture } from "@/types/sportsbook";

function ClubFixture({ fixture }: { fixture: Fixture }) {
  const live = fixture.status === "live";
  const finished = fixture.status === "finished";
  return (
    <Link to={`/match/${fixture.id}`} className="group grid grid-cols-[minmax(0,1fr)_76px_minmax(0,1fr)] items-center gap-2 border-b border-white/10 py-4 transition hover:bg-white/[.025] sm:gap-4 sm:px-3">
      <div className="flex min-w-0 items-center gap-2">
        <TeamCrest name={fixture.home_team?.name ?? "Home"} logoUrl={fixture.home_team?.logo_url} size="md" />
        <span className="truncate text-xs font-semibold sm:text-sm">{fixture.home_team?.name ?? "Home"}</span>
      </div>
      <div className="text-center">
        {live || finished
          ? <p className="font-display text-xl font-bold tabular-nums">{fixture.home_score ?? "—"} : {fixture.away_score ?? "—"}</p>
          : <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">VS</span>}
        <p className={live ? "mt-1 text-[9px] font-bold uppercase text-emerald-300" : "mt-1 text-[9px] text-muted-foreground"}>
          {live ? (fixture.minute ? `LIVE · ${fixture.minute}'` : "LIVE")
            : finished ? "Full time"
              : new Date(fixture.kickoff_at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
      <div className="flex min-w-0 items-center justify-end gap-2 text-right">
        <span className="truncate text-xs font-semibold sm:text-sm">{fixture.away_team?.name ?? "Away"}</span>
        <TeamCrest name={fixture.away_team?.name ?? "Away"} logoUrl={fixture.away_team?.logo_url} size="md" />
      </div>
    </Link>
  );
}

export default function MyMatches() {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    setFavoritesLoading(true);
    getFavoriteTeamIds(user?.id)
      .then((ids) => { if (active) setFavoriteIds(ids); })
      .catch((error) => {
        console.error("[MyMatches] Followed-club lookup failed", error);
        if (active) setFavoriteIds([]);
      })
      .finally(() => { if (active) setFavoritesLoading(false); });
    return () => { active = false; };
  }, [user?.id]);

  const fixturesQuery = useQuery({
    queryKey: ["followed-club-fixtures", favoriteIds.join(",")],
    enabled: !favoritesLoading && favoriteIds.length > 0,
    queryFn: async () => {
      const [live, upcoming] = await Promise.all([
        fetchFixtures({ window: "live", limit: 60 }),
        fetchFixtures({ window: "upcoming", limit: 100 }),
      ]);
      if (live.error || upcoming.error) throw new Error("Followed-club fixtures could not be loaded.");
      const unique = new Map([...live.data, ...upcoming.data].map((fixture) => [fixture.id, fixture]));
      return Array.from(unique.values()).filter((fixture) =>
        favoriteIds.includes(fixture.home_team?.id ?? "")
        || favoriteIds.includes(fixture.away_team?.id ?? ""),
      ).sort((a, b) => new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime());
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  });

  const fixtures = useMemo(() => (fixturesQuery.data ?? []).filter((fixture) => {
    const term = search.trim().toLowerCase();
    return !term || [fixture.home_team?.name, fixture.away_team?.name, fixture.competition?.name]
      .some((value) => value?.toLowerCase().includes(term));
  }), [fixturesQuery.data, search]);

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="My Clubs — Betwise" description="Followed-club fixtures and match updates from the canonical football feed." />
      <Navbar />
      <main className="container max-w-5xl py-6 sm:py-9">
        <header className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="pitch-kicker">Your clubs / Matchday</p>
            <h1 className="pitch-display mt-2 text-4xl font-extrabold sm:text-5xl">My Matches</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">Upcoming and live fixtures involving clubs you follow. This view contains no odds or wager controls.</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search followed-club fixtures" placeholder="Search clubs or competitions" className="pitch-search w-full pl-10" />
          </div>
        </header>

        {favoritesLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-white/5" />)}</div>
        ) : favoriteIds.length === 0 ? (
          <div className="pitch-empty">
            <Heart className="mx-auto h-7 w-7 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-semibold">No followed clubs yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Choose clubs to personalise your matchday and Intel feed.</p>
            <Link to="/teams" className="mt-4 inline-flex text-xs font-bold text-primary">Explore clubs</Link>
          </div>
        ) : fixturesQuery.isLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 animate-pulse border-b border-white/5" />)}</div>
        ) : fixturesQuery.error ? (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
            <p className="text-sm font-semibold">Followed-club fixtures are temporarily unavailable.</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => fixturesQuery.refetch()}><RefreshCw className="mr-2 h-3.5 w-3.5" />Retry</Button>
          </div>
        ) : fixtures.length ? (
          <section aria-live="polite">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="pitch-section-title">Your fixture list</h2>
              <span className="text-[10px] text-muted-foreground">{fixtures.length} shown</span>
            </div>
            <div className="border-t border-white/10">{fixtures.map((fixture) => <ClubFixture key={fixture.id} fixture={fixture} />)}</div>
          </section>
        ) : (
          <div className="pitch-empty">
            <CalendarDays className="mx-auto h-7 w-7 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-semibold">No upcoming fixtures for your clubs</p>
            <p className="mt-1 text-xs text-muted-foreground">Check back as new fixtures are published or browse the full fixture index.</p>
            <Link to="/sports" className="mt-4 inline-flex text-xs font-bold text-primary">All matches</Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
