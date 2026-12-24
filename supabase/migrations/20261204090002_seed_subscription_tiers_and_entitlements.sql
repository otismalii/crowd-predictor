-- Publish the free tier; keep paid catalogue entries disabled until prices/features
-- and a verified payment provider flow are approved.
INSERT INTO public.subscription_plans
  (plan_key, display_name, description, amount, currency, billing_interval, features, is_public, is_active)
VALUES
  ('free', 'Free', 'Core fixture discovery and public Super Logik predictions.', 0, 'KES', 'none', '{"public_predictions": true, "prediction_history": true}'::jsonb, true, true),
  ('pro_monthly', 'Pro Monthly', 'Paid intelligence tier. Pricing and entitlements pending approval.', NULL, 'KES', 'month', '{}'::jsonb, false, false),
  ('pro_yearly', 'Pro Yearly', 'Paid intelligence tier. Pricing and entitlements pending approval.', NULL, 'KES', 'year', '{}'::jsonb, false, false)
ON CONFLICT (plan_key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.fn_has_subscription_entitlement(p_feature text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(
    (
      SELECT (sp.features ->> p_feature) = 'true'
      FROM public.user_subscriptions us
      JOIN public.subscription_plans sp ON sp.id = us.plan_id
      WHERE us.user_id = auth.uid()
        AND us.status IN ('active','trialing','grace_period')
        AND (us.current_period_start IS NULL OR us.current_period_start <= now())
        AND (us.current_period_end IS NULL OR us.current_period_end > now())
        AND sp.is_active = true
      ORDER BY us.created_at DESC
      LIMIT 1
    ),
    (
      SELECT (features ->> p_feature) = 'true'
      FROM public.subscription_plans
      WHERE plan_key = 'free' AND is_active = true
      LIMIT 1
    ),
    false
  );
$$;
REVOKE ALL ON FUNCTION public.fn_has_subscription_entitlement(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_has_subscription_entitlement(text) TO authenticated;
