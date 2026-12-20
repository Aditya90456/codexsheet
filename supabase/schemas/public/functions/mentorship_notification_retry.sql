CREATE OR REPLACE FUNCTION public.mentorship_notification_retry (
  p_kind     text,
  p_item_ids text[]
)
  RETURNS integer
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_restored integer := 0;
begin
  perform pg_advisory_xact_lock(hashtext('codexsheet-mentorship-notify'));
  if p_kind = 'payment' then
    update public.mentorship_orders set notified_at = null where reference = any (p_item_ids);
  elsif p_kind = 'call' then
    update public.call_requests set notified_at = null where id::text = any (p_item_ids);
  elsif p_kind = 'chat' then
    update public.group_chat_messages set notified_at = null where id::text = any (p_item_ids);
  elsif p_kind = 'feedback' then
    update public.student_feedback set notified_at = null where id::text = any (p_item_ids);
  else
    return 0;
  end if;
  get diagnostics v_restored = row_count;
  return v_restored;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentorship_notification_retry"(text, text[]) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentorship_notification_retry"(text, text[]) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentorship_notification_retry"(text, text[]) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentorship_notification_retry"(text, text[]) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentorship_notification_retry"(text, text[]) TO "postgres";
