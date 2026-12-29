export function formatLiveScore(
  homeScore: number | null | undefined,
  awayScore: number | null | undefined,
): string {
  return `${homeScore ?? "—"} : ${awayScore ?? "—"}`;
}
