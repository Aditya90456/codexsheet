CREATE OR REPLACE FUNCTION public.can_access_mentee_lane (
  p_mentee_id bigint
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select exists (
    select 1
    from public.mentees lane
    where lane.id = p_mentee_id
      and (
        lane.mentor_user_id = coalesce(auth.jwt() ->> 'sub', '')
        or lane.user_id = coalesce(auth.jwt() ->> 'sub', '')
      )
  );
$function$;

GRANT EXECUTE ON FUNCTION "public"."can_access_mentee_lane"(bigint) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."can_access_mentee_lane"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."can_access_mentee_lane"(bigint) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."can_access_mentee_lane"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."can_access_mentee_lane"(bigint) TO "postgres";
