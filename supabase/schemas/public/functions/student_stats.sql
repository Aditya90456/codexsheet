CREATE OR REPLACE FUNCTION public.student_stats (
  p_user_id text
)
  RETURNS jsonb
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select jsonb_build_object(
    'solved', (select count(*)::integer from public.dsa_progress done
               where done.user_id = p_user_id and done.status = 'Solved'),
    'xp', coalesce((select sum(public.dsa_xp_for(sheet.difficulty))::integer
                    from public.dsa_progress done
                    join public.dsa_sheet_problems sheet on sheet.number = done.problem_number
                    where done.user_id = p_user_id and done.status = 'Solved'), 0),
    'lastSolvedAt', (select max(done.updated_at) from public.dsa_progress done
                     where done.user_id = p_user_id and done.status = 'Solved'),
    'patterns', coalesce((
      select jsonb_agg(strong.pattern order by strong.solves desc)
      from (
        select sheet.pattern, count(*)::integer as solves
        from public.dsa_progress done
        join public.dsa_sheet_problems sheet on sheet.number = done.problem_number
        where done.user_id = p_user_id and done.status = 'Solved'
        group by sheet.pattern
        order by count(*) desc, sheet.pattern
        limit 3
      ) strong
    ), '[]'::jsonb)
  );
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_stats"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_stats"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_stats"(text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_stats"(text) FROM PUBLIC, "anon", "authenticated";
