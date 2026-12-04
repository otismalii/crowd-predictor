-- Expose aggregate Super Logik quality metrics without exposing raw outcome payloads.
CREATE OR REPLACE FUNCTION public.fn_super_logik_performance()
RETURNS TABLE (
  resolved_count bigint,
  accuracy numeric,
  mean_brier_score numeric,
  mean_log_loss numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    count(*)::bigint,
    CASE WHEN count(*) = 0 THEN NULL
      ELSE round((count(*) FILTER (WHERE predicted.top_key = o.outcome_key)::numeric / count(*)::numeric), 6)
    END,
    round(avg(o.brier_score), 6),
    round(avg(o.log_loss), 6)
  FROM public.super_logik_prediction_outcomes o
  JOIN public.super_logik_predictions p ON p.id = o.prediction_id
  LEFT JOIN LATERAL (
    SELECT item.key AS top_key
    FROM jsonb_each_text(p.probabilities) AS item(key, value)
    ORDER BY item.value::numeric DESC, item.key ASC
    LIMIT 1
  ) predicted ON true
  WHERE p.status = 'published'
    AND p.published_at IS NOT NULL
    AND p.published_at <= now();
$$;

REVOKE ALL ON FUNCTION public.fn_super_logik_performance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_super_logik_performance() TO anon, authenticated;
REVOKE SELECT ON public.super_logik_prediction_outcomes FROM anon, authenticated;
