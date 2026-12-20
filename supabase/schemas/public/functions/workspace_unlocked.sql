CREATE OR REPLACE FUNCTION public.workspace_unlocked()
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select public.product_unlocked('dsa250');
$function$;

GRANT EXECUTE ON FUNCTION "public"."workspace_unlocked"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."workspace_unlocked"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."workspace_unlocked"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."workspace_unlocked"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."workspace_unlocked"() TO "postgres";
