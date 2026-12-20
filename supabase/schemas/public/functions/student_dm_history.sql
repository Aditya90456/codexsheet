CREATE OR REPLACE FUNCTION public.student_dm_history (
  p_chat_id bigint,
  p_before  bigint  DEFAULT NULL::bigint,
  p_limit   integer DEFAULT 40
)
  RETURNS TABLE (
    id         bigint,
    from_id    text,
    content    text,
    created_at timestamp with time zone
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
begin
  if not public.student_is_in_chat(p_chat_id) then
    raise exception 'That thread is not yours' using errcode = '42501';
  end if;

  return query
  select m.id, m.sender_id, m.content, m.created_at
  from public.student_dm_messages m
  where m.chat_id = p_chat_id
    and (p_before is null or m.id < p_before)
  order by m.id desc
  limit least(greatest(coalesce(p_limit, 40), 1), 100);
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_dm_history"(bigint, bigint, integer) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_dm_history"(bigint, bigint, integer) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_dm_history"(bigint, bigint, integer) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_dm_history"(bigint, bigint, integer) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_dm_history"(bigint, bigint, integer) FROM PUBLIC, "anon";
