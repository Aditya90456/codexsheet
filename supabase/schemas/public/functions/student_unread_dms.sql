CREATE OR REPLACE FUNCTION public.student_unread_dms()
  RETURNS integer
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select coalesce((
    select count(*)::integer
    from public.student_chats chat
    join public.student_dm_messages m on m.chat_id = chat.id
    where coalesce(auth.jwt() ->> 'sub', '') in (chat.user_a, chat.user_b)
      and m.sender_id <> coalesce(auth.jwt() ->> 'sub', '')
      and m.id > coalesce((select receipt.last_read_id from public.student_dm_reads receipt
                           where receipt.chat_id = chat.id
                             and receipt.user_id = coalesce(auth.jwt() ->> 'sub', '')), 0)
  ), 0);
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_unread_dms"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_unread_dms"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_unread_dms"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_unread_dms"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_unread_dms"() FROM PUBLIC, "anon";
