CREATE OR REPLACE FUNCTION public.market_orders_touch()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
begin
  new.updated_at := now();
  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."market_orders_touch"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."market_orders_touch"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."market_orders_touch"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."market_orders_touch"() TO "postgres";
