CREATE OR REPLACE FUNCTION public.student_open_chat (
  p_peer_id text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_peer text := btrim(coalesce(p_peer_id, ''));
  v_lo text;
  v_hi text;
  v_chat bigint;
begin
  if v_self = '' then
    raise exception 'Sign in to message a student' using errcode = '42501';
  end if;

  if v_peer = '' or v_peer = v_self then
    raise exception 'There is nobody to message yet' using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles pr where pr.user_id = v_peer) then
    raise exception 'No such student' using errcode = 'P0002';
  end if;

  if (select count(*) from public.student_chats chat
      where chat.opened_by = v_self and chat.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'You opened twenty threads in an hour. Wait for a reply before opening more.'
      using errcode = '42901';
  end if;

  v_lo := least(v_self, v_peer);
  v_hi := greatest(v_self, v_peer);

  insert into public.student_chats (user_a, user_b, opened_by)
  values (v_lo, v_hi, v_self)
  on conflict (user_a, user_b) do nothing
  returning student_chats.id into v_chat;

  if not found then
    select chat.id into strict v_chat from public.student_chats chat
      where chat.user_a = v_lo and chat.user_b = v_hi;
  end if;

  return jsonb_build_object('chat', v_chat, 'peer', v_peer, 'peerName', public.student_name_of(v_peer));
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_open_chat"(text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_open_chat"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_open_chat"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_open_chat"(text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_open_chat"(text) FROM PUBLIC, "anon";
