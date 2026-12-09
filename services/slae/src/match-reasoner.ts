import { assessHeadToHead } from "./h2h-intelligence";
import { assessLeagueContext, assessOpponentAdjustedStrength, assessTeamVenuePerformance } from "./league-intelligence";
import { assessPlayerMatchup } from "./player-intelligence";
import { assessTacticalMatchup } from "./tactical-intelligence";
import type { EvidenceArgument, MatchResearchAssessment, MatchResearchInput, ResearchIndex } from "./research-types";

const clamp = (value: number): number => Math.max(0, Math.min(100, value));
const mean = (values: readonly (number | null)[]): number | null => {
  const present = values.filter((value): value is number => value !== null && Number.isFinite(value));
  return present.length ? present.reduce((sum, value) => sum + value, 0) / present.length : null;
};
const label = (value: number | null): ResearchIndex["label"] => {
  if (value === null) return "unresolved";
  if (value < 25) return "low";
  if (value < 50) return "moderate";
  if (value < 70) return "elevated";
  return "high";
};
const index = (value: number | null): ResearchIndex => Object.freeze({
  value: value === null ? null : Math.round(clamp(value) * 10) / 10,
  label: label(value),
  isProbability: false,
});

function unresolved(input: MatchResearchInput, missingEvidence: readonly string[]): MatchResearchAssessment {
  return Object.freeze({
    fixtureId: input.fixtureId, generatedAt: new Date().toISOString(),
    competitionId: input.competitionId, season: input.season,
    drawThreat: index(null), awayUpsetThreat: index(null),
    homeFavouriteFragility: index(null), evidenceQuality: index(null),
    arguments: Object.freeze([]), missingEvidence: Object.freeze([...missingEvidence]),
    limitations: Object.freeze(["IDENTITY_OR_TEMPORAL_INTEGRITY_CHECK_FAILED; SCORES_WITHHELD"]),
    researchStatus: "unresolved",
  });
}

