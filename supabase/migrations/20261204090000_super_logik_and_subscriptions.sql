-- Super Logik canonical prediction records + unified subscription foundation.
-- This migration defines storage contracts only. It does not generate predictions,
-- collect payments, grant paid access, or alter legacy betting/ledger records.

CREATE TABLE IF NOT EXISTS public.super_logik_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_key text NOT NULL,
  version text NOT NULL,
  display_name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'registered' CHECK (status IN ('registered','active','retired')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (model_key, version)
);

CREATE TABLE IF NOT EXISTS public.super_logik_evidence_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id uuid NOT NULL REFERENCES public.platform_matches(id) ON DELETE RESTRICT,
  source_manifest jsonb NOT NULL DEFAULT '[]'::jsonb,
  input_snapshot jsonb NOT NULL,
  data_quality jsonb NOT NULL DEFAULT '{}'::jsonb,
  captured_at timestamptz NOT NULL DEFAULT now(),
  content_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (content_hash)
);

CREATE TABLE IF NOT EXISTS public.super_logik_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id uuid NOT NULL REFERENCES public.platform_matches(id) ON DELETE RESTRICT,
  market_key text NOT NULL,
  model_id uuid NOT NULL REFERENCES public.super_logik_models(id) ON DELETE RESTRICT,
  evidence_snapshot_id uuid NOT NULL REFERENCES public.super_logik_evidence_snapshots(id) ON DELETE RESTRICT,
  probabilities jsonb NOT NULL,
  rationale jsonb NOT NULL DEFAULT '{}'::jsonb,
  uncertainty jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','withdrawn','void')),
  generated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(probabilities) = 'object'),
  CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS super_logik_predictions_fixture_idx
  ON public.super_logik_predictions (fixture_id, market_key, published_at DESC)
  WHERE status = 'published';
CREATE INDEX IF NOT EXISTS super_logik_predictions_model_idx
  ON public.super_logik_predictions (model_id, generated_at DESC);

CREATE TABLE IF NOT EXISTS public.super_logik_prediction_outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id uuid NOT NULL REFERENCES public.super_logik_predictions(id) ON DELETE RESTRICT,
  outcome_key text NOT NULL,
  actual_result jsonb NOT NULL,
  verification_source jsonb NOT NULL DEFAULT '{}'::jsonb,
  resolved_at timestamptz NOT NULL,
  brier_score numeric,
  log_loss numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (prediction_id),
  CHECK (brier_score IS NULL OR brier_score >= 0),
  CHECK (log_loss IS NULL OR log_loss >= 0)
);

ALTER TABLE public.super_logik_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.super_logik_evidence_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.super_logik_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.super_logik_prediction_outcomes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published Super Logik models are readable" ON public.super_logik_models;
CREATE POLICY "Published Super Logik models are readable"
  ON public.super_logik_models FOR SELECT TO anon, authenticated
  USING (status IN ('active','retired'));

DROP POLICY IF EXISTS "Evidence snapshots are not publicly readable" ON public.super_logik_evidence_snapshots;
-- Evidence payloads may contain licensed or sensitive source data; service role only.

DROP POLICY IF EXISTS "Published predictions are readable" ON public.super_logik_predictions;
CREATE POLICY "Published predictions are readable"
  ON public.super_logik_predictions FOR SELECT TO anon, authenticated
  USING (status = 'published' AND published_at IS NOT NULL AND published_at <= now());

DROP POLICY IF EXISTS "Resolved prediction outcomes are readable" ON public.super_logik_prediction_outcomes;
CREATE POLICY "Resolved prediction outcomes are readable"
  ON public.super_logik_prediction_outcomes FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.super_logik_predictions p
    WHERE p.id = prediction_id AND p.status = 'published'
  ));

REVOKE ALL ON public.super_logik_models FROM anon, authenticated;
GRANT SELECT ON public.super_logik_models TO anon, authenticated;
REVOKE ALL ON public.super_logik_evidence_snapshots FROM anon, authenticated;
REVOKE ALL ON public.super_logik_predictions FROM anon, authenticated;
GRANT SELECT ON public.super_logik_predictions TO anon, authenticated;
REVOKE ALL ON public.super_logik_prediction_outcomes FROM anon, authenticated;
GRANT SELECT ON public.super_logik_prediction_outcomes TO anon, authenticated;
GRANT ALL ON public.super_logik_models, public.super_logik_evidence_snapshots,
  public.super_logik_predictions, public.super_logik_prediction_outcomes TO service_role;

-- Subscription catalogue and user contract. Payment verification is deliberately
-- separate: only trusted server-side payment processing may write subscription state.
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_key text NOT NULL UNIQUE,
  display_name text NOT NULL,
  description text,
  amount numeric CHECK (amount IS NULL OR amount >= 0),
  currency text NOT NULL DEFAULT 'KES',
  billing_interval text NOT NULL DEFAULT 'none' CHECK (billing_interval IN ('none','day','month','year')),
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  plan_id uuid NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
  status text NOT NULL CHECK (status IN ('trialing','active','past_due','grace_period','cancelled','suspended','expired','refunded')),
  starts_at timestamptz NOT NULL,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  provider text,
  provider_customer_ref text,
  provider_subscription_ref text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_subscriptions_user_period_idx
  ON public.user_subscriptions (user_id, current_period_end DESC);

CREATE TABLE IF NOT EXISTS public.subscription_payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_subscription_id uuid REFERENCES public.user_subscriptions(id) ON DELETE RESTRICT,
  provider text NOT NULL,
  provider_event_id text NOT NULL,
  event_type text NOT NULL,
  amount numeric,
  currency text NOT NULL DEFAULT 'KES',
  verified_at timestamptz,
  payload_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_event_id)
);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payment_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public active subscription plans are readable" ON public.subscription_plans;
CREATE POLICY "Public active subscription plans are readable"
  ON public.subscription_plans FOR SELECT TO anon, authenticated
  USING (is_public = true AND is_active = true);

DROP POLICY IF EXISTS "Users can read own subscriptions" ON public.user_subscriptions;
CREATE POLICY "Users can read own subscriptions"
  ON public.user_subscriptions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

REVOKE ALL ON public.subscription_plans FROM anon, authenticated;
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
REVOKE ALL ON public.user_subscriptions FROM anon, authenticated;
GRANT SELECT ON public.user_subscriptions TO authenticated;
REVOKE ALL ON public.subscription_payment_events FROM anon, authenticated;
GRANT ALL ON public.subscription_plans, public.user_subscriptions,
  public.subscription_payment_events TO service_role;

-- Keep update authority server-side. No client-side subscription or payment writes.
