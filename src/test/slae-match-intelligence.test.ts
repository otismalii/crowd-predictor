import { describe, expect, it } from "vitest";
import { assessHeadToHead } from "../../services/slae/src/h2h-intelligence";
import { assessTeamVenuePerformance } from "../../services/slae/src/league-intelligence";
import { assessPlayerGroup } from "../../services/slae/src/player-intelligence";
import { assessTacticalMatchup } from "../../services/slae/src/tactical-intelligence";
import { assessMatchResearch } from "../../services/slae/src/match-reasoner";
import { buildSlaeReport } from "../../services/slae/src/report-builder";
import type { HeadToHeadRecord, LeagueProfile, PlayerLeagueBenchmark, PlayerPerformance, TacticalProfile, TeamLeagueProfile } from "../../services/slae/src/research-types";

const metric = (value: number | null, sampleSize = 12) => ({ value, sampleSize, evidenceIds: ["source-1", "source-2"] });
const venue = (xgFor: number, xgAgainst: number) => ({
  matches: 12, pointsPerMatch: metric(1.7), goalsForPerMatch: metric(1.5),
  goalsAgainstPerMatch: metric(1.1), xgForPerMatch: metric(xgFor),
  xgAgainstPerMatch: metric(xgAgainst), xgDifferencePerMatch: metric(xgFor - xgAgainst),
  bigChancesForPerMatch: metric(1.8), bigChancesAgainstPerMatch: metric(1.2),
  cleanSheetRate: metric(0.25), transitionShotsPerMatch: metric(0.8),
  setPieceXgPerMatch: metric(0.15),
});
const team = (teamId: string, home: ReturnType<typeof venue>, away: ReturnType<typeof venue>): TeamLeagueProfile => ({
  teamId, teamName: teamId, competitionId: "league-a", season: "2026",
  matchesPlayed: 24, home, away, opponentStrengthRating: metric(55),
  recentFormPointsPerMatch: metric(1.6), recentFormXgDifference: metric(0.2),
});
const tactics = (teamId: string, overrides: Partial<TacticalProfile> = {}): TacticalProfile => ({
  teamId, formation: "4-3-3", defensiveBlock: "mid", pressingHeight: "mid",
  defensiveLineHeight: 0.6, buildUpStyle: "mixed", transitionStyle: "balanced",
  transitionThreat: 0.3, pressResistance: 0.4, wideAttackThreat: 0.4,
  setPieceAttackThreat: 0.4, lowBlockPenetration: 0.5,
  wideDefenceVulnerability: 0.3, highLineVulnerability: 0.3,
  pressingVulnerability: 0.3, setPieceDefenceVulnerability: 0.3,
  evidenceIds: ["source-1"], ...overrides,
});
const benchmark = (role: PlayerLeagueBenchmark["role"]): PlayerLeagueBenchmark => ({
  competitionId: "league-a", season: "2026", role, playerSampleSize: 24,
  metrics: {
    npxgPer90: { p10: 0.1, p50: 0.4, p90: 0.8, sampleSize: 24, evidenceIds: ["source-1"] },
    chancesCreatedPer90: { p10: 0.2, p50: 1, p90: 2, sampleSize: 24, evidenceIds: ["source-2"] },
    aerialDuelWinRate: { p10: 0.3, p50: 0.5, p90: 0.8, sampleSize: 24, evidenceIds: ["source-1"] },
  }, evidenceIds: ["source-1", "source-2"],
});
const playerBenchmarks = [benchmark("ST")];
const player = (playerId: string, teamId: string, overrides: Partial<PlayerPerformance> = {}): PlayerPerformance => ({
  playerId, playerName: playerId, teamId, competitionId: "league-a", season: "2026",
  role: "ST", minutesPlayed: 900, expectedMinutes: 80, availability: "available",
  npxgPer90: 0.5, chancesCreatedPer90: 1, aerialDuelWinRate: 0.5,
  evidenceIds: ["source-1"], ...overrides,
});
const league: LeagueProfile = {
  competitionId: "league-a", competitionName: "League A", season: "2026", matchesPlayed: 120,
  averageGoalsPerMatch: metric(2.6, 120), drawRate: metric(0.27, 120),
  homeWinRate: metric(0.46, 120), awayWinRate: metric(0.27, 120),
  homeAdvantagePointsPerMatch: metric(0.3, 120),
};
const sources = [
  { evidenceId: "source-1", sourceName: "Independent provider A", sourceUrl: "https://example.com/a", observedAt: "2026-12-01T00:00:00Z", dataThrough: "2026-12-01T00:00:00Z", confidence: 0.9 },
  { evidenceId: "source-2", sourceName: "Independent provider B", sourceUrl: "https://example.com/b", observedAt: "2026-12-01T00:00:00Z", dataThrough: "2026-12-01T00:00:00Z", confidence: 0.85 },
];

