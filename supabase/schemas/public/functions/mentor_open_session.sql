CREATE OR REPLACE FUNCTION public.mentor_open_session (
  p_mentee_id    bigint,
  p_meeting_url  text                     DEFAULT ''::text,
  p_scheduled_at timestamp with time zone DEFAULT NULL::timestamp WITH time zone
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_meet text := btrim(coalesce(p_meeting_url, ''));
  v_when timestamptz;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only mentors can open a session' using errcode = '42501';
  end if;

  -- No link, no session: the platform used to mint a browser room instead, which
  -- needed a TURN server to connect at all. The Meet link is the session.
  if v_meet !~* '^https://meet\.google\.com/[a-z0-9/?=&%._-]+$' then
    raise exception 'A session needs a https://meet.google.com link'
      using errcode = '22023', hint = v_meet;
  end if;

  select into v_when coalesce(p_scheduled_at, lane.scheduled_at)
  from public.mentees lane where lane.id = p_mentee_id;

  if v_when is not null and exists (
    select 1 from public.mentees other
    where other.id <> p_mentee_id
      and other.scheduled_at = v_when
      -- His two mentor ids are one calendar, so the clash is checked across both.
      and other.mentor_user_id in (select mentor.user_id from public.workspace_mentors mentor)
  ) then
    raise exception '%', format('Another student already holds %s IST - pick another time.',
      to_char(v_when at time zone 'Asia/Kolkata', 'DD Mon YYYY HH24:MI'))
      using errcode = '23505';
  end if;

  update public.mentees lane
    set meeting_url = v_meet,
        scheduled_at = v_when,
        live_room_id = null,
        updated_at = now()
    where lane.id = p_mentee_id;

  if not found then
    raise exception 'No such mentee' using errcode = 'P0002';
  end if;

  return jsonb_build_object('meeting_url', v_meet, 'scheduled_at', v_when);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_open_session"(bigint, text, timestamp WITH time zone) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_open_session"(bigint, text, timestamp WITH time zone) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_open_session"(bigint, text, timestamp WITH time zone) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_open_session"(bigint, text, timestamp WITH time zone) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_open_session"(bigint, text, timestamp WITH time zone) FROM PUBLIC, "anon";
