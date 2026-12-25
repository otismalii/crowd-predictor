-- Retire new internal wagering writes without deleting historical records.
-- Settlement, refunds, ledger reconciliation and read-only history remain intact.

REVOKE ALL ON FUNCTION public.fn_place_bet_slip(uuid, jsonb, numeric, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_place_bet_slip(uuid, jsonb, numeric, text, text)
  TO service_role;

-- Pop It / crash betting is retired. Keep service-role access for controlled
-- server maintenance, but remove all direct client execution of new-bet RPCs.
REVOKE ALL ON FUNCTION public.fn_crash_place_bet(uuid, uuid, numeric, numeric, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_crash_place_bet(uuid, uuid, numeric, numeric, text)
  TO service_role;

UPDATE public.casino_games
SET enabled = false, updated_at = now()
WHERE key = 'popit';

-- Intentionally no DELETE, TRUNCATE or DROP:
-- bet_slips, match_bets, wallets, transactions, ledger_entries,
-- crash_rounds, crash_bets and external_wager_records are retained.
