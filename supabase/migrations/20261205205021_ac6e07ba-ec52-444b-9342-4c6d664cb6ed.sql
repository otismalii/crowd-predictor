-- Follows are private to the account that created each follow.
DROP POLICY IF EXISTS "Anyone can view follows" ON public.follows;
CREATE POLICY "Users can read their own follows"
  ON public.follows FOR SELECT TO authenticated
  USING (auth.uid() = follower_id);
REVOKE SELECT ON public.follows FROM PUBLIC, anon;
GRANT SELECT ON public.follows TO authenticated;

-- User achievement records are private to their owner.
DROP POLICY IF EXISTS "User badges viewable by everyone" ON public.user_badges;
CREATE POLICY "Users can read their own badges"
  ON public.user_badges FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
REVOKE SELECT ON public.user_badges FROM PUBLIC, anon;
GRANT SELECT ON public.user_badges TO authenticated;

-- Raw crash rounds contain unrevealed seeds and crash points. Keep the existing
-- filtered public view readable, but execute it with the view owner's rights.
ALTER VIEW public.v_crash_rounds_public SET (security_invoker = false);
DROP POLICY IF EXISTS "Anyone can view crash rounds" ON public.crash_rounds;
REVOKE SELECT ON public.crash_rounds FROM PUBLIC, anon, authenticated;

-- Intelligence is available only while the signed-in user has an active pass.
DROP POLICY IF EXISTS "Anyone can read match intelligence" ON public.match_intelligence;
CREATE POLICY "Active subscribers can read match intelligence"
  ON public.match_intelligence FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.intelligence_subscriptions AS subscription
      WHERE subscription.user_id = auth.uid()
        AND subscription.expires_at > now()
    )
  );
REVOKE SELECT ON public.match_intelligence FROM PUBLIC, anon;
GRANT SELECT ON public.match_intelligence TO authenticated;

-- Feature flags are consumed by trusted platform services, not public clients.
DROP POLICY IF EXISTS "feature_flags public read" ON public.feature_flags;
CREATE POLICY "Admins can read feature flags"
  ON public.feature_flags FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::public.app_role[]));
REVOKE SELECT ON public.feature_flags FROM PUBLIC, anon;
GRANT SELECT ON public.feature_flags TO authenticated;

-- Application settings include payment and platform configuration; limit reads
-- to staff roles while preserving read-only access for regular admins.
DROP POLICY IF EXISTS "Authenticated can read settings" ON public.app_settings;
CREATE POLICY "Admins can read settings"
  ON public.app_settings FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::public.app_role[]));
REVOKE SELECT ON public.app_settings FROM PUBLIC, anon;
GRANT SELECT ON public.app_settings TO authenticated;