CREATE OR REPLACE FUNCTION public.email_outbox_result (
  p_id    bigint,
  p_sent  boolean,
  p_error text    DEFAULT ''::text
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
begin
  update public.email_outbox
    set status = case when p_sent then 'sent' else 'failed' end,
        sent_at = case when p_sent then now() else sent_at end,
        error = case when p_sent then '' else left(coalesce(p_error, 'unknown error'), 400) end
  where id = p_id;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."email_outbox_result"(bigint, boolean, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."email_outbox_result"(bigint, boolean, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."email_outbox_result"(bigint, boolean, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."email_outbox_result"(bigint, boolean, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."email_outbox_result"(bigint, boolean, text) FROM PUBLIC, "anon";
