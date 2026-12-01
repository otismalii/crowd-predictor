import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, Shield, Globe2, Trophy, ChevronDown, ChevronRight, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Skeleton } from "@/components/ui/skeleton";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import TeamFollowButton from "@/components/teams/TeamFollowButton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getFavoriteTeamIds } from "@/services/favoritesService";

type Team = {
  id: string; name: string; short_name: string | null; logo_url: string | null;
  country: string | null; slug: string; is_national: boolean; founded: number | null; venue_name: string | null;
};
type Competition = {
  id: string; name: string; short_name: string | null; country: string | null;
  competition_type: string; tier: number | null; logo_url: string | null; slug: string;
};

type Scope = "all" | "following" | "clubs" | "national";

const classifyCompetition = (value: string) => {
  const type = (value || "").toLowerCase();
  if (type.includes("cup") || type.includes("knockout")) return "Cups";
  if (type.includes("continental") || type.includes("international")) return "Continental";
  if (type.includes("league") || type.includes("division")) return "Leagues";
  return "Other competitions";
};

const Teams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [competitionTeams, setCompetitionTeams] = useState<Record<string, string[]>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [country, setCountry] = useState<string | null>(null);
  const [competitionId, setCompetitionId] = useState<string | null>(null);
  const [showCompetitionList, setShowCompetitionList] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from("teams").select("id,name,short_name,logo_url,country,slug,is_national,founded,venue_name").order("name").limit(500),
      supabase.from("competitions").select("id,name,short_name,country,competition_type,tier,logo_url,slug").eq("is_active", true).order("tier", { ascending: true }).limit(150),
      supabase.from("platform_matches").select("home_team_id,away_team_id,competition_id").in("status", ["upcoming", "live"]).limit(1000),
      getFavoriteTeamIds(user?.id),
    ]).then(([teamResult, competitionResult, matchResult, favoriteIds]) => {
      if (!active) return;
      if (teamResult.error) setError(teamResult.error.message);
      setTeams((teamResult.data || []) as Team[]);
      setCompetitions((competitionResult.data || []) as Competition[]);
      setFavorites(favoriteIds);
      const map: Record<string, string[]> = {};
      (matchResult.data || []).forEach((row: any) => {
        if (!row.competition_id) return;
        const ids = map[row.competition_id] || [];
        [row.home_team_id, row.away_team_id].filter(Boolean).forEach((id: string) => {
          if (!ids.includes(id)) ids.push(id);
        });
        map[row.competition_id] = ids;
      });
      setCompetitionTeams(map);
      setLoading(false);
    }).catch((reason) => {
      if (active) {
        setError(reason instanceof Error ? reason.message : "Unable to load the club index.");
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [user?.id]);

  const countries = useMemo(() => Array.from(new Set(teams.map((team) => team.country).filter(Boolean) as string[])).sort(), [teams]);
  const competitionGroups = useMemo(() => {
    const map = new Map<string, Competition[]>();
    competitions.forEach((competition) => {
      const group = classifyCompetition(competition.competition_type);
      map.set(group, [...(map.get(group) || []), competition]);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [competitions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return teams.filter((team) => {
      const matchesScope =
        scope === "all" ||
        (scope === "following" && favorites.includes(team.id)) ||
        (scope === "clubs" && !team.is_national) ||
        (scope === "national" && team.is_national);
      const matchesCountry = !country || team.country === country;
      const matchesCompetition = !competitionId || (competitionTeams[competitionId] || []).includes(team.id);
      const matchesSearch = !term || team.name.toLowerCase().includes(term) ||
        (team.short_name || "").toLowerCase().includes(term) ||
        (team.country || "").toLowerCase().includes(term);
      return matchesScope && matchesCountry && matchesCompetition && matchesSearch;
    });
  }, [teams, favorites, scope, country, competitionId, competitionTeams, search]);

  const groupedTeams = useMemo(() => {
    const map = new Map<string, Team[]>();
    filtered.forEach((team) => {
      const label = team.country || "International";
      map.set(label, [...(map.get(label) || []), team]);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const selectScope = (next: Scope) => { setScope(next); setCountry(null); setCompetitionId(null); };
  const activeCompetition = competitions.find((item) => item.id === competitionId);

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Club Directory — Betwise" description="A structured football directory with club crests, national sides, competitions and your followed teams." />
      <Navbar />
      <main className="container max-w-7xl py-6 sm:py-9">
        <header className="pitch-hero relative mb-7 overflow-hidden rounded-[2rem] px-5 py-8 sm:px-9 sm:py-10">
          <div className="pitch-hero-orbit" />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="pitch-kicker">The club index / 01</p>
              <h1 className="pitch-display mt-2 text-5xl font-extrabold leading-[.9] tracking-tight sm:text-7xl">CLUBS ARE<br /><span className="pitch-gradient-text">CULTURE.</span></h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Every crest has a story. Find the teams, national sides and competitions that shape your matchday.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4 lg:min-w-[300px] lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <div><p className="pitch-stat">{loading ? "—" : teams.length}</p><p className="pitch-stat-label">Teams</p></div>
              <div><p className="pitch-stat">{loading ? "—" : competitions.length}</p><p className="pitch-stat-label">Competitions</p></div>
              <div><p className="pitch-stat">{favorites.length}</p><p className="pitch-stat-label">Following</p></div>
            </div>
          </div>
          <div className="pitch-hero-grid" />
        </header>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="pitch-kicker">Browse by identity</p>
            <h2 className="pitch-section-title">The directory</h2>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a club, country or code" className="pitch-search w-full pl-10" aria-label="Search clubs" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="space-y-5">
            <div className="pitch-side-nav">
              <p className="pitch-nav-caption">Your collection</p>
              {[
                { id: "all" as Scope, label: "All teams", icon: Globe2 },
                { id: "following" as Scope, label: "Following", icon: Star },
                { id: "clubs" as Scope, label: "Club sides", icon: Trophy },
                { id: "national" as Scope, label: "National teams", icon: Shield },
              ].map((item) => (
                <button key={item.id} onClick={() => selectScope(item.id)} className={scope === item.id && !country && !competitionId ? "pitch-nav-item active" : "pitch-nav-item"}>
                  <item.icon className="h-4 w-4" /><span>{item.label}</span>
                  {item.id === "following" && <span className="ml-auto text-xs tabular-nums">{favorites.length}</span>}
                </button>
              ))}
            </div>

            <div className="pitch-side-nav">
              <p className="pitch-nav-caption">Countries</p>
              <div className="max-h-64 space-y-0.5 overflow-y-auto scrollbar-none">
                {countries.map((item) => (
                  <button key={item} onClick={() => { setCountry(item); setCompetitionId(null); setScope("all"); }} className={country === item ? "pitch-nav-item active" : "pitch-nav-item"}>
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50" /><span>{item}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pitch-side-nav">
              <button onClick={() => setShowCompetitionList(!showCompetitionList)} className="flex w-full items-center justify-between">
                <span className="pitch-nav-caption mb-0">Competition ladder</span>
                {showCompetitionList ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </button>
              {showCompetitionList && (
                <div className="mt-3 space-y-4">
                  {competitionGroups.map(([group, items]) => (
                    <div key={group}>
                      <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[.16em] text-muted-foreground/70">{group}</p>
                      {items.map((item) => (
                        <button key={item.id} onClick={() => { setCompetitionId(item.id); setCountry(null); setScope("all"); }} className={competitionId === item.id ? "pitch-nav-item active" : "pitch-nav-item"}>
                          <span className="min-w-0 truncate">{item.short_name || item.name}</span>
                          {item.tier != null && <span className="ml-auto shrink-0 text-[10px] text-muted-foreground">T{item.tier}</span>}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{activeCompetition ? activeCompetition.name : country || (scope === "following" ? "Your followed teams" : scope === "clubs" ? "Club sides" : scope === "national" ? "National teams" : "All teams")}</span>
                <span className="opacity-40">/</span><span>{filtered.length} results</span>
              </div>
              {(country || competitionId || scope !== "all" || search) && <button className="text-xs font-semibold text-primary" onClick={() => { setScope("all"); setCountry(null); setCompetitionId(null); setSearch(""); }}>Reset filters</button>}
            </div>

            {loading ? (
              <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
            ) : error ? (
              <div className="pitch-empty"><p className="font-semibold">The directory could not load</p><p className="mt-1 text-sm text-muted-foreground">{error}</p></div>
            ) : filtered.length === 0 ? (
              <div className="pitch-empty">
                <TeamCrest name="BW" size="lg" />
                <h3 className="mt-3 font-display text-xl font-bold">No teams in this view</h3>
                <p className="mt-1 text-sm text-muted-foreground">Try a different classification or search term.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {groupedTeams.map(([group, items], groupIndex) => (
                  <motion.section key={group} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(groupIndex * .04, .2) }}>
                    <div className="mb-2 flex items-center gap-2 border-b border-white/10 pb-2">
                      <span className="pitch-country-dot" />
                      <h3 className="font-display text-xl font-bold uppercase tracking-wide">{group}</h3>
                      <span className="text-[11px] text-muted-foreground">{items.length} teams</span>
                    </div>
                    <div className="grid gap-x-5 sm:grid-cols-2">
                      {items.map((team) => (
                        <article key={team.id} className="pitch-team-row group">
                          <Link to={"/club/" + team.slug} className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="pitch-crest-frame">
                              <TeamCrest name={team.name} logoUrl={team.logo_url} size="lg" className="h-12 w-12 text-xs" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-bold transition-colors group-hover:text-primary">{team.name}</h4>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{team.short_name || team.country || "Football club"}</p>
                              <div className="mt-1.5 flex items-center gap-1.5">
                                <span className="pitch-mini-tag">{team.is_national ? "National side" : "Club"}</span>
                                {team.founded && <span className="text-[10px] text-muted-foreground">Est. {team.founded}</span>}
                              </div>
                            </div>
                          </Link>
                          <TeamFollowButton teamId={team.id} compact initialFavorite={favorites.includes(team.id)} onChange={(value) => setFavorites((current) => value ? Array.from(new Set([...current, team.id])) : current.filter((id) => id !== team.id))} />
                        </article>
                      ))}
                    </div>
                  </motion.section>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Teams;
