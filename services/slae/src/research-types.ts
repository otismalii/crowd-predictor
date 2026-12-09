/** League-specific research inputs. Values must be independently sourced and timestamped. */
export type Side = "home" | "away";
export type Venue = "home" | "away";
export type PlayerRole = "GK" | "CB" | "FB" | "DM" | "CM" | "AM" | "W" | "ST";
export type PlayerMetricKey =
  | "npxgPer90" | "xaPer90" | "chancesCreatedPer90" | "progressiveCarriesPer90"
  | "progressivePassesPer90" | "defensiveActionsPer90" | "defensiveDuelWinRate"
  | "aerialDuelWinRate" | "saveRate" | "postShotXgPreventedPer90"
  | "interceptionsPer90" | "pressuresPer90" | "recoveriesPer90";
export type DefensiveBlock = "high" | "mid" | "low";
export type PressingHeight = "high" | "mid" | "low";
export type BuildUpStyle = "short" | "mixed" | "direct";
export type TransitionStyle = "fast" | "balanced" | "slow";

export type SourcedMetric = Readonly<{ value: number | null; sampleSize: number; evidenceIds: readonly string[] }>;
export type ResearchSource = Readonly<{
  evidenceId: string; sourceName: string; sourceUrl?: string;
  observedAt: string; dataThrough: string; confidence: number;
}>;

export type LeagueProfile = Readonly<{
  competitionId: string; competitionName: string; season: string; matchesPlayed: number;
  averageGoalsPerMatch: SourcedMetric; drawRate: SourcedMetric; homeWinRate: SourcedMetric;
  awayWinRate: SourcedMetric; homeAdvantagePointsPerMatch: SourcedMetric;
  highPressFrequency?: SourcedMetric; directPlayFrequency?: SourcedMetric;
  transitionGoalShare?: SourcedMetric; setPieceGoalShare?: SourcedMetric;
}>;

export type VenuePerformance = Readonly<{
  matches: number; pointsPerMatch: SourcedMetric; goalsForPerMatch: SourcedMetric;
  goalsAgainstPerMatch: SourcedMetric; xgForPerMatch: SourcedMetric; xgAgainstPerMatch: SourcedMetric;
  xgDifferencePerMatch: SourcedMetric; bigChancesForPerMatch: SourcedMetric;
  bigChancesAgainstPerMatch: SourcedMetric; cleanSheetRate: SourcedMetric;
  transitionShotsPerMatch: SourcedMetric; setPieceXgPerMatch: SourcedMetric;
}>;

export type TeamLeagueProfile = Readonly<{
  teamId: string; teamName: string; competitionId: string; season: string; matchesPlayed: number;
  home: VenuePerformance; away: VenuePerformance; opponentStrengthRating: SourcedMetric;
  recentFormPointsPerMatch: SourcedMetric; recentFormXgDifference: SourcedMetric;
}>;

export type PlayerPerformance = Readonly<{
  playerId: string; playerName: string; teamId: string; competitionId: string; season: string;
  role: PlayerRole; minutesPlayed: number; expectedMinutes: number;
  availability: "available" | "doubtful" | "out" | "unknown";
  npxgPer90?: number | null; xaPer90?: number | null; chancesCreatedPer90?: number | null;
  progressiveCarriesPer90?: number | null; progressivePassesPer90?: number | null;
  defensiveActionsPer90?: number | null; defensiveDuelWinRate?: number | null;
  aerialDuelWinRate?: number | null; saveRate?: number | null;
  postShotXgPreventedPer90?: number | null; interceptionsPer90?: number | null;
  pressuresPer90?: number | null; recoveriesPer90?: number | null;
  evidenceIds: readonly string[];
}>;

/** Distribution benchmark for one metric among players in the same competition, season and role. */
export type PlayerMetricBenchmark = Readonly<{
  p10: number; p50: number; p90: number; sampleSize: number; evidenceIds: readonly string[];
}>;
export type PlayerLeagueBenchmark = Readonly<{
  competitionId: string; season: string; role: PlayerRole; playerSampleSize: number;
  metrics: Partial<Readonly<Record<PlayerMetricKey, PlayerMetricBenchmark>>>;
  evidenceIds: readonly string[];
}>;

export type TacticalProfile = Readonly<{
  teamId: string; formation: string; defensiveBlock: DefensiveBlock; pressingHeight: PressingHeight;
  defensiveLineHeight: number; buildUpStyle: BuildUpStyle; transitionStyle: TransitionStyle;
  transitionThreat: number; pressResistance: number; wideAttackThreat: number;
  setPieceAttackThreat: number; lowBlockPenetration: number; wideDefenceVulnerability: number;
  highLineVulnerability: number; pressingVulnerability: number; setPieceDefenceVulnerability: number;
  evidenceIds: readonly string[];
}>;

export type HeadToHeadRecord = Readonly<{
  playedAt: string; competitionId: string; homeTeamId: string; awayTeamId: string;
  homeGoals: number; awayGoals: number; sameManagerPair: boolean;
  homeCoreSquadContinuity: number; awayCoreSquadContinuity: number; evidenceIds: readonly string[];
}>;

export type MatchResearchInput = Readonly<{
  fixtureId: string; kickoffAt: string; competitionId: string; season: string;
  homeTeam: TeamLeagueProfile; awayTeam: TeamLeagueProfile; league: LeagueProfile;
  homePlayers: readonly PlayerPerformance[]; awayPlayers: readonly PlayerPerformance[];
  playerBenchmarks: readonly PlayerLeagueBenchmark[];
  homeTactics: TacticalProfile; awayTactics: TacticalProfile;
  headToHead: readonly HeadToHeadRecord[]; sources: readonly ResearchSource[];
}>;

export type EvidenceArgument = Readonly<{
  code: string; title: string; argument: string;
  direction: "supports_draw" | "supports_away" | "supports_home" | "contradicts" | "context";
  strength: number; evidenceIds: readonly string[];
}>;
export type ResearchIndex = Readonly<{
  value: number | null; label: "low" | "moderate" | "elevated" | "high" | "unresolved"; isProbability: false;
}>;
export type MatchResearchAssessment = Readonly<{
  fixtureId: string; generatedAt: string; competitionId: string; season: string;
  drawThreat: ResearchIndex; awayUpsetThreat: ResearchIndex; homeFavouriteFragility: ResearchIndex;
  evidenceQuality: ResearchIndex; arguments: readonly EvidenceArgument[];
  missingEvidence: readonly string[]; limitations: readonly string[];
  researchStatus: "researchable" | "partial" | "unresolved";
}>;
