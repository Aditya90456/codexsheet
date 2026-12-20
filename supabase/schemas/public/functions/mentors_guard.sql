CREATE OR REPLACE FUNCTION public.mentors_guard()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
declare
  v_role text := coalesce(auth.jwt() ->> 'role', '');
  v_sub text := coalesce(auth.jwt() ->> 'sub', '');
  v_reviewer boolean := public.is_workspace_mentor();
begin
  if v_role = '' or v_role = 'service_role' then
    new.updated_at := now();
    return new;
  end if;
  if v_role = 'anon' or v_sub = '' then
    raise exception 'Sign in before opening a mentor account' using errcode = '42501';
  end if;
  if new.user_id <> v_sub and not v_reviewer then
    raise exception 'A mentor account belongs to the signed-in user' using errcode = '42501';
  end if;
  if not v_reviewer then
    new.status := case when tg_op = 'UPDATE' then old.status else 'pending' end;
    new.review_note := case when tg_op = 'UPDATE' then old.review_note else '' end;
  end if;
  if new.status = 'approved' and (new.upi_id !~ '^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9._-]{1,48}$' or length(new.payee_name) < 2) then
    raise exception 'An approved mentor needs a valid UPI id and payee name' using errcode = '22023';
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentors_guard"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentors_guard"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentors_guard"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentors_guard"() TO "postgres";
