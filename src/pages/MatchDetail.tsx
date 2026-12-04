import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";

import TeamCrest from "@/components/sportsbook/TeamCrest";
import TeamFollowButton from "@/components/teams/TeamFollowButton";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, ArrowLeft, Brain, CalendarDays, Clock, Flag, List, ShieldCheck, Users } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { useLiveRefresh } from "@/hooks/useLiveRefresh";
import { fetchFixture, fetchMarketDefinitions, fetchOddsForMatches } from "@/services/sportsbookService";
import { getFavoriteTeamIds } from "@/services/favoritesService";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Fixture, MarketDefinition, MatchOdds } from "@/types/sportsbook";
import { effectiveOdds, selectionLabel } from "@/types/sportsbook";

type MatchEvent = {
  id: string;
  event_type: string;
  minute: number | null;
  extra_minute: number | null;
  player_name: string | null;
  related_player_name: string | null;
  detail: string | null;
  team_id: string | null;
  sort_order: number;
};

type H2HMatch = {
  match_id: string | null;
  home_team_id: string | null;
  away_team_id: string | null;
  home_score: number | null;
  away_score: number | null;
  kickoff_at: string | null;
};

type TabKey = "timeline" | "h2h" | "intelligence" | "lineups" | "odds";

const tabs: { key: TabKey; label: string; icon: typeof Activity }[] = [
  { key: "timeline", label: "Timeline", icon: List },
  { key: "h2h", label: "H2H & form", icon: Activity },
  { key: "intelligence", label: "Intelligence", icon: Brain },
  { key: "lineups", label: "Lineups", icon: Users },
  { key: "odds", label: "Odds", icon: Flag },
];

