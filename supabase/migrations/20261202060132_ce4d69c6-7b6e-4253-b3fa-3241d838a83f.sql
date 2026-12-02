CREATE TABLE public.intelligence_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan_key text NOT NULL,
  price_kes numeric NOT NULL,
  starts_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  idempotency_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key)
);
GRANT SELECT ON public.intelligence_subscriptions TO authenticated;
GRANT ALL ON public.intelligence_subscriptions TO service_role;
ALTER TABLE public.intelligence_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own Intelligence subscriptions" ON public.intelligence_subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE INDEX intelligence_subscriptions_user_expiry_idx ON public.intelligence_subscriptions (user_id, expires_at DESC);
CREATE TRIGGER set_intelligence_subscriptions_updated_at BEFORE UPDATE ON public.intelligence_subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.fn_purchase_intelligence_pro(p_plan_key text, p_idempotency_key text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_price numeric;
  v_duration interval;
  v_existing public.intelligence_subscriptions%ROWTYPE;
  v_previous_expiry timestamptz;
  v_starts_at timestamptz;
  v_expires_at timestamptz;
  v_purchase_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED'; END IF;
  IF p_idempotency_key IS NULL OR length(p_idempotency_key) < 8 OR length(p_idempotency_key) > 120 THEN
    RAISE EXCEPTION 'INVALID_IDEMPOTENCY_KEY';
  END IF;

  IF p_plan_key = 'day' THEN
    v_price := 49;
    v_duration := interval '1 day';
  ELSIF p_plan_key = 'month' THEN
    v_price := 199;
    v_duration := interval '30 days';
  ELSE
    RAISE EXCEPTION 'INVALID_PLAN';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text || ':' || p_idempotency_key, 0));
  SELECT * INTO v_existing
  FROM public.intelligence_subscriptions
  WHERE user_id = v_user_id AND idempotency_key = p_idempotency_key;
  IF FOUND THEN
    RETURN jsonb_build_object('replayed', true, 'subscription_id', v_existing.id, 'plan_key', v_existing.plan_key, 'expires_at', v_existing.expires_at);
  END IF;

  SELECT max(expires_at) INTO v_previous_expiry
  FROM public.intelligence_subscriptions
  WHERE user_id = v_user_id AND expires_at > now();
  v_starts_at := greatest(COALESCE(v_previous_expiry, now()), now());
  v_expires_at := v_starts_at + v_duration;

  INSERT INTO public.intelligence_subscriptions (user_id, plan_key, price_kes, starts_at, expires_at, idempotency_key)
  VALUES (v_user_id, p_plan_key, v_price, v_starts_at, v_expires_at, p_idempotency_key)
  RETURNING id INTO v_purchase_id;

  PERFORM public.fn_post_double_entry(
    v_user_id,
    NULL,
    'user_funds'::public.treasury_bucket,
    'platform_revenue'::public.treasury_bucket,
    v_price,
    'intelligence_subscription',
    'Intelligence Pro ' || p_plan_key || ' pass',
    v_purchase_id,
    NULL,
    'intelligence-subscription:' || p_idempotency_key
  );

  RETURN jsonb_build_object('replayed', false, 'subscription_id', v_purchase_id, 'plan_key', p_plan_key, 'price_kes', v_price, 'starts_at', v_starts_at, 'expires_at', v_expires_at);
END;
$function$;
REVOKE ALL ON FUNCTION public.fn_purchase_intelligence_pro(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_purchase_intelligence_pro(text, text) TO authenticated;