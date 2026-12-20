CREATE OR REPLACE FUNCTION public.student_react (
  p_post_id bigint,
  p_kind    text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_kind text := lower(btrim(coalesce(p_kind, '')));
begin
  if v_self = '' then
    raise exception 'Sign in to react to a post' using errcode = '42501';
  end if;

  if v_kind not in ('like', 'dislike', 'none') then
    raise exception 'A reaction is a like, a dislike or none' using errcode = '22023', hint = v_kind;
  end if;

  if not exists (select 1 from public.student_posts p where p.id = p_post_id) then
    raise exception 'That post is gone' using errcode = 'P0002';
  end if;

  if v_kind = 'none' then
    delete from public.student_post_reactions r
      where r.post_id = p_post_id and r.user_id = v_self;
  else
    insert into public.student_post_reactions (post_id, user_id, kind)
    values (p_post_id, v_self, v_kind)
    on conflict (post_id, user_id) do update
      set kind = excluded.kind, updated_at = now();
  end if;

  return public.student_post_row(p_post_id);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_react"(bigint, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_react"(bigint, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_react"(bigint, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_react"(bigint, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_react"(bigint, text) FROM PUBLIC, "anon";
