CREATE OR REPLACE FUNCTION public.student_follow_list (
  p_user_id text DEFAULT NULL::text,
  p_kind    text DEFAULT 'followers'::text
)
  RETURNS TABLE (
    user_id      text,
    display_name text,
    username     text,
    since        timestamp with time zone
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_target text := btrim(coalesce(p_user_id, v_self));
  v_kind text := case when lower(coalesce(p_kind, 'followers')) = 'following' then 'following' else 'followers' end;
begin
  if v_self = '' then
    return;
  end if;

  return query
  select link.other,
         public.student_name_of(link.other),
         (select nullif(btrim(pr.username), '') from public.profiles pr where pr.user_id = link.other),
         link.since
  from (
    select case when v_kind = 'followers' then f.follower_id else f.following_id end as other,
           f.created_at as since
    from public.student_follows f
    where (v_kind = 'followers' and f.following_id = v_target)
       or (v_kind = 'following' and f.follower_id = v_target)
  ) link
  order by link.since desc;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_follow_list"(text, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_follow_list"(text, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_follow_list"(text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_follow_list"(text, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_follow_list"(text, text) FROM PUBLIC, "anon";
