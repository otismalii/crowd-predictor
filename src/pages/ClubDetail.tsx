import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, History, MapPin, Users, ArrowDownLeft, ArrowUpLeft } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import TeamFollowButton from "@/components/teams/TeamFollowButton";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getFavoriteTeamIds } from "@/services/favoritesService";

type Team = { id: string; name: string; short_name: string | null; logo_url: string | null; country: string | null; slug: string; is_national: boolean; founded: number | null; venue_name: string | null };
type Player = { id: string; name: string; slug: string; position: string | null; nationality: string | null; jersey_number: number | null; form_rating: number | null };
type Match = { id: string; kickoff_at: string; status: string; home_score: number | null; away_score: number | null; home_team_id: string | null; away_team_id: string | null; home_team: any; away_team: any; competition: any };
type Transfer = { id: string; player_id: string; transfer_date: string; fee_amount: number | null; fee_type: string; source_url: string | null; from_team_id: string | null; to_team_id: string | null; player?: Player; fromTeam?: any; toTeam?: any };

const ClubDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [history, setHistory] = useState<Match[]>([]);
  const [upcoming, setUpcoming] = useState<Match[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [tab, setTab] = useState<"overview" | "squad" | "history" | "transfers" | "fixtures">("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    Promise.all([
      supabase.from("teams").select("id,name,short_name,logo_url,country,slug,is_national,founded,venue_name").eq("slug", slug).maybeSingle(),
      getFavoriteTeamIds(user?.id),
    ]).then(async ([teamResult, favoriteIds]) => {
      if (!active) return;
      if (teamResult.error || !teamResult.data) {
        setError(teamResult.error?.message || "This club record does not exist.");
        setLoading(false);
        return;
      }
      const current = teamResult.data as Team;
      setTeam(current);
      setFavorites(favoriteIds);

      const [squadResult, historyResult, fixtureResult, transferResult] = await Promise.all([
        supabase.from("players").select("id,name,slug,position,nationality,jersey_number,form_rating").eq("team_id", current.id).order("position").order("name").limit(100),
        supabase.from("platform_matches").select("id,kickoff_at,status,home_score,away_score,home_team_id,away_team_id,home_team:teams!platform_matches_home_team_id_fkey(id,name,logo_url,slug),away_team:teams!platform_matches_away_team_id_fkey(id,name,logo_url,slug),competition:competitions(name)")
          .eq("status", "finished").or("home_team_id.eq." + current.id + ",away_team_id.eq." + current.id).order("kickoff_at", { ascending: false }).limit(60),
        supabase.from("platform_matches").select("id,kickoff_at,status,minute,home_score,away_score,home_team_id,away_team_id,home_team:teams!platform_matches_home_team_id_fkey(id,name,logo_url,slug),away_team:teams!platform_matches_away_team_id_fkey(id,name,logo_url,slug),competition:competitions(name)")
          .in("status", ["upcoming", "live"]).or("home_team_id.eq." + current.id + ",away_team_id.eq." + current.id).order("kickoff_at", { ascending: true }).limit(12),
        supabase.from("transfers").select("id,player_id,transfer_date,fee_amount,fee_type,source_url,from_team_id,to_team_id")
          .or("from_team_id.eq." + current.id + ",to_team_id.eq." + current.id).order("transfer_date", { ascending: false }).limit(30),
      ]);

      if (!active) return;
      if (squadResult.error) setError(squadResult.error.message);
      setPlayers((squadResult.data || []) as Player[]);
      setHistory((historyResult.data || []) as unknown as Match[]);
      setUpcoming((fixtureResult.data || []) as unknown as Match[]);

      const rawTransfers = (transferResult.data || []) as Transfer[];
      if (rawTransfers.length) {
        const playerIds = Array.from(new Set(rawTransfers.map((row) => row.player_id)));
        const clubIds = Array.from(new Set(rawTransfers.flatMap((row) => [row.from_team_id, row.to_team_id]).filter(Boolean) as string[]));
        const [playerMapResult, teamMapResult] = await Promise.all([
          supabase.from("players").select("id,name,slug,position,nationality,jersey_number,form_rating").in("id", playerIds),
          clubIds.length ? supabase.from("teams").select("id,name,slug,logo_url").in("id", clubIds) : Promise.resolve({ data: [], error: null }),
        ]);
        const playerMap = new Map((playerMapResult.data || []).map((row: any) => [row.id, row]));
        const teamMap = new Map((teamMapResult.data || []).map((row: any) => [row.id, row]));
        setTransfers(rawTransfers.map((row) => ({ ...row, player: playerMap.get(row.player_id), fromTeam: row.from_team_id ? teamMap.get(row.from_team_id) : null, toTeam: row.to_team_id ? teamMap.get(row.to_team_id) : null })));
      } else setTransfers([]);
      setLoading(false);
    }).catch((reason) => {
      if (active) { setError(reason instanceof Error ? reason.message : "Unable to load this club page."); setLoading(false); }
    });
    return () => { active = false; };
  }, [slug, user?.id]);

  const record = useMemo(() => history.reduce((total, match) => {
    const home = match.home_team_id === team?.id;
    const scored = home ? match.home_score : match.away_score;
    const conceded = home ? match.away_score : match.home_score;
    if (scored == null || conceded == null) return total;
    total.played += 1;
    total.goalsFor += scored;
    total.goalsAgainst += conceded;
    if (scored > conceded) total.wins += 1;
    else if (scored === conceded) total.draws += 1;
    else total.losses += 1;
    return total;
  }, { played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 }), [history, team?.id]);

  const tabItems = [
    { id: "overview", label: "Overview" },
    { id: "squad", label: "Squad" },
    { id: "history", label: "History" },
    { id: "transfers", label: "Transfers" },
    { id: "fixtures", label: "Fixtures" },
  ] as const;

  if (loading) return <div className="pitch-page min-h-screen"><Navbar /><main className="container max-w-6xl py-8 space-y-4"><Skeleton className="h-64 rounded-3xl" /><Skeleton className="h-12 rounded-xl" /><Skeleton className="h-64 rounded-2xl" /></main></div>;
  if (!team) return <div className="pitch-page min-h-screen"><Navbar /><main className="container max-w-4xl py-16"><Link to="/teams" className="text-sm text-primary"><ArrowLeft className="mr-1 inline h-4 w-4" />Club index</Link><div className="pitch-empty mt-5"><h1 className="font-display text-2xl font-bold">Club not found</h1><p className="mt-2 text-sm text-muted-foreground">{error || "This record may have changed."}</p></div></main><Footer /></div>;

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title={team.name + " — Club profile | Betwise"} description={"Squad, fixtures, recorded results and transfers for " + team.name + "."} />
      <Navbar />
      <main className="container max-w-6xl py-5 sm:py-8">
        <Link to="/teams" className="mb-5 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"><ArrowLeft className="h-3.5 w-3.5" /> Club index</Link>

        <header className="pitch-club-hero relative mb-6 overflow-hidden rounded-[2rem] p-5 sm:p-8">
          <div className="pitch-club-aura" />
          <div className="relative z-10 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
            <div className="pitch-club-crest">
              <TeamCrest name={team.name} logoUrl={team.logo_url} size="lg" className="h-24 w-24 text-lg" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="pitch-mini-tag">{team.is_national ? "National side" : "Club profile"}</span>{team.country && <span className="text-xs text-muted-foreground">{team.country}</span>}</div>
              <h1 className="pitch-display mt-2 break-words text-4xl font-extrabold leading-[.92] sm:text-6xl">{team.name}</h1>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                {team.founded && <span className="inline-flex items-center gap-1.5"><History className="h-3.5 w-3.5 text-primary" /> Founded {team.founded}</span>}
                {team.venue_name && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" /> {team.venue_name}</span>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
              <TeamFollowButton teamId={team.id} initialFavorite={favorites.includes(team.id)} />
              <Link to="/calendar" className="pitch-ghost-button"><CalendarDays className="h-4 w-4" /> Match calendar</Link>
            </div>
          </div>
          <div className="pitch-hero-grid" />
        </header>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { value: record.played, label: "Recorded matches" },
            { value: record.wins, label: "Wins" },
            { value: record.draws, label: "Draws" },
            { value: record.losses, label: "Losses" },
          ].map((item) => <div key={item.label} className="pitch-metric"><span className="pitch-metric-value">{item.value}</span><span className="pitch-stat-label">{item.label}</span></div>)}
        </div>

        <nav className="pitch-tab-rail mt-7" aria-label="Club sections">
          {tabItems.map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={tab === item.id ? "pitch-tab active" : "pitch-tab"}>{item.label}</button>)}
        </nav>

        <section className="mt-6 min-h-64">
          {tab === "overview" && (
            <div className="grid gap-7 lg:grid-cols-[1.25fr_.75fr]">
              <div>
                <div className="mb-3 flex items-center justify-between"><div><p className="pitch-kicker">On the calendar</p><h2 className="pitch-section-title">Next fixtures</h2></div><button onClick={() => setTab("fixtures")} className="text-xs font-semibold text-primary">All fixtures <ArrowUpRight className="ml-1 inline h-3 w-3" /></button></div>
                {upcoming.length ? <div className="space-y-1">{upcoming.slice(0, 5).map((match) => <MatchRow key={match.id} match={match} />)}</div> : <div className="pitch-empty"><CalendarDays className="mx-auto h-7 w-7 text-muted-foreground" /><p className="mt-2 font-semibold">No upcoming fixtures found</p></div>}
              </div>
              <div>
                <p className="pitch-kicker">Club record</p><h2 className="pitch-section-title">Recent history</h2>
                <div className="pitch-glass mt-3 rounded-2xl p-4">
                  <div className="grid grid-cols-2 gap-4"><div><p className="pitch-stat">{record.goalsFor}</p><p className="pitch-stat-label">Goals scored</p></div><div><p className="pitch-stat">{record.goalsAgainst}</p><p className="pitch-stat-label">Goals conceded</p></div></div>
                  <div className="mt-4 flex items-center gap-1.5">{history.slice(0, 5).reverse().map((match) => <span key={match.id} className={"h-2 flex-1 rounded-full " + resultClass(match, team.id)} title={resultLabel(match, team.id)} />)}</div>
                  <p className="mt-2 text-[10px] text-muted-foreground">Form strip shows the latest recorded results available in the database.</p>
                  <button onClick={() => setTab("history")} className="mt-4 text-xs font-semibold text-primary">Explore club history <ArrowUpRight className="ml-1 inline h-3 w-3" /></button>
                </div>
                <div className="mt-5"><p className="pitch-kicker">Squad</p><h2 className="pitch-section-title">Player index</h2><div className="mt-3 flex items-center justify-between border-b border-white/10 pb-3"><span className="text-sm text-muted-foreground">{players.length} player records</span><button onClick={() => setTab("squad")} className="text-xs font-semibold text-primary">View squad</button></div></div>
              </div>
            </div>
          )}

          {tab === "squad" && (
            <div>
              <div className="mb-4 flex items-end justify-between"><div><p className="pitch-kicker">First-team records</p><h2 className="pitch-section-title">The squad</h2></div><Link to="/players" className="text-xs font-semibold text-primary">Full player index <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link></div>
              {players.length ? <div className="pitch-roster">{players.map((player) => <div className="pitch-player-row" key={player.id}><span className="pitch-player-number">{player.jersey_number ?? "—"}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{player.name}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{player.position || "Position not listed"}{player.nationality ? " · " + player.nationality : ""}</p></div>{player.form_rating != null && <span className="pitch-rating">{Number(player.form_rating).toFixed(1)}</span>}</div>)}</div> : <div className="pitch-empty"><Users className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">No player records for this club yet</p><p className="mt-1 text-xs text-muted-foreground">The roster appears when squad data is supplied by the connected provider.</p></div>}
            </div>
          )}

          {tab === "history" && (
            <div>
              <div className="mb-4"><p className="pitch-kicker">Results archive</p><h2 className="pitch-section-title">Club history</h2><p className="mt-1 text-xs text-muted-foreground">Founded details and recorded match history. Trophy and season archive data are not present in the current schema.</p></div>
              <div className="pitch-timeline mb-5">
                {team.founded && <div className="pitch-timeline-entry"><span className="pitch-timeline-dot" /><div><p className="text-sm font-bold">Founded {team.founded}</p><p className="text-xs text-muted-foreground">Founding year in the club record</p></div></div>}
                {team.venue_name && <div className="pitch-timeline-entry"><span className="pitch-timeline-dot" /><div><p className="text-sm font-bold">{team.venue_name}</p><p className="text-xs text-muted-foreground">Registered home venue</p></div></div>}
                {history.length > 0 && <div className="pitch-timeline-entry"><span className="pitch-timeline-dot" /><div><p className="text-sm font-bold">{history.length} recorded results</p><p className="text-xs text-muted-foreground">Most recent record: {new Date(history[0].kickoff_at).toLocaleDateString()}</p></div></div>}
              </div>
              {history.length ? <div className="space-y-1">{history.map((match) => <MatchRow key={match.id} match={match} />)}</div> : <div className="pitch-empty">No completed match history found for this team.</div>}
            </div>
          )}

          {tab === "transfers" && (
            <div>
              <div className="mb-4"><p className="pitch-kicker">Player movement</p><h2 className="pitch-section-title">Transfer record</h2><p className="mt-1 text-xs text-muted-foreground">Moves are shown from recorded transfer rows. Unverified rumours are not included.</p></div>
              {transfers.length ? <div className="space-y-1">{transfers.map((transfer) => <article key={transfer.id} className="pitch-transfer-row"><div className="flex items-center gap-3"><span className="pitch-transfer-mark"><ArrowUpLeft className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-sm font-bold">{transfer.player?.name || "Player record"}</p><div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">{transfer.fromTeam && <TeamCrest name={transfer.fromTeam.name} logoUrl={transfer.fromTeam.logo_url} size="xs" />}<span>{transfer.fromTeam?.name || "Unlisted"}</span><span className="px-1 text-primary">→</span>{transfer.toTeam && <TeamCrest name={transfer.toTeam.name} logoUrl={transfer.toTeam.logo_url} size="xs" />}<span>{transfer.toTeam?.name || "Unlisted"}</span></div></div></div><div className="text-right"><p className="text-xs font-semibold">{transfer.fee_amount != null ? Number(transfer.fee_amount).toLocaleString() : transfer.fee_type || "Undisclosed"}</p><p className="mt-1 text-[10px] text-muted-foreground">{new Date(transfer.transfer_date).toLocaleDateString()}</p>{transfer.source_url && <a href={transfer.source_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[10px] text-primary">Source <ArrowUpRight className="h-3 w-3" /></a>}</div></article>)}</div> : <div className="pitch-empty"><ArrowDownLeft className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">No transfer records yet</p><p className="mt-1 text-xs text-muted-foreground">The transfer desk will populate as sourced moves are ingested.</p></div>}
            </div>
          )}

          {tab === "fixtures" && (
            <div><div className="mb-4"><p className="pitch-kicker">Matchday schedule</p><h2 className="pitch-section-title">Upcoming fixtures</h2></div>{upcoming.length ? <div className="space-y-1">{upcoming.map((match) => <MatchRow key={match.id} match={match} />)}</div> : <div className="pitch-empty">No upcoming fixtures available for this team.</div>}</div>
          )}
        </section>
        {error && <p className="mt-5 text-xs text-destructive">{error}</p>}
      </main>
      <Footer />
    </div>
  );
};

function resultClass(match: Match, teamId: string) {
  const home = match.home_team_id === teamId;
  const forGoals = home ? match.home_score : match.away_score;
  const against = home ? match.away_score : match.home_score;
  if (forGoals == null || against == null) return "bg-muted";
  return forGoals > against ? "bg-primary" : forGoals === against ? "bg-amber-400" : "bg-destructive";
}

function resultLabel(match: Match, teamId: string) {
  const home = match.home_team_id === teamId;
  const a = home ? match.home_score : match.away_score;
  const b = home ? match.away_score : match.home_score;
  return a == null || b == null ? "Result unavailable" : a > b ? "Win" : a === b ? "Draw" : "Loss";
}

function MatchRow({ match }: { match: Match }) {
  return (
    <Link to={"/match/" + match.id} className="pitch-fixture-row">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground"><span>{new Date(match.kickoff_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span><span className="opacity-40">/</span><span className="truncate">{match.competition?.name || "Football"}</span>{match.status === "live" && <span className="pitch-live-tag">LIVE</span>}</div>
        <div className="mt-2 space-y-2">
          <div className="flex items-center gap-2"><TeamCrest name={match.home_team?.name || "Home"} logoUrl={match.home_team?.logo_url} size="sm" /><span className="truncate text-xs font-semibold">{match.home_team?.name || "Home"}</span></div>
          <div className="flex items-center gap-2"><TeamCrest name={match.away_team?.name || "Away"} logoUrl={match.away_team?.logo_url} size="sm" /><span className="truncate text-xs font-semibold">{match.away_team?.name || "Away"}</span></div>
        </div>
      </div>
      <div className="text-right font-display text-lg font-bold tabular-nums">{match.status === "upcoming" ? "VS" : <>{match.home_score ?? "—"}<br />{match.away_score ?? "—"}</>}</div>
    </Link>
  );
}

export default ClubDetail;
