import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getFavoriteTeamIds } from "@/services/favoritesService";

type Match = {
  id: string; kickoff_at: string; status: string; minute: number | null; home_score: number | null; away_score: number | null;
  home_team: { id: string; name: string; short_name: string | null; logo_url: string | null } | null;
  away_team: { id: string; name: string; short_name: string | null; logo_url: string | null } | null;
  competition: { name: string; logo_url: string | null } | null;
};

const Calendar = () => {
  const { user } = useAuth();
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [matches, setMatches] = useState<Match[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [myClubsOnly, setMyClubsOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const first = startOfMonth(month);
    const last = endOfMonth(month);
    Promise.all([
      supabase.from("platform_matches")
        .select("id,kickoff_at,status,minute,home_score,away_score,home_team:teams!platform_matches_home_team_id_fkey(id,name,short_name,logo_url),away_team:teams!platform_matches_away_team_id_fkey(id,name,short_name,logo_url),competition:competitions(name,logo_url)")
        .in("status", ["upcoming", "live", "finished"])
        .gte("kickoff_at", first.toISOString())
        .lte("kickoff_at", last.toISOString())
        .order("kickoff_at", { ascending: true }).limit(500),
      getFavoriteTeamIds(user?.id),
    ]).then(([matchResult, favoriteIds]) => {
      if (!active) return;
      if (matchResult.error) setError(matchResult.error.message);
      setMatches((matchResult.data || []) as unknown as Match[]);
      setFavorites(favoriteIds);
      setLoading(false);
    }).catch((reason) => {
      if (active) { setError(reason instanceof Error ? reason.message : "Could not load this month's fixtures."); setLoading(false); }
    });
    return () => { active = false; };
  }, [month, user?.id]);

  const visibleMatches = useMemo(() => myClubsOnly
    ? matches.filter((match) => favorites.includes(match.home_team?.id || "") || favorites.includes(match.away_team?.id || ""))
    : matches, [matches, myClubsOnly, favorites]);
  const days = useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) }), [month]);
  const selectedMatches = visibleMatches.filter((match) => isSameDay(new Date(match.kickoff_at), selectedDate));
  const matchesForDay = (day: Date) => visibleMatches.filter((match) => isSameDay(new Date(match.kickoff_at), day));

  return (
    <div className="pitch-page min-h-screen pb-24">
      <SEOHead title="Match Calendar — Betwise" description="A month-by-month football fixture calendar for all matches or your followed clubs." />
      <Navbar />
      <main className="container max-w-7xl py-7 sm:py-10">
        <header className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div><p className="pitch-kicker">Matchday planner / 03</p><h1 className="pitch-display mt-2 text-5xl font-extrabold sm:text-7xl">THE FIXTURE<br /><span className="pitch-gradient-text">CALENDAR.</span></h1><p className="mt-3 max-w-xl text-sm text-muted-foreground">A clean view of the month. Pick a date to see the games scheduled for it.</p></div>
          <button onClick={() => setMyClubsOnly((value) => !value)} className={myClubsOnly ? "pitch-toggle active" : "pitch-toggle"}><SlidersHorizontal className="h-4 w-4" />{myClubsOnly ? "Following my clubs" : "All fixtures"}</button>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,.8fr)]">
          <section className="pitch-calendar-shell">
            <div className="mb-5 flex items-center justify-between">
              <div><p className="pitch-kicker">Schedule</p><h2 className="font-display text-2xl font-bold">{format(month, "MMMM yyyy")}</h2></div>
              <div className="flex items-center gap-1">
                <button onClick={() => { const value = subMonths(month, 1); setMonth(value); setSelectedDate(startOfMonth(value)); }} aria-label="Previous month" className="pitch-icon-button"><ChevronLeft className="h-4 w-4" /></button>
                <button onClick={() => { const value = new Date(); setMonth(value); setSelectedDate(value); }} className="pitch-today-button">Today</button>
                <button onClick={() => { const value = addMonths(month, 1); setMonth(value); setSelectedDate(startOfMonth(value)); }} aria-label="Next month" className="pitch-icon-button"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-[.14em] text-muted-foreground">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day} className="pb-3">{day}</span>)}
            </div>
            {loading ? <div className="grid grid-cols-7 gap-1">{days.map((day) => <Skeleton key={day.toISOString()} className="aspect-square rounded-xl" />)}</div> :
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const count = matchesForDay(day).length;
                  const active = isSameDay(day, selectedDate);
                  return (
                    <button key={day.toISOString()} onClick={() => setSelectedDate(day)} className={"pitch-calendar-day " + (!isSameMonth(day, month) ? "outside " : "") + (active ? "selected " : "") + (isToday(day) ? "today " : "")}>
                      <span>{format(day, "d")}</span>
                      {count > 0 && <span className="pitch-calendar-count">{count > 9 ? "9+" : count}</span>}
                      {count > 0 && <span className="pitch-calendar-dot" />}
                    </button>
                  );
                })}
              </div>
            }
            {error && <p className="mt-4 text-xs text-destructive">{error}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-[10px] text-muted-foreground"><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Matches scheduled</span><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-destructive" /> Live now</span><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-muted-foreground" /> Completed</span></div>
          </section>

          <aside className="pitch-calendar-agenda">
            <div className="mb-4 flex items-center justify-between"><div><p className="pitch-kicker">Selected date</p><h2 className="font-display text-2xl font-bold">{format(selectedDate, "EEE, d MMM")}</h2></div><CalendarDays className="h-6 w-6 text-primary" /></div>
            {loading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div> :
              selectedMatches.length === 0 ? <div className="pitch-empty"><CalendarDays className="mx-auto h-7 w-7 text-muted-foreground/60" /><p className="mt-2 font-semibold">No fixtures on this date</p><p className="mt-1 text-xs text-muted-foreground">Choose another day to browse matchday.</p></div> :
              <div className="space-y-1">
                {selectedMatches.map((match, index) => (
                  <motion.div key={match.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .035 }}>
                    <Link to={"/match/" + match.id} className="pitch-agenda-row">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground"><span>{format(new Date(match.kickoff_at), "HH:mm")}</span><span className="opacity-40">/</span><span className="truncate">{match.competition?.name || "Football"}</span>{match.status === "live" && <span className="pitch-live-tag">LIVE</span>}</div>
                      <div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-2">
                        <div className="space-y-2">
                          <div className="flex min-w-0 items-center gap-2"><TeamCrest name={match.home_team?.name || "Home"} logoUrl={match.home_team?.logo_url} size="sm" /><span className="truncate text-xs font-semibold">{match.home_team?.name || "Home"}</span></div>
                          <div className="flex min-w-0 items-center gap-2"><TeamCrest name={match.away_team?.name || "Away"} logoUrl={match.away_team?.logo_url} size="sm" /><span className="truncate text-xs font-semibold">{match.away_team?.name || "Away"}</span></div>
                        </div>
                        <div className="text-right font-display text-lg font-bold tabular-nums">{match.status === "upcoming" ? "VS" : <>{match.home_score ?? "—"}<br />{match.away_score ?? "—"}</>}</div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            }
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Calendar;
