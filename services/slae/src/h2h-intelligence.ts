import type { HeadToHeadRecord } from "./research-types";

const DAY_SECONDS = 86_400;

export type HeadToHeadAssessment = Readonly<{
  meetingsUsed: number;
  weightedDrawRate: number | null;
  weightedAwayWinRate: number | null;
  weightedHomeWinRate: number | null;
  sameCompetitionShare: number | null;
  continuityIndex: number | null;
  relevanceIndex: number | null;
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

export function assessHeadToHead(
  records: readonly HeadToHeadRecord[],
  fixture: Readonly<{ homeTeamId: string; awayTeamId: string; competitionId: string; kickoffAt: string }>,
): HeadToHeadAssessment {
  const kickoff = Date.parse(fixture.kickoffAt);
  const validRecords = records.filter((record) => {
    const date = Date.parse(record.playedAt);
    return Number.isFinite(date) && date < kickoff &&
      ((record.homeTeamId === fixture.homeTeamId && record.awayTeamId === fixture.awayTeamId) ||
       (record.homeTeamId === fixture.awayTeamId && record.awayTeamId === fixture.homeTeamId));
  }).slice().sort((a, b) => Date.parse(b.playedAt) - Date.parse(a.playedAt)).slice(0, 10);

  let totalWeight = 0;
  let draws = 0;
  let awayWins = 0;
  let homeWins = 0;
  let sameCompetition = 0;
  let continuity = 0;
  const evidenceIds = new Set<string>();

  for (const record of validRecords) {
    const ageDays = Math.max(0, (kickoff - Date.parse(record.playedAt)) / DAY_SECONDS);
    const recencyWeight = Math.pow(0.5, ageDays / 730);
    const competitionWeight = record.competitionId === fixture.competitionId ? 1 : 0.65;
    const homeContinuity = record.homeTeamId === fixture.homeTeamId
      ? record.homeCoreSquadContinuity : record.awayCoreSquadContinuity;
    const awayContinuity = record.awayTeamId === fixture.awayTeamId
      ? record.awayCoreSquadContinuity : record.homeCoreSquadContinuity;
    const continuityWeight = 0.5 * (homeContinuity + awayContinuity);
    const managerWeight = record.sameManagerPair ? 1 : 0.8;
    const weight = recencyWeight * competitionWeight * (0.5 + 0.5 * continuityWeight) * managerWeight;

    totalWeight += weight;
    if (record.homeGoals === record.awayGoals) draws += weight;
    else {
      const winnerId = record.homeGoals > record.awayGoals ? record.homeTeamId : record.awayTeamId;
      if (winnerId === fixture.awayTeamId) awayWins += weight;
      else homeWins += weight;
    }
    if (record.competitionId === fixture.competitionId) sameCompetition += weight;
    continuity += continuityWeight * weight;
    record.evidenceIds.forEach((id) => evidenceIds.add(id));
  }

  const noSample = totalWeight === 0;
  const limitations: string[] = [];
  if (validRecords.length < 3) limitations.push("H2H_SAMPLE_BELOW_3_MEETINGS");
  if (validRecords.length === 0) limitations.push("NO_VALID_PRE_KICKOFF_H2H");
  return Object.freeze({
    meetingsUsed: validRecords.length,
    weightedDrawRate: noSample ? null : draws / totalWeight,
    weightedAwayWinRate: noSample ? null : awayWins / totalWeight,
    weightedHomeWinRate: noSample ? null : homeWins / totalWeight,
    sameCompetitionShare: noSample ? null : sameCompetition / totalWeight,
    continuityIndex: noSample ? null : continuity / totalWeight,
    relevanceIndex: noSample ? null : Math.min(1, totalWeight / 5) * (0.5 + 0.5 * continuity / totalWeight),
    evidenceIds: Object.freeze([...evidenceIds]),
    limitations: Object.freeze(limitations),
  });
}