function eventLabel(eventType: string) {
  const labels: Record<string, string> = {
    goal: "Goal",
    own_goal: "Own goal",
    penalty: "Penalty",
    yellow_card: "Yellow card",
    red_card: "Red card",
    substitution: "Substitution",
    var: "VAR",
    var_decision: "VAR decision",
    half_time: "Half time",
    full_time: "Full time",
  };
  return labels[eventType] || eventType.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function eventTone(eventType: string) {
  if (eventType.includes("goal") || eventType === "penalty") return "border-primary/30 bg-primary/5";
  if (eventType.includes("red")) return "border-destructive/30 bg-destructive/5";
  if (eventType.includes("yellow")) return "border-amber-500/30 bg-amber-500/5";
  return "border-border/60 bg-card/50";
}

function MatchTimeline({ events, fixture }: { events: MatchEvent[]; fixture: Fixture }) {
  if (!events.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
        <Activity className="mx-auto mb-3 h-7 w-7 text-muted-foreground" />
        <h3 className="font-semibold">No match events published yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">Goals, cards and substitutions will appear here when the football provider supplies them.</p>
      </div>
    );
  }

  return (
    <ol className="space-y-2">
      {events.map((event) => {
        const teamName = event.team_id === fixture.home_team?.id
          ? fixture.home_team?.name
          : event.team_id === fixture.away_team?.id
            ? fixture.away_team?.name
            : null;
        return (
          <li key={event.id} className={"flex gap-3 rounded-xl border p-3 " + eventTone(event.event_type)}>
            <div className="w-12 shrink-0 text-center font-display text-sm font-bold tabular-nums">
              {event.minute === null ? "—" : event.minute + (event.extra_minute ? "+" + event.extra_minute : "") + "'"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{eventLabel(event.event_type)}</p>
              {event.player_name && <p className="mt-0.5 text-sm">{event.player_name}</p>}
              {event.related_player_name && <p className="text-xs text-muted-foreground">Related: {event.related_player_name}</p>}
              {event.detail && <p className="mt-1 text-xs text-muted-foreground">{event.detail}</p>}
              {teamName && <p className="mt-1 text-[11px] text-muted-foreground">{teamName}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function H2HPanel({ rows, fixture }: { rows: H2HMatch[]; fixture: Fixture }) {
  const homeId = fixture.home_team?.id;
  const awayId = fixture.away_team?.id;
  const summary = useMemo(() => {
    let homeWins = 0;
    let awayWins = 0;
    let draws = 0;
    let goals = 0;
    let scored = 0;
    for (const row of rows) {
      if (row.home_score === null || row.away_score === null) continue;
      const homeIsCurrentHome = row.home_team_id === homeId;
      const currentHomeScore = homeIsCurrentHome ? row.home_score : row.away_score;
      const currentAwayScore = homeIsCurrentHome ? row.away_score : row.home_score;
      goals += currentHomeScore + currentAwayScore;
      scored += 1;
      if (currentHomeScore > currentAwayScore) homeWins += 1;
      else if (currentHomeScore < currentAwayScore) awayWins += 1;
      else draws += 1;
    }
    return { homeWins, awayWins, draws, averageGoals: scored ? (goals / scored).toFixed(1) : "—" };
  }, [rows, homeId]);

  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
        <CalendarDays className="mx-auto mb-3 h-7 w-7 text-muted-foreground" />
        <h3 className="font-semibold">No head-to-head records yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">Previous meetings will appear here as verified match records become available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-center">
          <p className="font-display text-xl font-black">{summary.homeWins}</p>
          <p className="text-[10px] text-muted-foreground">{fixture.home_team?.short_name || "Home"} wins</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-center">
          <p className="font-display text-xl font-black">{summary.draws}</p>
          <p className="text-[10px] text-muted-foreground">Draws</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-center">
          <p className="font-display text-xl font-black">{summary.awayWins}</p>
          <p className="text-[10px] text-muted-foreground">{fixture.away_team?.short_name || "Away"} wins</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-center">
          <p className="font-display text-xl font-black">{summary.averageGoals}</p>
          <p className="text-[10px] text-muted-foreground">Avg. goals</p>
        </div>
      </div>
      <div className="divide-y divide-border rounded-xl border border-border/60 bg-card/50">
        {rows.map((row) => {
          const homeIsCurrentHome = row.home_team_id === homeId;
          const homeName = homeIsCurrentHome ? fixture.home_team?.name : fixture.away_team?.name;
          const awayName = homeIsCurrentHome ? fixture.away_team?.name : fixture.home_team?.name;
          const homeScore = homeIsCurrentHome ? row.home_score : row.away_score;
          const awayScore = homeIsCurrentHome ? row.away_score : row.home_score;
          return (
            <div key={row.match_id || String(row.kickoff_at)} className="flex items-center justify-between gap-3 p-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{homeName} <span className="text-muted-foreground">v</span> {awayName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{row.kickoff_at ? formatDateTime(row.kickoff_at) : "Date unavailable"}</p>
              </div>
              <p className="shrink-0 font-display text-lg font-bold tabular-nums">{homeScore ?? "—"} : {awayScore ?? "—"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const MatchDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [odds, setOdds] = useState<MatchOdds[]>([]);
  const [markets, setMarkets] = useState<MarketDefinition[]>([]);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [h2h, setH2h] = useState<H2HMatch[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("timeline");
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const tick = useLiveRefresh("match-detail", [
    { table: "platform_matches", filter: id ? "id=eq." + id : undefined },
    { table: "match_odds", filter: id ? "match_id=eq." + id : undefined },
    { table: "match_events", filter: id ? "match_id=eq." + id : undefined },
  ], 2000);

  useEffect(() => {
    if (!id) return;
    let active = true;
    if (tick === 0) setLoading(true);
    Promise.all([
      fetchFixture(id),
      fetchOddsForMatches([id]),
      fetchMarketDefinitions(),
      supabase.from("match_events")
        .select("id,event_type,minute,extra_minute,player_name,related_player_name,detail,team_id,sort_order")
        .eq("match_id", id)
        .order("minute", { ascending: true })
        .order("sort_order", { ascending: true }),
      getFavoriteTeamIds(user?.id),
    ]).then(async ([fixtureResult, oddsResult, marketResult, eventResult, favoriteIds]) => {
      if (!active) return;
      const currentFixture = fixtureResult.data;
      setFixture(currentFixture);
      setOdds(oddsResult.data);
      setMarkets(marketResult.data);
      setEvents((eventResult.data || []) as MatchEvent[]);
      setFavorites(favoriteIds);
      setDataError(eventResult.error?.message || null);

      if (currentFixture?.home_team?.id && currentFixture?.away_team?.id) {
        const homeId = currentFixture.home_team.id;
        const awayId = currentFixture.away_team.id;
        const { data: history } = await supabase.from("match_h2h")
          .select("match_id,home_team_id,away_team_id,home_score,away_score,kickoff_at")
          .or("and(home_team_id.eq." + homeId + ",away_team_id.eq." + awayId + "),and(home_team_id.eq." + awayId + ",away_team_id.eq." + homeId + ")")
          .order("kickoff_at", { ascending: false })
          .limit(5);
        if (active) setH2h((history || []) as H2HMatch[]);
      } else {
        setH2h([]);
      }
      if (active) setLoading(false);
    }).catch((reason) => {
      if (active) {
        setDataError(reason instanceof Error ? reason.message : "Could not load match details");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id, tick, user?.id]);

  const home = fixture?.home_team?.name ?? "Home";
  const away = fixture?.away_team?.name ?? "Away";
  const isLive = fixture?.status === "live";
  const isScoreAvailable = fixture && (fixture.status === "live" || fixture.status === "finished");
  const statusLabel = fixture?.status === "finished"
    ? "Full time"
    : fixture?.status === "postponed"
      ? "Postponed"
      : fixture?.status === "cancelled"
        ? "Cancelled"
        : isLive
          ? "Live"
          : "Kick-off";

  return (
    <div className="min-h-screen bg-background pb-24">
      <SEOHead
        title={fixture ? home + " v " + away + " — Match Centre" : "Match Centre — Betwise"}
        description={fixture ? "Live match centre, events, head-to-head form and odds for " + home + " v " + away + "." : "Football match centre."}
      />
      <Navbar />
      <main className="container max-w-4xl space-y-5 py-4 sm:py-6">
        <Link to="/sports" className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All scores
        </Link>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        ) : !fixture ? (
          <div className="rounded-2xl border border-border/60 bg-card/50 p-10 text-center">
            <h1 className="font-semibold">Match not found</h1>
            <p className="mt-1 text-sm text-muted-foreground">This fixture may have moved or is no longer available.</p>
          </div>
        ) : (
          <>
            <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/70">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
              <div className="relative space-y-5 p-4 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider">{fixture.competition?.name || "Football"}{fixture.round ? " · " + fixture.round : ""}</span>
                  <Badge variant={isLive ? "destructive" : "secondary"} className="gap-1.5">
                    {isLive ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" /> : <Clock className="h-3 w-3" />}
                    {isLive && fixture.minute ? fixture.minute + "'" : statusLabel}
                  </Badge>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                  <div className="flex min-w-0 flex-col items-center gap-2 text-center">
                    <TeamCrest name={home} logoUrl={fixture.home_team?.logo_url} size="lg" />
                    <span className="max-w-full truncate font-display text-sm font-bold sm:text-base">{home}</span>
                    {fixture.home_team?.id && <TeamFollowButton teamId={fixture.home_team.id} initialFavorite={favorites.includes(fixture.home_team.id)} compact />}
                  </div>
                  <div className="min-w-0 text-center">
                    <p className="font-display text-3xl font-black tabular-nums sm:text-5xl">
                      {isScoreAvailable ? (fixture.home_score ?? 0) + " – " + (fixture.away_score ?? 0) : "VS"}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">{isLive ? "IN PLAY" : formatDateTime(fixture.kickoff_at)}</p>
                    {fixture.venue && <p className="mt-1 max-w-52 text-[11px] text-muted-foreground">{fixture.venue}</p>}
                  </div>
                  <div className="flex min-w-0 flex-col items-center gap-2 text-center">
                    <TeamCrest name={away} logoUrl={fixture.away_team?.logo_url} size="lg" />
                    <span className="max-w-full truncate font-display text-sm font-bold sm:text-base">{away}</span>
                    {fixture.away_team?.id && <TeamFollowButton teamId={fixture.away_team.id} initialFavorite={favorites.includes(fixture.away_team.id)} compact />}
                  </div>
                </div>
                {isLive && (
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-destructive">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                    Live match · {fixture.minute ? fixture.minute + " minutes" : "In progress"}
                  </div>
                )}
              </div>
            </section>

            <div className="sticky top-14 z-30 -mx-1 overflow-x-auto rounded-xl border border-border/60 bg-background/95 p-1 backdrop-blur">
              <div role="tablist" aria-label="Match centre sections" className="flex min-w-max gap-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={activeTab === tab.key
                        ? "flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                        : "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"}
                    >
                      <Icon className="h-3.5 w-3.5" />{tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <section className="min-h-64 space-y-4">
              {activeTab === "timeline" && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-xl font-bold">Match timeline</h2>
                      <p className="text-xs text-muted-foreground">Events reported by the football data provider.</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{events.length} events</span>
                  </div>
                  {dataError ? <p className="rounded-lg border border-destructive/30 p-3 text-xs text-destructive">Event feed: {dataError}</p> : null}
                  <MatchTimeline events={events} fixture={fixture} />
                </>
              )}

              {activeTab === "h2h" && (
                <div className="space-y-3">
                  <div>
                    <h2 className="font-display text-xl font-bold">Head-to-head & form</h2>
                    <p className="text-xs text-muted-foreground">Previous meetings from the canonical match history.</p>
                  </div>
                  <H2HPanel rows={h2h} fixture={fixture} />
                </div>
              )}

              {activeTab === "intelligence" && (
                <div className="rounded-2xl border border-dashed border-border p-8">
                  <Brain className="mb-3 h-7 w-7 text-primary" />
                  <h2 className="font-display text-xl font-bold">Match intelligence</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    The current schema does not yet contain a football-specific match intelligence feed. Tactical reports, confirmed injuries and prediction confidence will appear here once their source-backed data contract is deployed. No generated analysis is displayed as fact.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> Source-backed information only</div>
                </div>
              )}

              {activeTab === "lineups" && (
                <div className="rounded-2xl border border-dashed border-border p-8">
                  <Users className="mb-3 h-7 w-7 text-primary" />
                  <h2 className="font-display text-xl font-bold">Lineups & formations</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                    Starting XI, substitutes and formation data are not available in the current database contract. Confirmed lineups will appear here when the provider feed is connected.
                  </p>
                </div>
              )}

              {activeTab === "odds" && (
                <div className="space-y-3">
                  <div>
                    <h2 className="font-display text-xl font-bold">Market context</h2>
                    <p className="text-xs text-muted-foreground">Reference prices from connected market feeds. Betwise does not accept or submit wagers.</p>
                  </div>
                  {odds.length ? <div className="space-y-3">{markets.map((market) => {
                    const rows = odds.filter((row) => row.market === market.key && !row.is_suspended);
                    if (!rows.length) return null;
                    return <section key={market.key} className="rounded-xl border border-border/60 bg-card/50 p-3"><h3 className="mb-2 text-sm font-semibold">{market.display_name}</h3><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{rows.map((row) => <div key={row.id} className="rounded-lg bg-muted/30 px-3 py-2"><p className="text-xs text-muted-foreground">{selectionLabel(row.market,row.selection,row.line,fixture.home_team?.name,fixture.away_team?.name)}</p><p className="mt-1 font-mono text-base font-bold">{effectiveOdds(row).toFixed(2)}</p></div>)}</div></section>;
                  })}</div> : <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No current market reference data for this fixture.</div>}
                </div>
              )}
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MatchDetail;
