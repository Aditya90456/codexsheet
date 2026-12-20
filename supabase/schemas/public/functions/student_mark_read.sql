CREATE OR REPLACE FUNCTION public.student_mark_read (
  p_chat_id bigint
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_self text := coalesce(auth.jwt() ->> 'sub', '');
begin
  if not public.student_is_in_chat(p_chat_id) then
    raise exception 'That thread is not yours' using errcode = '42501';
  end if;

  insert into public.student_dm_reads (chat_id, user_id, last_read_id, updated_at)
  select p_chat_id, v_self, coalesce(max(m.id), 0), now()
  from public.student_dm_messages m
  where m.chat_id = p_chat_id
  on conflict (chat_id, user_id) do update
    set last_read_id = greatest(student_dm_reads.last_read_id, excluded.last_read_id),
        updated_at = excluded.updated_at;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_mark_read"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_mark_read"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_mark_read"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_mark_read"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_mark_read"(bigint) FROM PUBLIC, "anon";
