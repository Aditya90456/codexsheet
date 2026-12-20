CREATE OR REPLACE FUNCTION public.dsa_leaderboard (
  p_limit integer DEFAULT 40
)
  RETURNS TABLE (
    place          bigint,
    user_id        text,
    display_name   text,
    solved         integer,
    xp             integer,
    rank_title     text,
    last_solved_at timestamp with time zone
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 40), 1), 200);
begin
  if not public.workspace_unlocked() then
    return;
  end if;

  if (select count(*) from public.dsa_sheet_problems) <> 250 then
    raise exception 'The sheet has to be seeded before anyone can be ranked - load supabase/seed/dsa_sheet_problems.sql'
      using errcode = '22023';
  end if;

  return query
  with counted as (
    select progress.user_id,
           count(*)::integer as solved,
           sum(public.dsa_xp_for(sheet.difficulty))::integer as xp,
           max(progress.updated_at) as last_solved_at
    from public.dsa_progress progress
    join public.dsa_sheet_problems sheet on sheet.number = progress.problem_number
    where progress.status = 'Solved'
      and coalesce(progress.user_id, '') <> ''
    group by progress.user_id
  )
  select row_number() over (
           order by counted.xp desc, counted.solved desc, counted.last_solved_at asc, counted.user_id asc
         )::bigint,
         counted.user_id,
         coalesce(
           (select nullif(btrim(named.display_name), '') from public.profiles named where named.user_id = counted.user_id limit 1),
           (select nullif(btrim(named.username), '') from public.profiles named where named.user_id = counted.user_id limit 1),
           'CodexSheet student'
         ),
         counted.solved,
         counted.xp,
         public.dsa_rank_title(counted.xp),
         counted.last_solved_at
  from counted
  order by counted.xp desc, counted.solved desc, counted.last_solved_at asc, counted.user_id asc
  limit v_limit;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."dsa_leaderboard"(integer) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."dsa_leaderboard"(integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."dsa_leaderboard"(integer) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."dsa_leaderboard"(integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."dsa_leaderboard"(integer) TO "postgres";
