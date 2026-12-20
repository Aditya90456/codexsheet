CREATE OR REPLACE FUNCTION public.student_delete_comment (
  p_comment_id bigint
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
begin
  if v_self = '' then
    raise exception 'Sign in to delete a comment' using errcode = '42501';
  end if;

  delete from public.student_post_comments c
    where c.id = p_comment_id and c.author_id = v_self;

  if not found then
    raise exception 'That is not your comment to delete' using errcode = '42501';
  end if;

  return jsonb_build_object('deleted', p_comment_id);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_delete_comment"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_delete_comment"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_delete_comment"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_delete_comment"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_delete_comment"(bigint) FROM PUBLIC, "anon";
