CREATE OR REPLACE FUNCTION public.mentor_pending_orders()
  RETURNS TABLE (
    reference       text,
    plan            text,
    amount          numeric,
    student         text,
    contact         text,
    paytm_reference text,
    note            text,
    user_id         text,
    buyer_email     text,
    placed_at       timestamp with time zone
  )
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  SET search_path TO 'public'
  AS $function$
begin
  if not public.is_workspace_mentor() then
    return;
  end if;

  return query
  select placed.reference, placed.plan, placed.amount, placed.buyer_name, placed.buyer_contact,
    placed.paytm_reference, placed.note, placed.user_id, placed.buyer_email, placed.created_at
  from public.mentorship_orders placed
  where placed.status = 'awaiting'
  order by placed.created_at
  limit 50;
end;
$function$;

GRANT EXECUTE ON FUNCTION "public"."mentor_pending_orders"() TO "authenticated";

GRANT EXECUTE ON FUNCTION "public"."mentor_pending_orders"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."mentor_pending_orders"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."mentor_pending_orders"() TO "postgres";

REVOKE ALL ON FUNCTION "public"."mentor_pending_orders"() FROM PUBLIC, "anon";
