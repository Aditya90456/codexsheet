CREATE OR REPLACE FUNCTION public.join_call_room (
  p_room_id uuid
)
  RETURNS uuid
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_user_id text := auth.jwt() ->> 'sub';
begin
  if v_user_id is null then
    raise exception 'Sign in to join a peer room.';
  end if;
  if not exists (select 1 from public.call_rooms room where room.id = p_room_id) then
    raise exception 'Peer room not found.';
  end if;
  insert into public.call_room_members (room_id, user_id)
  values (p_room_id, v_user_id)
  on conflict (room_id, user_id) do nothing;
  return p_room_id;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."join_call_room"(uuid) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."join_call_room"(uuid) TO "service_role";

REVOKE ALL ON FUNCTION "public"."join_call_room"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."join_call_room"(uuid) TO "postgres";

REVOKE ALL ON FUNCTION "public"."join_call_room"(uuid) FROM PUBLIC, "anon";
