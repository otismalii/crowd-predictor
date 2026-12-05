-- Keep the existing telemetry view shape, but remove source access to the
-- hidden crash point and seed. The live game already serves public state from
-- its server endpoint; this database view is used only by the admin console.
CREATE OR REPLACE VIEW public.v_crash_rounds_public
WITH (security_invoker = true) AS
SELECT
  id, round_no, game_key, status, seed_hash, betting_ends_at, started_at, crashed_at,
  created_at,
  NULL::numeric AS crash_point,
  NULL::text AS server_seed,
  total_staked, total_paid,
  settled_at
FROM public.crash_rounds;

REVOKE SELECT ON public.v_crash_rounds_public FROM anon;
GRANT SELECT ON public.v_crash_rounds_public TO authenticated;
REVOKE SELECT ON public.crash_rounds FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, round_no, game_key, status, seed_hash, betting_ends_at, started_at, crashed_at, created_at, total_staked, total_paid, settled_at)
  ON public.crash_rounds TO authenticated;
DROP POLICY IF EXISTS "Admins can read crash rounds telemetry" ON public.crash_rounds;
CREATE POLICY "Admins can read crash rounds telemetry"
  ON public.crash_rounds FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::public.app_role[]));

-- Keep super-admin-only write access while removing the former FOR ALL policy's
-- overlapping SELECT permission; the separate admin read policy covers reads.
DROP POLICY IF EXISTS "feature_flags super admin write" ON public.feature_flags;
DROP POLICY IF EXISTS "Super admins can insert feature flags" ON public.feature_flags;
DROP POLICY IF EXISTS "Super admins can update feature flags" ON public.feature_flags;
DROP POLICY IF EXISTS "Super admins can delete feature flags" ON public.feature_flags;
CREATE POLICY "Super admins can insert feature flags"
  ON public.feature_flags FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));
CREATE POLICY "Super admins can update feature flags"
  ON public.feature_flags FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'::public.app_role));
CREATE POLICY "Super admins can delete feature flags"
  ON public.feature_flags FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'::public.app_role));