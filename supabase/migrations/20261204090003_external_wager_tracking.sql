-- User-reported external wagers are records only; Betwise never submits or settles them.
CREATE TABLE IF NOT EXISTS public.external_wager_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  bookmaker_name text NOT NULL CHECK (length(trim(bookmaker_name)) BETWEEN 2 AND 80),
  stake numeric NOT NULL CHECK (stake > 0),
  combined_odds numeric NOT NULL CHECK (combined_odds > 1),
  currency text NOT NULL DEFAULT 'KES',
  slip_snapshot jsonb NOT NULL CHECK (jsonb_typeof(slip_snapshot) = 'array'),
  placed_at timestamptz NOT NULL,
  external_reference text,
  user_reported_result text NOT NULL DEFAULT 'open' CHECK (user_reported_result IN ('open','won','lost','void')),
  reported_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS external_wager_records_user_placed_idx
  ON public.external_wager_records (user_id, placed_at DESC);

ALTER TABLE public.external_wager_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own external wager records" ON public.external_wager_records;
CREATE POLICY "Users read own external wager records"
  ON public.external_wager_records FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users create own external wager records" ON public.external_wager_records;
CREATE POLICY "Users create own external wager records"
  ON public.external_wager_records FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own external wager outcome report" ON public.external_wager_records;
CREATE POLICY "Users update own external wager outcome report"
  ON public.external_wager_records FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON public.external_wager_records FROM anon, authenticated;
GRANT SELECT, INSERT ON public.external_wager_records TO authenticated;
GRANT UPDATE (user_reported_result, reported_at) ON public.external_wager_records TO authenticated;
GRANT ALL ON public.external_wager_records TO service_role;
