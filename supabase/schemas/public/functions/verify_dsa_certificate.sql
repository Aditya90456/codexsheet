CREATE OR REPLACE FUNCTION public.verify_dsa_certificate (
  p_code text
)
  RETURNS jsonb
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_code text := upper(replace(trim(coalesce(p_code, '')), ' ', ''));
  v_row public.dsa_certificates;
begin
  if v_code = '' then
    return jsonb_build_object('ok', false, 'message', 'Type the code printed under the name on the certificate.');
  end if;

  select * into v_row
  from public.dsa_certificates found_row
  where found_row.code = v_code;

  if not found then
    return jsonb_build_object('ok', false, 'code', v_code,
      'message', 'No CodexSheet certificate carries the code ' || v_code || '.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'message', 'Verified - this certificate was issued by CodexSheet.',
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

GRANT EXECUTE ON FUNCTION "public"."verify_dsa_certificate"(text) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."verify_dsa_certificate"(text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."verify_dsa_certificate"(text) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."verify_dsa_certificate"(text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."verify_dsa_certificate"(text) TO "postgres";
