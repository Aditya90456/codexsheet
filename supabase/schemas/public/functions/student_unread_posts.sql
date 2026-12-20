CREATE OR REPLACE FUNCTION public.student_unread_posts()
  RETURNS integer
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_seen bigint;
begin
  if v_self = '' then
    return 0;
  end if;

  select coalesce(v.last_post_id, 0) into v_seen
    from public.student_feed_views v where v.user_id = v_self;

  return coalesce((
    select count(*)::integer from public.student_posts p
     where p.id > coalesce(v_seen, 0) and p.author_id <> v_self
  ), 0);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_unread_posts"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_unread_posts"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_unread_posts"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_unread_posts"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_unread_posts"() FROM PUBLIC, "anon";
