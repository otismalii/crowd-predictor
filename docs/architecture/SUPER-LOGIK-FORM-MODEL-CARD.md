# Super Logik Form Model — Model Card

**Model key:** `sl_form_poisson`  
**Version:** `1.0.0`  
**Status:** Initial transparent baseline; not a trained or bookmaker-calibrated model.

## Intended use

Generate a transparent reference probability distribution for upcoming football fixtures when sufficient completed-match history exists. The output is informational and must not be represented as a guaranteed result or as a bookmaker recommendation.

## Inputs

- Canonical upcoming fixture and its home/away team IDs.
- Up to the latest 10 completed canonical fixtures for each team.
- Historical full-time home and away scores.
- Fixture identity and kickoff timestamp.

A prediction is skipped when either team has fewer than five completed historical matches with valid scores.

## Method

1. Calculate each team's average goals scored and conceded over the available recent sample.
2. Calculate the pooled average goals per team from the de-duplicated union of both samples.
3. Estimate expected home and away goals using the team's scoring average and opponent's conceded average relative to the pooled baseline.
4. Clamp each expected-goals parameter to 0.2–3.5 to limit unstable tails.
5. Apply independent Poisson distributions over a 0–8 goal grid.
6. Derive 1X2, over/under 2.5 and both-teams-to-score probabilities from the joint score grid.
7. Normalize derived probabilities against the truncated score-grid mass.

## Provenance

Each model run stores:
- Exact fixture identity and kickoff.
- The historical result rows used.
- Model key and version.
- Model parameters and expected-goals estimates.
- Source manifest and data-quality sample counts.
- SHA-256 hash of the input snapshot.
- Published prediction records linked to the evidence snapshot.

Published records are append-only from client roles. A later run with changed inputs creates a new evidence snapshot and new prediction records.

## Limitations

- This baseline does not adjust for injuries, lineups, tactical changes, rest, travel, weather, competition strength, home advantage, market movement or xG.
- Team samples are small and may mix competitions and venues.
- Independent Poisson assumptions are simplistic.
- The 0–8 score grid truncates the distribution and is normalized over the retained mass.
- No historical backtest or calibration study is claimed by this implementation.
- Brier score and log loss remain unavailable until verified outcomes are recorded and scored.

## Publication and safety

- Only upcoming fixtures are eligible.
- Insufficient history results in a skipped prediction, not a fallback guess.
- No random confidence scores, synthetic fixtures, hard-coded ROI or fabricated performance figures.
- Predictions are separate from saved slips and from any user-reported external wager.
- The function is JWT-protected and requires an authenticated admin role.
- The function must be deployed only after the accompanying migrations are applied and the Edge Function secrets are verified.

## Next model-quality gates

1. Historical backtest across multiple seasons and competitions.
2. Reliability diagrams and calibration by market and probability band.
3. Compare Brier score and log loss to simple baselines and market-implied probabilities.
4. Establish minimum sample and freshness thresholds.
5. Add source quality and competition-strength adjustments only with evidence.
6. Promote model versions through explicit review; never overwrite historical predictions.
