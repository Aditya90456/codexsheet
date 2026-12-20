CREATE OR REPLACE FUNCTION public.market_order_status (
  p_reference text
)
  RETURNS TABLE (
    reference     text,
    product_title text,
    seller_name   text,
    amount        numeric,
    status        text,
    delivered     boolean,
    starts_at     timestamp with time zone,
    filed_at      timestamp with time zone
  )
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select placed.reference, placed.product_title, placed.seller_name, placed.amount, placed.status,
    placed.status in ('delivered', 'confirmed'), item.starts_at, placed.created_at
  from public.market_orders placed
  left join public.mentor_products item on item.id = placed.product_id
  where trim(lower(placed.reference)) = trim(lower(coalesce(p_reference, '')));
$function$;

GRANT EXECUTE ON FUNCTION "public"."market_order_status"(text) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."market_order_status"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."market_order_status"(text) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."market_order_status"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."market_order_status"(text) TO "postgres";
