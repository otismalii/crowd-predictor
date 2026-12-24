# SUPER LOGIK ADVERSARIAL ENGINE (SLAE)

**Architecture version:** 1.1.0  
**Status:** Independent research core expanded; live ingestion, persistence, API deployment and predictive calibration remain unimplemented.  
**Repository:** `otismalii/crowd-predictor`

## Mandate

Independently investigate football draw traps, major away upsets and weaknesses in conventional predictions. SLAE constructs evidence-backed arguments from league-specific, team, player, tactical and head-to-head information. It does not mechanically invert LOGIK v8.5.

## Trust and isolation boundaries

| System | Owns | Must not |
|---|---|---|
| LOGIK v8.5 | Primary match and market research | Read SLAE internal research state |
| SLAE | Independent inputs, models, evidence, reports and validation | Read/write LOGIK data or configuration |
| SUPER LOGIK | Final adjudication and user-facing decisions | Modify SLAE historical reports |

SLAE is a separate service and data plane. Sharing the same repository is source-code co-location only; it is not permission to share runtime credentials, databases, model state or private inputs. Production persistence must use a separately provisioned database and credentials. The existing Betwise/Supabase project is excluded.

The only approved cross-system capability is SUPER LOGIK retrieving published reports through the read-only `PublishedReportReader` interface. There is no write-back path, shared mutable state, parameter transfer or direct LOGIK v8.5 integration.

## Research architecture

1. **League Intelligence Engine (LIE):** competition/season scoring environment, draw rate, home advantage, away-win environment and league style context.
2. **Team Performance Intelligence (TPI):** venue-specific home/away performance, xG, goals, big chances, clean sheets, transition shots, set-piece xG, opponent strength and recent form.
3. **Player Intelligence Engine (PIE):** role-adjusted per-90 metrics normalized against competition/season/role-specific p10/p50/p90 player distributions, minutes, expected minutes, availability, and position-specific contribution profiles.
4. **Tactical Matchup Intelligence (TMI):** strength-versus-weakness interactions, including away transition versus home high line, press resistance versus pressing vulnerability, wide attack versus wide defence, set pieces versus set-piece defence, and low-block penetration.
5. **Head-to-Head Intelligence (H2HI):** pre-kickoff meetings only, recency decay, competition relevance, manager continuity and core-squad continuity.
6. **Match Pathway Reasoner (MPR):** separate draw threat, away-upset threat and home-favourite fragility indices; publishes explicit supporting arguments and evidence IDs.
7. **DTI / MUI / ALA:** existing probability-based draw/upset detectors and adversarial loophole checks remain independent screens. The new football research indices are supporting evidence, not replacement probabilities.

## Evidence hierarchy and temporal rules

- Competition- and season-matched league data.
- Team home/away splits from the same competition and season.
- Player performance for the actual competition, season, role and minutes sample.
- Tactical observations tied to the expected team structure and available personnel.
- H2H discounted for recency, competition and personnel/manager continuity.
- Context and market evidence used as separate explanatory inputs.

Every metric carries sample size and evidence IDs. Source metadata carries source identity, URL, observation timestamp, data-through timestamp and confidence. Future-dated or invalid sources fail closed. Team/league competition or season mismatches make the research unresolved. H2H meetings after kickoff are excluded.

## Score semantics

The research indices are 0–100 heuristic screening scores. They are **not probabilities**, do not imply a calibrated chance of a result and must not be used as standalone betting probabilities. Their component ranges and thresholds require league-stratified, chronological out-of-sample calibration. Missing data is not imputed as a neutral performance.

## Report contract

The report schema retains the original contract and adds optional `match_research`, containing:
- fixture, competition and season identity;
- draw-threat, away-upset-threat, home-favourite-fragility and evidence-quality indices;
- explicit evidence arguments with direction, strength and evidence references;
- missing-evidence and limitation lists; and
- research status.

The report validator checks fixture identity, temporal ordering and that every argument references evidence in the enclosing report. SUPER LOGIK can retrieve reports through the read-only interface only.

## Validation gates

1. Contract and provenance tests.
2. League/season/venue matching tests.
3. Player role, per-90, minutes and availability tests.
4. Tactical interaction and counter-pathway tests.
5. H2H temporal leakage, recency and continuity tests.
6. Chronological league-stratified train/validation/test datasets.
7. Brier score, log loss, reliability, draw/away-upset precision/recall, false-alarm rate and alert coverage for calibrated probability models.
8. Isolation checks for credentials, databases, mutable state and write paths.
9. Independent data-provider licensing, freshness, API authentication, append-only persistence and monitoring before production deployment.

No model is described as calibrated, profitable or production-ready until the relevant out-of-sample validation gates pass.
