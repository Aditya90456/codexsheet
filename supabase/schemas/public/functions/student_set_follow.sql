CREATE OR REPLACE FUNCTION public.student_set_follow (
  p_target_id text,
  p_follow    boolean
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_target text := btrim(coalesce(p_target_id, ''));
begin
  if v_self = '' then
    raise exception 'Sign in to follow students' using errcode = '42501';
  end if;

  if v_target = v_self then
    raise exception 'You are already on your own side' using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles pr where pr.user_id = v_target) then
    raise exception 'No such student' using errcode = 'P0002';
  end if;

  if coalesce(p_follow, false) then
    insert into public.student_follows (follower_id, following_id)
    values (v_self, v_target)
    on conflict (follower_id, following_id) do nothing;
  else
    delete from public.student_follows link
      where link.follower_id = v_self and link.following_id = v_target;
  end if;

  return jsonb_build_object(
    'follows', coalesce(p_follow, false),
    'target', v_target,
    'followers', (select count(*)::integer from public.student_follows f where f.following_id = v_target),
    'following', (select count(*)::integer from public.student_follows f where f.follower_id = v_target)
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_set_follow"(text, boolean) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_set_follow"(text, boolean) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_set_follow"(text, boolean) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_set_follow"(text, boolean) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_set_follow"(text, boolean) FROM PUBLIC, "anon";
