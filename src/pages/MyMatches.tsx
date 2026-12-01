import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Search, CalendarDays } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import FixtureCard from "@/components/sportsbook/FixtureCard";
import { fetchFixtures, fetchOddsForMatches } from "@/services/sportsbookService";
import { getFavoriteTeamIds } from "@/services/favoritesService";
import { useAuth } from "@/contexts/AuthContext";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import type { Fixture, MatchOdds } from "@/types/sportsbook";

const MyMatches = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [odds, setOdds] = useState<MatchOdds[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const tick = useLiveRefresh("my-matches", [
    { table: "platform_matches" },
    { table: "match_odds" },
  ]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      getFavoriteTeamIds(user?.id),
      fetchFixtures({ window: "live", limit: 60 }),
      fetchFixtures({ window: "upcoming", limit: 60 }),
    ]).then(async ([favoriteIds, live, upcoming]) => {
      if (!active) return;
      setFavorites(favoriteIds);
      if (live.error || upcoming.error) setError(live.error || upcoming.error);
      const all = [...live.data, ...upcoming.data];
      const seen = new Set<string>();
      const unique = all.filter((fixture) => {
        if (seen.has(fixture.id)) return false;
        seen.add(fixture.id);
        return true;
      });
      const selected = unique.filter((fixture) =>
        favoriteIds.includes(fixture.home_team?.id || "") ||
        favoriteIds.includes(fixture.away_team?.id || "")
      );
      setFixtures(selected);
      const oddsResult = await fetchOddsForMatches(selected.map((fixture) => fixture.id));
      if (active) {
        setOdds(oddsResult.data);
        setLoading(false);
      }
    }).catch((reason) => {
      if (active) {
        setError(reason instanceof Error ? reason.message : "Could not load your matches");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [user?.id, tick]);

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="My Matches — Betwise" description="Live and upcoming football matches featuring your favourite teams." />
      <Navbar />
      <main className="container max-w-4xl space-y-6 py-6">
        <header className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your clubs, in one feed</p>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="pitch-kicker">Your matchday / personalised schedule</p>
              <h1 className="pitch-display mt-2 text-5xl sm:text-6xl">MY MATCHES.</h1>
              <p className="mt-2 text-sm text-muted-foreground">Live and upcoming fixtures for the teams you follow.</p>
            </div>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/teams"><Search className="h-4 w-4" /> Manage teams</Link>
            </Button>
            <Link to="/calendar" className="pitch-ghost-button"><CalendarDays className="h-4 w-4" /> Calendar</Link>
          </div>
        </header>

        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-xl" />)}</div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>
        ) : favorites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <Heart className="mx-auto mb-3 h-8 w-8 text-primary" />
            <h2 className="font-semibold">Start with the teams you support</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Follow clubs once and your live and upcoming matches will appear here. Your choices are saved on this device.</p>
            <Button asChild className="mt-4"><Link to="/teams">Choose my teams <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>
        ) : fixtures.length === 0 ? (
          <div className="rounded-2xl border border-border/60 bg-card/50 p-10 text-center">
            <p className="font-semibold">No upcoming matches for your teams</p>
            <p className="mt-1 text-sm text-muted-foreground">Your followed clubs are saved. Check back when their fixtures are available.</p>
          </div>
        ) : (
          <section className="space-y-3">
            {fixtures.map((fixture) => (
              <FixtureCard key={fixture.id} fixture={fixture} odds={odds.filter((odd) => odd.match_id === fixture.id)} />
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MyMatches;
