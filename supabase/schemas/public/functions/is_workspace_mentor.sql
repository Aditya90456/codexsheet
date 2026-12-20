CREATE OR REPLACE FUNCTION public.is_workspace_mentor()
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select coalesce(bool_or(mentor.user_id = (auth.jwt() ->> 'sub')), false)
  from public.workspace_mentors mentor;
$function$;

GRANT EXECUTE ON FUNCTION "public"."is_workspace_mentor"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."is_workspace_mentor"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."is_workspace_mentor"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."is_workspace_mentor"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."is_workspace_mentor"() TO "postgres";
