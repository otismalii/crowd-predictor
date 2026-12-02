REVOKE ALL ON FUNCTION public.fn_purchase_intelligence_pro(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fn_purchase_intelligence_pro(text, text) TO service_role;