CREATE OR REPLACE FUNCTION public.student_mark_feed_seen()
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
begin
  if v_self = '' then
    raise exception 'Sign in first' using errcode = '42501';
  end if;

  insert into public.student_feed_views (user_id, last_post_id, updated_at)
  select v_self, coalesce(max(p.id), 0), now() from public.student_posts p
  on conflict (user_id) do update
    set last_post_id = greatest(student_feed_views.last_post_id, excluded.last_post_id),
        updated_at = excluded.updated_at;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_mark_feed_seen"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_mark_feed_seen"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_mark_feed_seen"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_mark_feed_seen"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_mark_feed_seen"() FROM PUBLIC, "anon";
