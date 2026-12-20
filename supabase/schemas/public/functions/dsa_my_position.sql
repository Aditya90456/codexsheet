CREATE OR REPLACE FUNCTION public.dsa_my_position()
  RETURNS jsonb
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_user text := coalesce(auth.jwt() ->> 'sub', '');
  v_solved integer := 0;
  v_xp integer := 0;
  v_last timestamptz;
  v_ahead bigint := 0;
  v_board bigint := 0;
begin
  if v_user = '' then
    return jsonb_build_object('signed_in', false, 'solved', 0, 'xp', 0);
  end if;

  select count(*)::integer,
         coalesce(sum(public.dsa_xp_for(sheet.difficulty)), 0)::integer,
         max(progress.updated_at)
    into v_solved, v_xp, v_last
  from public.dsa_progress progress
  join public.dsa_sheet_problems sheet on sheet.number = progress.problem_number
  where progress.status = 'Solved'
    and progress.user_id = v_user;

  with counted as (
    select progress.user_id,
           sum(public.dsa_xp_for(sheet.difficulty))::integer as xp,
           count(*)::integer as solved,
           max(progress.updated_at) as last_solved_at
    from public.dsa_progress progress
    join public.dsa_sheet_problems sheet on sheet.number = progress.problem_number
    where progress.status = 'Solved'
      and coalesce(progress.user_id, '') <> ''
    group by progress.user_id
  )
  -- The same ordering dsa_leaderboard() sorts by, so the place printed on the
  -- badge and the row on the board can never disagree.
  select count(*)::bigint,
         count(*) filter (
           where other.xp > v_xp
              or (other.xp = v_xp and other.solved > v_solved)
              or (other.xp = v_xp and other.solved = v_solved and other.last_solved_at < v_last)
              or (other.xp = v_xp and other.solved = v_solved
                  and other.last_solved_at = v_last and other.user_id < v_user)
         )
    into v_board, v_ahead
  from counted other;

  return jsonb_build_object(
    'signed_in', true,
    'on_board', v_solved > 0,
    'solved', v_solved,
    'xp', v_xp,
    'rank_title', public.dsa_rank_title(v_xp),
    'place', case when v_solved > 0 then v_ahead + 1 else null end,
    'students_on_board', v_board,
    'next_title', coalesce(
      (select title from (values
        (0, 'Warming up'), (100, 'Pattern spotter'), (300, 'Recursion runner'),
        (600, 'Dynamic programmer'), (1000, 'Complexity slayer'),
        (1600, 'Interview ready'), (2400, 'Sheet legend')
      ) tiers(at_xp, title) where tiers.at_xp > v_xp order by tiers.at_xp limit 1),
      public.dsa_rank_title(v_xp)
    ),
    'xp_to_next', coalesce(
      (select min(tiers.at_xp) - v_xp from (values (0), (100), (300), (600), (1000), (1600), (2400)) tiers(at_xp)
       where tiers.at_xp > v_xp),
      0
    )
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."dsa_my_position"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."dsa_my_position"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."dsa_my_position"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."dsa_my_position"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."dsa_my_position"() TO "postgres";
