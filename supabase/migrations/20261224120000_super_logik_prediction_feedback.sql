-- Append-only, user-attributed feedback about a published prediction.
-- This records product feedback separately; it never mutates prediction, model or outcome rows.

CREATE TABLE IF NOT EXISTS public.super_logik_prediction_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES public.super_logik_predictions(id) ON DELETE RESTRICT,
  model_id uuid NOT NULL REFERENCES public.super_logik_models(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  feedback_type text NOT NULL CHECK (feedback_type IN ('useful', 'not_useful', 'report_problem')),
  reason text CHECK (
    reason IS NULL OR reason IN (
      'outdated_data',
      'wrong_fixture',
      'missing_evidence',
      'unclear_explanation',
      'incorrect_source',
      'other'
    )
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (feedback_type <> 'report_problem' OR reason IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS super_logik_prediction_feedback_prediction_idx
  ON public.super_logik_prediction_feedback (prediction_id, created_at DESC);

ALTER TABLE public.super_logik_prediction_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can submit feedback for published predictions"
  ON public.super_logik_prediction_feedback;

CREATE POLICY "Authenticated users can submit feedback for published predictions"
  ON public.super_logik_prediction_feedback
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.super_logik_predictions p
      WHERE p.id = super_logik_prediction_feedback.prediction_id
        AND p.model_id = super_logik_prediction_feedback.model_id
        AND p.status = 'published'
        AND p.published_at IS NOT NULL
        AND p.published_at <= now()
    )
  );

REVOKE ALL ON public.super_logik_prediction_feedback FROM anon, authenticated;
GRANT INSERT ON public.super_logik_prediction_feedback TO authenticated;
GRANT ALL ON public.super_logik_prediction_feedback TO service_role;
