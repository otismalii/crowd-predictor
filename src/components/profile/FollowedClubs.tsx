import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, ArrowUpRight } from "lucide-react";
import TeamCrest from "@/components/sportsbook/TeamCrest";
import { getFavoriteTeamIds } from "@/services/favoritesService";
import { supabase } from "@/integrations/supabase/client";

type Club = { id: string; name: string; slug: string; logo_url: string | null; country: string | null };

const FollowedClubs = ({ userId }: { userId: string }) => {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getFavoriteTeamIds(userId).then(async (ids) => {
      if (!active) return;
      if (!ids.length) { setClubs([]); setLoaded(true); return; }
      const { data } = await supabase.from("teams").select("id,name,slug,logo_url,country").in("id", ids).order("name").limit(10);
      if (active) { setClubs((data || []) as Club[]); setLoaded(true); }
    });
    return () => { active = false; };
  }, [userId]);

  return (
    <section className="pitch-glass rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><div><p className="pitch-kicker">Personal profile</p><h3 className="font-display text-xl font-bold">Your clubs</h3></div><Link to="/teams" className="text-xs font-semibold text-primary">Manage <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link></div>
      {!loaded ? <p className="mt-4 text-xs text-muted-foreground">Loading your club list…</p> :
        clubs.length ? <div className="mt-4 flex flex-wrap gap-3">{clubs.map((club) => <Link key={club.id} to={"/club/" + club.slug} className="group flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[.025] px-2.5 py-2 transition-colors hover:border-primary/40"><TeamCrest name={club.name} logoUrl={club.logo_url} size="md" /><span className="max-w-32 truncate text-xs font-semibold group-hover:text-primary">{club.name}</span></Link>)}</div> :
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Star className="h-4 w-4 text-primary" />No clubs followed yet. Your club list will personalise the intel feed.</div>
      }
    </section>
  );
};

export default FollowedClubs;
