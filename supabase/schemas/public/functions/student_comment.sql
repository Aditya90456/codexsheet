CREATE OR REPLACE FUNCTION public.student_comment (
  p_post_id bigint,
  p_content text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_text text := btrim(coalesce(p_content, ''));
  v_id bigint;
  v_at timestamptz;
begin
  if v_self = '' then
    raise exception 'Sign in to comment' using errcode = '42501';
  end if;

  if v_text = '' then
    raise exception 'Write something before you send it' using errcode = '22023';
  end if;

  if char_length(v_text) > 1500 then
    raise exception 'Keep a comment under 1500 characters' using errcode = '22023';
  end if;

  if not exists (select 1 from public.student_posts p where p.id = p_post_id) then
    raise exception 'That post is gone' using errcode = 'P0002';
  end if;

  if (select count(*) from public.student_post_comments c
      where c.author_id = v_self and c.created_at > now() - interval '1 minute') >= 12 then
    raise exception 'Slow down a little - a minute of typing is plenty.' using errcode = '42901';
  end if;

  insert into public.student_post_comments (post_id, author_id, content)
  values (p_post_id, v_self, v_text)
  returning student_post_comments.id, student_post_comments.created_at into v_id, v_at;

  return jsonb_build_object(
    'post', public.student_post_row(p_post_id),
    'comment', jsonb_build_object(
      'id', v_id,
      'userId', v_self,
      'displayName', public.student_name_of(v_self),
      'content', v_text,
      'createdAt', v_at,
      'isMine', true
    )
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_comment"(bigint, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_comment"(bigint, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_comment"(bigint, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_comment"(bigint, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_comment"(bigint, text) FROM PUBLIC, "anon";
