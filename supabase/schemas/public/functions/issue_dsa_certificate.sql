CREATE OR REPLACE FUNCTION public.issue_dsa_certificate()
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_user text := coalesce(auth.jwt() ->> 'sub', '');
  v_solved integer := 0;
  v_xp integer := 0;
  v_name text;
  v_milestone integer;
  v_row public.dsa_certificates;
  v_minted boolean := false;
  v_attempt integer;
begin
  if v_user = '' then
    return jsonb_build_object('ok', false,
      'message', 'Sign in first - a certificate is issued to the account that solved the problems.');
  end if;

  select count(*)::integer, coalesce(sum(public.dsa_xp_for(sheet.difficulty)), 0)::integer
    into v_solved, v_xp
  from public.dsa_progress progress
  join public.dsa_sheet_problems sheet on sheet.number = progress.problem_number
  where progress.status = 'Solved'
    and progress.user_id = v_user;

  select max(m.at_solved) into v_milestone
  from (values (25), (50), (100), (150), (200), (250)) m(at_solved)
  where m.at_solved <= v_solved;

  if v_milestone is null then
    return jsonb_build_object('ok', false, 'solved', v_solved,
      'message', 'A CodexSheet certificate starts at 25 solved - a quarter of the sheet. You have ' || v_solved || ' so far.');
  end if;

  v_name := coalesce(
    (select nullif(btrim(named.display_name), '') from public.profiles named where named.user_id = v_user limit 1),
    (select nullif(btrim(named.username), '') from public.profiles named where named.user_id = v_user limit 1),
    'CodexSheet student'
  );

  for v_attempt in 1 .. 8 loop
    begin
      insert into public.dsa_certificates (
        user_id, code, recipient_name, milestone, solved, xp, rank_title
      )
      values (
        v_user,
        'CS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
        v_name,
        v_milestone,
        v_solved,
        v_xp,
        public.dsa_rank_title(v_xp)
      );
      v_minted := true;
      exit;
    exception when unique_violation then
      -- Either the code was already taken, or this milestone was minted a moment
      -- ago. The read below tells the two apart.
      continue;
    end;
  end loop;

  select * into v_row
  from public.dsa_certificates held
  where held.user_id = v_user
    and held.milestone = v_milestone;

  if not found then
    return jsonb_build_object('ok', false, 'solved', v_solved,
      'message', 'The certificate could not be minted just now - try again in a moment.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'minted', v_minted,
    'message', case
      when v_minted then 'Certificate ' || v_row.code || ' is yours.'
      else 'You already hold the certificate for ' || v_row.milestone || ' solved - ' || v_row.code || '.'
    end,
    'code', v_row.code,
    'recipient_name', v_row.recipient_name,
    'milestone', v_row.milestone,
    'solved', v_row.solved,
    'xp', v_row.xp,
    'rank_title', v_row.rank_title,
    'issued_at', v_row.issued_at
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."issue_dsa_certificate"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."issue_dsa_certificate"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."issue_dsa_certificate"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."issue_dsa_certificate"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."issue_dsa_certificate"() FROM PUBLIC, "anon";
