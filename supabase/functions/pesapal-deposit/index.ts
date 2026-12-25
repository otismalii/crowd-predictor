// New wallet deposits are retired from the Betwise customer product.
// Existing pending deposits continue through pesapal-callback and pesapal-status
// so already-initiated payments can still be verified and reconciled.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve((req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  return new Response(JSON.stringify({
    error: "DEPOSITS_RETIRED",
    message: "New wallet deposits are no longer supported by Betwise. Existing pending payments remain available for provider verification and reconciliation.",
  }), {
    status: 410,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
