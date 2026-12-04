import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") || "https://betwiseke.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "SERVER_CONFIGURATION_ERROR" }, 500);
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "AUTH_REQUIRED" }, 401);
  const auth = createClient(url, anon, { global: { headers: { Authorization: authorization } } });
  const { data: authData, error: authError } = await auth.auth.getUser();
  if (authError || !authData.user) return json({ error: "INVALID_SESSION" }, 401);
  const admin = createClient(url, service, { auth: { persistSession: false } });
  const { data: isAdmin, error: roleError } = await admin.rpc("has_role", { _user_id: authData.user.id, _role: "admin" });
  if (roleError || isAdmin !== true) return json({ error: "FORBIDDEN" }, 403);

  let fixtureIds: string[] = [];
  try {
    const body = await req.json();
    fixtureIds = Array.isArray(body.fixture_ids) ? body.fixture_ids.filter((id: unknown) => typeof id === "string").slice(0, 100) : [];
  } catch { return json({ error: "INVALID_JSON" }, 400); }
  if (!fixtureIds.length) return json({ error: "FIXTURE_IDS_REQUIRED" }, 400);

  const results: Array<{ fixture_id: string; status: string; scored?: number; skipped?: number; reason?: string }> = [];
  for (const fixtureId of fixtureIds) {
    const { data: fixture, error: fixtureError } = await admin.from("platform_matches")
      .select("id,status,home_score,away_score").eq("id", fixtureId).maybeSingle();
    if (fixtureError || !fixture) { results.push({ fixture_id: fixtureId, status: "skipped", reason: "FIXTURE_NOT_FOUND" }); continue; }
    if (fixture.status !== "finished" || fixture.home_score === null || fixture.away_score === null) {
      results.push({ fixture_id: fixtureId, status: "skipped", reason: "OUTCOME_NOT_FINAL" }); continue;
    }
    const { data: predictions, error: predictionError } = await admin.from("super_logik_predictions")
      .select("id,market_key,probabilities").eq("fixture_id", fixtureId).eq("status", "published");
    if (predictionError) { results.push({ fixture_id: fixtureId, status: "failed", reason: predictionError.message }); continue; }
    let scored = 0;
    let skipped = 0;
    for (const prediction of predictions || []) {
      const { data: existing } = await admin.from("super_logik_prediction_outcomes")
        .select("id").eq("prediction_id", prediction.id).maybeSingle();
      if (existing) { skipped++; continue; }

      const home = Number(fixture.home_score);
      const away = Number(fixture.away_score);
      let outcomeKey: string | null = null;
      if (prediction.market_key === "1x2") outcomeKey = home > away ? "home" : home === away ? "draw" : "away";
      if (prediction.market_key === "over_under_2_5") outcomeKey = home + away >= 3 ? "over" : "under";
      if (prediction.market_key === "btts") outcomeKey = home > 0 && away > 0 ? "yes" : "no";
      if (!outcomeKey) { skipped++; continue; }

      const probabilities = prediction.probabilities as Record<string, unknown>;
      const keys = Object.keys(probabilities);
      if (!keys.length || !keys.every((key) => typeof probabilities[key] === "number")) { skipped++; continue; }
      const actualProbability = Number(probabilities[outcomeKey]);
      if (!Number.isFinite(actualProbability) || actualProbability < 0 || actualProbability > 1) { skipped++; continue; }
      const brier = keys.reduce((sum, key) => {
        const predicted = Number(probabilities[key]);
        const actual = key === outcomeKey ? 1 : 0;
        return sum + Math.pow(predicted - actual, 2);
      }, 0);
      const logLoss = -Math.log(Math.max(actualProbability, 1e-15));
      const { error: insertError } = await admin.from("super_logik_prediction_outcomes").insert({
        prediction_id: prediction.id,
        outcome_key: outcomeKey,
        actual_result: { home_score: home, away_score: away },
        verification_source: { table: "platform_matches", fixture_id: fixture.id, status: "finished" },
        resolved_at: new Date().toISOString(),
        brier_score: brier,
        log_loss: logLoss,
      });
      if (insertError) {
        if (insertError.code === "23505") skipped++;
        else { results.push({ fixture_id: fixtureId, status: "failed", reason: insertError.message }); break; }
      } else scored++;
    }
    if (!results.some((row) => row.fixture_id === fixtureId && row.status === "failed")) {
      results.push({ fixture_id: fixtureId, status: "scored", scored, skipped });
    }
  }
  return json({ results });
});
