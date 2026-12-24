// Pop It (crash) round engine.
// The server owns the legacy round lifecycle, settlement and existing-balance cashout.
// New Pop It rounds and stakes are retired; clients may only read state or cash out an already-open legacy stake.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const GROWTH = 0.06; // used only to finish/cash out legacy rounds already in progress

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const multiplierAt = (startedAt: string) =>
  Math.max(1, Math.exp(GROWTH * Math.max(0, (Date.now() - new Date(startedAt).getTime()) / 1000)));

/** Advances and settles legacy rounds that already exist. Never creates a new round. */
async function tickEngine() {
  const { data: rounds } = await admin
    .from("crash_rounds")
    .select("*")
    .in("status", ["betting", "running", "crashed"])
    .order("round_no", { ascending: true });

  for (const round of rounds ?? []) {
    if (round.status === "betting" && new Date(round.betting_ends_at).getTime() <= Date.now()) {
      await admin
        .from("crash_rounds")
        .update({ status: "running", started_at: new Date().toISOString() })
        .eq("id", round.id)
        .eq("status", "betting");
      continue;
    }

    if (round.status === "running") {
      const crashPoint = Number(round.crash_point);
      const grownFor = (Math.log(crashPoint) / GROWTH) * 1000;
      const crashesAt = new Date(round.started_at!).getTime() + grownFor;
      if (Date.now() >= crashesAt) {
        await admin
          .from("crash_rounds")
          .update({ status: "crashed", crashed_at: new Date(crashesAt).toISOString() })
          .eq("id", round.id)
          .eq("status", "running");
        await admin.rpc("fn_crash_settle_round", { p_round_id: round.id });
      }
      continue;
    }

    if (round.status === "crashed") {
      await admin.rpc("fn_crash_settle_round", { p_round_id: round.id });
    }
  }

  const { data: live } = await admin
    .from("crash_rounds")
    .select("*")
    .in("status", ["betting", "running", "crashed"])
    .order("round_no", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (live) return live;
  return null;
}

/** Public shape — never leaks the seed or crash point of an unfinished round. */
function publicRound(round: any) {
  const finished = round.status === "crashed" || round.status === "settled";
  return {
    id: round.id,
    round_no: round.round_no,
    status: round.status,
    seed_hash: round.seed_hash,
    betting_ends_at: round.betting_ends_at,
    started_at: round.started_at,
    crashed_at: round.crashed_at,
    total_staked: Number(round.total_staked ?? 0),
    crash_point: finished ? Number(round.crash_point) : null,
    server_seed: finished ? round.server_seed : null,
    multiplier:
      round.status === "running" && round.started_at
        ? Math.min(Number(multiplierAt(round.started_at).toFixed(2)), Number(round.crash_point))
        : finished
          ? Number(round.crash_point)
          : 1,
  };
}

async function userFromRequest(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return null;
  const { data } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
  return data.user ?? null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action ?? "state");

    // No new Pop It stakes may be created. Existing active rounds still tick,
    // settle and permit a user to cash out an already-open bet.
    if (action === "place_bet") {
      return json({ error: "GAME_RETIRED", message: "Pop It is retired. New game rounds and stakes are disabled." }, 410);
    }

    const round = await tickEngine();

    if (action === "state") {
      const [{ data: feed }, { data: history }] = await Promise.all([
        round ? admin.rpc("fn_crash_round_feed", { p_round_id: round.id }) : Promise.resolve({ data: [] }),
        admin
          .from("crash_rounds")
          .select("round_no, crash_point")
          .eq("status", "settled")
          .order("round_no", { ascending: false })
          .limit(24),
      ]);

      let myBet = null;
      const user = await userFromRequest(req);
      if (user && round) {
        const { data } = await admin
          .from("crash_bets")
          .select("*")
          .eq("round_id", round.id)
          .eq("user_id", user.id)
          .maybeSingle();
        myBet = data;
      }

      return json({
        round: round ? publicRound(round) : null,
        feed: feed ?? [],
        history: (history ?? []).map((h: any) => Number(h.crash_point)).reverse(),
        my_bet: myBet,
        retired: true,
        server_time: new Date().toISOString(),
      });
    }

    const user = await userFromRequest(req);
    if (!user) return json({ error: "Sign in to play" }, 401);

    if (action === "cashout") {
      if (!round) return json({ error: "NO_ACTIVE_LEGACY_ROUND", message: "There is no active legacy round to cash out." }, 410);
      const betId = String(body.bet_id ?? "");
      if (!betId) return json({ error: "Missing bet" }, 400);
      if (round.status !== "running") return json({ error: "Round is not running" }, 400);

      const requested = round.started_at ? multiplierAt(round.started_at) : 1;
      const { data, error } = await admin.rpc("fn_crash_cashout", {
        p_user_id: user.id,
        p_bet_id: betId,
        p_multiplier: Number(requested.toFixed(2)),
        p_idempotency_key: `popit_cashout_${betId}`,
      });
      if (error) return json({ error: friendly(error.message) }, 400);
      return json({ success: true, ...(data as Record<string, unknown>) });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error("[crash-game]", e);
    return json({ error: e instanceof Error ? e.message : "Unexpected error" }, 500);
  }
});

function friendly(code: string) {
  const map: Record<string, string> = {
    GAME_DISABLED: "Pop It is currently unavailable",
    STAKE_BELOW_MINIMUM: "Stake is below the minimum",
    STAKE_ABOVE_MAXIMUM: "Stake is above the maximum",
    BETTING_CLOSED: "Betting is closed for this round",
    ALREADY_BET_THIS_ROUND: "You already have a bet in this round",
    ROUND_NOT_RUNNING: "Round is not running",
    BET_NOT_FOUND: "Bet not found",
    BET_ALREADY_SETTLED: "That bet is already settled",
    ALREADY_CRASHED: "Too late — it popped",
    INSUFFICIENT_FUNDS: "Not enough balance",
  };
  for (const key of Object.keys(map)) if (code.includes(key)) return map[key];
  return code.replace(/^.*?:\s*/, "");
}
