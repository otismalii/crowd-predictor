-- Prevent duplicate publication when an admin retries or concurrent jobs overlap.
CREATE UNIQUE INDEX IF NOT EXISTS super_logik_prediction_input_market_uidx
  ON public.super_logik_predictions (fixture_id, market_key, model_id, evidence_snapshot_id);
