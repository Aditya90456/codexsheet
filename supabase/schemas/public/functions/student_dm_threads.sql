CREATE OR REPLACE FUNCTION public.student_dm_threads()
  RETURNS TABLE (
    chat_id         bigint,
    peer_id         text,
    display_name    text,
    username        text,
    last_message    text,
    last_from       text,
    last_message_at timestamp with time zone,
    unread          integer,
    follows_you     boolean,
    you_follow      boolean
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
begin
  if v_self = '' then
    return;
  end if;

  return query
  select chat.id,
         other_student.id,
         public.student_name_of(other_student.id),
         (select nullif(btrim(pr.username), '') from public.profiles pr where pr.user_id = other_student.id),
         coalesce(latest.content, ''),
         latest.sender_id,
         coalesce(latest.created_at, chat.last_message_at),
         (select count(*)::integer
          from public.student_dm_messages m
          where m.chat_id = chat.id
            and m.sender_id <> v_self
            and m.id > coalesce((select receipt.last_read_id from public.student_dm_reads receipt
                                 where receipt.chat_id = chat.id and receipt.user_id = v_self), 0)),
         exists (select 1 from public.student_follows f where f.follower_id = other_student.id and f.following_id = v_self),
         exists (select 1 from public.student_follows f where f.follower_id = v_self and f.following_id = other_student.id)
  from public.student_chats chat
  cross join lateral (select case when chat.user_a = v_self then chat.user_b else chat.user_a end as id) other_student
  left join lateral (
    select m.content, m.sender_id, m.created_at
    from public.student_dm_messages m
    where m.chat_id = chat.id
    order by m.id desc
    limit 1
  ) latest on true
  where v_self in (chat.user_a, chat.user_b)
  order by 8 desc, 7 desc;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_dm_threads"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_dm_threads"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_dm_threads"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_dm_threads"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_dm_threads"() FROM PUBLIC, "anon";
