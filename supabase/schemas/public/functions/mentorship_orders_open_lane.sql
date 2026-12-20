CREATE OR REPLACE FUNCTION public.mentorship_orders_open_lane()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_mentor text;
begin
  if new.plan not in ('session', 'family', 'one-to-one', 'ltm-3-months', 'ltm-6-months')
     or new.status <> 'confirmed' then
    return null;
  end if;

  -- A trigger runs as the student who filed the claim, so auth.jwt() is theirs,
  -- not Aditya's. The lane is owned by the signed-in mentor when the caller is
  -- one, otherwise by the seeded mentor account.
  select coalesce(
    (select mentor.user_id from public.workspace_mentors mentor
      where mentor.user_id = coalesce(auth.jwt() ->> 'sub', '')),
    (select mentor.user_id from public.workspace_mentors mentor order by mentor.added_at limit 1)
  ) into v_mentor;

  if v_mentor is null then
    return null;
  end if;

  insert into public.mentees (
    reference, user_id, email, mentor_user_id, plan, status, student_name, contact,
    weekly_slot, notes, started_at, ends_at
  )
  values (
    new.reference, coalesce(new.user_id, ''), coalesce(new.buyer_email, ''), v_mentor, new.plan, 'active',
    left(new.buyer_name, 120), coalesce(new.buyer_contact, ''), '', coalesce(new.note, ''), now(),
    case new.plan
      when 'ltm-3-months' then now() + interval '3 months'
      when 'ltm-6-months' then now() + interval '6 months'
    end
  )
  on conflict (reference) do update
    set user_id = coalesce(nullif(excluded.user_id, ''), public.mentees.user_id),
        email = coalesce(nullif(excluded.email, ''), public.mentees.email),
        student_name = excluded.student_name,
        contact = coalesce(nullif(excluded.contact, ''), public.mentees.contact),
        updated_at = now();

  return null;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_open_lane"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_open_lane"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentorship_orders_open_lane"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentorship_orders_open_lane"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentorship_orders_open_lane"() TO "postgres";
