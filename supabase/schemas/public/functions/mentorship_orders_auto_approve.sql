CREATE OR REPLACE FUNCTION public.mentorship_orders_auto_approve()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
begin if new.plan in ('codexsheet-pass','javascript-course','dsa450') and new.status='awaiting' then new.status:='confirmed'; end if; return new; end; $function$;

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_auto_approve"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_auto_approve"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentorship_orders_auto_approve"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentorship_orders_auto_approve"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_auto_approve"() TO "postgres";
