import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") || "https://betwiseke.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const poisson = (lambda: number, k: number) => {
  let factorial = 1;
  for (let i = 2; i <= k; i++) factorial *= i;
  return Math.exp(-lambda) * Math.pow(lambda, k) / factorial;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "SERVER_CONFIGURATION_ERROR" }, 500);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "AUTH_REQUIRED" }, 401);

  const authClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: authData, error: authError } = await authClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "INVALID_SESSION" }, 401);

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: isAdmin, error: roleError } = await admin.rpc("has_role", { _user_id: authData.user.id, _role: "admin" });
  if (roleError || isAdmin !== true) return json({ error: "FORBIDDEN" }, 403);

  let fixtureIds: string[] = [];
  try {
    const body = await req.json();
    fixtureIds = Array.isArray(body.fixture_ids) ? body.fixture_ids.filter((id: unknown) => typeof id === "string").slice(0, 20) : [];
  } catch {
    return json({ error: "INVALID_JSON" }, 400);
  }
  if (!fixtureIds.length) return json({ error: "FIXTURE_IDS_REQUIRED" }, 400);

  const { data: model, error: modelError } = await admin.from("super_logik_models")
    .upsert({ model_key: "sl_form_poisson", version: "1.0.0", display_name: "Super Logik Form Model", description: "Transparent Poisson baseline using recent completed fixture results; not a trained or bookmaker-calibrated model.", status: "active", metadata: { method: "team recent goals scored/conceded", max_history_matches: 10, min_history_matches: 5 } }, { onConflict: "model_key,version" })
    .select("id").single();
  if (modelError || !model) return json({ error: "MODEL_REGISTRY_FAILED", detail: modelError?.message }, 500);

  const results: Array<Record<string, unknown>> = [];
  for (const fixtureId of fixtureIds) {
    const { data: fixture, error: fixtureError } = await admin.from("platform_matches")
      .select("id,kickoff_at,status,home_team_id,away_team_id,home_score,away_score")
      .eq("id", fixtureId).maybeSingle();
    if (fixtureError || !fixture) { results.push({ fixture_id: fixtureId, status: "skipped", reason: "FIXTURE_NOT_FOUND" }); continue; }
    if (fixture.status !== "upcoming" || new Date(fixture.kickoff_at).getTime() <= Date.now()) {
      results.push({ fixture_id: fixtureId, status: "skipped", reason: "FIXTURE_NOT_UPCOMING" }); continue;
    }

    const getForm = async (teamId: string) => {
      const { data, error } = await admin.from("platform_matches")
        .select("id,home_team_id,away_team_id,home_score,away_score,kickoff_at")
        .eq("status", "finished")
        .or("home_team_id.eq." + teamId + ",away_team_id.eq." + teamId)
        .order("kickoff_at", { ascending: false }).limit(10);
      if (error) throw error;
      return (data || []).filter((row) => row.home_score !== null && row.away_score !== null);
    };

    try {
      const [homeForm, awayForm] = await Promise.all([getForm(fixture.home_team_id), getForm(fixture.away_team_id)]);
      if (homeForm.length < 5 || awayForm.length < 5) {
        results.push({ fixture_id: fixtureId, status: "skipped", reason: "INSUFFICIENT_HISTORY", home_sample: homeForm.length, away_sample: awayForm.length });
        continue;
      }

      const all = new Map([...homeForm, ...awayForm].map((row) => [row.id, row]));
      const allMatches = Array.from(all.values());
      const leagueGoalsPerTeam = allMatches.reduce((sum, row) => sum + Number(row.home_score) + Number(row.away_score), 0) / (2 * allMatches.length);
      const teamStats = (rows: typeof homeForm, teamId: string) => {
        const scored = rows.reduce((sum, row) => sum + (row.home_team_id === teamId ? Number(row.home_score) : Number(row.away_score)), 0) / rows.length;
        const conceded = rows.reduce((sum, row) => sum + (row.home_team_id === teamId ? Number(row.away_score) : Number(row.home_score)), 0) / rows.length;
        return { scored, conceded };
      };
      const homeStats = teamStats(homeForm, fixture.home_team_id);
      const awayStats = teamStats(awayForm, fixture.away_team_id);
      const baseline = Math.max(0.2, leagueGoalsPerTeam);
      const lambdaHome = clamp(homeStats.scored * awayStats.conceded / baseline, 0.2, 3.5);
      const lambdaAway = clamp(awayStats.scored * homeStats.conceded / baseline, 0.2, 3.5);

      const scores = Array.from({ length: 9 }, (_, home) => Array.from({ length: 9 }, (_, away) => ({ home, away, probability: poisson(lambdaHome, home) * poisson(lambdaAway, away) }))).flat();
      const mass = scores.reduce((sum, score) => sum + score.probability, 0);
      const homeWin = scores.filter((score) => score.home > score.away).reduce((sum, score) => sum + score.probability, 0) / mass;
      const draw = scores.filter((score) => score.home === score.away).reduce((sum, score) => sum + score.probability, 0) / mass;
      const awayWin = scores.filter((score) => score.home < score.away).reduce((sum, score) => sum + score.probability, 0) / mass;
      const over25 = scores.filter((score) => score.home + score.away >= 3).reduce((sum, score) => sum + score.probability, 0) / mass;
      const bttsYes = scores.filter((score) => score.home > 0 && score.away > 0).reduce((sum, score) => sum + score.probability, 0) / mass;

      const inputSnapshot = { fixture: { id: fixture.id, kickoff_at: fixture.kickoff_at, home_team_id: fixture.home_team_id, away_team_id: fixture.away_team_id }, model: "sl_form_poisson@1.0.0", parameters: { max_history_matches: 10, min_history_matches: 5, score_grid: "0..8", lambda_home: lambdaHome, lambda_away: lambdaAway }, home_history: homeForm, away_history: awayForm };
      const contentHash = await sha256(JSON.stringify(inputSnapshot));
      const { data: evidence, error: evidenceError } = await admin.from("super_logik_evidence_snapshots")
        .upsert({ fixture_id: fixture.id, source_manifest: [{ source: "platform_matches", role: "canonical_fixture_and_results" }], input_snapshot: inputSnapshot, data_quality: { home_sample: homeForm.length, away_sample: awayForm.length, min_sample_met: true, model_type: "transparent_baseline_not_calibrated" }, content_hash: contentHash }, { onConflict: "content_hash" })
        .select("id").single();
      if (evidenceError || !evidence) throw evidenceError || new Error("EVIDENCE_WRITE_FAILED");

      const markets = [
        { market_key: "1x2", probabilities: { home: homeWin, draw, away: awayWin } },
        { market_key: "over_under_2_5", probabilities: { over: over25, under: 1 - over25 } },
        { market_key: "btts", probabilities: { yes: bttsYes, no: 1 - bttsYes } },
      ];
      let published = 0;
      for (const market of markets) {
        const { data: existing } = await admin.from("super_logik_predictions").select("id")
          .eq("fixture_id", fixture.id).eq("market_key", market.market_key)
          .eq("model_id", model.id).eq("evidence_snapshot_id", evidence.id).maybeSingle();
        if (existing) continue;
        const { error: insertError } = await admin.from("super_logik_predictions").insert({
          fixture_id: fixture.id, market_key: market.market_key, model_id: model.id,
          evidence_snapshot_id: evidence.id, probabilities: market.probabilities,
          rationale: { method: "independent Poisson score grid", expected_goals: { home: lambdaHome, away: lambdaAway } },
          uncertainty: { history_matches: { home: homeForm.length, away: awayForm.length }, calibration: "not_yet_established" },
          status: "published", published_at: new Date().toISOString(),
        });
        if (insertError) throw insertError;
        published++;
      }
      results.push({ fixture_id: fixture.id, status: "published", predictions_created: published, model_version: "1.0.0", sample: { home: homeForm.length, away: awayForm.length } });
    } catch (error) {
      results.push({ fixture_id: fixtureId, status: "failed", reason: error instanceof Error ? error.message : "PREDICTION_FAILED" });
    }
  }

  return json({ model: "sl_form_poisson@1.0.0", results });
});
