CREATE OR REPLACE FUNCTION public.student_delete_post (
  p_post_id bigint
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
    raise exception 'Sign in to delete a post' using errcode = '42501';
  end if;

  delete from public.student_posts p
    where p.id = p_post_id and p.author_id = v_self;

  if not found then
    raise exception 'That is not your post to delete' using errcode = '42501';
  end if;

  return jsonb_build_object('deleted', p_post_id);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_delete_post"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_delete_post"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_delete_post"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_delete_post"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_delete_post"(bigint) FROM PUBLIC, "anon";
