CREATE OR REPLACE FUNCTION public.leave_call_room (
  p_room_id uuid
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_user_id text := auth.jwt() ->> 'sub';
begin
  if v_user_id is null then
    raise exception 'Sign in to leave a peer room.';
  end if;
  delete from public.call_room_members
  where room_id = p_room_id and user_id = v_user_id;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."leave_call_room"(uuid) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."leave_call_room"(uuid) TO "service_role";

REVOKE ALL ON FUNCTION "public"."leave_call_room"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."leave_call_room"(uuid) TO "postgres";

REVOKE ALL ON FUNCTION "public"."leave_call_room"(uuid) FROM PUBLIC, "anon";
