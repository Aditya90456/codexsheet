CREATE OR REPLACE FUNCTION public.codexsheet_unlock_status()
  RETURNS jsonb
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
 select jsonb_build_object(
  'dsa250',public.product_unlocked('dsa250'),'interview-research',public.product_unlocked('interview-research'),
  'roadmap',public.product_unlocked('roadmap'),'patterns',public.product_unlocked('patterns'),
  'battle',public.product_unlocked('battle'),'session',public.product_unlocked('session'),
  'codexsheet-pass',public.product_unlocked('codexsheet-pass'),'javascript-course',public.product_unlocked('javascript-course'),
  'dsa450',public.product_unlocked('dsa450')
 );
$function$;

GRANT EXECUTE ON FUNCTION "public"."codexsheet_unlock_status"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."codexsheet_unlock_status"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."codexsheet_unlock_status"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."codexsheet_unlock_status"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."codexsheet_unlock_status"() TO "postgres";
