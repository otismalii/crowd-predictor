import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowUpRight, Radio, ShieldCheck, Sparkles, Search, ArrowLeftRight, Newspaper, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import SuperLogikPredictions from "@/components/super-logik/SuperLogikPredictions";
import { fetchFixtures } from "@/services/sportsbookService";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getFavoriteTeamIds } from "@/services/favoritesService";

type NewsItem = { id: string; title: string; summary: string | null; source: string; url: string; published_at: string; image_url: string | null; team_tags: string[] };
type TeamRecord = { id: string; name: string; slug: string; logo_url: string | null };
type PlayerRecord = { id: string; name: string; slug: string; position: string | null; nationality: string | null };
type TransferItem = {
  id: string;
  player_id: string;
  transfer_date: string;
  fee_amount: number | null;
  fee_type: string;
  source_url: string | null;
  from_team_id: string | null;
  to_team_id: string | null;
  player?: PlayerRecord | null;
  fromTeam?: TeamRecord | null;
  toTeam?: TeamRecord | null;
};
const PAGE_SIZE = 12;

const Intelligence = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [transfers, setTransfers] = useState<TransferItem[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [followedTeams, setFollowedTeams] = useState<TeamRecord[]>([]);
  const [discoveredTeams, setDiscoveredTeams] = useState<TeamRecord[]>([]);
  const [search, setSearch] = useState("");
  const [feedFilter, setFeedFilter] = useState<"all" | "clubs" | "transfers" | "predictions">("all");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [transferLoading, setTransferLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getFavoriteTeamIds(user?.id).then(async (ids) => {
      if (!active) return;
      if (ids.length === 0) {
        setFollowedTeams([]);
        setFavoriteSlugs([]);
        return;
      }
      const { data } = await supabase.from("teams").select("id,name,slug,logo_url").in("id", ids);
      if (!active) return;
      const clubs = data || [];
      setFollowedTeams(clubs);
      setFavoriteSlugs(clubs.map((club) => club.slug));
    });
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    setTransferLoading(true);
    supabase.from("transfers").select("id,player_id,transfer_date,fee_amount,fee_type,source_url,from_team_id,to_team_id")
      .order("transfer_date", { ascending: false }).limit(40)
      .then(async ({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) { setTransferLoading(false); return; }
        const rows = (data || []) as TransferItem[];
        const playerIds = Array.from(new Set(rows.map((row) => row.player_id)));
        const teamIds = Array.from(new Set(rows.flatMap((row) => [row.from_team_id, row.to_team_id]).filter(Boolean) as string[]));
        const [playerResult, teamResult] = await Promise.all([
          playerIds.length ? supabase.from("players").select("id,name,slug,position,nationality").in("id", playerIds) : Promise.resolve({ data: [] }),
          teamIds.length ? supabase.from("teams").select("id,name,slug,logo_url").in("id", teamIds) : Promise.resolve({ data: [] }),
        ]);
        const playerRows = (playerResult.data || []) as PlayerRecord[];
        const players = new Map<string, PlayerRecord>(playerRows.map((row) => [row.id, row] as const));
        const teamRows = (teamResult.data || []) as TeamRecord[];
        const teams = new Map<string, TeamRecord>(teamRows.map((row) => [row.id, row] as const));
        setTransfers(rows.map((row) => ({ ...row, player: players.get(row.player_id), fromTeam: row.from_team_id ? teams.get(row.from_team_id) : null, toTeam: row.to_team_id ? teams.get(row.to_team_id) : null })));
        setTransferLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadingMore(page > 0);
    supabase.from("news_items").select("id,title,summary,source,url,published_at,image_url,team_tags")
      .order("published_at", { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1)
      .then(async ({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        const nextItems = (data || []) as NewsItem[];
        setItems((current) => page === 0 ? nextItems : [...current, ...nextItems]);
        setHasMore(nextItems.length === PAGE_SIZE);
        const slugs = Array.from(new Set(nextItems.flatMap((item) => item.team_tags || [])));
        if (slugs.length) {
          const { data: teams } = await supabase.from("teams").select("id,name,slug,logo_url").in("slug", slugs);
          if (active && teams) setDiscoveredTeams((current) => {
            const map = new Map(current.map((team) => [team.slug, team] as const));
            teams.forEach((team) => map.set(team.slug, team));
            return Array.from(map.values());
          });
        }
        setLoading(false);
        setLoadingMore(false);
      });
    return () => { active = false; };
  }, [page]);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const textMatch = !term || (item.title + " " + (item.summary || "")).toLowerCase().includes(term);
      const clubMatch = feedFilter !== "clubs" || (item.team_tags || []).some((slug) => favoriteSlugs.includes(slug));
      return textMatch && clubMatch;
    });
  }, [items, search, feedFilter, favoriteSlugs]);

  const loadNext = useCallback(() => {
    if (!hasMore || loading || loadingMore || feedFilter === "transfers" || feedFilter === "predictions") return;
    setPage((current) => current + 1);
  }, [hasMore, loading, loadingMore, feedFilter]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || feedFilter === "transfers" || feedFilter === "predictions") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadNext();
    }, { rootMargin: "420px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadNext, hasMore, loading, feedFilter]);

  const clubBySlug = useMemo(() => new Map<string, TeamRecord>([...followedTeams, ...discoveredTeams].map((team) => [team.slug, team] as const)), [followedTeams, discoveredTeams]);

  const predictionFixturesQuery = useQuery({
    queryKey: ["intel-prediction-fixtures"],
    enabled: feedFilter === "predictions",
    queryFn: async () => {
      const result = await fetchFixtures({ window: "upcoming", limit: 50 });
      if (result.error) throw new Error("Upcoming fixtures could not be loaded.");
      return result.data;
    },
    staleTime: 30_000,
  });

  const filters = [
    { id: "all" as const, label: "For You" },
    { id: "predictions" as const, label: "Predictions" },
    { id: "clubs" as const, label: "Club News" },
    { id: "transfers" as const, label: "Transfer Desk" },
  ];

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Football Intelligence — Betwise" description="A source-aware feed of football results, club updates and recorded transfer activity." />
      <Navbar />
      <main className="container max-w-7xl py-6 sm:py-9">
        <header className="pitch-hero relative mb-7 overflow-hidden rounded-[2rem] p-5 sm:p-9">
          <div className="pitch-hero-orbit" />
          <div className="relative z-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div>
              <p className="pitch-kicker">The intelligence desk / Live signal</p>
              <h1 className="pitch-display mt-2 text-5xl font-extrabold leading-[.9] sm:text-7xl">FOLLOW<br /><span className="pitch-gradient-text">THE SIGNAL.</span></h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">Club stories, transfer records and published model output from connected football data. Follow a club to prioritise its source-backed feed.</p>
            </div>
            <div className="pitch-signal-block">
              <span className="pitch-signal-line" />
              <span className="pitch-kicker">Source standard</span>
              <strong className="mt-2 block font-display text-2xl font-bold">NO MADE-UP DATA.</strong>
              <span className="mt-1 block text-[11px] text-muted-foreground">Every item carries its source or record date.</span>
            </div>
          </div>
          <div className="pitch-hero-grid" />
        </header>

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="pitch-kicker">Your feed</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {filters.map((filter) => <button key={filter.id} onClick={() => setFeedFilter(filter.id)} className={feedFilter === filter.id ? "pitch-tab active" : "pitch-tab"}>{filter.label}</button>)}
            </div>
          </div>
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stories or club names" className="pitch-search w-full pl-10" />
          </div>
        </div>

        {feedFilter === "predictions" ? (
          <section className="min-w-0">
            <div className="mb-4">
              <p className="pitch-kicker">Model intelligence</p>
              <h2 className="pitch-section-title mt-1">Published predictions</h2>
              <p className="mt-1 text-xs text-muted-foreground">Forecasts for upcoming canonical fixtures, with their model version and known limitations.</p>
            </div>
            {predictionFixturesQuery.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-24 rounded-xl" />)}</div>
            ) : predictionFixturesQuery.error ? (
              <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
                <p>Upcoming fixtures are temporarily unavailable, so prediction records cannot be matched to this view.</p>
                <button type="button" onClick={() => predictionFixturesQuery.refetch()} className="mt-3 min-h-10 text-xs font-bold text-primary">Retry fixture feed</button>
              </div>
            ) : (
              <SuperLogikPredictions fixtures={predictionFixturesQuery.data ?? []} />
            )}
          </section>
        ) : feedFilter === "transfers" ? (
          <section>
            <div className="mb-4 flex items-end justify-between"><div><p className="pitch-kicker">Market movement</p><h2 className="pitch-section-title">Transfer desk</h2></div><span className="text-xs text-muted-foreground">{transfers.length} sourced records</span></div>
            {transferLoading ? <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div> :
              transfers.filter((item) => {
                const term = search.trim().toLowerCase();
                return !term || (item.player?.name + " " + item.fromTeam?.name + " " + item.toTeam?.name).toLowerCase().includes(term);
              }).length ? <div className="pitch-transfer-list">{transfers.filter((item) => {
                const term = search.trim().toLowerCase();
                return !term || (item.player?.name + " " + item.fromTeam?.name + " " + item.toTeam?.name).toLowerCase().includes(term);
              }).map((item, index) => <motion.article key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .025, .2) }} className="pitch-transfer-row">
                <div className="flex min-w-0 items-center gap-3"><span className="pitch-transfer-mark"><ArrowLeftRight className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-sm font-bold">{item.player?.name || "Player record"}</p><div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">{item.fromTeam && <TeamCrest name={item.fromTeam.name} logoUrl={item.fromTeam.logo_url} size="xs" />}<span>{item.fromTeam?.name || "Unlisted"}</span><span className="px-1 text-primary">→</span>{item.toTeam && <TeamCrest name={item.toTeam.name} logoUrl={item.toTeam.logo_url} size="xs" />}<span>{item.toTeam?.name || "Unlisted"}</span></div><p className="mt-1 text-[10px] text-muted-foreground">{item.player?.position || "Position not listed"} · {new Date(item.transfer_date).toLocaleDateString()}</p></div></div>
                <div className="text-right"><p className="text-xs font-bold">{item.fee_amount != null ? Number(item.fee_amount).toLocaleString() : item.fee_type || "Undisclosed"}</p>{item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-primary">Source <ExternalLink className="h-3 w-3" /></a>}</div>
              </motion.article>)}</div> : <div className="pitch-empty"><ArrowLeftRight className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">No transfer records found</p><p className="mt-1 text-xs text-muted-foreground">Only transfers in the connected table are shown here.</p></div>}
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_310px]">
            <section className="min-w-0">
              <div className="mb-3 flex items-center justify-between"><div><p className="pitch-kicker">{feedFilter === "clubs" ? "Your followed clubs" : "Latest reports"}</p><h2 className="pitch-section-title">{feedFilter === "clubs" ? "Club signal" : "The feed"}</h2></div><span className="text-[11px] text-muted-foreground">{filteredItems.length} loaded</span></div>
              {loading && items.length === 0 ? <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div> :
                filteredItems.length ? <div className="space-y-0">{filteredItems.map((item, index) => {
                  const club = (item.team_tags || []).map((slug) => clubBySlug.get(slug)).find((team): team is TeamRecord => team !== undefined);
                  const internal = item.url.startsWith("/") ? item.url.replace("/matches/", "/match/") : null;
                  return <motion.article key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .018, .2) }} className="pitch-news-row">
                    <div className="pitch-news-crest">{club ? <TeamCrest name={club.name} logoUrl={club.logo_url} size="lg" className="h-12 w-12" /> : <Newspaper className="h-5 w-5 text-primary" />}</div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2"><span className="pitch-mini-tag">{item.source || "Football feed"}</span><span className="text-[10px] text-muted-foreground">{new Date(item.published_at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
                      {internal ? <Link to={internal} className="block text-base font-bold leading-snug tracking-tight hover:text-primary sm:text-lg">{item.title}</Link> : <a href={item.url} target="_blank" rel="noreferrer" className="block text-base font-bold leading-snug tracking-tight hover:text-primary sm:text-lg">{item.title}</a>}
                      {item.summary && <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm">{item.summary}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {(item.team_tags || []).slice(0, 3).map((slug) => <span key={slug} className="pitch-hashtag">#{slug.replace(/-/g, "")}</span>)}
                        {internal ? <Link to={internal} className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">Match centre <ArrowUpRight className="h-3 w-3" /></Link> : <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">Read source <ExternalLink className="h-3 w-3" /></a>}
                      </div>
                    </div>
                  </motion.article>;
                })}</div> :
                <div className="pitch-empty"><Radio className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">{feedFilter === "clubs" && favoriteSlugs.length === 0 ? "Follow a club to personalise this feed" : "No stories match this view"}</p><p className="mt-1 text-xs text-muted-foreground">The feed only shows items supplied by the connected sources.</p><Link to="/teams" className="mt-3 inline-flex text-xs font-semibold text-primary">Explore clubs <ArrowUpRight className="ml-1 h-3 w-3" /></Link></div>
              }
              {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
              <div ref={sentinelRef} className="h-8" />
              {hasMore && !loadingMore && <button onClick={loadNext} className="pitch-load-more">Load older stories</button>}
              {loadingMore && <div className="py-5 text-center text-xs text-muted-foreground">Loading the next part of the feed…</div>}
              {!hasMore && items.length > 0 && <p className="py-5 text-center text-[10px] uppercase tracking-[.16em] text-muted-foreground/60">You are up to date</p>}
            </section>

            <aside className="space-y-5">
              <div className="pitch-glass rounded-2xl p-5">
                <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /><p className="pitch-kicker">Personal signal</p></div>
                <h3 className="mt-2 font-display text-2xl font-bold">Your clubs, first.</h3>
                {followedTeams.length ? <div className="mt-4 flex flex-wrap gap-2">{followedTeams.slice(0, 8).map((club) => <Link key={club.id} to={"/club/" + club.slug} title={club.name} className="pitch-followed-crest"><TeamCrest name={club.name} logoUrl={club.logo_url} size="md" /></Link>)}</div> : <p className="mt-2 text-xs leading-5 text-muted-foreground">Follow a few clubs and the Club Signal feed will prioritise headlines tagged to them.</p>}
                <Link to="/teams" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">Manage followed clubs <ArrowUpRight className="h-3 w-3" /></Link>
              </div>
              <div className="pitch-glass rounded-2xl p-5">
                <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /><p className="pitch-kicker">Trust layer</p></div>
                <h3 className="mt-2 font-display text-2xl font-bold">Show the source.</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">Result headlines are ingested from the connected football provider. Transfer rows link to their recorded source where one exists. Tactical and injury analysis stays hidden until a verified feed is connected.</p>
              </div>

            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Intelligence;
