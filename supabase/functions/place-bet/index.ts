// Internal real-money wagering has been retired from the Betwise customer product.
// Historical bet_slips, match_bets, wallet, transaction and ledger rows are kept
// for settlement, reconciliation, audit and retention obligations. This endpoint
// intentionally performs no writes and cannot place a new wager.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  return new Response(JSON.stringify({
    error: "INTERNAL_WAGERING_RETIRED",
    message: "Betwise no longer places internal wagers. Saved prediction drafts are separate from externally placed wagers.",
  }), {
    status: 410,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
