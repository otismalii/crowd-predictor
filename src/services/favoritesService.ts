import { supabase } from "@/integrations/supabase/client";

const FAVORITES_KEY = "betwise_favorite_teams_v1";

function readLocal(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeLocal(ids: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(new Set(ids))));
}

export async function getFavoriteTeamIds(userId?: string | null): Promise<string[]> {
  const localIds = readLocal();
  if (!userId) return localIds;

  const { data, error } = await supabase
    .from("user_favorite_teams")
    .select("team_id")
    .eq("user_id", userId);

  // Keep guest preferences available even when the account sync is temporarily unavailable.
  if (error) return localIds;

  const accountIds = (data || []).map((row) => row.team_id);
  const missing = localIds.filter((id) => !accountIds.includes(id));

  if (missing.length) {
    const { error: syncError } = await supabase
      .from("user_favorite_teams")
      .insert(missing.map((team_id) => ({ user_id: userId, team_id })));
    if (syncError && syncError.code !== "23505") {
      // Local preferences remain usable; the next load can retry the sync.
      return Array.from(new Set([...accountIds, ...localIds]));
    }
  }

  const merged = Array.from(new Set([...accountIds, ...localIds]));
  writeLocal(merged);
  return merged;
}

export async function setFavoriteTeam(
  teamId: string,
  userId: string | null,
  shouldFollow: boolean,
): Promise<{ error: string | null }> {
  const localIds = readLocal();
  const next = shouldFollow
    ? Array.from(new Set([...localIds, teamId]))
    : localIds.filter((id) => id !== teamId);

  // Save locally first so guest actions never depend on network availability.
  writeLocal(next);
  if (!userId) return { error: null };

  if (shouldFollow) {
    const { error } = await supabase
      .from("user_favorite_teams")
      .insert({ user_id: userId, team_id: teamId });
    if (error && error.code !== "23505") return { error: error.message };
  } else {
    const { error } = await supabase
      .from("user_favorite_teams")
      .delete()
      .eq("user_id", userId)
      .eq("team_id", teamId);
    if (error) return { error: error.message };
  }

  return { error: null };
}
