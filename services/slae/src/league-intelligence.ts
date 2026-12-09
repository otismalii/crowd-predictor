import type { LeagueProfile, SourcedMetric, TeamLeagueProfile, Venue, VenuePerformance } from "./research-types";

const clamp = (value: number, min = 0, max = 100): number => Math.max(min, Math.min(max, value));
const valid = (metric: SourcedMetric | undefined): metric is SourcedMetric & { value: number } =>
  Boolean(metric && metric.value !== null && Number.isFinite(metric.value));

function metricCoverage(metrics: readonly (SourcedMetric | undefined)[]): number {
  const available = metrics.filter(valid);
  if (available.length === 0) return 0;
  const sampleQuality = available.reduce((sum, item) => sum + clamp(item.sampleSize / 20, 0, 1), 0) / available.length;
  const provenanceQuality = available.reduce((sum, item) => sum + (item.evidenceIds.length > 0 ? 1 : 0), 0) / available.length;
  return clamp(100 * (0.65 * sampleQuality + 0.35 * provenanceQuality));
}

export type LeagueContextAssessment = Readonly<{
  competitionId: string;
  season: string;
  drawEnvironment: number | null;
  awayWinEnvironment: number | null;
  homeAdvantage: number | null;
  scoringEnvironment: number | null;
  dataCoverage: number;
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

export function assessLeagueContext(league: LeagueProfile): LeagueContextAssessment {
  const metrics = [
    league.averageGoalsPerMatch, league.drawRate, league.homeWinRate,
    league.awayWinRate, league.homeAdvantagePointsPerMatch,
    league.highPressFrequency, league.directPlayFrequency,
    league.transitionGoalShare, league.setPieceGoalShare,
  ];
  const evidenceIds = [...new Set(metrics.flatMap((metric) => metric?.evidenceIds ?? []))];
  const limitations: string[] = [];
  if (league.matchesPlayed < 30) limitations.push("LEAGUE_SAMPLE_BELOW_30_MATCHES");
  if (!valid(league.drawRate)) limitations.push("LEAGUE_DRAW_RATE_MISSING");
  if (!valid(league.awayWinRate)) limitations.push("LEAGUE_AWAY_WIN_RATE_MISSING");
  if (!valid(league.averageGoalsPerMatch)) limitations.push("LEAGUE_SCORING_BASELINE_MISSING");

  return Object.freeze({
    competitionId: league.competitionId,
    season: league.season,
    drawEnvironment: valid(league.drawRate) ? clamp(league.drawRate.value * 100) : null,
    awayWinEnvironment: valid(league.awayWinRate) ? clamp(league.awayWinRate.value * 100) : null,
    homeAdvantage: valid(league.homeAdvantagePointsPerMatch) ? league.homeAdvantagePointsPerMatch.value : null,
    scoringEnvironment: valid(league.averageGoalsPerMatch) ? league.averageGoalsPerMatch.value : null,
    dataCoverage: metricCoverage(metrics),
    evidenceIds: Object.freeze(evidenceIds),
    limitations: Object.freeze(limitations),
  });
}

export type VenueTeamAssessment = Readonly<{
  teamId: string;
  venue: Venue;
  performanceIndex: number | null;
  attackIndex: number | null;
  defenceIndex: number | null;
  transitionIndex: number | null;
  setPieceIndex: number | null;
  sampleMatches: number;
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

function normalizedMetric(value: number | null, low: number, high: number): number | null {
  if (value === null || !Number.isFinite(value)) return null;
  return clamp(((value - low) / (high - low)) * 100);
}

function averageAvailable(values: readonly (number | null)[]): number | null {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  return present.length ? present.reduce((sum, value) => sum + value, 0) / present.length : null;
}

export function assessTeamVenuePerformance(team: TeamLeagueProfile, venue: Venue): VenueTeamAssessment {
  const profile: VenuePerformance = team[venue];
  const attackIndex = averageAvailable([
    normalizedMetric(valid(profile.xgForPerMatch) ? profile.xgForPerMatch.value : null, 0.5, 2.5),
    normalizedMetric(valid(profile.bigChancesForPerMatch) ? profile.bigChancesForPerMatch.value : null, 0, 3),
    normalizedMetric(valid(profile.goalsForPerMatch) ? profile.goalsForPerMatch.value : null, 0.3, 2.5),
  ]);
  const defenceIndex = averageAvailable([
    normalizedMetric(valid(profile.xgAgainstPerMatch) ? -profile.xgAgainstPerMatch.value : null, -2.5, -0.5),
    normalizedMetric(valid(profile.bigChancesAgainstPerMatch) ? -profile.bigChancesAgainstPerMatch.value : null, -3, 0),
    valid(profile.cleanSheetRate) ? clamp(profile.cleanSheetRate.value * 100) : null,
  ]);
  const transitionIndex = normalizedMetric(
    valid(profile.transitionShotsPerMatch) ? profile.transitionShotsPerMatch.value : null, 0, 3,
  );
  const setPieceIndex = normalizedMetric(
    valid(profile.setPieceXgPerMatch) ? profile.setPieceXgPerMatch.value : null, 0, 0.8,
  );
  const pointsIndex = normalizedMetric(
    valid(profile.pointsPerMatch) ? profile.pointsPerMatch.value : null, 0, 3,
  );
  const performanceIndex = averageAvailable([attackIndex, defenceIndex, pointsIndex]);
  const metrics = [
    profile.pointsPerMatch, profile.goalsForPerMatch, profile.goalsAgainstPerMatch,
    profile.xgForPerMatch, profile.xgAgainstPerMatch, profile.xgDifferencePerMatch,
    profile.bigChancesForPerMatch, profile.bigChancesAgainstPerMatch,
    profile.cleanSheetRate, profile.transitionShotsPerMatch, profile.setPieceXgPerMatch,
  ];
  const evidenceIds = [...new Set(metrics.flatMap((metric) => metric.evidenceIds))];
  const limitations: string[] = [];
  if (profile.matches < 5) limitations.push(`${venue.toUpperCase()}_SAMPLE_BELOW_5_MATCHES`);
  if (performanceIndex === null) limitations.push(`${venue.toUpperCase()}_PERFORMANCE_UNAVAILABLE`);
  if (!valid(profile.xgForPerMatch) || !valid(profile.xgAgainstPerMatch)) limitations.push("VENUE_XG_MISSING");

  return Object.freeze({
    teamId: team.teamId, venue, performanceIndex, attackIndex, defenceIndex,
    transitionIndex, setPieceIndex, sampleMatches: profile.matches,
    evidenceIds: Object.freeze(evidenceIds), limitations: Object.freeze(limitations),
  });
}

export function assessOpponentAdjustedStrength(team: TeamLeagueProfile): Readonly<{
  strengthRating: number | null;
  recentFormIndex: number | null;
  evidenceIds: readonly string[];
}> {
  const strengthRating = valid(team.opponentStrengthRating)
    ? clamp(team.opponentStrengthRating.value)
    : null;
  const form = valid(team.recentFormPointsPerMatch)
    ? normalizedMetric(team.recentFormPointsPerMatch.value, 0, 3)
    : null;
  const xgForm = valid(team.recentFormXgDifference)
    ? normalizedMetric(team.recentFormXgDifference.value, -1.5, 1.5)
    : null;
  const recentFormIndex = averageAvailable([form, xgForm]);
  return Object.freeze({
    strengthRating, recentFormIndex,
    evidenceIds: Object.freeze([...new Set([
      ...team.opponentStrengthRating.evidenceIds,
      ...team.recentFormPointsPerMatch.evidenceIds,
      ...team.recentFormXgDifference.evidenceIds,
    ])]),
  });
}
