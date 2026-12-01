import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UserRound, Filter } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

type Player = {
  id: string; name: string; slug: string; position: string | null; nationality: string | null;
  jersey_number: number | null; form_rating: number | null;
  team: { id: string; name: string; slug: string; logo_url: string | null; country: string | null } | null;
};

const Players = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.from("players")
      .select("id,name,slug,position,nationality,jersey_number,form_rating,team:teams!players_team_id_fkey(id,name,slug,logo_url,country)")
      .order("name")
      .limit(500)
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        setPlayers((data || []) as unknown as Player[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const positions = useMemo(() => ["All", ...Array.from(new Set(players.map((player) => player.position).filter(Boolean) as string[])).sort()], [players]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return players.filter((player) => {
      const searchMatch = !term || player.name.toLowerCase().includes(term) ||
        (player.team?.name || "").toLowerCase().includes(term) ||
        (player.nationality || "").toLowerCase().includes(term);
      return searchMatch && (position === "All" || player.position === position);
    });
  }, [players, search, position]);

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Player Index — Betwise" description="Search player records and squad details from the connected football database." />
      <Navbar />
      <main className="container max-w-6xl py-7 sm:py-10">
        <header className="pitch-hero relative mb-8 overflow-hidden rounded-[2rem] p-6 sm:p-9">
          <div className="pitch-hero-orbit" />
          <div className="relative z-10 max-w-2xl">
            <p className="pitch-kicker">The player index / 02</p>
            <h1 className="pitch-display mt-2 text-5xl font-extrabold leading-[.9] sm:text-7xl">NAMES<br /><span className="pitch-gradient-text">BEHIND THE GAME.</span></h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground">Browse registered players, positions and club affiliations. Profiles only show fields supplied by the current data feed.</p>
          </div>
        </header>

        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div><p className="pitch-kicker">Squad database</p><h2 className="pitch-section-title">Player directory <span className="ml-2 text-sm font-normal text-muted-foreground">{players.length || ""}</span></h2></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-72">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} className="pitch-search w-full pl-10" placeholder="Player, club or nationality" />
            </div>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select value={position} onChange={(event) => setPosition(event.target.value)} className="pitch-search w-full appearance-none pl-10 pr-8 sm:w-52" aria-label="Filter by position">
                {positions.map((item) => <option key={item} value={item}>{item === "All" ? "All positions" : item}</option>)}
              </select>
            </div>
          </div>
        </div>

        {loading ? <div className="space-y-3">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-[74px] rounded-xl" />)}</div> :
          error ? <div className="pitch-empty text-sm text-destructive">{error}</div> :
          filtered.length === 0 ? <div className="pitch-empty"><UserRound className="mx-auto h-8 w-8 text-primary/60" /><p className="mt-3 font-semibold">No player records found</p><p className="mt-1 text-sm text-muted-foreground">The player index will fill as squad records are synced.</p></div> :
          <div className="pitch-roster">
            {filtered.map((player, index) => (
              <motion.article key={player.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .012, .18) }} className="pitch-player-row">
                <span className="pitch-player-number">{player.jersey_number ?? "—"}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold">{player.name}</h3>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{player.position || "Position not listed"}{player.nationality ? " · " + player.nationality : ""}</p>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  {player.team ? <>
                    <TeamCrest name={player.team.name} logoUrl={player.team.logo_url} size="sm" />
                    <Link to={"/club/" + player.team.slug} className="max-w-36 truncate text-xs font-semibold hover:text-primary">{player.team.name}</Link>
                  </> : <span className="text-xs text-muted-foreground">Club not listed</span>}
                </div>
                {player.form_rating != null && <span className="pitch-rating">{Number(player.form_rating).toFixed(1)}</span>}
              </motion.article>
            ))}
          </div>
        }
        <p className="mt-4 text-[11px] text-muted-foreground">Ratings are provider-supplied fields. No missing player images or statistics are fabricated.</p>
      </main>
      <Footer />
    </div>
  );
};

export default Players;
