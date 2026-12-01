import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, Users } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SEOHead from "@/components/SEOHead";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import TeamFollowButton from "@/components/teams/TeamFollowButton";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { getFavoriteTeamIds } from "@/services/favoritesService";

type Team = {
  id: string;
  name: string;
  short_name: string | null;
  logo_url: string | null;
  country: string | null;
  slug: string;
};

const Teams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from("teams").select("id,name,short_name,logo_url,country,slug").order("name").limit(250),
      getFavoriteTeamIds(user?.id),
    ]).then(([teamResult, favoriteIds]) => {
      if (!active) return;
      if (teamResult.error) setError(teamResult.error.message);
      setTeams((teamResult.data || []) as Team[]);
      setFavorites(favoriteIds);
      setLoading(false);
    }).catch((reason) => {
      if (active) {
        setError(reason instanceof Error ? reason.message : "Could not load teams");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return teams.filter((team) =>
      !term ||
      team.name.toLowerCase().includes(term) ||
      (team.short_name || "").toLowerCase().includes(term) ||
      (team.country || "").toLowerCase().includes(term)
    );
  }, [teams, search]);

  const followingCount = favorites.length;

  return (
    <div className="min-h-screen bg-background pb-24">
      <SEOHead title="My Teams — Betwise" description="Follow the clubs you care about and build your personal football feed." />
      <Navbar />
      <main className="container max-w-5xl space-y-6 py-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your football, your way</p>
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">My Teams</h1>
            <p className="max-w-xl text-sm text-muted-foreground">
              Follow clubs to build a match feed around the teams you support. No account is needed to start.
            </p>
          </div>
          <Link to="/my-matches" className="inline-flex items-center gap-2 self-start rounded-lg border border-border px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary sm:self-auto">
            <Star className="h-4 w-4" /> View my matches
          </Link>
        </header>

        <section className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/60 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clubs, countries..." className="pl-9" />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{followingCount} followed {followingCount === 1 ? "team" : "teams"}</span>
          </div>
        </section>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => <Skeleton key={index} className="h-24 rounded-xl" />)}
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <h2 className="font-semibold">{search ? "No teams match that search" : "No teams available yet"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Try another search or check back after the next team sync.</p>
          </div>
        ) : (
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((team) => (
              <article key={team.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-border/60 bg-card/60 p-3 transition-colors hover:border-primary/40">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                  {team.logo_url ? (
                    <img src={team.logo_url} alt="" loading="lazy" className="h-9 w-9 object-contain" />
                  ) : (
                    <span className="font-display text-lg font-bold text-muted-foreground">{team.name.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-bold">{team.name}</h2>
                  <p className="truncate text-xs text-muted-foreground">{team.country || "Football club"}</p>
                </div>
                <TeamFollowButton
                  teamId={team.id}
                  compact
                  initialFavorite={favorites.includes(team.id)}
                  onChange={(isFavorite) => setFavorites((current) =>
                    isFavorite ? [...current, team.id] : current.filter((id) => id !== team.id)
                  )}
                />
              </article>
            ))}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Teams;
