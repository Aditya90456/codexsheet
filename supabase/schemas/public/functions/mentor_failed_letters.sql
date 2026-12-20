CREATE OR REPLACE FUNCTION public.mentor_failed_letters (
  p_limit integer DEFAULT 20
)
  RETURNS TABLE (
    id             bigint,
    kind           text,
    recipient_name text,
    to_address     text,
    subject        text,
    attempts       integer,
    reason         text,
    queued_at      timestamp with time zone
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 50);
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only CodexSheet platform mentors read the outbox' using errcode = '42501';
  end if;

  return query
  select letter.id, letter.kind, letter.recipient_name, letter.to_address, letter.subject,
    letter.attempts, left(letter.error, 300), letter.queued_at
  from public.email_outbox letter
  where letter.status = 'failed'
  order by letter.queued_at desc
  limit v_limit;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_failed_letters"(integer) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_failed_letters"(integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_failed_letters"(integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_failed_letters"(integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_failed_letters"(integer) FROM PUBLIC, "anon";
