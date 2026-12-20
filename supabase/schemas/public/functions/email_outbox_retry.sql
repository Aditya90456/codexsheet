CREATE OR REPLACE FUNCTION public.email_outbox_retry (
  p_ids bigint[]
)
  RETURNS integer
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_count integer;
begin
  update public.email_outbox set status = 'queued' where id = any (coalesce(p_ids, array[]::bigint[]));
  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."email_outbox_retry"(bigint[]) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."email_outbox_retry"(bigint[]) TO "service_role";

REVOKE ALL ON FUNCTION "public"."email_outbox_retry"(bigint[]) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."email_outbox_retry"(bigint[]) TO "postgres";

REVOKE ALL ON FUNCTION "public"."email_outbox_retry"(bigint[]) FROM PUBLIC, "anon";
