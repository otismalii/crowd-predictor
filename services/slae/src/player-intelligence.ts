import type { PlayerPerformance, PlayerRole, Side } from "./research-types";

const clamp = (value: number, min = 0, max = 100): number => Math.max(min, Math.min(max, value));
const present = (value: number | null | undefined): value is number =>
  value !== null && value !== undefined && Number.isFinite(value);

function mean(values: readonly (number | null)[]): number | null {
  const available = values.filter((value): value is number => value !== null && Number.isFinite(value));
  return available.length ? available.reduce((sum, value) => sum + value, 0) / available.length : null;
}

function scale(value: number | null | undefined, low: number, high: number): number | null {
  return present(value) ? clamp(((value - low) / (high - low)) * 100) : null;
}

function roleImpact(player: PlayerPerformance): number | null {
  const roleMetrics: Record<PlayerRole, readonly (number | null)[]> = {
    GK: [scale(player.saveRate, 0.5, 0.9), scale(player.postShotXgPreventedPer90, -0.2, 0.3)],
    CB: [scale(player.defensiveDuelWinRate, 0.35, 0.85), scale(player.aerialDuelWinRate, 0.35, 0.9), scale(player.defensiveActionsPer90, 2, 12), scale(player.progressivePassesPer90, 1, 8)],
    FB: [scale(player.defensiveDuelWinRate, 0.35, 0.85), scale(player.progressiveCarriesPer90, 0, 5), scale(player.chancesCreatedPer90, 0, 2.5), scale(player.defensiveActionsPer90, 2, 12)],
    DM: [scale(player.defensiveActionsPer90, 2, 12), scale(player.defensiveDuelWinRate, 0.35, 0.85), scale(player.progressivePassesPer90, 1, 9)],
    CM: [scale(player.progressivePassesPer90, 1, 10), scale(player.chancesCreatedPer90, 0, 2.5), scale(player.defensiveActionsPer90, 1, 9)],
    AM: [scale(player.xaPer90, 0, 0.5), scale(player.chancesCreatedPer90, 0, 3), scale(player.progressiveCarriesPer90, 0, 5)],
    W: [scale(player.npxgPer90, 0, 0.7), scale(player.xaPer90, 0, 0.5), scale(player.progressiveCarriesPer90, 0, 6)],
    ST: [scale(player.npxgPer90, 0, 0.8), scale(player.chancesCreatedPer90, 0, 2), scale(player.aerialDuelWinRate, 0.25, 0.8)],
  };
  return mean(roleMetrics[player.role]);
}

function availabilityFactor(player: PlayerPerformance): number {
  if (player.availability === "out") return 0;
  if (player.availability === "doubtful") return 0.45;
  if (player.availability === "unknown") return 0.7;
  return clamp(player.expectedMinutes / 90, 0, 1);
}

export type PlayerSideAssessment = Readonly<{
  side: Side;
  squadImpactIndex: number | null;
  availableCoreCount: number;
  missingCorePlayers: readonly string[];
  roleBreakdown: Readonly<Record<PlayerRole, number | null>>;
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

export function assessPlayerGroup(players: readonly PlayerPerformance[], side: Side): PlayerSideAssessment {
  const weighted: number[] = [];
  const byRole: Record<PlayerRole, number[]> = {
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
    if (player.availability === "out") missingCorePlayers.push(player.playerName);
    const impact = roleImpact(player);
    if (impact === null) {
      limitations.push(`ROLE_METRICS_MISSING:${player.playerId}`);
      continue;
    }
    const contribution = impact * availabilityFactor(player);
    weighted.push(contribution);
    byRole[player.role].push(contribution);
  }

  const roleBreakdown = Object.fromEntries(
    Object.entries(byRole).map(([role, values]) => [
      role, values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
    ]),
  ) as Record<PlayerRole, number | null>;

  if (weighted.length === 0) limitations.push("NO_ELIGIBLE_PLAYER_PERFORMANCE_DATA");
  return Object.freeze({
    side,
    squadImpactIndex: weighted.length ? weighted.reduce((sum, value) => sum + value, 0) / weighted.length : null,
    availableCoreCount: weighted.length,
    missingCorePlayers: Object.freeze(missingCorePlayers),
    roleBreakdown: Object.freeze(roleBreakdown),
    evidenceIds: Object.freeze([...evidenceIds]),
    limitations: Object.freeze([...new Set(limitations)]),
  });
}

export type PlayerMatchupAssessment = Readonly<{
  homeSquad: PlayerSideAssessment;
  awaySquad: PlayerSideAssessment;
  awayPlayerAdvantage: number | null;
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

export function assessPlayerMatchup(
  homePlayers: readonly PlayerPerformance[],
  awayPlayers: readonly PlayerPerformance[],
): PlayerMatchupAssessment {
  const homeSquad = assessPlayerGroup(homePlayers, "home");
  const awaySquad = assessPlayerGroup(awayPlayers, "away");
  const awayPlayerAdvantage = homeSquad.squadImpactIndex === null || awaySquad.squadImpactIndex === null
    ? null
    : awaySquad.squadImpactIndex - homeSquad.squadImpactIndex;
  return Object.freeze({
    homeSquad, awaySquad, awayPlayerAdvantage,
    evidenceIds: Object.freeze([...new Set([...homeSquad.evidenceIds, ...awaySquad.evidenceIds])]),
    limitations: Object.freeze([...homeSquad.limitations, ...awaySquad.limitations]),
  });
}