describe("SLAE league-specific intelligence", () => {
  it("uses venue-specific metrics rather than overall team form", () => {
    const strongAway = team("away-team", venue(1.1, 1.0), venue(1.8, 0.9));
    const result = assessTeamVenuePerformance(strongAway, "away");
    expect(result.performanceIndex).not.toBeNull();
    expect(result.sampleMatches).toBe(12);
  });

  it("discounts unavailable and low-minute players", () => {
    const result = assessPlayerGroup([
      player("starter", "home", { npxgPer90: 0.7 }),
      player("injured", "home", { availability: "out", npxgPer90: 0.7 }),
      player("tiny-sample", "home", { minutesPlayed: 60 }),
    ], "home", playerBenchmarks);
    expect(result.missingCorePlayers).toContain("injured");
    expect(result.limitations).toContain("LOW_PLAYER_SAMPLE:tiny-sample");
  });

  it("finds an away transition pathway against a vulnerable high line", () => {
    const result = assessTacticalMatchup(
      tactics("home", { highLineVulnerability: 0.9 }),
      tactics("away", { transitionThreat: 0.9 }),
    );
    expect(result.awayWinningPathways).toContain("AWAY_TRANSITION_ATTACK_VS_HOME_HIGH_LINE");
  });

  it("excludes head-to-head matches played after kickoff", () => {
    const future: HeadToHeadRecord = {
      playedAt: "2027-01-01T00:00:00Z", competitionId: "league-a",
      homeTeamId: "home", awayTeamId: "away", homeGoals: 0, awayGoals: 4,
      sameManagerPair: true, homeCoreSquadContinuity: 1, awayCoreSquadContinuity: 1,
      evidenceIds: ["source-1"],
    };
    const result = assessHeadToHead([future], {
      homeTeamId: "home", awayTeamId: "away", competitionId: "league-a",
      kickoffAt: "2026-12-20T00:00:00Z",
    });
    expect(result.meetingsUsed).toBe(0);
    expect(result.weightedAwayWinRate).toBeNull();
  });

  it("produces separate draw and away-upset research indices without calling them probabilities", () => {
    const home = team("home", venue(1.6, 1.0), venue(1.2, 1.2));
    const away = team("away", venue(1.0, 1.4), venue(1.5, 0.9));
    const result = assessMatchResearch({
      fixtureId: "fixture-1", kickoffAt: "2026-12-20T00:00:00Z",
      competitionId: "league-a", season: "2026", homeTeam: home, awayTeam: away,
      league, homePlayers: [player("h1", "home")], awayPlayers: [player("a1", "away", { npxgPer90: 0.8 })], playerBenchmarks,
      homeTactics: tactics("home", { highLineVulnerability: 0.8 }),
      awayTactics: tactics("away", { transitionThreat: 0.9 }),
      headToHead: [], sources,
    });
    expect(result.awayUpsetThreat.isProbability).toBe(false);
    expect(result.awayUpsetThreat.value).not.toBeNull();
    expect(result.arguments.some((item) => item.code === "AWAY_TACTICAL_PATHWAYS")).toBe(true);
  });

  it("fails closed when source evidence is dated after kickoff", () => {
    const home = team("home", venue(1.6, 1.0), venue(1.2, 1.2));
    const away = team("away", venue(1.0, 1.4), venue(1.5, 0.9));
    const result = assessMatchResearch({
      fixtureId: "fixture-future", kickoffAt: "2026-12-20T00:00:00Z",
      competitionId: "league-a", season: "2026", homeTeam: home, awayTeam: away,
      league, homePlayers: [player("h1", "home")], awayPlayers: [player("a1", "away")], playerBenchmarks,
      homeTactics: tactics("home"), awayTactics: tactics("away"),
      headToHead: [], sources: [{ ...sources[0], dataThrough: "2026-12-21T00:00:00Z" }],
    });
    expect(result.researchStatus).toBe("unresolved");
    expect(result.awayUpsetThreat.value).toBeNull();
  });

  it("embeds the league/player/tactical/H2H argument in the immutable report contract", () => {
    const home = team("home", venue(1.6, 1.0), venue(1.2, 1.2));
    const away = team("away", venue(1.0, 1.4), venue(1.5, 0.9));
    const assessment = assessMatchResearch({
      fixtureId: "fixture-report", kickoffAt: "2026-12-20T00:00:00Z",
      competitionId: "league-a", season: "2026", homeTeam: home, awayTeam: away,
      league, homePlayers: [player("h1", "home")], awayPlayers: [player("a1", "away", { npxgPer90: 0.8 })], playerBenchmarks,
      homeTactics: tactics("home", { highLineVulnerability: 0.8 }),
      awayTactics: tactics("away", { transitionThreat: 0.9 }),
      headToHead: [], sources,
    });
    const reportEvidence = [
      { evidence_id: "source-1", claim: "Competition and fixture evidence captured before kickoff.", source: "Independent provider A", source_url: "https://example.com/a", observed_at: "2026-12-01T00:00:00Z", direction: "supports" as const, relevance: 0.9 },
      { evidence_id: "source-2", claim: "Independent second source corroborates the match evidence.", source: "Independent provider B", source_url: "https://example.com/b", observed_at: "2026-12-01T00:00:00Z", direction: "supports" as const, relevance: 0.85 },
    ];
    const report = buildSlaeReport({
      reportId: "SLAE-RESEARCH-001", fixtureId: "fixture-report",
      publishedAt: "2026-12-20T00:00:00Z",
      modelProbabilities: { home: 0.38, draw: 0.38, away: 0.24 },
      marketProbabilities: { home: 0.55, draw: 0.25, away: 0.2 },
      dataQuality: { completeness: 0.95, freshnessSeconds: 300, missingFields: [] },
      drawEvidence: reportEvidence, upsetEvidence: reportEvidence,
      drawTrapClasses: ["D1"], upsetClasses: ["U1"], adversarialFindings: [],
      modelUncertainty: 0.2,
      simulationMetadata: { method: "deterministic-test", runs: 0, seed: 1,
        completed_at: "2026-12-19T23:59:00Z", convergence: "not_assessed", assumptions: [] },
      modelVersion: "test-unvalidated", calibrationStatus: "unvalidated",
      limitations: [], matchResearch: assessment,
    });
    expect(report.match_research?.fixture_id).toBe("fixture-report");
    expect(report.match_research?.away_upset_threat.is_probability).toBe(false);
  });

  it("fails closed when player records belong to another league season or team", () => {
    const home = team("home", venue(1.6, 1.0), venue(1.2, 1.2));
    const away = team("away", venue(1.0, 1.4), venue(1.5, 0.9));
    const result = assessMatchResearch({
      fixtureId: "fixture-player-mismatch", kickoffAt: "2026-12-20T00:00:00Z",
      competitionId: "league-a", season: "2026", homeTeam: home, awayTeam: away,
      league, homePlayers: [player("misassigned", "different-team")], awayPlayers: [], playerBenchmarks,
      homeTactics: tactics("home"), awayTactics: tactics("away"),
      headToHead: [], sources,
    });
    expect(result.researchStatus).toBe("unresolved");
    expect(result.missingEvidence).toContain("PLAYER_TEAM_COMPETITION_OR_SEASON_MISMATCH");
  });

});
