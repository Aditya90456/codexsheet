CREATE OR REPLACE FUNCTION public.student_name_of (
  p_user_id text
)
  RETURNS text
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select coalesce(
    (select nullif(btrim(named.display_name), '') from public.profiles named where named.user_id = p_user_id limit 1),
    (select nullif(btrim(named.username), '') from public.profiles named where named.user_id = p_user_id limit 1),
    'CodexSheet student'
  );
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_name_of"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_name_of"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_name_of"(text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_name_of"(text) FROM PUBLIC, "anon", "authenticated";
