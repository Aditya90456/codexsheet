CREATE OR REPLACE FUNCTION public.student_is_in_chat (
  p_chat_id bigint
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
  select exists (
    select 1
    from public.student_chats chat
    where chat.id = p_chat_id
      and coalesce(auth.jwt() ->> 'sub', '') in (chat.user_a, chat.user_b)
  );
$function$;

GRANT EXECUTE ON FUNCTION "public"."student_is_in_chat"(bigint) TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."student_is_in_chat"(bigint) TO "service_role";

REVOKE ALL ON FUNCTION "public"."student_is_in_chat"(bigint) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."student_is_in_chat"(bigint) TO "postgres";

REVOKE ALL ON FUNCTION "public"."student_is_in_chat"(bigint) FROM PUBLIC, "anon";
