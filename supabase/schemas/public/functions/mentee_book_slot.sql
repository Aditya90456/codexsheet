CREATE OR REPLACE FUNCTION public.mentee_book_slot (
  p_mentee_id bigint,
  p_starts_at timestamp with time zone
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_caller text := coalesce(auth.jwt() ->> 'sub', '');
  v_lane public.mentees%rowtype;
  v_old_room uuid;
  v_room uuid;
begin
  if v_caller = '' then
    raise exception 'Sign in to pick a session time' using errcode = '42501';
  end if;

  select into v_lane * from public.mentees lane where lane.id = p_mentee_id;
  if not found then
    raise exception 'No such mentee' using errcode = 'P0002';
  end if;

  if v_lane.user_id <> v_caller and v_lane.mentor_user_id <> v_caller then
    raise exception 'Not your mentorship lane' using errcode = '42501';
  end if;

  -- Anything outside the published hours, or already taken, never reaches the row.
  if not exists (
    select 1 from public.mentor_open_slots(p_mentee_id) open_slot
    where open_slot.starts_at = p_starts_at
  ) then
    raise exception 'That time is outside the published hours (Mon-Fri, 11:00-18:00 IST) or someone booked it first'
      using errcode = '22023';
  end if;

  v_room := gen_random_uuid();
  v_old_room := v_lane.live_room_id;

  insert into public.call_rooms (id, created_by) values (v_room, v_caller);

  update public.mentees lane
    set live_room_id = v_room, scheduled_at = p_starts_at, updated_at = now()
    where lane.id = p_mentee_id and lane.user_id = v_lane.user_id;

  if v_old_room is not null and v_old_room <> v_room then
    delete from public.call_rooms room where room.id = v_old_room;
  end if;

  return jsonb_build_object(
    'room', v_room,
    'scheduled_at', p_starts_at,
    'meeting_url', v_lane.meeting_url
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentee_book_slot"(bigint, timestamp WITH time zone) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentee_book_slot"(bigint, timestamp WITH time zone) TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentee_book_slot"(bigint, timestamp WITH time zone) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentee_book_slot"(bigint, timestamp WITH time zone) TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentee_book_slot"(bigint, timestamp WITH time zone) FROM PUBLIC, "anon";
