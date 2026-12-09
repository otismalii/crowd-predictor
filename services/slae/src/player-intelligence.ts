import type { PlayerLeagueBenchmark, PlayerMetricKey, PlayerPerformance, PlayerRole, Side } from "./research-types";

const clamp = (value: number, min = 0, max = 100): number => Math.max(min, Math.min(max, value));
const present = (value: number | null | undefined): value is number =>
  value !== null && value !== undefined && Number.isFinite(value);

const ROLE_METRICS: Readonly<Record<PlayerRole, readonly PlayerMetricKey[]>> = {
  GK: ["saveRate", "postShotXgPreventedPer90"],
  CB: ["defensiveDuelWinRate", "aerialDuelWinRate", "interceptionsPer90", "progressivePassesPer90"],
  FB: ["defensiveDuelWinRate", "progressiveCarriesPer90", "chancesCreatedPer90", "interceptionsPer90"],
  DM: ["interceptionsPer90", "pressuresPer90", "recoveriesPer90", "progressivePassesPer90"],
  CM: ["progressivePassesPer90", "chancesCreatedPer90", "recoveriesPer90"],
  AM: ["xaPer90", "chancesCreatedPer90", "progressiveCarriesPer90"],
  W: ["npxgPer90", "xaPer90", "progressiveCarriesPer90"],
  ST: ["npxgPer90", "chancesCreatedPer90", "aerialDuelWinRate"],
};

function metricPercentile(value: number, p10: number, p50: number, p90: number): number | null {
  if (![value, p10, p50, p90].every(Number.isFinite) || p10 > p50 || p50 > p90) return null;
  if (p10 === p50 && p50 === p90) return value === p50 ? 50 : value > p50 ? 90 : 10;
  if (value <= p10) return clamp(10 - ((p10 - value) / Math.max(Math.abs(p50 - p10), 1e-9)) * 10);
  if (value <= p50) return 10 + ((value - p10) / Math.max(p50 - p10, 1e-9)) * 40;
  if (value <= p90) return 50 + ((value - p50) / Math.max(p90 - p50, 1e-9)) * 40;
  return clamp(90 + ((value - p90) / Math.max(Math.abs(p90 - p50), 1e-9)) * 10);
}

function roleImpact(player: PlayerPerformance, benchmark: PlayerLeagueBenchmark): number | null {
  const scores: number[] = [];
  for (const key of ROLE_METRICS[player.role]) {
    const value = player[key];
    const distribution = benchmark.metrics[key];
    if (!present(value) || !distribution || distribution.sampleSize < 10) continue;
    const percentile = metricPercentile(value, distribution.p10, distribution.p50, distribution.p90);
    if (percentile !== null) scores.push(percentile);
  }
  return scores.length ? scores.reduce((sum, value) => sum + value, 0) / scores.length : null;
}

function availabilityFactor(player: PlayerPerformance): number {
  if (player.availability === "out") return 0;
  if (player.availability === "doubtful") return 0.45;
  if (player.availability === "unknown") return 0.7;
  return clamp(player.expectedMinutes / 90, 0, 1);
}

export type PlayerSideAssessment = Readonly<{
  side: Side; squadImpactIndex: number | null; availableCoreCount: number;
  missingCorePlayers: readonly string[]; roleBreakdown: Readonly<Record<PlayerRole, number | null>>;
  evidenceIds: readonly string[]; limitations: readonly string[];
}>;

export function assessPlayerGroup(
  players: readonly PlayerPerformance[], side: Side, benchmarks: readonly PlayerLeagueBenchmark[],
): PlayerSideAssessment {
  const weighted: Array<{ impact: number; weight: number; role: PlayerRole }> = [];
  const byRole: Record<PlayerRole, Array<{ impact: number; weight: number }>> = {
    GK: [], CB: [], FB: [], DM: [], CM: [], AM: [], W: [], ST: [],
  };
  const missingCorePlayers: string[] = [];
  const evidenceIds = new Set<string>();
  const limitations: string[] = [];

  for (const player of players) {
    player.evidenceIds.forEach((id) => evidenceIds.add(id));
    if (player.minutesPlayed < 180) {
      limitations.push(`LOW_PLAYER_SAMPLE:${player.playerId}`);
      continue;
    }
    if (player.availability === "out") {
      missingCorePlayers.push(player.playerName);
      continue;
    }
    const benchmark = benchmarks.find((item) =>
      item.competitionId === player.competitionId && item.season === player.season && item.role === player.role
    );
    if (!benchmark || benchmark.playerSampleSize < 10) {
      limitations.push(`LEAGUE_ROLE_BENCHMARK_MISSING_OR_SMALL:${player.role}`);
      continue;
    }
    benchmark.evidenceIds.forEach((id) => evidenceIds.add(id));
    Object.values(benchmark.metrics).forEach((metric) => metric?.evidenceIds.forEach((id) => evidenceIds.add(id)));
    const impact = roleImpact(player, benchmark);
    if (impact === null) {
      limitations.push(`ROLE_METRICS_MISSING_OR_INVALID:${player.playerId}`);
      continue;
    }
    const weight = availabilityFactor(player);
    if (weight <= 0) continue;
    weighted.push({ impact, weight, role: player.role });
    byRole[player.role].push({ impact, weight });
  }

  const roleBreakdown = Object.fromEntries(
    Object.entries(byRole).map(([role, values]) => {
      const weight = values.reduce((sum, item) => sum + item.weight, 0);
      return [role, weight ? values.reduce((sum, item) => sum + item.impact * item.weight, 0) / weight : null];
    }),
  ) as Record<PlayerRole, number | null>;
  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (weighted.length === 0) limitations.push("NO_ELIGIBLE_LEAGUE_BENCHMARKED_PLAYER_DATA");

  return Object.freeze({
    side,
    squadImpactIndex: totalWeight
      ? weighted.reduce((sum, item) => sum + item.impact * item.weight, 0) / totalWeight : null,
    availableCoreCount: weighted.length,
    missingCorePlayers: Object.freeze(missingCorePlayers),
    roleBreakdown: Object.freeze(roleBreakdown),
    evidenceIds: Object.freeze([...evidenceIds]),
    limitations: Object.freeze([...new Set(limitations)]),
  });
}

export type PlayerMatchupAssessment = Readonly<{
  homeSquad: PlayerSideAssessment; awaySquad: PlayerSideAssessment;
  awayPlayerAdvantage: number | null; evidenceIds: readonly string[]; limitations: readonly string[];
}>;

export function assessPlayerMatchup(
  homePlayers: readonly PlayerPerformance[], awayPlayers: readonly PlayerPerformance[],
  benchmarks: readonly PlayerLeagueBenchmark[],
): PlayerMatchupAssessment {
  const homeSquad = assessPlayerGroup(homePlayers, "home", benchmarks);
  const awaySquad = assessPlayerGroup(awayPlayers, "away", benchmarks);
  const awayPlayerAdvantage = homeSquad.squadImpactIndex === null || awaySquad.squadImpactIndex === null
    ? null : awaySquad.squadImpactIndex - homeSquad.squadImpactIndex;
  return Object.freeze({
    homeSquad, awaySquad, awayPlayerAdvantage,
    evidenceIds: Object.freeze([...new Set([...homeSquad.evidenceIds, ...awaySquad.evidenceIds])]),
    limitations: Object.freeze([...homeSquad.limitations, ...awaySquad.limitations]),
  });
}
