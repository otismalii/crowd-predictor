import { supabase } from "@/integrations/supabase/client";
import { safeFetch } from "@/lib/api";
import type { CompetitionRef, Fixture } from "@/types/sportsbook";


import { dedupeFixtures } from "@/lib/fixtureDedup";

const FIXTURE_SELECT = `
  id, kickoff_at, status, minute, home_score, away_score, venue, round,
  home_team:teams!platform_matches_home_team_id_fkey (id, name, short_name, logo_url),
  away_team:teams!platform_matches_away_team_id_fkey (id, name, short_name, logo_url),
  competition:competitions (id, name, short_name, slug, country, logo_url)
`;

export type FixtureWindow = "live" | "today" | "upcoming" | "results";

export async function fetchFixtures(opts: {
  window?: FixtureWindow;
  competitionSlug?: string | null;
  limit?: number;
} = {}): Promise<{ data: Fixture[]; error: string | null }> {
  const { window = "upcoming", competitionSlug, limit = 40 } = opts;

  let query = supabase.from("platform_matches").select(FIXTURE_SELECT);

  const now = new Date();
  if (window === "live") {
    query = query.eq("status", "live").order("kickoff_at", { ascending: true });
  } else if (window === "today") {
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    query = query
      .in("status", ["upcoming", "live"])
      .lte("kickoff_at", end.toISOString())
      .order("kickoff_at", { ascending: true });
  } else if (window === "results") {
    query = query.eq("status", "finished").order("kickoff_at", { ascending: false });
  } else {
    query = query
      .eq("status", "upcoming")
      .gt("kickoff_at", now.toISOString())
      .order("kickoff_at", { ascending: true });
  }

  if (competitionSlug) {
    const { data: competition, error: competitionError } = await safeFetch<unknown>(
      supabase.from("competitions").select("id").eq("slug", competitionSlug).maybeSingle(),
    );
    if (competitionError) return { data: [], error: competitionError };
    const competitionId = (competition as { id?: string } | null)?.id;
    if (!competitionId) return { data: [], error: null };
    query = query.eq("competition_id", competitionId);
  }

  // Over-fetch so duplicates from the second feed don't eat into the visible limit.
  const { data, error } = await safeFetch<unknown[]>(query.limit(limit * 2));
  return { data: dedupeFixtures((data ?? []) as unknown as Fixture[]).slice(0, limit), error };
}

export async function fetchFixture(id: string) {
  const { data, error } = await safeFetch<unknown>(
    supabase.from("platform_matches").select(FIXTURE_SELECT).eq("id", id).maybeSingle(),
  );
  return { data: (data ?? null) as unknown as Fixture | null, error };
}

export async function fetchCompetitions() {
  const { data, error } = await safeFetch<unknown[]>(
    supabase.from("competitions").select("id, name, short_name, slug, country, logo_url")
      .eq("is_active", true).order("tier", { ascending: true }).limit(40),
  );
  return { data: (data ?? []) as unknown as CompetitionRef[], error };
}

