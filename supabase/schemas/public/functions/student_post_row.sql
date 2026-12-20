CREATE OR REPLACE FUNCTION public.student_post_row (
  p_post_id bigint
)
  RETURNS jsonb
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select to_jsonb(post_row)
  from (
    select p.id,
           p.author_id                                as "userId",
           public.student_name_of(p.author_id)        as "displayName",
           coalesce(nullif(btrim(pr.username), ''), '') as username,
           pr.created_at                              as "joinedAt",
           (select count(*)::integer from public.dsa_progress done
             where done.user_id = p.author_id and done.status = 'Solved') as solved,
           public.dsa_rank_title(
             coalesce((select sum(public.dsa_xp_for(sheet.difficulty))::integer
                       from public.dsa_progress done
                       join public.dsa_sheet_problems sheet on sheet.number = done.problem_number
                       where done.user_id = p.author_id and done.status = 'Solved'), 0)
           )                                          as "rankTitle",
           p.caption,
           p.code,
           p.language,
           p.problem_number                           as "problemNumber",
           (select sheet.title from public.dsa_sheet_problems sheet
             where sheet.number = p.problem_number)   as "problemTitle",
           p.created_at                               as "createdAt",
           coalesce((select count(*)::integer from public.student_post_reactions like_row
                      where like_row.post_id = p.id and like_row.kind = 'like'), 0)    as likes,
           coalesce((select count(*)::integer from public.student_post_reactions hate_row
                      where hate_row.post_id = p.id and hate_row.kind = 'dislike'), 0) as dislikes,
           coalesce((select count(*)::integer from public.student_post_comments c
                      where c.post_id = p.id), 0)                                       as comments,
           coalesce((select mine.kind from public.student_post_reactions mine
                      where mine.post_id = p.id
                        and mine.user_id = coalesce(auth.jwt() ->> 'sub', '')), '')     as "myReaction",
           exists (select 1 from public.student_follows f
                    where f.follower_id = p.author_id
                      and f.following_id = coalesce(auth.jwt() ->> 'sub', ''))          as "followsYou",
           exists (select 1 from public.student_follows f
                    where f.follower_id = coalesce(auth.jwt() ->> 'sub', '')
                      and f.following_id = p.author_id)                                 as "youFollow",
           p.author_id = coalesce(auth.jwt() ->> 'sub', '')                             as "isMine"
      from public.student_posts p
      left join public.profiles pr on pr.user_id = p.author_id
     where p.id = p_post_id
  ) post_row;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_post_row"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_post_row"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_post_row"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_post_row"(bigint) FROM PUBLIC, "anon", "authenticated";
