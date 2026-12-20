CREATE OR REPLACE FUNCTION public.mentor_confirm_mentee (
  p_reference   text,
  p_weekly_slot text DEFAULT ''::text,
  p_notes       text DEFAULT ''::text
)
  RETURNS bigint
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_order public.mentorship_orders;
  v_mentee_id bigint;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only mentors can confirm a payment' using errcode = '42501';
  end if;

  select * into strict v_order
  from public.mentorship_orders placed
  where trim(lower(placed.reference)) = trim(lower(coalesce(p_reference, '')));

  update public.mentorship_orders placed
    set status = 'confirmed', notified_at = coalesce(placed.notified_at, now()), updated_at = now()
  where placed.reference = v_order.reference;

  insert into public.mentees (
    reference, user_id, email, mentor_user_id, plan, status, student_name, contact, weekly_slot, notes,
    started_at, ends_at
  )
  values (
    v_order.reference, v_order.user_id, v_order.buyer_email, (auth.jwt() ->> 'sub'), v_order.plan, 'active',
    v_order.buyer_name, v_order.buyer_contact,
    btrim(coalesce(p_weekly_slot, '')),
    coalesce(nullif(trim(p_notes), ''), v_order.note),
    now(),
    -- The pass does not expire; a legacy long-term claim keeps its term.
    case v_order.plan
      when 'ltm-3-months' then now() + interval '3 months'
      when 'ltm-6-months' then now() + interval '6 months'
    end
  )
  on conflict (reference) do update
    set user_id = coalesce(nullif(excluded.user_id, ''), public.mentees.user_id),
        email = coalesce(nullif(excluded.email, ''), public.mentees.email),
        status = 'active',
        weekly_slot = excluded.weekly_slot,
        notes = excluded.notes,
        ends_at = excluded.ends_at,
        updated_at = now()
  returning mentees.id into v_mentee_id;

  return v_mentee_id;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_confirm_mentee"(text, text, text) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_confirm_mentee"(text, text, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_confirm_mentee"(text, text, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_confirm_mentee"(text, text, text) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_confirm_mentee"(text, text, text) FROM PUBLIC, "anon";
