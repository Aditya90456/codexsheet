CREATE OR REPLACE FUNCTION public.mentor_close_session (
  p_mentee_id bigint
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_room uuid;
begin
  if not public.is_workspace_mentor() then
    raise exception 'Only mentors can close a session' using errcode = '42501';
  end if;

  update public.mentees lane
    set live_room_id = null, meeting_url = '', scheduled_at = null, updated_at = now()
  where lane.id = p_mentee_id
  returning lane.live_room_id into v_room;

  -- Rooms are no longer minted, but the ones still attached to a lane are legacy
  -- peer rooms, so they are deleted rather than left behind as enterable calls.
  if v_room is not null then
    delete from public.call_rooms room where room.id = v_room;
  end if;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_close_session"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_close_session"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_close_session"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_close_session"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_close_session"(bigint) FROM PUBLIC, "anon";
