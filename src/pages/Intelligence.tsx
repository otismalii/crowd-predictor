import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Brain, Radio, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchFixtures } from "@/services/sportsbookService";
import type { Fixture } from "@/types/sportsbook";

const Intelligence = () => {
  const [live, setLive] = useState<Fixture[]>([]);
  const [upcoming, setUpcoming] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchFixtures({ window: "live", limit: 8 }),
      fetchFixtures({ window: "upcoming", limit: 8 }),
    ]).then(([liveResult, upcomingResult]) => {
      if (!active) return;
      setLive(liveResult.data);
      setUpcoming(upcomingResult.data);
      setLoading(false);
    }).catch(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const MatchLink = ({ fixture }: { fixture: Fixture }) => (
    <Link key={fixture.id} to={"/match/" + fixture.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card/60 p-3 transition-colors hover:border-primary/40">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{fixture.home_team?.name || "Home"} <span className="text-muted-foreground">v</span> {fixture.away_team?.name || "Away"}</p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{fixture.competition?.name || "Football"} · {fixture.status === "live" ? "Live now" : new Date(fixture.kickoff_at).toLocaleString()}</p>
      </div>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      <SEOHead title="Football Intelligence — Betwise" description="Match context, event timelines and head-to-head form for the games that matter." />
      <Navbar />
      <main className="container max-w-5xl space-y-7 py-6">
        <header className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Read the game</p>
          <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">Football Intelligence</h1>
          <p className="text-sm leading-6 text-muted-foreground">One place to move from the scoreline into match events, previous meetings and verified match context.</p>
        </header>

        <section className="grid gap-3 md:grid-cols-3">
          <article className="rounded-2xl border border-border/60 bg-card/60 p-4">
            <Radio className="mb-3 h-5 w-5 text-primary" />
            <h2 className="font-semibold">Live match context</h2>
            <p className="mt-1 text-sm text-muted-foreground">Follow the score, match minute and provider-supplied events as they arrive.</p>
          </article>
          <article className="rounded-2xl border border-border/60 bg-card/60 p-4">
            <Brain className="mb-3 h-5 w-5 text-primary" />
            <h2 className="font-semibold">H2H and form</h2>
            <p className="mt-1 text-sm text-muted-foreground">Open a match to review previous meetings and available results.</p>
          </article>
          <article className="rounded-2xl border border-border/60 bg-card/60 p-4">
            <ShieldCheck className="mb-3 h-5 w-5 text-primary" />
            <h2 className="font-semibold">Source-aware reports</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tactical and injury reports will only appear when verified source data is available.</p>
          </article>
        </section>

        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm font-semibold">Reports are being connected</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            The current database provides canonical fixtures, match events and head-to-head records. A dedicated football intelligence feed is not yet present, so this page does not invent tactical analysis, injuries or predictions.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Live now</h2>
              <Link to="/sports" className="text-xs font-semibold text-primary">All scores</Link>
            </div>
            {loading ? <Skeleton className="h-28 rounded-xl" /> : live.length ? live.map((fixture) => <MatchLink key={fixture.id} fixture={fixture} />) : <p className="rounded-xl border border-border/60 p-4 text-sm text-muted-foreground">No live matches at the moment.</p>}
          </section>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Coming up</h2>
              <Link to="/sports" className="text-xs font-semibold text-primary">View fixtures</Link>
            </div>
            {loading ? <Skeleton className="h-28 rounded-xl" /> : upcoming.length ? upcoming.map((fixture) => <MatchLink key={fixture.id} fixture={fixture} />) : <p className="rounded-xl border border-border/60 p-4 text-sm text-muted-foreground">Upcoming fixtures will appear after the next data sync.</p>}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Intelligence;
