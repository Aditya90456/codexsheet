CREATE OR REPLACE FUNCTION public.mentor_account()
  RETURNS jsonb
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
declare
  v_sub text := coalesce(auth.jwt() ->> 'sub', '');
  v_mentor public.mentors;
begin
  if v_sub = '' then
    return null;
  end if;
  select * into v_mentor from public.mentors where user_id = v_sub;
  if not found then
    return jsonb_build_object('status', 'none', 'platform_mentor', public.is_workspace_mentor());
  end if;
  return jsonb_build_object(
    'status', v_mentor.status,
    'profile', to_jsonb(v_mentor),
    'platform_mentor', public.is_workspace_mentor(),
    'open_sales', (
      select count(*) from public.market_orders placed
      where placed.mentor_user_id = v_sub and placed.status = 'awaiting'
    ),
    'earned', (
      select coalesce(sum(placed.amount), 0) from public.market_orders placed
      where placed.mentor_user_id = v_sub and placed.status in ('confirmed', 'delivered')
    )
  );
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_account"() TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_account"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_account"() FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."mentor_account"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_account"() TO "postgres";
