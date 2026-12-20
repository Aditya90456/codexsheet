CREATE OR REPLACE FUNCTION public.student_post_detail (
  p_post_id bigint,
  p_limit   integer DEFAULT 60
)
  RETURNS jsonb
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_post jsonb;
  v_limit integer := least(greatest(coalesce(p_limit, 60), 1), 200);
begin
  if coalesce(auth.jwt() ->> 'sub', '') = '' then
    raise exception 'Sign in to read the board' using errcode = '42501';
  end if;

  v_post := public.student_post_row(p_post_id);
  if v_post is null then
    raise exception 'That post is gone' using errcode = 'P0002';
  end if;

  return v_post || jsonb_build_object(
    'thread', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', picked.id,
               'userId', picked.author_id,
               'displayName', public.student_name_of(picked.author_id),
               'content', picked.content,
               'createdAt', picked.created_at,
               'isMine', picked.author_id = coalesce(auth.jwt() ->> 'sub', '')
             ) order by picked.id)
        from (
          -- The newest p_limit replies, then put back in reading order.
          select c.id, c.author_id, c.content, c.created_at
            from public.student_post_comments c
           where c.post_id = p_post_id
           order by c.id desc
           limit v_limit
        ) picked
    ), '[]'::jsonb)
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_post_detail"(bigint, integer) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_post_detail"(bigint, integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_post_detail"(bigint, integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_post_detail"(bigint, integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_post_detail"(bigint, integer) FROM PUBLIC, "anon";
