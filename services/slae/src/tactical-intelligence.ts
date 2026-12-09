import type { TacticalProfile } from "./research-types";

const clamp = (value: number): number => Math.max(0, Math.min(1, value));

export type TacticalMatchupAssessment = Readonly<{
  homeTacticalAdvantage: number | null;
  awayTacticalAdvantage: number | null;
  drawEquilibrium: number | null;
  awayWinningPathways: readonly string[];
  homeWinningPathways: readonly string[];
  vulnerabilities: readonly string[];
  evidenceIds: readonly string[];
  limitations: readonly string[];
}>;

export function assessTacticalMatchup(
  home: TacticalProfile,
  away: TacticalProfile,
): TacticalMatchupAssessment {
  const awayPaths: string[] = [];
  const homePaths: string[] = [];
  const vulnerabilities: string[] = [];
  const awaySignals: number[] = [];
  const homeSignals: number[] = [];

  // Explicit tactical interactions: a strength is counted only against a relevant weakness.
  const awayVsHomeHighLine = clamp(away.transitionThreat) * clamp(home.highLineVulnerability);
  if (awayVsHomeHighLine >= 0.35) {
    awaySignals.push(awayVsHomeHighLine);
    awayPaths.push("AWAY_TRANSITION_ATTACK_VS_HOME_HIGH_LINE");
  }
  const homeVsAwayHighLine = clamp(home.transitionThreat) * clamp(away.highLineVulnerability);
  if (homeVsAwayHighLine >= 0.35) {
    homeSignals.push(homeVsAwayHighLine);
    homePaths.push("HOME_TRANSITION_ATTACK_VS_AWAY_HIGH_LINE");
  }

  const awayPressResistance = clamp(away.pressResistance) * clamp(home.pressingVulnerability);
  if (awayPressResistance >= 0.35) {
    awaySignals.push(awayPressResistance);
    awayPaths.push("AWAY_PRESS_RESISTANCE_VS_HOME_PRESS");
  }
  const homePressResistance = clamp(home.pressResistance) * clamp(away.pressingVulnerability);
  if (homePressResistance >= 0.35) {
    homeSignals.push(homePressResistance);
    homePaths.push("HOME_PRESS_RESISTANCE_VS_AWAY_PRESS");
  }

  const awayWide = clamp(away.wideAttackThreat) * clamp(home.wideDefenceVulnerability);
  if (awayWide >= 0.35) {
    awaySignals.push(awayWide);
    awayPaths.push("AWAY_WIDE_ATTACK_VS_HOME_WIDE_DEFENCE");
  }
  const homeWide = clamp(home.wideAttackThreat) * clamp(away.wideDefenceVulnerability);
  if (homeWide >= 0.35) {
    homeSignals.push(homeWide);
    homePaths.push("HOME_WIDE_ATTACK_VS_AWAY_WIDE_DEFENCE");
  }

  const awaySetPiece = clamp(away.setPieceAttackThreat) * clamp(home.setPieceDefenceVulnerability);
  if (awaySetPiece >= 0.35) {
    awaySignals.push(awaySetPiece);
    awayPaths.push("AWAY_SET_PIECE_VS_HOME_SET_PIECE_DEFENCE");
  }
  const homeSetPiece = clamp(home.setPieceAttackThreat) * clamp(away.setPieceDefenceVulnerability);
  if (homeSetPiece >= 0.35) {
    homeSignals.push(homeSetPiece);
    homePaths.push("HOME_SET_PIECE_VS_AWAY_SET_PIECE_DEFENCE");
  }

  if (home.lowBlockPenetration < 0.4 && away.defensiveBlock === "low") {
    awaySignals.push(0.55);
    awayPaths.push("AWAY_LOW_BLOCK_CAN_SUPPRESS_HOME_ATTACK");
    vulnerabilities.push("HOME_LOW_BLOCK_PENETRATION_LIMITED");
  }
  if (away.lowBlockPenetration < 0.4 && home.defensiveBlock === "low") {
    homeSignals.push(0.55);
    homePaths.push("HOME_LOW_BLOCK_CAN_SUPPRESS_AWAY_ATTACK");
  }

  const homeAverage = homeSignals.length ? homeSignals.reduce((sum, value) => sum + value, 0) / homeSignals.length : null;
  const awayAverage = awaySignals.length ? awaySignals.reduce((sum, value) => sum + value, 0) / awaySignals.length : null;
  const drawEquilibrium = homeAverage === null || awayAverage === null
    ? null
    : Math.max(0, 1 - Math.abs(homeAverage - awayAverage)) * Math.min(homeAverage, awayAverage);

  if (home.defensiveLineHeight >= 0.7 && home.transitionThreat < 0.4) {
    vulnerabilities.push("HOME_HIGH_LINE_WITH_LIMITED_TRANSITION_PROTECTION");
  }
  if (away.defensiveLineHeight >= 0.7 && away.transitionThreat < 0.4) {
    vulnerabilities.push("AWAY_HIGH_LINE_WITH_LIMITED_TRANSITION_PROTECTION");
  }

  const evidenceIds = [...new Set([...home.evidenceIds, ...away.evidenceIds])];
  const limitations = evidenceIds.length ? [] : ["TACTICAL_PROFILE_HAS_NO_PROVENANCE"];
  return Object.freeze({
    homeTacticalAdvantage: homeAverage,
    awayTacticalAdvantage: awayAverage,
    drawEquilibrium,
    awayWinningPathways: Object.freeze(awayPaths),
    homeWinningPathways: Object.freeze(homePaths),
    vulnerabilities: Object.freeze(vulnerabilities),
    evidenceIds: Object.freeze(evidenceIds),
    limitations: Object.freeze(limitations),
  });
}
