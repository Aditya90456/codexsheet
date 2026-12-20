CREATE OR REPLACE FUNCTION public.student_feed (
  p_tab    text    DEFAULT 'all'::text,
  p_before bigint  DEFAULT NULL::bigint,
  p_limit  integer DEFAULT 20
)
  RETURNS TABLE (
    post    jsonb,
    ordinal bigint
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
  v_tab text := lower(btrim(coalesce(p_tab, 'all')));
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 50);
begin
  if v_self = '' then
    return;
  end if;

  if v_tab not in ('all', 'following', 'mine') then
    v_tab := 'all';
  end if;

  return query
  select public.student_post_row(p.id) as post, p.id as ordinal
    from public.student_posts p
   where (p_before is null or p.id < p_before)
     and (
       v_tab = 'all'
       or (v_tab = 'mine' and p.author_id = v_self)
       or (v_tab = 'following' and (p.author_id = v_self or exists (
             select 1 from public.student_follows f
             where f.follower_id = v_self and f.following_id = p.author_id)))
     )
   order by p.id desc
   limit v_limit;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_feed"(text, bigint, integer) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_feed"(text, bigint, integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_feed"(text, bigint, integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_feed"(text, bigint, integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_feed"(text, bigint, integer) FROM PUBLIC, "anon";
