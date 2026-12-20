CREATE OR REPLACE FUNCTION public.student_profile (
  p_user_id text DEFAULT NULL::text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_target text := btrim(coalesce(p_user_id, v_self));
  v_row public.profiles%rowtype;
  v_stats jsonb;
begin
  if v_self = '' then
    raise exception 'Sign in to see student profiles' using errcode = '42501';
  end if;

  select * into v_row from public.profiles pr where pr.user_id = v_target;
  if not found then
    raise exception 'No such student' using errcode = 'P0002';
  end if;

  v_stats := public.student_stats(v_target);

  return jsonb_build_object(
    'userId', v_row.user_id,
    'displayName', coalesce(nullif(btrim(v_row.display_name), ''), 'CodexSheet student'),
    'username', nullif(btrim(coalesce(v_row.username, '')), ''),
    'bio', coalesce(btrim(v_row.bio), ''),
    'joinedAt', v_row.created_at,
    'solved', v_stats -> 'solved',
    'xp', v_stats -> 'xp',
    'rankTitle', public.dsa_rank_title(coalesce((v_stats ->> 'xp')::integer, 0)),
    'lastSolvedAt', v_stats -> 'lastSolvedAt',
    'patterns', v_stats -> 'patterns',
    'followers', (select count(*)::integer from public.student_follows f where f.following_id = v_target),
    'following', (select count(*)::integer from public.student_follows f where f.follower_id = v_target),
    'followsYou', exists (select 1 from public.student_follows f where f.follower_id = v_target and f.following_id = v_self),
    'youFollow', exists (select 1 from public.student_follows f where f.follower_id = v_self and f.following_id = v_target),
    'isMe', v_target = v_self,
    -- The thread the two of you already share, if any. Looking at your own page
    -- finds no thread, because a chat is always between two different students.
    'chatId', case when v_target = v_self then null else (
      select chat.id from public.student_chats chat
      where v_self in (chat.user_a, chat.user_b)
        and v_target in (chat.user_a, chat.user_b)
      limit 1
    ) end
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_profile"(text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_profile"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_profile"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_profile"(text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_profile"(text) FROM PUBLIC, "anon";
