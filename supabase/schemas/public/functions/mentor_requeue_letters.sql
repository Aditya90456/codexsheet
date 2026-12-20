CREATE OR REPLACE FUNCTION public.mentor_requeue_letters()
  RETURNS integer
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_count integer;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only CodexSheet platform mentors requeue letters' using errcode = '42501';
  end if;

  update public.email_outbox
    set status = 'queued', error = '', attempts = 0
  where status = 'failed';
  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_requeue_letters"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_requeue_letters"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_requeue_letters"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_requeue_letters"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_requeue_letters"() FROM PUBLIC, "anon";
