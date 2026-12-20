CREATE OR REPLACE FUNCTION public.mentorship_order_status (
  p_reference text
)
  RETURNS TABLE (
    reference text,
    plan      text,
    amount    numeric,
    status    text,
    filed_at  timestamp with time zone
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select placed.reference, placed.plan, placed.amount, placed.status, placed.created_at
  from public.mentorship_orders placed
  where trim(lower(placed.reference)) = trim(lower(coalesce(p_reference, '')));
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentorship_order_status"(text) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentorship_order_status"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentorship_order_status"(text) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentorship_order_status"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentorship_order_status"(text) TO "postgres";