export function assessMatchResearch(input: MatchResearchInput): MatchResearchAssessment {
  const kickoffMs = Date.parse(input.kickoffAt);
  if (!Number.isFinite(kickoffMs)) throw new Error("INVALID_KICKOFF_TIMESTAMP");

  const contextMismatches: string[] = [];
  if (input.league.competitionId !== input.competitionId ||
      input.homeTeam.competitionId !== input.competitionId ||
      input.awayTeam.competitionId !== input.competitionId) contextMismatches.push("COMPETITION_CONTEXT_MISMATCH");
  if (input.league.season !== input.season ||
      input.homeTeam.season !== input.season ||
      input.awayTeam.season !== input.season) contextMismatches.push("SEASON_CONTEXT_MISMATCH");
  if (input.homeTeam.teamId === input.awayTeam.teamId) contextMismatches.push("FIXTURE_TEAM_IDS_MUST_DIFFER");
  if (input.homeTactics.teamId !== input.homeTeam.teamId || input.awayTactics.teamId !== input.awayTeam.teamId) {
    contextMismatches.push("TACTICAL_PROFILE_TEAM_ID_MISMATCH");
  }
  if (input.playerBenchmarks.some((benchmark) => benchmark.competitionId !== input.competitionId || benchmark.season !== input.season)) {
    contextMismatches.push("PLAYER_BENCHMARK_COMPETITION_OR_SEASON_MISMATCH");
  }
  if (input.homePlayers.some((player) => player.teamId !== input.homeTeam.teamId ||
      player.competitionId !== input.competitionId || player.season !== input.season) ||
      input.awayPlayers.some((player) => player.teamId !== input.awayTeam.teamId ||
      player.competitionId !== input.competitionId || player.season !== input.season)) {
    contextMismatches.push("PLAYER_TEAM_COMPETITION_OR_SEASON_MISMATCH");
  }
  if (contextMismatches.length) return unresolved(input, contextMismatches);

  const league = assessLeagueContext(input.league);
  const homeVenue = assessTeamVenuePerformance(input.homeTeam, "home");
  const awayVenue = assessTeamVenuePerformance(input.awayTeam, "away");
  const homeOpponentAdjusted = assessOpponentAdjustedStrength(input.homeTeam);
  const awayOpponentAdjusted = assessOpponentAdjustedStrength(input.awayTeam);
  const players = assessPlayerMatchup(input.homePlayers, input.awayPlayers, input.playerBenchmarks);
  const tactics = assessTacticalMatchup(input.homeTactics, input.awayTactics);
  const h2h = assessHeadToHead(input.headToHead, {
    homeTeamId: input.homeTeam.teamId, awayTeamId: input.awayTeam.teamId,
    competitionId: input.competitionId, kickoffAt: input.kickoffAt,
  });

  const argumentsList: EvidenceArgument[] = [];
  const pushArgument = (argument: EvidenceArgument) => argumentsList.push(Object.freeze(argument));

  if (league.drawEnvironment !== null && league.drawEnvironment >= 25) {
    pushArgument({
      code: "LEAGUE_DRAW_ENVIRONMENT", title: "Competition draw baseline",
      argument: `The ${input.league.competitionName} ${input.season} draw rate is ${league.drawEnvironment.toFixed(1)}%; this is a competition prior, not a fixture prediction.`,
      direction: "context", strength: league.drawEnvironment / 100, evidenceIds: league.evidenceIds,
    });
  }
  if (homeVenue.performanceIndex !== null && awayVenue.performanceIndex !== null) {
    const gap = Math.abs(homeVenue.performanceIndex - awayVenue.performanceIndex);
    pushArgument({
      code: "VENUE_ADJUSTED_TEAM_BALANCE", title: "Home-versus-away performance balance",
      argument: `The home team's home performance index is ${homeVenue.performanceIndex.toFixed(1)} and the away team's away performance index is ${awayVenue.performanceIndex.toFixed(1)}. The venue-adjusted gap is ${gap.toFixed(1)} points; a smaller gap increases the plausibility of an equilibrium but does not establish a draw.`,
      direction: gap <= 12 ? "supports_draw" : awayVenue.performanceIndex > homeVenue.performanceIndex ? "supports_away" : "supports_home",
      strength: clamp(100 - gap) / 100, evidenceIds: [...homeVenue.evidenceIds, ...awayVenue.evidenceIds],
    });
  }
  if (awayVenue.performanceIndex !== null && homeVenue.performanceIndex !== null &&
      awayVenue.performanceIndex >= homeVenue.performanceIndex - 8) {
    pushArgument({
      code: "AWAY_VENUE_RESILIENCE", title: "Away performance is competitive with home baseline",
      argument: `The away team's venue-specific performance index (${awayVenue.performanceIndex.toFixed(1)}) is within eight points of the home team's home index (${homeVenue.performanceIndex.toFixed(1)}). This is a measurable away-resilience signal.`,
      direction: "supports_away", strength: clamp(50 + (awayVenue.performanceIndex - homeVenue.performanceIndex) * 2) / 100,
      evidenceIds: [...awayVenue.evidenceIds, ...homeVenue.evidenceIds],
    });
  }
  if (tactics.awayWinningPathways.length) {
    pushArgument({
      code: "AWAY_TACTICAL_PATHWAYS", title: "Identified away-team tactical routes",
      argument: `The away side has ${tactics.awayWinningPathways.length} identified matchup route(s): ${tactics.awayWinningPathways.join(", ")}. Each route represents a specific strength matched against a home-team vulnerability.`,
      direction: "supports_away", strength: tactics.awayTacticalAdvantage ?? 0, evidenceIds: tactics.evidenceIds,
    });
  }
  if (tactics.drawEquilibrium !== null && tactics.drawEquilibrium >= 0.25) {
    pushArgument({
      code: "TACTICAL_EQUILIBRIUM", title: "Tactical matchup equilibrium",
      argument: "Both teams have identifiable tactical routes and neither has a decisive measured advantage in the supplied matchup profile.",
      direction: "supports_draw", strength: tactics.drawEquilibrium, evidenceIds: tactics.evidenceIds,
    });
  }
  if (players.awayPlayerAdvantage !== null && players.awayPlayerAdvantage > 8) {
    pushArgument({
      code: "AWAY_PLAYER_MATCHUP_ADVANTAGE", title: "Away squad role-adjusted player advantage",
      argument: `The away squad's role-adjusted player impact index exceeds the home squad by ${players.awayPlayerAdvantage.toFixed(1)} points, after availability and expected minutes adjustments.`,
      direction: "supports_away", strength: clamp(players.awayPlayerAdvantage) / 100, evidenceIds: players.evidenceIds,
    });
  }
  if (h2h.weightedDrawRate !== null && h2h.relevanceIndex !== null && h2h.relevanceIndex >= 0.25) {
    pushArgument({
      code: "RELEVANT_H2H_DRAW_PATTERN", title: "Recency- and continuity-weighted H2H draw pattern",
      argument: `The weighted draw rate across ${h2h.meetingsUsed} pre-kickoff meetings is ${(h2h.weightedDrawRate * 100).toFixed(1)}%, with relevance index ${h2h.relevanceIndex.toFixed(2)}. Historical evidence is discounted for age, competition mismatch and squad/manager turnover.`,
      direction: "supports_draw", strength: h2h.weightedDrawRate * h2h.relevanceIndex, evidenceIds: h2h.evidenceIds,
    });
  }
  if (h2h.weightedAwayWinRate !== null && h2h.relevanceIndex !== null &&
      h2h.relevanceIndex >= 0.25 && h2h.weightedAwayWinRate >= 0.3) {
    pushArgument({
      code: "RELEVANT_H2H_AWAY_PATTERN", title: "Relevant H2H away-win pattern",
      argument: `The weighted away-team win rate in ${h2h.meetingsUsed} relevant historical meetings is ${(h2h.weightedAwayWinRate * 100).toFixed(1)}%. This is contextual evidence only and is not assumed to persist unchanged.`,
      direction: "supports_away", strength: h2h.weightedAwayWinRate * h2h.relevanceIndex, evidenceIds: h2h.evidenceIds,
    });
  }

  const balanceIndex = homeVenue.performanceIndex === null || awayVenue.performanceIndex === null
    ? null : 100 - Math.abs(homeVenue.performanceIndex - awayVenue.performanceIndex);
  const drawIndex = mean([
    league.drawEnvironment, balanceIndex,
    tactics.drawEquilibrium === null ? null : tactics.drawEquilibrium * 100,
    h2h.weightedDrawRate === null || h2h.relevanceIndex === null ? null
      : h2h.weightedDrawRate * h2h.relevanceIndex * 100,
  ]);

  const venueAwayEdge = awayVenue.performanceIndex === null || homeVenue.performanceIndex === null
    ? null : 50 + awayVenue.performanceIndex - homeVenue.performanceIndex;
  const playerAwayEdge = players.awayPlayerAdvantage === null ? null : 50 + players.awayPlayerAdvantage;
  const tacticalAwayEdge = tactics.awayTacticalAdvantage === null && tactics.homeTacticalAdvantage === null
    ? null : 50 + ((tactics.awayTacticalAdvantage ?? 0) - (tactics.homeTacticalAdvantage ?? 0)) * 50;
  const h2hAwayEdge = h2h.weightedAwayWinRate === null || h2h.relevanceIndex === null
    ? null : 50 + (h2h.weightedAwayWinRate - 1 / 3) * h2h.relevanceIndex * 100;
  const opponentAdjustedAwayEdge = awayOpponentAdjusted.recentFormIndex === null ||
    homeOpponentAdjusted.recentFormIndex === null
    ? null : 50 + awayOpponentAdjusted.recentFormIndex - homeOpponentAdjusted.recentFormIndex;
  const awayIndex = mean([venueAwayEdge, playerAwayEdge, tacticalAwayEdge, h2hAwayEdge, opponentAdjustedAwayEdge]);

  const homeFragility = mean([
    homeVenue.defenceIndex === null ? null : 100 - homeVenue.defenceIndex,
    tactics.vulnerabilities.some((item) => item.startsWith("HOME_")) ? 65 : null,
    homeOpponentAdjusted.recentFormIndex === null ? null : 100 - homeOpponentAdjusted.recentFormIndex,
  ]);

  const allEvidenceIds = new Set([
    ...league.evidenceIds, ...homeVenue.evidenceIds, ...awayVenue.evidenceIds,
    ...players.evidenceIds, ...tactics.evidenceIds, ...h2h.evidenceIds,
    ...homeOpponentAdjusted.evidenceIds, ...awayOpponentAdjusted.evidenceIds,
  ]);
  const referencedSources = input.sources.filter((source) => allEvidenceIds.has(source.evidenceId));
  const futureOrInvalidSources = referencedSources.filter((source) => {
    const observedAt = Date.parse(source.observedAt);
    const dataThrough = Date.parse(source.dataThrough);
    return !Number.isFinite(observedAt) || !Number.isFinite(dataThrough) ||
      observedAt > kickoffMs || dataThrough > kickoffMs ||
      !Number.isFinite(source.confidence) || source.confidence < 0 || source.confidence > 1;
  });
  const sourcedEvidence = referencedSources.filter((source) => !futureOrInvalidSources.includes(source));
  const uniqueSources = new Set(sourcedEvidence.map((source) => source.sourceName));
  const evidenceQuality = sourcedEvidence.length
    ? clamp((sourcedEvidence.reduce((sum, source) => sum + source.confidence, 0) / sourcedEvidence.length) * 70 +
      Math.min(uniqueSources.size, 4) * 7.5) : null;

  const missingEvidence = [
    ...league.limitations, ...homeVenue.limitations, ...awayVenue.limitations,
    ...players.limitations, ...tactics.limitations, ...h2h.limitations,
    ...(uniqueSources.size < 2 ? ["FEWER_THAN_TWO_INDEPENDENT_SOURCE_PROVIDERS"] : []),
    ...(futureOrInvalidSources.length ? ["FUTURE_DATED_OR_INVALID_SOURCE_EVIDENCE_EXCLUDED"] : []),
    ...(allEvidenceIds.size > sourcedEvidence.length + futureOrInvalidSources.length
      ? ["EVIDENCE_PROVENANCE_RECORD_MISSING"] : []),
  ];
  const limitations = [
    "THREAT_INDICES_ARE_HEURISTIC_RESEARCH_SCORES_NOT_CALIBRATED_MATCH_PROBABILITIES",
    "NO_POST_KICKOFF_OR_FUTURE_DATED_EVIDENCE_MAY_BE_USED",
    "TACTICAL_FEATURES_REQUIRE_SOURCE_VALIDATION_AND_ROLE_CONTEXT",
    "H2H_IS_DISCOUNTED_FOR_RECENCY_COMPETITION_AND_PERSONNEL_CONTINUITY",
    "PLAYER_IMPACT_SCALES_ARE_ROLE_NORMALIZED_HEURISTICS_PENDING_LEAGUE_CALIBRATION",
  ];
  const researchStatus = futureOrInvalidSources.length > 0 || uniqueSources.size < 2 || missingEvidence.length >= 8
    ? "unresolved" : missingEvidence.length ? "partial" : "researchable";

  return Object.freeze({
    fixtureId: input.fixtureId, generatedAt: new Date().toISOString(),
    competitionId: input.competitionId, season: input.season,
    drawThreat: index(researchStatus === "unresolved" ? null : drawIndex),
    awayUpsetThreat: index(researchStatus === "unresolved" ? null : awayIndex),
    homeFavouriteFragility: index(researchStatus === "unresolved" ? null : homeFragility),
    evidenceQuality: index(evidenceQuality),
    arguments: Object.freeze(argumentsList),
    missingEvidence: Object.freeze([...new Set(missingEvidence)]),
    limitations: Object.freeze(limitations),
    researchStatus,
  });
}
