CREATE OR REPLACE FUNCTION public.student_send_dm (
  p_chat_id bigint,
  p_content text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_peer text;
  v_content text := btrim(coalesce(p_content, ''));
  v_id bigint;
  v_at timestamptz;
  v_linked boolean;
begin
  if v_self = '' then
    raise exception 'Sign in to message a student' using errcode = '42501';
  end if;

  select case when chat.user_a = v_self then chat.user_b else chat.user_a end
    into v_peer
    from public.student_chats chat
   where chat.id = p_chat_id
     and v_self in (chat.user_a, chat.user_b);

  if v_peer is null then
    -- Same words whether the thread is somebody else's or does not exist, so a
    -- student cannot walk the ids to find out who talks to whom.
    raise exception 'That thread is not yours' using errcode = '42501';
  end if;

  if v_content = '' then
    raise exception 'Write something before you send it' using errcode = '22023';
  end if;

  if char_length(v_content) > 2000 then
    raise exception 'Keep a message under 2000 characters' using errcode = '22023';
  end if;

  if (select count(*) from public.student_dm_messages m
      where m.sender_id = v_self and m.created_at > now() - interval '1 minute') >= 12 then
    raise exception 'Slow down a little - a minute of typing is plenty.' using errcode = '42901';
  end if;

  v_linked := exists (
    select 1 from public.student_follows f
    where (f.follower_id = v_self and f.following_id = v_peer)
       or (f.follower_id = v_peer and f.following_id = v_self)
  );

  if not v_linked and not exists (
    -- The peer has answered at least once, so this stopped being a cold
    -- approach the moment they typed back.
    select 1 from public.student_dm_messages m
    where m.chat_id = p_chat_id and m.sender_id = v_peer
  ) and exists (
    select 1 from public.student_dm_messages m
    where m.chat_id = p_chat_id and m.sender_id = v_self
  ) then
    raise exception 'A student who does not follow you gets one message until they answer. Follow them to keep the thread open.'
      using errcode = '42501', hint = public.student_name_of(v_peer);
  end if;

  insert into public.student_dm_messages (chat_id, sender_id, content)
  values (p_chat_id, v_self, v_content)
  returning student_dm_messages.id, student_dm_messages.created_at into v_id, v_at;

  update public.student_chats chat
    set last_message_at = v_at
    where chat.id = p_chat_id;

  -- You have obviously read your own message.
  insert into public.student_dm_reads (chat_id, user_id, last_read_id, updated_at)
  values (p_chat_id, v_self, v_id, v_at)
  on conflict (chat_id, user_id) do update
    set last_read_id = greatest(student_dm_reads.last_read_id, excluded.last_read_id),
        updated_at = excluded.updated_at;

  return jsonb_build_object('id', v_id, 'chat', p_chat_id, 'from', v_self, 'content', v_content, 'at', v_at);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_send_dm"(bigint, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_send_dm"(bigint, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_send_dm"(bigint, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_send_dm"(bigint, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_send_dm"(bigint, text) FROM PUBLIC, "anon";
